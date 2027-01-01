function studioHash(text) {
  let hash = 2166136261;
  const value = String(text || '');
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function studioEscape(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}

function studioClip(value, limit = 160) {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim();
  return text.length > limit ? text.slice(0, Math.max(1, limit - 1)) + '…' : text;
}

function studioModelLeaf(model) {
  const id = String(model || '').trim();
  return id.includes('/') ? id.split('/').pop() : id;
}

function studioAvatarParts(model, provider) {
  const key = String(provider || '') + '\u0000' + String(model || '');
  const hash = studioHash(key);
  const hue = hash % 360;
  const hue2 = (hue + 24 + ((hash >>> 9) % 36)) % 360;
  const head = (hash >>> 3) % 3;
  const eyes = (hash >>> 6) % 4;
  const antenna = (hash >>> 11) % 4;
  const antennas = [
    '<path d="M24 15V10"/><circle cx="24" cy="7.4" r="2.1"/>',
    '<path d="M17.5 15.6 13.8 10"/><circle cx="12.6" cy="8.2" r="1.8"/><path d="M30.5 15.6 34.2 10"/><circle cx="35.4" cy="8.2" r="1.8"/>',
    '<path d="M17.2 11.6c2.2-4.3 11.4-4.3 13.6 0" fill="none"/><circle cx="24" cy="6.5" r="1.6"/>',
    '<path d="M19 15.5v-4"/><circle cx="19" cy="9.4" r="1.7"/><path d="M29.5 15.5v-2.2"/>'
  ];
  const heads = [
    '<rect class="head" x="9.5" y="14" width="29" height="23" rx="11.5"/>',
    '<rect class="head" x="10" y="14.5" width="28" height="22" rx="8"/>',
    '<path class="head" d="M24 13.2 38.6 20v11L24 34.8 9.4 31V20z"/>'
  ];
  const eyeShapes = [
    '<circle class="eye" cx="18" cy="25.2" r="2.2"/><circle class="eye" cx="30" cy="25.2" r="2.2"/>',
    '<rect class="eye" x="13.8" y="23.4" width="8.6" height="3.6" rx="1.8"/><rect class="eye" x="25.6" y="23.4" width="8.6" height="3.6" rx="1.8"/>',
    '<rect class="visor" x="12.6" y="21.6" width="22.8" height="7.2" rx="3.6"/><circle class="eye" cx="18.6" cy="25.2" r="1.7"/><circle class="eye" cx="29.4" cy="25.2" r="1.7"/>',
    '<circle class="eye" cx="18" cy="25.2" r="2.2"/><path class="wink" d="M26.4 25.7c2.2-2.8 4.5-2.8 6.2 0"/>'
  ];
  const pixelAntenna = [
    'M22 14V8h-2V4h8v4h-2v6Z',
    'M14 14v-4h-4V4h6v4h2v6zm16 0V8h2V4h6v6h-4v4Z',
    'M12 16V8h4v2h4v6zm16 0v-6h4V8h4v8Z',
    'M16 14V6h4v8zm12 0v-4h4v4Z'
  ];
  const pixelEyes = [
    'M16 22h4v6h-4zm12 0h4v6h-4z',
    'M14 24h8v4h-8zm12 0h8v4h-8z',
    'M14 22h20v6H14z',
    'M16 22h4v6h-4zm10 2h8v2h-8z'
  ];
  const svg = '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><g class="line-bot">' +
    '<g class="antenna">' + antennas[antenna] + '</g>' +
    heads[head] + eyeShapes[eyes] +
    '<path class="mouth" d="M20.4 31.3c2 1.3 5.2 1.3 7.2 0"/>' +
    '<path class="blush" stroke="#ff9dac" stroke-width="3" stroke-linecap="round" d="M14 29h2m16 0h2"/></g>' +
    '<g class="pixel-bot" shape-rendering="crispEdges" fill="currentColor">' +
    '<path d="' + pixelAntenna[antenna] + 'M10 14h28v4h4v16h-4v4H10v-4H6V18h4Z"/>' +
    '<path fill="#1c1936" d="M12 20h24v10H12zm8 12h8v2h-8Z"/>' +
    '<path d="' + pixelEyes[eyes] + '"/></g></svg>';
  return {hue, hue2, svg};
}

function studioModelAvatar(model, provider, size = 46) {
  const parts = studioAvatarParts(model, provider);
  const title = studioEscape([provider, model].filter(Boolean).join(' · ') || '未指定模型');
  return '<span class="m-avatar" style="--ah:' + parts.hue + ';--ah2:' + parts.hue2 + ';--size:' + (Number(size) || 46) + 'px" title="' + title + '" aria-hidden="true">' + parts.svg + '</span>';
}

function studioApprovalLabel(approval) {
  if (!approval) return '人工确认';
  if (approval.mode === 'auto') return '自动放行';
  if (approval.mode === 'model') {
    const name = approval.name || studioModelLeaf(approval.model);
    return '模型审阅 · ' + (name || '未选模型') + (approval.effort ? ' · ' + studioEffort(approval.effort) : '');
  }
  return '人工确认';
}

function studioApprovalPolicy(approval) {
  if (!approval) return '';
  if (approval.mode === 'auto') return 'never';
  if (approval.mode === 'model') return 'on-request';
  return '';
}

function studioResumePrompt() {
  return [
    '工作室岗位任务 · 继续',
    '你刚才的工作已被暂停。请在当前对话里接着完成原岗位任务，先核对已经写入的文件、执行结果和仍缺的交付，避免重复已完成步骤。',
    '不要重新派发或调用其他岗位。完成后报告实际成果、改动路径、验证结果和待办。'
  ].join('\n');
}

function studioToolActivity(name, input) {
  const raw = typeof input === 'string' ? input : JSON.stringify(input ?? '');
  let parsed = input;
  if (typeof input === 'string') {
    try { parsed = JSON.parse(input); } catch { parsed = null; }
  }
  let detail = '';
  if (parsed && typeof parsed === 'object') {
    const command = parsed.cmd ?? parsed.command;
    if (Array.isArray(command)) detail = command.join(' ');
    else if (typeof command === 'string') detail = command;
    if (!detail) detail = parsed.file_path || parsed.path || parsed.query || parsed.pattern || parsed.url || parsed.prompt || '';
    if (!detail && typeof parsed.input === 'string') detail = parsed.input.split('\n')[0];
  } else if (typeof input === 'string') {
    detail = input.split('\n')[0];
  }
  detail = studioClip(detail, 82);
  const lower = String(name || '').toLowerCase();
  if (lower.includes('apply_patch')) {
    const match = String(raw || '').match(/\*\*\* (?:Update|Add|Delete) File: ([^\n]+)/);
    return '编辑文件' + (match ? ' · ' + studioClip(match[1], 58) : '');
  }
  if (/exec_command|shell|bash|terminal|run_command/.test(lower)) return '运行命令' + (detail ? ' · ' + detail : '');
  if (/read_file|read|cat/.test(lower)) return '读取文件' + (detail ? ' · ' + detail : '');
  if (/write|edit|create_file/.test(lower)) return '写入文件' + (detail ? ' · ' + detail : '');
  if (/web.*search|search.*web|web_search|browse/.test(lower)) return '检索资料' + (detail ? ' · ' + detail : '');
  if (/fetch|http|curl/.test(lower)) return '访问网络' + (detail ? ' · ' + detail : '');
  if (/update_plan|plan/.test(lower)) return '更新计划';
  if (lower.startsWith('mcp__')) {
    const parts = String(name).split('__');
    return '调用 ' + (parts.slice(1).join(' / ') || '外部工具');
  }
  const label = String(name || '工具').replace(/^mcp__/, '').replace(/_/g, ' ');
  return studioClip(label, 26) + (detail ? ' · ' + studioClip(detail, 56) : '');
}

function studioUsageTotal(total) {
  if (typeof total === 'number' && Number.isFinite(total)) return total;
  if (!total || typeof total !== 'object') return null;
  for (const key of ['total_tokens', 'totalTokens', 'total']) {
    if (typeof total[key] === 'number' && Number.isFinite(total[key])) return total[key];
  }
  const input = Number(total.input_tokens ?? total.inputTokens ?? 0) || 0;
  const output = Number(total.output_tokens ?? total.outputTokens ?? 0) || 0;
  return input || output ? input + output : null;
}

function studioFormatElapsed(ms) {
  const seconds = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;
  const pad = value => String(value).padStart(2, '0');
  return hours ? hours + ':' + pad(minutes) + ':' + pad(rest) : pad(minutes) + ':' + pad(rest);
}

function studioFormatTokens(count) {
  if (!Number.isFinite(count) || count <= 0) return '';
  if (count >= 1000000) return (count / 1000000).toFixed(1) + 'M';
  if (count >= 1000) return (count / 1000).toFixed(count >= 100000 ? 0 : 1) + 'k';
  return String(count);
}

function studioTimeLabel(time) {
  return new Date(time).toLocaleString('zh-CN', {month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
}

function studioTaskStateLabel(state) {
  return ({queued:'排队中',starting:'启动中',working:'工作中',pausing:'暂停中',paused:'已暂停',done:'已完成',cancelled:'已取消',error:'出错'})[state] || state || '等待';
}

function studioTaskIsActive(task) {
  return ['queued','starting','working','pausing'].includes(task?.state);
}

function studioTaskIsLive(task) {
  return Boolean(task?.sessionId) && ['starting','working','pausing','queued'].includes(task.state);
}

function studioTaskReport(task) {
  return String(task?.fullMessage || task?.lastMessage || task?.error || task?.activity?.text || '').trim();
}

function studioDependencyFrontier(run) {
  const workers = (run?.tasks || []).filter(task => !task.coordinator);
  const byRole = new Map(workers.map(task => [task.role,task]));
  const current = workers.filter(task => Number(task.round || 1) === Number(run?.round || 1));
  const ready = [];
  const blocked = [];
  for (const task of current) {
    if (task.state !== 'queued') continue;
    const dependencies = Array.isArray(task.dependsOn) ? task.dependsOn : [];
    const waiting = [];
    const failed = [];
    for (const role of dependencies) {
      const dependency = byRole.get(role);
      if (!dependency) failed.push(role + '（未安排）');
      else if (dependency.state === 'done') continue;
      else if (['error','cancelled'].includes(dependency.state)) failed.push(role + '（' + studioTaskStateLabel(dependency.state) + '）');
      else waiting.push(role);
    }
    if (failed.length) blocked.push({task,dependencies:failed});
    else if (!waiting.length) ready.push(task);
  }
  return {ready,blocked};
}

function studioRunStatus(run) {
  if (run?.orchestrated) {
    const coordinator = (run.tasks || []).find(task => task.coordinator);
    const currentWorkers = (run.tasks || []).filter(task => !task.coordinator && Number(task.round || 1) === Number(run.round || 1));
    if (run.phase === 'blocked') return {key:'paused',label:'等待补充'};
    if (run.phase === 'done') return {key:'done',label:'已验收交付'};
    if (run.phase === 'error') return {key:'error',label:'流程出错'};
    if (run.phase === 'cancelled') return {key:'cancelled',label:'已停止'};
    if (run.phase === 'planning') return {key:coordinator?.state === 'paused' ? 'paused' : 'working',label:coordinator?.state === 'paused' ? '总控已暂停' : '分析拆单中'};
    if (run.phase === 'reviewing') return {key:coordinator?.state === 'paused' ? 'paused' : 'working',label:coordinator?.state === 'paused' ? '总控已暂停' : '总控验收中'};
    if (currentWorkers.length && currentWorkers.every(task => task.state === 'paused')) return {key:'paused',label:'专业岗位已暂停'};
    return {key:'working',label:'专业岗位执行中'};
  }
  const tasks = run?.tasks || [];
  if (!tasks.length) return {key:'empty', label:'没有任务'};
  if (tasks.some(task => ['working','pausing','starting'].includes(task.state))) return {key:'working', label:'进行中'};
  if (tasks.some(task => task.state === 'queued')) return {key:'queued', label:'排队中'};
  if (tasks.some(task => task.state === 'paused')) return {key:'paused', label:tasks.every(task => task.state === 'paused') ? '已暂停' : '部分暂停'};
  if (tasks.every(task => task.state === 'done')) return {key:'done', label:'全部完成'};
  if (tasks.every(task => task.state === 'cancelled')) return {key:'cancelled', label:'已取消'};
  if (tasks.some(task => task.state === 'done')) return {key:'mixed', label:'部分完成'};
  if (tasks.some(task => task.state === 'error')) return {key:'error', label:'出现异常'};
  return {key:'done', label:'已结束'};
}

function studioTaskElapsed(task, now = Date.now()) {
  if (!task?.startedAt) return 0;
  if (task.state === 'working' || task.state === 'pausing' || task.state === 'starting') return Math.max(0, now - task.startedAt);
  if (Number.isFinite(task.durationMs)) return Math.max(0, task.durationMs);
  return Math.max(0, (task.endedAt || task.updatedAt || task.startedAt) - task.startedAt);
}

function studioApplyEvent(task, event) {
  if (!task || !event || typeof event.type !== 'string') return false;
  if (Number.isFinite(event.seq)) {
    if (Number.isFinite(task.seq) && event.seq < task.seq) return false;
    task.seq = Math.max(task.seq ?? 0, event.seq + 1);
  } else {
    task.seq = (task.seq ?? 0) + 1;
  }
  const data = event.data || {};
  const at = Date.parse(event.time) || Date.now();
  task.updatedAt = at;
  const text = value => studioClip(value, 180);
  switch (event.type) {
    case 'turn/start':
      if (task.cancelled || task.state === 'cancelled') break;
      task.turnId = data.turn || task.turnId;
      task.state = 'working';
      task.pauseRequested = false;
      task.startedAt ||= at;
      task.endedAt = undefined;
      task.error = '';
      task.activity = {kind:'think', text:'分析任务，准备开工…', at};
      break;
    case 'assistant/reasoning':
      if (task.state === 'working') task.activity = {kind:'think', text:'推演方案与步骤…', at};
      break;
    case 'assistant/message':
      if (data.text) {
        const message = text(data.text);
        task.fullMessage = String(data.text).trim().slice(-64000);
        task.lastMessage = message;
        if (task.state === 'working') task.activity = {kind:'say', text:message, at};
      }
      break;
    case 'tool/call':
      task.toolCount = (task.toolCount || 0) + 1;
      if (task.state === 'working') task.activity = {kind:'tool', text:studioToolActivity(data.name, data.input), at};
      break;
    case 'tool/result':
      if (task.state === 'working') task.activity = {kind:'tool', text:'检查执行结果…', at};
      break;
    case 'token/usage': {
      const total = studioUsageTotal(data.total);
      if (total != null) task.tokens = Math.max(task.tokens || 0, total);
      break;
    }
    case 'turn/complete':
      task.state = 'done';
      task.cancelled = false;
      task.cancelRequested = false;
      task.pauseRequested = false;
      task.endedAt = at;
      if (Number.isFinite(data.durationMs)) task.durationMs = data.durationMs;
      if (data.lastMessage) {
        task.lastMessage = text(data.lastMessage);
        if (!task.fullMessage) task.fullMessage = String(data.lastMessage).trim().slice(-64000);
      }
      task.activity = {kind:'done', text:task.lastMessage || '任务已完成', at};
      break;
    case 'turn/aborted':
      task.endedAt = at;
      if (task.cancelled || task.cancelRequested) {
        task.state = 'cancelled';
        task.cancelled = true;
        task.cancelRequested = false;
        task.pauseRequested = false;
        task.cancelledAt ||= at;
        task.activity = {kind:'cancel', text:'已取消，不再继续', at};
      } else if (task.state === 'paused' || task.pauseRequested) {
        task.state = 'paused';
        task.pauseRequested = false;
        task.activity = {kind:'pause', text:'已暂停 · 等待继续', at};
      } else {
        task.state = 'error';
        task.error = '本轮被中止' + (data.reason ? '：' + data.reason : '');
        task.activity = {kind:'error', text:task.error, at};
      }
      break;
  }
  return true;
}

function studioActivitySymbol(kind) {
  if (kind === 'tool') return '<path d="M4 7h16M4 12h10M4 17h7"/><circle cx="18.5" cy="16.5" r="3.2"/><path d="m21 19 2.4 2.4"/>';
  if (kind === 'say') return '<path d="M4 6h16v11H9l-5 4z"/>';
  if (kind === 'done') return '<path d="m4 12 5 5 11-11"/>';
  if (kind === 'pause') return '<path d="M8 5v14M16 5v14"/>';
  if (kind === 'cancel') return '<circle cx="12" cy="12" r="8.5"/><path d="m6.2 6.2 11.6 11.6"/>';
  if (kind === 'error') return '<path d="M12 4 22 20H2zM12 10v4m0 3h.01"/>';
  return '<path d="M12 3a9 9 0 1 0 9 9M12 7v5l3 2"/>';
}

function studioTimelineIcon(kind) {
  if (kind === 'tool' || kind === 'result') return '<path d="M3 5h18v14H3zM7 9l3 3-3 3m5 0h5"/>';
  if (kind === 'message') return '<path d="M4 5h16v11H9l-5 4zM8 10h8m-8 3h5"/>';
  if (kind === 'reasoning') return '<path d="M12 3a6 6 0 0 0-4 10.6V17h8v-3.4A6 6 0 0 0 12 3zM9.5 20.5h5"/>';
  if (kind === 'user') return '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-4.5 13.2-4.5 14 0"/>';
  if (kind === 'note') return '<path d="M4 6h16M4 12h16M4 18h10"/>';
  return '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.7 1.6"/>';
}

function studioClock(value) {
  const date = new Date(value || '');
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('zh-CN', {hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:false});
}

function studioBuildTimeline(events) {
  const ordered = [...(Array.isArray(events) ? events : [])].sort((left,right) => (left.seq ?? 0) - (right.seq ?? 0));
  const items = [];
  const calls = new Map();
  let turns = 0;
  for (let index = 0; index < ordered.length; index += 1) {
    const event = ordered[index];
    const data = event?.data || {};
    const at = event?.time || '';
    switch (event?.type) {
      case 'turn/start':
        turns += 1;
        items.push({kind:'turn', at, label:turns === 1 ? '开始工作' : '继续工作'});
        break;
      case 'assistant/reasoning': {
        const thought = String(data.text ?? data.summary ?? '').trim();
        if (thought) items.push({kind:'reasoning', at, text:thought});
        else if (index === ordered.length - 1) items.push({kind:'reasoning', at, text:'正在推演下一步…', pending:true});
        break;
      }
      case 'assistant/message':
        if (data.text) items.push({kind:'message', at, text:String(data.text)});
        break;
      case 'tool/call': {
        const key = data.callId || ('call-' + event.seq);
        const item = {kind:'tool', key, at, name:String(data.name || '工具'), input:data.input ?? '', result:null, resultAt:''};
        items.push(item);
        if (data.callId) calls.set(String(data.callId), item);
        break;
      }
      case 'tool/result': {
        const matched = data.callId ? calls.get(String(data.callId)) : null;
        if (matched) {
          matched.result = String(data.output ?? '');
          matched.resultAt = at;
        } else {
          items.push({kind:'result', at, text:String(data.output ?? '')});
        }
        break;
      }
      case 'turn/complete':
        items.push({kind:'turnEnd', at, durationMs:data.durationMs});
        break;
      case 'turn/aborted':
        items.push({kind:'turnStop', at, reason:data.reason ? String(data.reason) : ''});
        break;
      case 'user/message':
        if (data.text) items.push({kind:'user', at, text:String(data.text)});
        break;
      case 'session/compacted':
        items.push({kind:'note', at, text:'上下文已压缩'});
        break;
    }
  }
  return items;
}
