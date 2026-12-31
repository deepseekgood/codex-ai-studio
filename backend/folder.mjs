import {execFile} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, renameSync, writeFileSync} from 'node:fs';
import {stat} from 'node:fs/promises';
import {join, win32} from 'node:path';

const dialog = String.raw`
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
Add-Type -AssemblyName System.Windows.Forms
[System.Windows.Forms.Application]::EnableVisualStyles()
$owner = [System.Windows.Forms.Form]::new()
$picker = [System.Windows.Forms.FolderBrowserDialog]::new()
try {
    $owner.StartPosition = 'CenterScreen'
    $owner.ShowInTaskbar = $false
    $owner.Opacity = 0
    $owner.TopMost = $true
    $owner.Show()
    $picker.Description = '选择 AI 工作室项目文件夹'
    $picker.ShowNewFolderButton = $true
    if ($picker.PSObject.Properties['UseDescriptionForTitle']) { $picker.UseDescriptionForTitle = $true }
    if ($env:STUDIO_INITIAL_DIR -and [IO.Directory]::Exists($env:STUDIO_INITIAL_DIR)) {
        $picker.SelectedPath = $env:STUDIO_INITIAL_DIR
    }
    if ($picker.ShowDialog($owner) -eq [System.Windows.Forms.DialogResult]::OK) {
        [Console]::WriteLine($picker.SelectedPath)
    }
} finally {
    $picker.Dispose()
    $owner.Dispose()
}
`;

const APPROVAL_TTL_MS = 12 * 60 * 60 * 1000;
const DECISION_TTL_MS = 24 * 60 * 60 * 1000;

function createApprovalStore(dataDir) {
  const directory = dataDir || process.cwd();
  const file = join(directory, 'approval-state.json');
  let cache = null;

  function load() {
    if (cache) return cache;
    try {
      const parsed = JSON.parse(readFileSync(file, 'utf8'));
      cache = {
        version: 1,
        sessions: parsed && typeof parsed.sessions === 'object' && parsed.sessions ? parsed.sessions : {},
        decisions: parsed && typeof parsed.decisions === 'object' && parsed.decisions ? parsed.decisions : {},
        hookSeenAt: Number(parsed?.hookSeenAt) || 0
      };
    } catch {
      cache = {version: 1, sessions: {}, decisions: {}, hookSeenAt: 0};
    }
    return cache;
  }

  function save() {
    try {
      mkdirSync(directory, {recursive: true});
      const temporary = file + '.' + process.pid + '.tmp';
      writeFileSync(temporary, JSON.stringify(cache), 'utf8');
      renameSync(temporary, file);
    } catch {
      // 审批记录只用于策略与工作现场展示；磁盘暂不可写时仍允许本轮运行，不阻断主流程。
    }
  }

  function prune(now = Date.now()) {
    const state = load();
    let changed = false;
    for (const [sessionId, entry] of Object.entries(state.sessions)) {
      if (!entry || !Number.isFinite(entry.expiresAt) || entry.expiresAt <= now) {
        delete state.sessions[sessionId];
        changed = true;
      }
    }
    for (const [sessionId, entries] of Object.entries(state.decisions)) {
      const kept = Array.isArray(entries) ? entries.filter(entry => entry && now - Number(entry.at || 0) <= DECISION_TTL_MS).slice(-12) : [];
      if (!kept.length) {
        delete state.decisions[sessionId];
        changed = true;
      } else if (kept.length !== entries.length) {
        state.decisions[sessionId] = kept;
        changed = true;
      }
    }
    if (changed) save();
    return state;
  }

  return {
    register(tasks = []) {
      const state = prune();
      const now = Date.now();
      for (const task of Array.isArray(tasks) ? tasks : []) {
        if (!task || typeof task.sessionId !== 'string' || !task.sessionId) continue;
        state.sessions[task.sessionId] = {
          mode: ['manual', 'auto', 'model'].includes(task.mode) ? task.mode : 'manual',
          model: String(task.model || ''),
          effort: String(task.effort || ''),
          role: String(task.role || ''),
          goal: String(task.goal || '').slice(0, 1200),
          cwd: String(task.cwd || ''),
          runId: String(task.runId || ''),
          registeredAt: now,
          expiresAt: now + APPROVAL_TTL_MS
        };
      }
      const sessions = Object.entries(state.sessions).sort((left, right) => right[1].registeredAt - left[1].registeredAt);
      if (sessions.length > 500) state.sessions = Object.fromEntries(sessions.slice(0, 500));
      save();
      return true;
    },
    unregister(sessionIds = []) {
      const state = load();
      let changed = false;
      for (const sessionId of Array.isArray(sessionIds) ? sessionIds : []) {
        if (typeof sessionId === 'string' && state.sessions[sessionId]) {
          delete state.sessions[sessionId];
          changed = true;
        }
      }
      if (changed) save();
      return true;
    },
    policy(sessionId) {
      const entry = prune().sessions[String(sessionId || '')];
      return entry ? {...entry} : null;
    },
    record(entry = {}) {
      const state = prune();
      const sessionId = String(entry.sessionId || '');
      if (!sessionId) return false;
      const now = Date.now();
      const record = {
        id: String(now) + '-' + Math.random().toString(36).slice(2, 8),
        at: now,
        tool: String(entry.tool || '').slice(0, 120),
        decision: ['allow', 'deny', 'ask'].includes(entry.decision) ? entry.decision : 'ask',
        reason: String(entry.reason || '').slice(0, 240),
        model: String(entry.model || ''),
        effort: String(entry.effort || ''),
        latencyMs: Number.isFinite(entry.latencyMs) ? entry.latencyMs : null
      };
      const list = Array.isArray(state.decisions[sessionId]) ? state.decisions[sessionId] : [];
      list.push(record);
      state.decisions[sessionId] = list.slice(-12);
      save();
      return record;
    },
    hookSeen() {
      const state = load();
      const now = Date.now();
      if (now - state.hookSeenAt > 30000) {
        state.hookSeenAt = now;
        save();
      }
      return true;
    },
    snapshot(sessionIds = []) {
      const state = prune();
      const decisions = {};
      for (const sessionId of Array.isArray(sessionIds) ? sessionIds : []) {
        if (typeof sessionId === 'string' && state.decisions[sessionId]) decisions[sessionId] = state.decisions[sessionId];
      }
      return {hookSeenAt: state.hookSeenAt || 0, decisions};
    }
  };
}

export default ({emit, dataDir, provide}) => {
  const approvals = createApprovalStore(dataDir);
  provide?.('aiStudioApproval', {
    policy: sessionId => approvals.policy(sessionId),
    record: entry => approvals.record(entry),
    hookSeen: () => approvals.hookSeen()
  });
  let active = false;
  return {
    registerSessions({tasks = []} = {}) {
      return approvals.register(tasks);
    },
    unregisterSessions({sessionIds = []} = {}) {
      return approvals.unregister(sessionIds);
    },
    approvalSnapshot({sessionIds = []} = {}) {
      return approvals.snapshot(sessionIds);
    },
    noteHookSeen() {
      return approvals.hookSeen();
    },
    chooseFolder({request, initial = ''}) {
      if (process.platform !== 'win32') throw Error('此系统请使用手动输入。');
      if (active) throw Error('已有文件夹窗口打开，请先完成选择。');
      const modern = win32.join(process.env.ProgramFiles, 'PowerShell', '7', 'pwsh.exe');
      const builtin = win32.join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
      const options = {
        windowsHide:true, encoding:'utf8',
        env:{...process.env, STUDIO_INITIAL_DIR:/^[a-z]:[\\/]/i.test(initial) ? initial : ''}
      };
      execFile(existsSync(modern) ? modern : builtin, ['-NoProfile','-NonInteractive','-STA','-Command',dialog], options, async (error,output) => {
        active = false;
        const path = output.trim();
        if (error) return emit('folderResult',{request,error:'无法打开 Windows 文件夹窗口，请手动输入路径。'});
        if (path && !await stat(path).then(info=>info.isDirectory()).catch(()=>false)) {
          return emit('folderResult',{request,error:'无法访问所选目录，请重新选择。'});
        }
        emit('folderResult',{request,path});
      });
      active = true;
      return true;
    }
  };
};
