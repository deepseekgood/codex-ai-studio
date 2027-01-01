const studioMarks = ["<rect x=\"5\" y=\"4\" width=\"14\" height=\"17\" rx=\"3\"/><path d=\"M9 4V2h6v2M9 10h6m-6 5h4\"/>","<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"4\"/><path d=\"M3 9h18M10 9v12M7 6h.1m3 0h.1\"/>","<path d=\"M8 6l-6 6 6 6m8-12 6 6-6 6M14 3l-4 18\"/>","<path d=\"M12 2l8 3v6c0 6-4 9-8 11-4-2-8-5-8-11V5zM8 12l3 3 5-6\"/>","<path d=\"M4 17L16 5l3 3L7 20H4zM14 7l3 3M5 4v6M2 7h6M19 13v6M16 16h6\"/>"];
const specialistMarks = {"cube":"<path d=\"m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10\"/>","camera":"<rect x=\"2\" y=\"6\" width=\"13\" height=\"12\" rx=\"3\"/><path d=\"m15 10 7-4v12l-7-4\"/>","scissors":"<circle cx=\"6\" cy=\"6\" r=\"3\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/><path d=\"m8 8 12 12m0-16L8 16\"/>","subtitles":"<rect x=\"2\" y=\"5\" width=\"20\" height=\"14\" rx=\"3\"/><path d=\"M5 12h3m3 0h7M5 15h7m3 0h3\"/>","color":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 3v18a9 9 0 0 0 0-18\" fill=\"currentColor\"/>","mesh":"<path d=\"m12 3 10 8-4 10H6L2 11zM2 11h20M6 21l6-18 6 18M6 21l10-10m2 10L8 11\"/>","sound":"<path d=\"M3 10v4m4-8v12m5-16v20m5-15v10m4-7v4\"/>"};
function studioMark(index,template) {
  const family = studioTemplates[template].group;
  const shapes = template === '音频后期' ? ['sound','sound','sound','sound']
    : family === '影像与声音' ? ['camera','scissors','subtitles','color']
    : family === '三维与工业' ? ['cube','mesh','color','camera']
    : family === '视觉设计' ? ['color','mesh','subtitles','camera'] : [];
  const icon = specialistMarks[shapes[index]] || studioMarks[index % studioMarks.length];
  return '<span class="mark"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">' + icon + '</svg></span>';
}

function studioPickFolder(ctx,initial) {
  return new Promise((resolve,reject) => {
    const request = studioNewId('folder-');
    const stop = ctx.backend.on('folderResult',result => {
      if (result.request !== request) return;
      stop();
      if (result.error) reject(Error(result.error));
      else resolve(result.path);
    });
    ctx.backend.call('chooseFolder',{request,initial}).catch(error => {stop();reject(error)});
  });
}

function studioNewId(prefix = '') {
  const value = typeof crypto?.randomUUID === 'function' ? crypto.randomUUID() : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  return prefix + value;
}

function studioCodexSessionId(value) {
  const id = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id) ? id : '';
}

function studioOpenCodexThread(sessionId) {
  const id = studioCodexSessionId(sessionId);
  if (!id) return false;
  try {
    window.dispatchEvent(new window.MessageEvent('message', {
      data:{type:'navigate-to-route',path:'/local/' + id},
      source:window,
      origin:window.location.origin
    }));
    return true;
  } catch {
    return false;
  }
}

function studioNormalizeApproval(value) {
  const source = value && typeof value === 'object' ? value : {};
  return {
    mode: ['manual','model','auto'].includes(source.mode) ? source.mode : 'manual',
    provider: typeof source.provider === 'string' ? source.provider : '',
    model: typeof source.model === 'string' ? source.model : '',
    effort: typeof source.effort === 'string' ? source.effort : '',
    name: typeof source.name === 'string' ? source.name : ''
  };
}

window.codexPlus.extension({
  inject:['sessions','sessionQuery'],
  apply(ctx) {
    const drafts = new Map();
    const syncing = new Set();
    const driving = new Set();
    const persistTimers = new Map();
    let busy = false;
    let activeView = null;

    ctx.effect(() => () => {
      for (const timer of persistTimers.values()) clearTimeout(timer);
      persistTimers.clear();
    });
    ctx.on('modelCatalog/changed', () => activeView?.catalogChanged?.());
    ctx.on('session/event', (event, meta) => activeView?.onSessionEvent?.(event, meta));
    ctx.setInterval(() => activeView?.tickElapsed?.(), 500);
    ctx.setInterval(() => activeView?.pollLive?.(), 1800);
    ctx.setInterval(() => activeView?.pollApprovals?.(), 2400);

    ctx.registerPage({
      title:'AI 工作室', icon:studioIcon,
      render({container}) {
        const host = document.createElement('div');
        host.setAttribute('data-ai-studio','page');
        container.replaceChildren(host);
        const root = host.attachShadow({mode:'open'});
        root.innerHTML = '<style id="codex-plus-ext-ai-studio-style">' + studioStyles + '</style>' + `
        <main>
          <header>
            <div id="scenery" aria-hidden="true"></div>
            <div class="brand"><span class="symbol" id="emblem" aria-hidden="true"></span><h1>AI 工作室</h1></div>
            <div class="connection"><span id="catalog">读取本机模型…</span>
              <button id="refresh" aria-label="刷新模型" title="刷新模型"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11a9 9 0 1 0-2 7M21 4v7h-7"/></svg></button>
            </div>
          </header>
          <div class="toolbar">
          <nav class="tabs" role="tablist" aria-label="工作室视图">
            <button type="button" role="tab" id="tab-desk" data-tab="desk" aria-selected="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16M4 12h16M4 19h10"/></svg>分工台</button>
            <button type="button" role="tab" id="tab-live" data-tab="live" aria-selected="false"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2.5"/><path d="M8 21h8m-4-4v4"/></svg>工作现场<span class="live-count" id="live-count" hidden></span></button>
          </nav>
          <div class="themes" role="group" aria-label="界面风格">
            ${studioThemes.map(theme => `<button type="button" data-style="${theme.id}" title="${theme.name}" aria-label="${theme.name}" aria-pressed="false">${studioEmblem(theme)}<span>${theme.name.slice(0,2)}<span class="suffix">${theme.name.slice(2)}</span></span></button>`).join('')}
          </div>
          </div>
          <div class="feedback" role="status" id="message"></div>
          <div id="deskView">
            <div id="editor">
              <div class="location">
                <label for="project"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18V6a2 2 0 012-2h5l2.5 3H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2zM3 10h18"/></svg>项目</label>
                <select id="project" aria-label="项目目录"></select>
                <button id="add-path"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18V6a2 2 0 012-2h5l2.5 3H19a2 2 0 012 2v9a1.7 1.7 0 01-2 2H5a1.7 1.7 0 01-2-2zM9 14h6m-3-3v6"/></svg><span>添加目录</span></button>
                <button id="type-path" aria-label="手动输入路径" title="手动输入路径"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 5H5a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2v-8M16 5l3 3M9 12l10-10 3 3-10 10-4 1z"/></svg></button>
              </div>
              <div class="manual" id="manual" hidden>
                <input id="path" aria-label="项目绝对路径" placeholder="输入本机项目文件夹的绝对路径" spellcheck="false">
                <button id="use">使用目录</button>
              </div>
              <section>
                <div class="bar">
                  <h2><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2 20v-2c0-5 14-5 14 0v2M16 5a3.5 3.5 0 0 1 0 6.5m2 3c2 .5 4 1.5 4 4v1.5"/></svg>团队分工 <span class="pill" id="count"></span></h2>
                  <div class="actions">
                    <select id="template" aria-label="岗位模板"></select>
                    <button id="role-lib" type="button" aria-expanded="false" title="查看系统推荐岗位，可一键恢复被删除的岗位"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/></svg>推荐岗位<span class="rl-count" id="role-count" hidden></span></button>
                    <button id="add"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg>添加岗位</button>
                  </div>
                </div>
                <div class="role-library" id="role-library" hidden></div>
                <div class="roster">
                  <div class="columns" aria-hidden="true"><span>岗位 / 职责</span><span>供应商</span><span>模型</span><span>推理等级</span><span>参与</span></div>
                  <div id="rows"></div>
                </div>
              </section>
              <section class="composer">
                <label for="goal"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16M4 11h11M4 17h9m3 1 2 2 4-5"/></svg>本次任务</label>
                <textarea id="goal" placeholder="填写项目目标、范围和交付要求" rows="2"></textarea>
                <div class="approval" id="approval-box">
                  <div class="approval-head">
                    <span class="approval-title"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5 20 6v6c0 5.4-3.6 8.5-8 10-4.4-1.5-8-4.6-8-10V6zM8.5 12l2.4 2.4 4.6-5"/></svg>自动审批</span>
                    <div class="approval-modes" role="group" aria-label="审批方式">
                      <button type="button" data-approval="manual" aria-pressed="true">人工确认</button>
                      <button type="button" data-approval="model" aria-pressed="false">模型审阅</button>
                      <button type="button" data-approval="auto" aria-pressed="false">自动放行</button>
                    </div>
                  </div>
                  <div class="approval-controls" id="approval-controls" hidden>
                    <label><span>审批供应商</span><select id="approval-provider" aria-label="审批模型供应商"></select></label>
                    <label><span>审批模型</span><select id="approval-model" aria-label="审批模型"></select></label>
                    <label><span>推理等级</span><select id="approval-effort" aria-label="审批模型推理等级"></select></label>
                    <button id="approval-test" type="button" aria-describedby="approval-test-result">测试连接</button>
                    <div class="approval-test-result" id="approval-test-result" role="status" aria-live="polite" hidden></div>
                  </div>
                  <p class="approval-note" id="approval-note"></p>
                </div>
                <footer>
                  <p class="hint" id="tip"></p>
                  <div class="actions">
                    <button id="save"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3h12l4 4v12a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2zM7 3v6h9V3M7 21v-8h10v8"/></svg>保存分工</button>
                    <button id="preview" class="primary"><span>预览派工</span><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg></button>
                  </div>
                </footer>
              </section>
            </div>
            <section class="review" id="review" hidden>
              <h2>确认本次派工</h2>
              <div id="plan"></div>
              <p class="hint" id="review-approval"></p>
              <p class="hint">「总控交付」会先分析请求，再把任务派给对应专业岗位；各岗完成后把成品和回执交回总控验收，不合格会自动退回返工。所选供应商会处理相关项目内容并消耗对应额度。</p>
              <div class="actions"><button id="back">返回编辑</button><button id="copy">复制派工指令</button><button class="primary" id="send">确认交给总控</button></div>
            </section>
          </div>
          <div id="liveView" hidden>
            <section class="workbench">
              <div class="wb-bar">
                <div class="wb-heading">
                  <h2>工作现场 <span class="pill" id="wb-summary"></span></h2>
                  <p class="wb-sub" id="wb-sub"></p>
                </div>
                <div class="wb-tools">
                  <select id="run-pick" aria-label="切换派工记录" hidden></select>
                  <button id="sync-live" class="icon-btn" aria-label="刷新工作状态" title="刷新工作状态"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11a9 9 0 1 0-2 7M21 4v7h-7"/></svg></button>
                </div>
              </div>
              <div id="wb-empty" class="wb-empty" hidden>
                <div class="empty-orbit" aria-hidden="true">
                  <svg viewBox="0 0 160 92" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round">
                    <ellipse cx="80" cy="50" rx="64" ry="22" opacity=".28"/>
                    <ellipse cx="80" cy="50" rx="42" ry="14" opacity=".16"/>
                    <circle cx="80" cy="50" r="9" fill="currentColor" fill-opacity=".12"/>
                    <circle cx="80" cy="50" r="3.2" fill="currentColor"/>
                    <circle cx="33" cy="39" r="5.4" fill="currentColor" fill-opacity=".16"/>
                    <circle cx="128" cy="60" r="4.6" fill="currentColor" fill-opacity=".16"/>
                    <circle cx="103" cy="28" r="2.6" fill="currentColor"/>
                    <path d="M33 39c13-4 27-1 38 6M128 60c-10 3-20 2-29-4" opacity=".5" stroke-dasharray="2 5"/>
                  </svg>
                </div>
                <h3>派工之后，这里会亮起来</h3>
                <p>每位岗位会带着所选模型的专属头像出现在这里，实时显示此刻正在做什么。你可以随时暂停、继续或取消其中一位，或整批处理。</p>
                <button id="go-desk" class="primary">去分工台</button>
              </div>
              <div id="wb-run" hidden>
                <section class="brief" id="brief">
                  <div class="brief-top">
                    <div class="brief-eyebrow"><span id="brief-index"></span><span class="dot-sep"></span><span id="brief-time"></span></div>
                    <span class="state big" id="brief-state"><i></i><span></span></span>
                  </div>
                  <p class="brief-goal" id="brief-goal"></p>
                  <div class="brief-meta">
                    <span class="brief-meta-item" id="brief-project"></span>
                    <span class="brief-meta-item" id="brief-approval"></span>
                    <span class="brief-meta-item" id="brief-elapsed"></span>
                  </div>
                  <div class="brief-foot">
                    <div class="brief-progress" aria-hidden="true"><i id="brief-bar"></i></div>
                    <div class="batch" role="group" aria-label="整批任务控制">
                      <button type="button" id="pause-all" class="sm"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>全部暂停</button>
                      <button type="button" id="resume-all" class="sm"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="m8 5 11 7-11 7z"/></svg>全部继续</button>
                      <button type="button" id="cancel-all" class="sm danger"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="m9 9 6 6m0-6-6 6"/></svg>全部取消</button>
                      <span class="batch-sep" aria-hidden="true"></span>
                      <button type="button" id="remove-run" class="sm danger"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13M10 11v5m4-5v5"/></svg><span id="remove-run-text">移除现场</span></button>
                    </div>
                  </div>
                </section>
                <div class="wb-notice" id="wb-notice" hidden></div>
                <section class="orchestration" id="orchestration" hidden>
                  <div class="orch-head">
                    <div>
                      <span class="orch-kicker">总控交付岗</span>
                      <strong id="orch-title"></strong>
                    </div>
                    <span class="orch-stage" id="orch-stage"></span>
                  </div>
                  <p class="orch-summary" id="orch-summary"></p>
                  <p class="orch-plan" id="orch-plan"></p>
                  <div class="orch-actions">
                    <button type="button" id="orch-open" class="primary" hidden></button>
                    <button type="button" id="orch-copy" hidden>复制使用说明</button>
                  </div>
                  <details class="orch-report" id="orch-report" hidden>
                    <summary>查看总控最终交付说明</summary>
                    <div id="orch-report-text"></div>
                  </details>
                </section>
                <div class="team-live" id="team-live"></div>
              </div>
            </section>
          </div>
          <div id="detailView" hidden>
            <section class="detail">
              <div class="detail-bar">
                <button type="button" id="detail-back" class="sm"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg>返回工作现场</button>
                <span class="detail-crumb">岗位工作详情</span>
              </div>
              <section class="detail-hero" id="detail-hero">
                <div class="detail-person">
                  <div class="detail-avatar mc-avatar" id="detail-avatar"></div>
                  <div class="detail-who">
                    <div class="detail-title"><h2 id="detail-role"></h2><span class="state" id="detail-state"><i></i><span></span></span></div>
                    <p class="detail-model-line" id="detail-model"></p>
                    <p class="detail-duty" id="detail-duty"></p>
                  </div>
                </div>
                <div class="detail-actions">
                  <button type="button" id="detail-external" class="btn-link">在 Codex 中打开 ↗</button>
                  <button type="button" id="detail-pause" class="sm">暂停</button>
                  <button type="button" id="detail-resume" class="sm accent">继续</button>
                  <button type="button" id="detail-cancel" class="sm danger">取消</button>
                </div>
              </section>
              <div class="detail-live">
                <div class="detail-now">
                  <span class="now-ico" id="detail-now-icon"></span>
                  <span class="detail-now-text" id="detail-now-text"></span>
                  <span class="now-dots" id="detail-now-dots"><i></i><i></i><i></i></span>
                </div>
                <div class="detail-facts">
                  <span class="detail-fact" id="detail-elapsed"></span>
                  <span class="detail-fact" id="detail-tools"></span>
                  <span class="detail-fact" id="detail-tokens"></span>
                  <span class="mc-approval detail-approval" id="detail-approval"><span class="now-ico"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5 20 6v6c0 5.4-3.6 8.5-8 10-4.4-1.5-8-4.6-8-10V6zM8.5 12l2.4 2.4 4.6-5"/></svg></span><span class="approval-text"></span></span>
                </div>
              </div>
              <section class="detail-panel">
                <div class="detail-panel-head">
                  <h3>工作轨迹</h3>
                  <span class="detail-count" id="detail-count"></span>
                  <span class="live-indicator active" id="detail-sync"><i></i><span>实时同步</span></span>
                </div>
                <div class="detail-feed" id="detail-feed" tabindex="0" aria-label="岗位工作轨迹"></div>
              </section>
            </section>
          </div>
        </main>`;
        const field = id => root.getElementById(id);
        const themeButtons = [...root.querySelectorAll('[data-style]')];
        function setAppearance(style) {
          const previous = {space:'neon', pearl:'candy', gold:'pixel'};
          const theme = studioThemes.find(item => item.id === style || item.id === previous[style]) || studioThemes[0];
          if (host.dataset.theme === theme.id) return;
          host.dataset.theme = theme.id;
          field('emblem').innerHTML = studioEmblem(theme);
          field('scenery').innerHTML = theme.scene();
          for (const button of themeButtons) button.setAttribute('aria-pressed',String(button.dataset.style === theme.id));
        }
        setAppearance(ctx.storage.get('appearance',studioThemes[0].id));
        for (const button of themeButtons) button.onclick = () => {
          setAppearance(button.dataset.style);
          ctx.storage.set('appearance',button.dataset.style);
        };
        const pathSelector = field('project');
        const goal = field('goal');
        const approvalButtons = [...root.querySelectorAll('[data-approval]')];
        let choices = new Map();
        let approval = studioNormalizeApproval(ctx.storage.get('approval',{mode:'manual'}));
        let approvalTesting = false;
        let approvalTestResult = null;
        let hookSeenAt = 0;
        let current = '';
        let draft;
        let pending;
        let loading = false;
        let choosing = false;
        let paths = [];
        let selectedRunId = null;
        let activeTab = 'desk';
        let detail = null;
        let detailStick = true;
        let removeArmed = null;
        let deliveryBusy = false;
        const removing = new Set();
        const batchPending = new Set();
        const storageKey = () => 'project:' + studioPath(current);
        field('detail-feed').addEventListener('scroll', () => {
          const feed = field('detail-feed');
          detailStick = feed.scrollHeight - feed.scrollTop - feed.clientHeight < 80;
        });

        function notify(text,bad=false) {
          field('message').classList.toggle('bad',bad);
          field('message').textContent = text;
        }

        function approvalSnapshot() {
          if (approval.mode === 'model') {
            return {
              mode:'model', provider:approval.provider, model:approval.model, effort:approval.effort,
              name: choices.get(approval.model)?.name || studioModelLeaf(approval.model)
            };
          }
          return {mode:approval.mode, provider:'', model:'', effort:'', name:''};
        }

        function approvalIsValid() {
          if (approval.mode !== 'model') return true;
          return Boolean(approval.provider && approval.model) && studioSupports(choices,{provider:approval.provider,model:approval.model,effort:approval.effort});
        }

        function persistApproval() {
          ctx.storage.set('approval',{mode:approval.mode,provider:approval.provider,model:approval.model,effort:approval.effort});
        }

        function fillApprovalControls() {
          const providers = new Set(Array.from(choices.values(),item => item.provider));
          const providerSelector = field('approval-provider');
          providerSelector.replaceChildren(new Option('选择供应商',''));
          for (const label of providers) providerSelector.add(new Option(label,label));
          if (approval.provider && !providers.has(approval.provider)) providerSelector.add(new Option(approval.provider + '（不可用）',approval.provider));
          providerSelector.value = approval.provider;
          providerSelector.disabled = loading || busy || !choices.size;

          const modelSelector = field('approval-model');
          modelSelector.replaceChildren(new Option('选择模型',''));
          for (const item of choices.values()) {
            if (item.provider === approval.provider) modelSelector.add(new Option(item.name,item.id));
          }
          if (approval.model && choices.get(approval.model)?.provider !== approval.provider) {
            const stale = new Option(approval.model + '（不可用）',approval.model);
            stale.disabled = true;
            modelSelector.add(stale);
          }
          modelSelector.value = approval.model;
          modelSelector.title = approval.model || '';
          modelSelector.disabled = loading || busy || !providers.has(approval.provider);

          const effortSelector = field('approval-effort');
          const item = choices.get(approval.model);
          const levels = item?.efforts || [];
          const defaultLabel = item?.defaultEffort ? '默认 · ' + studioEffort(item.defaultEffort) : '默认';
          effortSelector.replaceChildren(new Option(defaultLabel,''));
          for (const level of levels) {
            const title = studioEffort(level);
            effortSelector.add(new Option(title === level ? level : title + ' · ' + level,level));
          }
          if (approval.effort && !levels.includes(approval.effort)) {
            const stale = new Option(studioEffort(approval.effort) + '（不可用）',approval.effort);
            stale.disabled = true;
            effortSelector.add(stale);
          }
          effortSelector.value = approval.effort;
          effortSelector.disabled = loading || busy || (!levels.length && !approval.effort);
          effortSelector.title = !item ? '请先选择审批模型' : !levels.length ? '该模型没有提供可选推理等级' : '审批模型的推理等级';
        }

        function renderApprovalTestResult() {
          const box = field('approval-test-result');
          const result = approvalTestResult;
          if (!box) return;
          if (!result || approval.mode !== 'model' || !approvalIsValid()) {
            box.hidden = true;
            delete box.dataset.state;
            box.replaceChildren();
            return;
          }
          const icons = {
            testing:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5" opacity=".28"/><path d="M20.5 12a8.5 8.5 0 0 0-8.5-8.5"/></svg>',
            ok:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m7.8 12.2 2.8 2.8 5.6-6"/></svg>',
            fail:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8.5 8.5 7 7m0-7-7 7"/></svg>'
          };
          const state = icons[result.state] ? result.state : 'fail';
          const icon = document.createElement('span');
          icon.className = 'atr-icon';
          icon.setAttribute('aria-hidden','true');
          icon.innerHTML = icons[state];
          const text = document.createElement('span');
          text.className = 'atr-text';
          const title = document.createElement('strong');
          title.textContent = result.title || '';
          const detail = document.createElement('span');
          detail.className = 'atr-detail';
          detail.textContent = result.detail || '';
          text.append(title, detail);
          box.hidden = false;
          box.dataset.state = state;
          box.replaceChildren(icon, text);
        }

        function renderApprovalUI() {
          for (const button of approvalButtons) {
            button.setAttribute('aria-pressed',String(button.dataset.approval === approval.mode));
            button.disabled = loading || busy;
          }
          const controls = field('approval-controls');
          controls.hidden = approval.mode !== 'model';
          const valid = approvalIsValid();
          const testButton = field('approval-test');
          testButton.disabled = approvalTesting || !valid || loading || busy;
          testButton.textContent = approvalTesting ? '测试中…' : '测试连接';
          const note = field('approval-note');
          let text = '';
          let bad = false;
          if (approval.mode === 'manual') {
            text = '使用 Codex 原生审批，在对应岗位的对话里逐条确认。';
          } else if (approval.mode === 'auto') {
            text = '跳过逐条确认直接执行，仍受当前沙箱与权限边界限制；建议只用于可信项目。';
          } else {
            const item = choices.get(approval.model);
            if (approval.provider && approval.model && item?.provider === approval.provider && valid) {
              text = '由 ' + approval.provider + ' / ' + item.name + ' 审阅每次权限请求：允许、拒绝，或转你人工确认。';
              if (hookSeenAt) text += ' 审批钩子已运行。';
              else text += ' 首次使用需在 Codex 设置 → 编码 → Hooks 中信任「Codex++ 拓展钩子」一次。';
            } else {
              text = '选择审批模型与推理等级；模型会判断允许、拒绝，或转人工确认。';
              if (approval.provider && approval.model) bad = true;
            }
          }
          note.textContent = text;
          note.classList.toggle('bad',bad);
          fillApprovalControls();
          renderApprovalTestResult();
        }

        for (const button of approvalButtons) button.onclick = () => {
          if (busy || loading) return;
          approval.mode = button.dataset.approval;
          approvalTestResult = null;
          persistApproval();
          renderApprovalUI();
        };
        field('approval-provider').onchange = event => {
          approval.provider = event.target.value;
          approval.model = '';
          approval.effort = '';
          approvalTestResult = null;
          persistApproval();
          renderApprovalUI();
        };
        field('approval-model').onchange = event => {
          approval.model = event.target.value;
          approval.effort = '';
          approvalTestResult = null;
          persistApproval();
          renderApprovalUI();
        };
        field('approval-effort').onchange = event => {
          approval.effort = event.target.value;
          approvalTestResult = null;
          persistApproval();
          renderApprovalUI();
        };
        function sameApprovalSelection(snapshot) {
          return approval.mode === 'model' && approval.provider === snapshot.provider && approval.model === snapshot.model && (approval.effort || '') === (snapshot.effort || '');
        }
        field('approval-test').onclick = async () => {
          if (approvalTesting || busy || loading || !approvalIsValid()) return;
          const snapshot = approvalSnapshot();
          const item = choices.get(snapshot.model);
          const modelName = item?.name || studioModelLeaf(snapshot.model) || snapshot.model;
          const effortLabel = studioEffort(snapshot.effort);
          const selection = snapshot.provider + ' / ' + modelName + (snapshot.effort ? ' · 推理 ' + effortLabel : '');
          const startedAt = Date.now();
          approvalTesting = true;
          approvalTestResult = {state:'testing', title:'正在测试连接…', detail:selection + '，最长等待 45 秒'};
          renderApprovalUI();
          let timer;
          try {
            const reply = await Promise.race([
              ctx.llm.complete({
                model:snapshot.model,
                ...(snapshot.effort ? {reasoningEffort:snapshot.effort} : {}),
                maxOutputTokens:300,
                instructions:'你是审批模型连接测试。只回复“收到”两个字，不要解释。',
                input:'请回复：收到'
              }),
              new Promise((_,reject) => { timer = setTimeout(() => reject(Error('等待模型响应超时（45 秒）')),45000); })
            ]);
            if (!reply || typeof reply.text !== 'string' || !reply.text.trim()) throw Error('模型没有返回文本');
            const elapsed = Math.max(0, Date.now() - startedAt);
            const duration = elapsed < 1000 ? elapsed + ' 毫秒' : (elapsed / 1000).toFixed(1) + ' 秒';
            const replyText = studioClip(reply.text.replace(/\s+/g,' ').trim(), 24);
            approvalTestResult = sameApprovalSelection(snapshot) ? {
              state:'ok',
              title:'连接成功',
              detail:selection + ' · 返回「' + replyText + '」· 用时 ' + duration
            } : null;
            notify('审批模型连接正常：' + snapshot.provider + ' / ' + modelName + '（推理 ' + studioEffort(snapshot.effort) + '），返回「' + replyText + '」。');
          } catch (error) {
            const reason = studioClip(String(error?.message || error || '未知错误').trim() || '未知错误', 220);
            approvalTestResult = sameApprovalSelection(snapshot) ? {
              state:'fail',
              title:'连接失败',
              detail:reason + '。请检查供应商配置、账号额度或换一个模型后重试。'
            } : null;
            notify('审批模型连接测试失败：' + reason,true);
          } finally {
            if (timer) clearTimeout(timer);
            approvalTesting = false;
            if (host.isConnected) renderApprovalUI();
          }
        };

        function summary() {
          const count = draft?.members?.filter(member => member.selected).length || 0;
          field('count').textContent = count + ' / ' + (draft?.members.length || 0) + ' 已选';
          field('tip').textContent = '总控先拆单，再按依赖派工、收回成果、验收和返工';
          field('preview').querySelector('span').textContent = count ? '预览派工 (' + count + ')' : '预览派工';
          field('preview').disabled = busy || loading || choosing || !count || !current || !choices.size || Boolean(pending);
          field('save').disabled = busy || choosing || !current;
          field('add-path').disabled = choosing || busy || Boolean(pending);
          field('add-path').querySelector('span').textContent = choosing ? '选择中…' : '添加目录';
          pathSelector.disabled = choosing || busy || Boolean(pending);
          field('type-path').disabled = choosing || busy || Boolean(pending);
          field('use').disabled = choosing || busy;
          field('refresh').disabled = loading || busy || Boolean(pending);
          field('role-lib').disabled = !draft || busy;
          field('add').disabled = !draft || busy;
          field('template').disabled = !draft || busy;
          field('approval-box').classList.toggle('locked',busy || loading);
          renderLiveBadge();
        }

        function renderLiveBadge() {
          const runs = draft?.runs || [];
          let working = 0;
          let queued = 0;
          for (const run of runs) for (const task of run.tasks || []) {
            if (['working','starting','pausing'].includes(task.state)) working += 1;
            else if (task.state === 'queued') queued += 1;
          }
          const badge = field('live-count');
          const label = working ? working + ' 运行中' : queued ? queued + ' 排队' : '';
          badge.textContent = label;
          badge.hidden = !label;
        }

        function persistRunNow(run) {
          if (!run?.projectKey) return;
          const teamDraft = drafts.get(run.projectKey);
          if (!teamDraft) return;
          const timer = persistTimers.get(run.id);
          if (timer) { clearTimeout(timer); persistTimers.delete(run.id); }
          ctx.storage.set('runs:' + run.projectKey,teamDraft.runs.slice(0,12));
        }

        function schedulePersist(run) {
          if (!run?.projectKey) return;
          const key = run.projectKey;
          const existing = persistTimers.get(run.id);
          if (existing) clearTimeout(existing);
          const timer = setTimeout(() => {
            persistTimers.delete(run.id);
            const teamDraft = drafts.get(key);
            if (teamDraft) ctx.storage.set('runs:' + key,teamDraft.runs.slice(0,12));
          },320);
          persistTimers.set(run.id,timer);
        }

        function closeApproval(task) {
          if (task.approval?.mode !== 'model' || !task.sessionId || task.approvalClosed) return;
          task.approvalClosed = true;
          ctx.backend.call('unregisterSessions',{sessionIds:[task.sessionId]}).catch(() => {});
        }

        function afterTaskChange(task,persist = true) {
          if (task.approval?.mode === 'model') {
            if (['done','cancelled','error'].includes(task.state)) closeApproval(task);
            else if (studioTaskIsActive(task) || task.state === 'paused') task.approvalClosed = false;
          }
          if (persist) {
            const run = findRunForTask(task);
            if (run) schedulePersist(run);
          }
        }

        function findRunForTask(task) {
          for (const teamDraft of drafts.values()) {
            for (const run of teamDraft.runs || []) {
              if ((run.tasks || []).includes(task)) return run;
            }
          }
          return null;
        }

        function migrateLegacy(list) {
          const records = (Array.isArray(list) ? list : []).filter(record => record && record.role)
            .sort((left,right) => (Number(left.time) || 0) - (Number(right.time) || 0));
          if (!records.length) return [];
          const time = Number(records[0].time) || Date.now();
          const approval = studioNormalizeApproval(records[0].approval || {mode:'manual'});
          return [{
            id:'legacy-' + time, legacy:true, time, cwd:'', template:'早期派工',
            goal:'旧版派工记录（来自上一版工作室；若原会话已删除，会自动归档不再显示）',
            approval, dispatchComplete:true,
            tasks:records.map(record => {
              const at = Number(record.time) || time;
              const state = record.error ? 'error' : record.status === '已结束' ? 'done' : record.status === '已中断' ? 'paused' : record.id ? 'working' : 'error';
              return {
                id:studioNewId('task-'), role:record.role, duty:'', provider:record.provider || '', model:record.model || '', effort:record.effort || '',
                approval, state, sessionId:record.id || '', turnId:record.turn || '', startedAt:at, endedAt:state === 'done' || state === 'error' ? at : 0,
                updatedAt:at, seq:0, toolCount:0, tokens:0,
                activity:{kind:record.error ? 'error' : state === 'done' ? 'done' : 'think', text:record.error || (state === 'done' ? '历史任务已完成' : '同步历史会话…'), at},
                error:record.error || '', approvals:[]
              };
            })
          }];
        }

        function normalizeRuns(list,key) {
          if (!Array.isArray(list)) return [];
          return list.filter(run => run && Array.isArray(run.tasks)).map(run => {
            run.projectKey = key;
            run.approval = studioNormalizeApproval(run.approval || {mode:'manual'});
            run.tasks = run.tasks.filter(task => task && task.id).map(task => {
              task.approval = studioNormalizeApproval(task.approval || run.approval);
              task.approvals = Array.isArray(task.approvals) ? task.approvals : [];
              task.fullMessage = typeof task.fullMessage === 'string' ? task.fullMessage : '';
              task.acceptance = Array.isArray(task.acceptance) ? task.acceptance : [];
              task.dependsOn = Array.isArray(task.dependsOn) ? task.dependsOn : [];
              task.round = Math.max(1,Number(task.round) || 1);
              if (!task.activity) task.activity = {kind:'think',text:'',at:task.updatedAt || Date.now()};
              return task;
            });
            if (run.orchestrated) {
              run.phase = ['planning','dispatching','reviewing','blocked','done','error','cancelled'].includes(run.phase) ? run.phase : 'planning';
              run.round = Math.max(1,Number(run.round) || 1);
              run.protocolRetries = Math.max(0,Number(run.protocolRetries) || 0);
              run.team = Array.isArray(run.team) ? run.team.filter(member => member && member.name && !studioMemberIsCoordinator(member)) : [];
              run.summary = typeof run.summary === 'string' ? run.summary : '';
              run.finalReport = typeof run.finalReport === 'string' ? run.finalReport : '';
              run.delivery = run.delivery && typeof run.delivery === 'object' ? run.delivery : null;
              const coordinator = run.tasks.find(task => task.coordinator || studioMemberIsCoordinator(task));
              if (coordinator) {
                coordinator.coordinator = true;
                run.coordinatorId = coordinator.id;
              }
            }
            return run;
          });
        }

        function defaultRun(runs) {
          return runs.find(run => run.tasks.some(task => ['working','starting','queued','pausing','paused'].includes(task.state))) || runs[0] || null;
        }

        function visibleRuns() {
          return (draft?.runs || []).filter(run => !run.legacyUnavailable);
        }

        function currentRun() {
          return visibleRuns().find(run => run.id === selectedRunId) || null;
        }

        function switchProject(path) {
          current = path;
          if (!paths.includes(path)) paths.unshift(path);
          pathSelector.replaceChildren(...paths.map(folder => new Option(folder,folder)));
          pathSelector.value = path;
          pathSelector.title = current;
          const key = storageKey();
          if (!drafts.has(key)) {
            const saved = ctx.storage.get(key,{});
            const template = Object.hasOwn(studioTemplates,saved.template) ? saved.template : '通用开发';
            let runs = ctx.storage.get('runs:' + key,null);
            if (!Array.isArray(runs)) runs = migrateLegacy(ctx.storage.get('jobs:' + key,[]));
            runs = normalizeRuns(runs,key);
            for (const run of runs) {
              if (run.dispatchComplete === false) {
                for (const task of run.tasks) {
                  if (task.state === 'queued' || (task.state === 'starting' && !task.sessionId)) {
                    task.state = 'cancelled';
                    task.cancelled = true;
                    task.cancelledAt = Date.now();
                    task.endedAt = Date.now();
                    task.activity = {kind:'cancel',text:'上次派发被中断，任务未启动',at:Date.now()};
                  }
                }
                run.dispatchComplete = true;
              }
            }
            drafts.set(key,{key,template,teams:{[template]:loadTeam(template)},goals:{},runs});
          }
          draft = drafts.get(key);
          draft.members = draft.teams[draft.template];
          pending = null;
          review(null);
          field('template').value = draft.template;
          goal.value = draft.goals[draft.template] || '';
          selectedRunId = defaultRun(draft.runs)?.id || null;
          notify('');
          rows();
          renderWorkbench({full:true});
          renderApprovalUI();
          pollLive();
          pollApprovals();
        }

        function rows() {
          const holder = field('rows');
          holder.replaceChildren();
          if (draft) goal.placeholder = studioTemplates[draft.template].example;
          const providers = new Set(Array.from(choices.values(), item => item.provider));
          for (const [index,member] of (draft?.members || []).entries()) {
            const isCoordinator = studioMemberIsCoordinator(member);
            const row = document.createElement('div');
            row.className = 'grid' + (isCoordinator ? ' coordinator-row' : '');
            row.innerHTML = '<div class="role-name">' + studioMark(index,draft.template) +
              '<input maxlength="30" placeholder="岗位名"></div>' +
              '<div class="settings"><label><span>供应商</span><select></select></label><label><span>模型</span><select></select></label><label><span>推理等级</span><select></select></label></div>' +
              '<label class="participate"><input type="checkbox"><span>参与</span></label><button class="remove">×</button>' +
              '<textarea rows="1" class="duty" placeholder="填写本岗职责与任务范围"></textarea>';
            const [name,provider,model,effort,check,remove,duty] = row.querySelectorAll('input,select,textarea,button');
            if (isCoordinator) {
              member.coordinator = true;
              member.name = studioCoordinatorRole[0];
              member.duty = studioCoordinatorRole[1];
              member.selected = true;
              name.readOnly = true;
              duty.readOnly = true;
              check.disabled = true;
              remove.hidden = true;
              name.title = '总控交付岗是本次升级的固定岗位';
              duty.title = member.duty;
            }
            [check,name,provider,model,effort,duty,remove].forEach((control,position) => {
              control.setAttribute('aria-label','岗位 ' + (index+1) + ' ' + ['参与','名称','供应商','模型','推理等级','职责','移除'][position]);
            });
            const sync = () => {
              row.classList.toggle('active',member.selected);
              check.checked = member.selected;
              summary();
            };
            name.value = member.name;
            name.oninput = () => {member.name = name.value};
            duty.value = member.duty;
            duty.title = duty.value;
            duty.oninput = () => {member.duty = duty.value; duty.title = duty.value};
            check.onchange = () => {member.selected = check.checked;sync()};
            provider.add(new Option('选择供应商',''));
            for (const label of providers) provider.add(new Option(label,label));
            if (member.provider && !providers.has(member.provider)) provider.add(new Option(member.provider + '（不可用）',member.provider));
            provider.value = member.provider;
            function fillEfforts() {
              const item = choices.get(member.model);
              const levels = item?.efforts || [];
              const defaultLabel = item?.defaultEffort ? '默认 · ' + studioEffort(item.defaultEffort) : '默认';
              effort.replaceChildren(new Option(defaultLabel,''));
              for (const level of levels) {
                const title = studioEffort(level);
                effort.add(new Option(title === level ? level : title + ' · ' + level,level));
              }
              if (member.effort && !levels.includes(member.effort)) {
                const stale = new Option(studioEffort(member.effort) + '（不可用）',member.effort);
                stale.disabled = true;
                effort.add(stale);
              }
              effort.value = member.effort || '';
              effort.disabled = !levels.length && !member.effort;
              effort.title = !item ? '请先选择模型' : !levels.length ? '该模型没有提供可选推理等级' : '本岗位的推理等级';
            }
            effort.onchange = () => {member.effort = effort.value; member.selected = true; sync()};
            function fillModels() {
              model.replaceChildren(new Option('选择模型',''));
              for (const item of choices.values()) {
                if (item.provider === member.provider) model.add(new Option(item.name,item.id));
              }
              if (member.model && choices.get(member.model)?.provider !== member.provider) {
                const stale = new Option(member.model + '（不可用）',member.model);
                stale.disabled = true;
                model.add(stale);
              }
              model.value = member.model;
              model.title = member.model;
              model.disabled = !providers.has(member.provider);
              fillEfforts();
            }
            fillModels();
            provider.onchange = () => {
              member.provider = provider.value;
              member.model = '';
              member.effort = '';
              member.selected = isCoordinator;
              fillModels();
              sync();
            };
            model.onchange = () => {
              member.model = model.value;
              member.effort = '';
              fillEfforts();
              member.selected = Boolean(member.model);
              model.title = model.value;
              sync();
            };
            if (!isCoordinator) {
              remove.onclick = () => {draft.members.splice(index,1);rows()};
              remove.title = '移除岗位';
            }
            holder.append(row);
            sync();
          }
          renderRoleLibrary();
          summary();
        }
        function loadTeam(template) {
          const team = ctx.storage.get(storageKey(),{})[template];
          const members = Array.isArray(team) ? team.map(member => ({...member,selected:false})) : studioPreset(template);
          const index = members.findIndex(studioMemberIsCoordinator);
          if (index < 0) members.unshift(studioCoordinatorMember());
          else {
            const [coordinator] = members.splice(index,1);
            members.unshift({
              ...studioCoordinatorMember(),
              provider:coordinator.provider || '',
              model:coordinator.model || '',
              effort:coordinator.effort || '',
              selected:false
            });
          }
          return members;
        }
        function missingRecommended() {
          if (!draft) return [];
          const existing = new Set((draft.members || []).map(member => String(member.name || '').trim()).filter(Boolean));
          return studioTemplateRoles(draft.template).filter(([name]) => !existing.has(name));
        }
        function renderRoleLibrary() {
          if (!draft) {
            field('role-library').hidden = true;
            field('role-count').hidden = true;
            return;
          }
          const missing = missingRecommended();
          const badge = field('role-count');
          badge.hidden = !missing.length;
          badge.textContent = missing.length ? '缺 ' + missing.length : '';
          const panel = field('role-library');
          const present = new Set((draft.members || []).map(member => String(member.name || '').trim()).filter(Boolean));
          panel.innerHTML = '<div class="rl-head"><div><strong></strong><p></p></div><button type="button" id="restore-all" class="sm"></button></div><div class="rl-list" id="rl-list"></div>';
          panel.querySelector('.rl-head strong').textContent = '系统推荐 · ' + draft.template;
          panel.querySelector('.rl-head p').textContent = '内置模板推荐的岗位配置。补回时不会改动现有成员的供应商、模型、推理等级和职责。';
          const restoreAll = panel.querySelector('#restore-all');
          restoreAll.disabled = !missing.length || busy;
          restoreAll.textContent = missing.length ? '一键恢复 ' + missing.length + ' 个岗位' : '推荐岗位齐全';
          restoreAll.onclick = event => { event.stopPropagation(); restoreRecommended(); };
          const list = panel.querySelector('#rl-list');
          for (const [index,[name,duty]] of studioTemplateRoles(draft.template).entries()) {
            const item = document.createElement('div');
            const kept = present.has(name);
            item.className = 'rl-item' + (kept ? ' kept' : '');
            item.innerHTML = studioMark(index,draft.template) + '<div class="rl-info"><strong></strong><p></p></div>';
            item.querySelector('strong').textContent = name;
            item.querySelector('p').textContent = duty;
            item.querySelector('p').title = duty;
            if (kept) {
              const label = document.createElement('span');
              label.className = 'rl-kept';
              label.textContent = '已在团队';
              item.append(label);
            } else {
              const button = document.createElement('button');
              button.type = 'button';
              button.className = 'rl-add';
              button.textContent = '恢复';
              button.title = '恢复系统推荐的「' + name + '」岗位';
              button.disabled = busy;
              button.onclick = () => restoreRecommended(index);
              item.append(button);
            }
            list.append(item);
          }
          field('role-lib').setAttribute('aria-expanded',String(!panel.hidden));
        }
        function restoreRecommended(index = null) {
          if (!draft || busy) return;
          const present = new Set((draft.members || []).map(member => String(member.name || '').trim()).filter(Boolean));
          const roles = studioTemplateRoles(draft.template);
          const picked = index == null ? roles.map((role,position) => ({role,position})) : [{role:roles[index],position:index}];
          const targets = picked.filter(({role}) => role && !present.has(role[0]));
          if (!targets.length) { renderRoleLibrary(); return; }
          for (const {role} of targets) {
            const [name,duty] = role;
            draft.members.push(name === studioCoordinatorRole[0] ? studioCoordinatorMember() : studioMember(name,duty));
          }
          rows();
          notify('已恢复 ' + targets.length + ' 个系统推荐岗位：' + targets.map(({role}) => role[0]).join('、') + '。现有岗位的设置保持不变。');
        }
        const groups = new Map();
        for (const [label,template] of Object.entries(studioTemplates)) {
          if (!groups.has(template.group)) {
            const group = document.createElement('optgroup');
            group.label = template.group;
            groups.set(template.group,group);
            field('template').append(group);
          }
          groups.get(template.group).append(new Option(label,label));
        }
        field('template').onchange = event => {
          if (!draft || busy) return;
          const template = event.target.value;
          draft.template = template;
          draft.teams[template] ??= loadTeam(template);
          draft.members = draft.teams[template];
          goal.value = draft.goals[template] || '';
          notify('');
          rows();
        };
        field('add').onclick = () => {
          if (!draft || busy) return;
          draft.members.push(studioMember());
          rows();
          field('rows').lastElementChild.querySelector('.role-name input').focus();
        };
        field('role-lib').onclick = () => {
          if (!draft || busy) return;
          const panel = field('role-library');
          panel.hidden = !panel.hidden;
          if (!panel.hidden) renderRoleLibrary();
          field('role-lib').setAttribute('aria-expanded',String(!panel.hidden));
        };
        function usePath(path) {
          if (busy) return;
          if (!studioLocal(path)) return notify('请使用本机绝对路径，例如 D:\\Projects\\demo。',true);
          switchProject(paths.find(value=>studioPath(value)===studioPath(path)) || path);
          ctx.storage.set('paths',[current,...ctx.storage.get('paths',[]).filter(value=>studioPath(value)!==studioPath(current))].slice(0,50));
          field('manual').hidden = true;
        }
        field('add-path').onclick = async () => {
          if (choosing || busy) return;
          choosing = true;
          summary();
          notify('');
          try {
            const path = await studioPickFolder(ctx,current);
            if (host.isConnected && path) usePath(path);
          } catch (error) {
            field('manual').hidden = false;
            notify('选择目录失败，可手动输入。' + error.message,true);
          } finally {
            choosing = false;
            summary();
          }
        };
        field('type-path').onclick = () => {
          if (busy) return;
          field('manual').hidden = !field('manual').hidden;
          if (!field('manual').hidden) field('path').focus();
        };
        field('use').onclick = () => usePath(field('path').value.trim().replace(/^"|"$/g,'').replace(/\//g,'\\'));
        field('path').onkeydown = event => {
          if (event.key === 'Enter' && !event.isComposing) field('use').click();
        };
        pathSelector.onchange = () => {if (!busy && !pending) switchProject(pathSelector.value);};
        goal.oninput = () => {if(draft) draft.goals[draft.template] = goal.value};

        async function refresh() {
          if (loading || pending || busy) return;
          loading = true;
          summary();
          renderApprovalUI();
          try {
            choices = await studioModels(ctx);
            if (!host.isConnected) return;
            const count = new Set(Array.from(choices.values(),item=>item.provider)).size;
            field('catalog').textContent = count + ' 个来源  ·  ' + choices.size + ' 个模型选项';
            notify('');
          } catch (error) {
            choices.clear();
            field('catalog').textContent = '模型目录不可用';
            notify(error.message,true);
          } finally {
            loading = false;
            if (host.isConnected) {
              rows();
              renderApprovalUI();
            }
          }
        }
        field('refresh').onclick = refresh;
        field('save').onclick = () => {
          if (!draft || busy) return;
          if (!draft.members.length || draft.members.some(member=>!member.name.trim())) return notify('请为每个岗位填写名称。',true);
          const saved = ctx.storage.get(storageKey(),{});
          saved.template = draft.template;
          if (draft.members.some(member=>member.model && !studioSupports(choices,member))) return notify('请更新不可用的模型或推理等级后再保存。',true);
          saved[draft.template] = draft.members.map(({name,provider,model,duty,effort,coordinator})=>({
            name,provider,model,duty,effort:effort||'',coordinator:Boolean(coordinator)
          }));
          ctx.storage.set(storageKey(),saved);
          ctx.storage.set('paths',[current,...ctx.storage.get('paths',[]).filter(path=>path!==current)].slice(0,50));
          notify('已保存本项目的「' + draft.template + '」分工，未发送任务。审批策略已自动保存为「' + studioApprovalLabel(approvalSnapshot()) + '」。');
        };
        function review(plan) {
          pending = plan;
          field('review').hidden = !plan;
          field('editor').hidden = Boolean(plan);
          summary();
        }

        field('preview').onclick = () => {
          if (!draft || busy) return;
          const selected = draft.members.filter(member => member.selected)
            .sort((left,right) => Number(studioMemberIsCoordinator(right)) - Number(studioMemberIsCoordinator(left)));
          if (!goal.value.trim()) {goal.focus();return notify('请填写本次任务。',true)}
          if (!selected.some(studioMemberIsCoordinator)) return notify('本次任务必须包含「' + studioCoordinatorRole[0] + '」岗位，请回到分工台为它选择模型。',true);
          if (selected.length < 2) return notify('请同时选择总控交付岗和至少一个专业岗位。',true);
          for (const member of selected) {
            if (!member.name.trim() || !member.duty.trim()) return notify('每个参与岗位都需要名称和职责。',true);
            if (!studioSupports(choices,member)) return notify('请为「' + member.name + '」选择可用模型和推理等级。',true);
          }
          if (new Set(selected.map(member=>member.name.trim())).size !== selected.length) return notify('请用不同的岗位名区分本次任务。',true);
          if (approval.mode === 'model' && !approvalIsValid()) {
            renderApprovalUI();
            return notify('请为「模型审阅」选择可用的审批模型和推理等级。',true);
          }
          const plan = {cwd:current, template:draft.template, members:selected.map(member=>({...member})), goal:goal.value.trim(), approval:approvalSnapshot()};
          const preview = field('plan');
          preview.replaceChildren();
          const brief = document.createElement('div');
          brief.className = 'plan-brief';
          const title = document.createElement('strong');
          title.textContent = plan.template + '  /  ' + current;
          const body = document.createElement('p');
          body.textContent = plan.goal;
          brief.append(title,body);
          preview.append(brief);
          for (const member of plan.members) {
            const entry = document.createElement('div');
            entry.className = 'plan-item';
            entry.innerHTML = '<div class="plan-head">' + studioModelAvatar(member.model,member.provider,34) + '<div><strong></strong><p></p></div></div>';
            entry.querySelector('strong').textContent = member.name + ' · ' + member.provider + ' / ' + member.model + ' · 推理 ' + studioEffort(member.effort);
            entry.querySelector('p').textContent = member.duty;
            preview.append(entry);
          }
          field('review-approval').textContent = '审批策略：' + studioApprovalLabel(plan.approval) + (approval.mode === 'model' ? '（权限请求先由该模型审阅；首次需要在 Codex 设置 → 编码 → Hooks 中信任「Codex++ 拓展钩子」）' : '');
          field('send').textContent = '交给总控分析并派单';
          notify('');
          review(plan);
        };
        field('back').onclick = () => {if (!busy) {notify('');review(null)}};
        field('copy').onclick = async () => {
          if (!pending || busy) return;
          const lines = pending.members.map(member => '- ' + member.name + ' → ' + member.provider + ' / ' + member.model + '，推理等级：' + (member.effort || '默认') + '，职责：' + member.duty);
          const request = ['工作室，请由总控交付岗分析请求并拆单，按依赖交给下列专业岗位；各岗把成果交回总控，核验、返工并给出可直接启动或使用的最终入口。不要更改长期分工。',
            '项目：' + pending.cwd, '模板：' + pending.template, '目标：' + pending.goal, ...lines].join('\n');
          try {
            await navigator.clipboard.writeText(request);
            notify('已复制，尚未派发。粘贴到 Codex 对话中发送，或在此直接派发，二选一即可。');
          } catch {notify('无法访问剪贴板，可直接确认派发。',true)}
        };

        function makeTaskRecord(member,run,now = Date.now(),extra = {}) {
          return {
            id:studioNewId('task-'), role:member.name, duty:member.duty, provider:member.provider, model:member.model,
            effort:member.effort || '', approval:{...run.approval}, state:'queued', sessionId:'', turnId:'',
            startedAt:0, endedAt:0, updatedAt:now, seq:0, toolCount:0, tokens:0,
            activity:{kind:'think',text:'等待派工分析…',at:now}, error:'', approvals:[],
            fullMessage:'', lastMessage:'', assignment:'', acceptance:[], dependsOn:[],
            round:Math.max(1,Number(extra.round) || 1), coordinator:Boolean(extra.coordinator),
            goal:run.goal, template:run.template, peers:(run.team || []).map(worker => worker.name)
          };
        }

        function createRun(plan) {
          const now = Date.now();
          const workers = plan.members.filter(member => !studioMemberIsCoordinator(member))
            .map(({name,duty,provider,model,effort}) => ({name,duty,provider,model,effort:effort || ''}));
          const coordinator = plan.members.find(studioMemberIsCoordinator);
          if (!coordinator || !workers.length) throw Error('总控交付流程需要总控交付岗和至少一个专业岗位。');
          const run = {
            id:studioNewId('run-'), projectKey:storageKey(), time:now, cwd:plan.cwd, template:plan.template, goal:plan.goal,
            approval:{...plan.approval}, dispatchComplete:false,
            orchestrated:true, phase:'planning', round:1, protocolRetries:0, summary:'总控正在分析修改请求并拆单。',
            team:workers, coordinatorId:'', delivery:null, finalReport:'', tasks:[]
          };
          const task = makeTaskRecord(coordinator,run,now,{coordinator:true,round:1});
          task.activity = {kind:'think',text:'等待总控分析请求…',at:now};
          run.coordinatorId = task.id;
          run.tasks = [task];
          return run;
        }

        function assignWorker(run,assignment,round = run.round) {
          const member = run.team.find(worker => worker.name === assignment.role);
          if (!member) throw Error('本次团队中没有可派发的专业岗位：' + assignment.role);
          let task = run.tasks.find(item => !item.coordinator && item.role === assignment.role);
          const now = Date.now();
          if (!task) {
            task = makeTaskRecord(member,run,now,{round});
            run.tasks.push(task);
          } else if (Number(task.round || 1) !== Number(round)) {
            const stopped = Boolean(task.userCancelled);
            task.round = round;
            task.state = stopped ? 'cancelled' : 'queued';
            task.turnId = '';
            task.fullMessage = '';
            task.lastMessage = '';
            task.error = '';
            task.note = '';
            task.pauseRequested = false;
            task.cancelRequested = false;
            task.cancelled = stopped;
            task.userCancelled = stopped;
            if (!stopped) delete task.cancelledAt;
            task.endedAt = stopped ? (task.cancelledAt || now) : 0;
            task.startedAt = stopped ? task.startedAt : 0;
            delete task.durationMs;
            task.updatedAt = now;
            task.activity = stopped
              ? {kind:'cancel',text:'你已取消这个岗位，不会自动重新启动',at:now}
              : {kind:'think',text:'等待总控第 ' + round + ' 轮派工…',at:now};
          }
          task.assignment = assignment.task;
          task.acceptance = Array.isArray(assignment.acceptance) ? [...assignment.acceptance] : [];
          task.dependsOn = Array.isArray(assignment.dependsOn) ? [...assignment.dependsOn] : [];
          task.round = round;
          return task;
        }

        async function registerApproval(task, run) {
          if (task.approval?.mode !== 'model' || !task.sessionId) return;
          try {
            await ctx.backend.call('registerSessions',{tasks:[{
              sessionId:task.sessionId, mode:task.approval.mode, model:task.approval.model, effort:task.approval.effort,
              role:task.role, goal:run.goal, cwd:run.cwd, runId:run.id
            }]});
            task.approvalClosed = false;
            delete task.note;
          } catch {
            task.note = '审批策略未能登记，本次会保留人工确认。';
          }
        }

        function workerTaskPrompt(task,run) {
          const member = {name:task.role,duty:task.duty,provider:task.provider,model:task.model,effort:task.effort};
          const peers = (run.team || []).map(worker => worker.name);
          return studioPrompt(member,run.goal,peers,run.template,{
            task:task.assignment,
            acceptance:task.acceptance,
            rework:Number(task.round) > 1
          });
        }

        function initialTaskPrompt(task,run) {
          const member = {name:task.role,duty:task.duty,provider:task.provider,model:task.model,effort:task.effort};
          if (task.coordinator) return studioCoordinatorPlanPrompt(member,run.goal,run.team,run.template,1);
          if (task.assignment) return workerTaskPrompt(task,run);
          return '';
        }

        async function startTask(task, run, teamDraft, plan) {
          const now = Date.now();
          task.state = 'starting';
          task.updatedAt = now;
          task.startedAt = now;
          task.error = '';
          task.fullMessage = '';
          task.lastMessage = '';
          task.activity = {kind:'think',text:'启动对话中…',at:now};
          refreshWorkbench();
          schedulePersist(run);
          const member = {name:task.role,duty:task.duty,provider:task.provider,model:task.model,effort:task.effort};
          const peers = (run.tasks || []).filter(other => other !== task).map(other => other.role);
          let record;
          try {
            record = await studioSend(ctx,run.cwd,member,run.goal,peers,run.template,task.approval,async thread => {
              task.sessionId = thread.id;
              await registerApproval(task,run);
              refreshWorkbench();
            },initialTaskPrompt(task,run));
          } catch (error) {
            record = {role:task.role,provider:task.provider,model:task.model,time:Date.now(),error:error.message};
          }
          if (record.id) {
            task.sessionId = record.id;
            if (record.turn) task.turnId = record.turn;
          }
          if (record.error) {
            if (task.cancelRequested) {
              task.state = 'cancelled'; task.cancelled = true; task.cancelledAt = Date.now(); task.cancelRequested = false;
              task.endedAt = Date.now(); task.activity = {kind:'cancel',text:'已取消，不再继续',at:Date.now()};
            } else if (task.pauseRequested && task.sessionId) {
              task.state = 'paused'; task.pauseRequested = false; task.endedAt = Date.now();
              task.activity = {kind:'pause',text:'已暂停 · 等待继续',at:Date.now()};
            } else if (task.state !== 'cancelled' && task.state !== 'paused') {
              task.state = 'error'; task.error = record.error;
              task.activity = {kind:'error',text:record.error,at:Date.now()};
            }
            task.updatedAt = Date.now();
            afterTaskChange(task);
            schedulePersist(run);
            refreshWorkbench();
            return record;
          }
          task.startedAt = task.startedAt || record.time || Date.now();
          task.updatedAt = Date.now();
          if (task.cancelRequested) {
            task.activity = {kind:'cancel',text:'正在停止…',at:Date.now()};
            try { await ctx.sessions.interrupt(task.sessionId, task.turnId || ''); } catch {}
            if (!['done','error'].includes(task.state)) {
              task.state = 'cancelled'; task.cancelled = true; task.cancelledAt = Date.now(); task.cancelRequested = false;
              task.endedAt = Date.now(); task.activity = {kind:'cancel',text:'已取消，不再继续',at:Date.now()};
            }
          } else if (task.pauseRequested) {
            task.activity = {kind:'pause',text:'正在暂停…',at:Date.now()};
            try { await ctx.sessions.interrupt(task.sessionId, task.turnId || ''); } catch {}
            if (task.state === 'starting' || task.state === 'working') {
              task.state = 'paused'; task.pauseRequested = false; task.endedAt = Date.now();
              task.activity = {kind:'pause',text:'已暂停 · 等待继续',at:Date.now()};
            }
          } else if (task.state !== 'done' && task.state !== 'error') {
            task.state = 'working';
            task.activity = {kind:'think',text:'分析任务，准备开工…',at:Date.now()};
          }
          afterTaskChange(task);
          schedulePersist(run);
          refreshWorkbench();
          syncTask(task);
          return record;
        }

        async function continueTaskWithPrompt(task,run,prompt,{quiet = true} = {}) {
          if (!task?.sessionId) {
            const teamDraft = drafts.get(run.projectKey);
            return Boolean(teamDraft) && startTask(task,run,teamDraft,{goal:run.goal});
          }
          const now = Date.now();
          task.state = 'starting';
          task.updatedAt = now;
          task.startedAt = task.startedAt || now;
          task.endedAt = 0;
          task.durationMs = undefined;
          task.turnId = '';
          task.error = '';
          task.note = '';
          task.fullMessage = '';
          task.lastMessage = '';
          task.pauseRequested = false;
          task.cancelRequested = false;
          task.activity = {kind:'think',text:'总控继续派发这一轮任务…',at:now};
          refreshWorkbench();
          schedulePersist(run);
          try {
            if (task.approval?.mode === 'model') await registerApproval(task,run);
            const turn = await ctx.sessions.startTurn(task.sessionId,prompt,studioTurnOptions(run.cwd,task,task.approval));
            if (!turn?.id || turn.status === 'failed') throw Error('没有收到有效任务回执');
            task.turnId = turn.id;
            task.updatedAt = Date.now();
            if (task.cancelRequested) {
              try { await ctx.sessions.interrupt(task.sessionId,turn.id); } catch {}
              if (!['done','error'].includes(task.state)) {
                task.state = 'cancelled'; task.cancelled = true; task.cancelledAt = Date.now(); task.cancelRequested = false;
                task.endedAt = Date.now(); task.activity = {kind:'cancel',text:'已取消，不再继续',at:Date.now()};
              }
            } else if (task.pauseRequested) {
              try { await ctx.sessions.interrupt(task.sessionId,turn.id); } catch {}
              if (task.state === 'starting' || task.state === 'working') {
                task.state = 'paused'; task.pauseRequested = false; task.endedAt = Date.now();
                task.activity = {kind:'pause',text:'已暂停 · 等待继续',at:Date.now()};
              }
            } else {
              task.state = 'working';
              task.activity = {kind:'think',text:'读取交接材料并继续工作…',at:Date.now()};
            }
            afterTaskChange(task);
            persistRunNow(run);
            refreshWorkbench();
            syncTask(task);
            return task.state !== 'error';
          } catch (error) {
            if (task.cancelRequested) {
              task.state = 'cancelled'; task.cancelled = true; task.cancelRequested = false;
              task.endedAt = Date.now(); task.activity = {kind:'cancel',text:'已取消，不再继续',at:Date.now()};
            } else if (task.pauseRequested) {
              task.state = 'paused'; task.pauseRequested = false;
              task.endedAt = Date.now(); task.activity = {kind:'pause',text:'已暂停 · 等待继续',at:Date.now()};
            } else {
              task.state = 'error'; task.error = '继续本轮失败：' + String(error?.message || error || '未知错误');
              task.endedAt = Date.now(); task.activity = {kind:'error',text:task.error,at:Date.now()};
            }
            afterTaskChange(task);
            persistRunNow(run);
            refreshWorkbench();
            if (!quiet) notify('「' + task.role + '」' + task.error,true);
            return false;
          }
        }

        function orchestrationCoordinator(run) {
          return (run?.tasks || []).find(task => task.coordinator || task.id === run.coordinatorId) || null;
        }

        function orchestrationAttached(run) {
          const teamDraft = run?.projectKey && drafts.get(run.projectKey);
          return Boolean(teamDraft?.runs?.includes(run));
        }

        function orchestrationCurrent(run,phase,round = run?.round) {
          return orchestrationAttached(run)
            && run.phase === phase
            && Number(run.round || 1) === Number(round || 1);
        }

        function failOrchestration(run,message,report = '') {
          if (!run || run.phase === 'cancelled' || !orchestrationAttached(run)) return;
          const text = String(message || '总控交付流程异常');
          run.phase = 'error';
          run.summary = text;
          run.finalReport = String(report || text);
          run.updatedAt = Date.now();
          persistRunNow(run);
          if (host.isConnected) notify(text,true);
        }

        async function retryOrchestrationProtocol(run,coordinator,stage,error) {
          const phase = stage === 'planning' ? 'planning' : 'reviewing';
          const round = run.round;
          const message = String(error?.message || error || '总控回执未通过校验').slice(0,1200);
          if (Number(run.protocolRetries || 0) >= 2) {
            const report = stage === 'planning'
              ? '总控连续三次没有给出可执行的派工计划：' + message
              : '总控连续三次没有给出可执行的验收回执：' + message;
            failOrchestration(run,'总控回执连续未通过校验，流程已停止。',report);
            return false;
          }
          run.protocolRetries = Number(run.protocolRetries || 0) + 1;
          run.summary = '总控回执未通过校验，正在自行修正（' + run.protocolRetries + ' / 2）：' + message;
          persistRunNow(run);
          const pending = continueTaskWithPrompt(
            coordinator,
            run,
            studioCoordinatorCorrectionPrompt(stage,message),
            {quiet:true}
          );
          persistRunNow(run);
          await pending;
          if (!orchestrationCurrent(run,phase,round)) return true;
          if (coordinator.state === 'error') {
            failOrchestration(run,'总控无法修正回执：' + (coordinator.error || message));
          } else if (coordinator.state === 'cancelled') {
            run.phase = 'cancelled';
            run.summary = '总控岗位已取消。';
            run.finalReport = '本次总控交付已被用户停止。';
            run.updatedAt = Date.now();
            persistRunNow(run);
          }
          return true;
        }

        async function driveOrchestration(run) {
          if (!run || !orchestrationAttached(run)) return;
          const coordinator = orchestrationCoordinator(run);
          if (!coordinator) {
            failOrchestration(run,'这次派工缺少总控交付岗位记录，无法继续闭环。');
            return;
          }
          if (coordinator.state === 'error') {
            failOrchestration(run,'总控岗位执行失败：' + (coordinator.error || '模型没有返回有效结果'));
            return;
          }
          if (coordinator.state === 'cancelled') {
            run.phase = 'cancelled';
            run.summary = '总控岗位已取消。';
            run.finalReport = '本次总控交付已被用户停止。';
            run.updatedAt = Date.now();
            persistRunNow(run);
            return;
          }

          if (run.phase === 'planning') {
            if (coordinator.state !== 'done') return;
            const report = studioTaskReport(coordinator);
            let planned;
            try {
              planned = studioParseCoordinatorPlan(report,run.team);
            } catch (error) {
              await retryOrchestrationProtocol(run,coordinator,'planning',error);
              return;
            }
            if (planned.action === 'needs_user') {
              run.phase = 'blocked';
              run.summary = planned.summary;
              run.finalReport = '总控需要你补充信息后才能继续：\n' + planned.summary + '\n\n请补充完整后重新发起派工。';
              run.delivery = null;
              run.updatedAt = Date.now();
              persistRunNow(run);
              if (host.isConnected) notify('总控发现还缺少关键信息，已停在计划阶段；请查看阻塞说明后补充并重试。',true);
              return;
            }
            try {
              run.round = 1;
              for (const assignment of planned.assignments) assignWorker(run,assignment,1);
            } catch (error) {
              failOrchestration(run,'总控计划无法派发：' + (error.message || error));
              return;
            }
            run.phase = 'dispatching';
            run.protocolRetries = 0;
            run.summary = planned.summary;
            run.finalReport = '';
            run.updatedAt = Date.now();
            persistRunNow(run);
            if (host.isConnected) notify('总控已完成拆单，正在按依赖派给专业岗位。');
            return;
          }

          if (run.phase === 'dispatching') {
            let current = run.tasks.filter(task =>
              !task.coordinator && Number(task.round || 1) === Number(run.round || 1)
            );
            if (!current.length) {
              failOrchestration(run,'第 ' + run.round + ' 轮没有可执行的专业岗位任务。');
              return;
            }
            const stopped = current.find(task => task.userCancelled && task.state === 'cancelled');
            if (stopped && Number(run.round || 1) > 1) {
              run.phase = 'blocked';
              run.summary = '总控要求「' + stopped.role + '」返工，但这个岗位已被用户取消。';
              run.finalReport = '你已取消「' + stopped.role + '」；工作室不会在未经确认时自动重启它。\n\n返工任务：' +
                (stopped.assignment || '（无）') + '\n\n请重新发起派工，或只安排其他岗位继续处理。';
              run.updatedAt = Date.now();
              persistRunNow(run);
              if (host.isConnected) notify('返工需要已取消的岗位，流程已停下等待你的选择。',true);
              return;
            }

            let frontier;
            for (let pass = 0; pass <= current.length; pass += 1) {
              frontier = studioDependencyFrontier(run);
              if (!frontier.blocked.length) break;
              for (const item of frontier.blocked) {
                if (item.task.state !== 'queued') continue;
                const now = Date.now();
                item.task.state = 'error';
                item.task.cancelled = false;
                item.task.error = '上游依赖未完成：' + item.dependencies.join('、');
                item.task.endedAt = now;
                item.task.updatedAt = now;
                item.task.activity = {kind:'error',text:item.task.error,at:now};
                afterTaskChange(item.task);
              }
              persistRunNow(run);
            }
            frontier = studioDependencyFrontier(run);
            if (frontier.ready.length) {
              const dispatchRound = run.round;
              const launches = frontier.ready.map(task => continueTaskWithPrompt(
                task,
                run,
                workerTaskPrompt(task,run),
                {quiet:true}
              ));
              await Promise.allSettled(launches);
              if (!orchestrationCurrent(run,'dispatching',dispatchRound)) return;
            }

            current = run.tasks.filter(task =>
              !task.coordinator && Number(task.round || 1) === Number(run.round || 1)
            );
            if (current.some(task => !['done','error','cancelled'].includes(task.state))) return;
            if (!coordinator.sessionId) {
              failOrchestration(run,'总控会话不存在，无法收回本轮专业岗位成果。');
              return;
            }
            const receipts = current.map(task => ({
              role:task.role,
              status:studioTaskStateLabel(task.state),
              report:studioTaskReport(task),
              error:task.error || ''
            }));
            run.phase = 'reviewing';
            run.protocolRetries = 0;
            run.summary = '第 ' + run.round + ' 轮成果已收回，总控正在核验成品与启动入口。';
            run.finalReport = '';
            run.updatedAt = Date.now();
            const reviewTurn = continueTaskWithPrompt(
              coordinator,
              run,
              studioCoordinatorReviewPrompt(
                {name:coordinator.role,duty:coordinator.duty,provider:coordinator.provider,model:coordinator.model,effort:coordinator.effort},
                run.goal,
                run.template,
                run.round,
                receipts
              ),
              {quiet:true}
            );
            persistRunNow(run);
            await reviewTurn;
            if (!orchestrationAttached(run) || run.phase !== 'reviewing') return;
            if (coordinator.state === 'error') {
              failOrchestration(run,'总控无法开始验收：' + (coordinator.error || '继续会话失败'));
            }
            return;
          }

          if (run.phase === 'reviewing') {
            if (coordinator.state !== 'done') return;
            const report = studioTaskReport(coordinator);
            let reviewed;
            try {
              reviewed = studioParseCoordinatorReview(report,run.team,run.round);
            } catch (error) {
              await retryOrchestrationProtocol(run,coordinator,'reviewing',error);
              return;
            }

            if (reviewed.decision === 'accept') {
              const reviewRound = run.round;
              try {
                const validation = await ctx.backend.call('validateDelivery',{cwd:run.cwd,...reviewed.delivery});
                if (validation?.ok !== true) throw Error(validation?.message || '成品入口校验失败');
              } catch (error) {
                if (!orchestrationCurrent(run,'reviewing',reviewRound)) return;
                await retryOrchestrationProtocol(run,coordinator,'reviewing',Error(
                  '成品入口未通过实际校验：' + String(error?.message || error || '无法打开')
                ));
                return;
              }
              if (!orchestrationCurrent(run,'reviewing',reviewRound)) return;
              run.phase = 'done';
              run.protocolRetries = 0;
              run.summary = reviewed.summary;
              run.finalReport = reviewed.finalReport;
              run.delivery = {...reviewed.delivery};
              run.updatedAt = Date.now();
              persistRunNow(run);
              if (host.isConnected && run.id === selectedRunId) notify('总控已验收成品，现在可以直接打开或启动。');
              return;
            }

            if (reviewed.decision === 'blocked') {
              run.phase = 'blocked';
              run.protocolRetries = 0;
              run.summary = reviewed.summary;
              run.finalReport = reviewed.finalReport;
              run.delivery = null;
              run.updatedAt = Date.now();
              persistRunNow(run);
              if (host.isConnected) notify('总控无法完成本次交付，已说明需要你补充的条件。',true);
              return;
            }

            const stopped = reviewed.rework.find(item => {
              const task = run.tasks.find(entry => !entry.coordinator && entry.role === item.role);
              return Boolean(task?.userCancelled);
            });
            if (stopped) {
              run.phase = 'blocked';
              run.protocolRetries = 0;
              run.summary = '总控要求「' + stopped.role + '」返工，但这个岗位已被用户取消。';
              run.finalReport = '你已取消「' + stopped.role + '」；工作室不会在未经确认时自动重启它。\n\n' +
                '返工任务：' + stopped.task + '\n\n请重新发起派工，或只安排其他岗位继续处理。';
              run.delivery = null;
              run.updatedAt = Date.now();
              persistRunNow(run);
              if (host.isConnected) notify('返工需要已取消的岗位，流程已停下等待你的选择。',true);
              return;
            }

            const nextRound = Number(run.round || 1) + 1;
            try {
              run.round = nextRound;
              for (const assignment of reviewed.rework) assignWorker(run,assignment,nextRound);
            } catch (error) {
              failOrchestration(run,'总控返工单无法派发：' + (error.message || error));
              return;
            }
            run.phase = 'dispatching';
            run.protocolRetries = 0;
            run.summary = '总控验收发现缺口，已将具体问题退回对应岗位返工（第 ' + nextRound + ' 轮）。';
            run.finalReport = '';
            run.delivery = null;
            run.updatedAt = Date.now();
            persistRunNow(run);
            if (host.isConnected) notify('总控已退回返工，正在重新派给对应岗位。');
          }
        }

        async function driveOrchestrations() {
          if (!host.isConnected) return;
          const runs = [];
          for (const teamDraft of drafts.values()) {
            for (const run of teamDraft.runs || []) {
              if (run.orchestrated && ['planning','dispatching','reviewing'].includes(run.phase)) runs.push(run);
            }
          }
          await Promise.allSettled(runs.map(async run => {
            if (driving.has(run.id)) return;
            driving.add(run.id);
            try {
              await driveOrchestration(run);
            } catch (error) {
              failOrchestration(run,'总控流程内部异常：' + String(error?.message || error || '未知错误'));
            } finally {
              driving.delete(run.id);
              if (host.isConnected) scheduleWorkbench();
            }
          }));
        }

        field('send').onclick = async () => {
          if (busy || !pending || !draft) return;
          busy = true;
          field('send').disabled = field('back').disabled = field('copy').disabled = true;
          summary();
          renderApprovalUI();
          const plan = pending;
          const teamDraft = draft;
          let run = null;
          try {
            const live = await studioModels(ctx);
            if (plan.members.some(member=>!studioSupports(live,member))) {
              choices = live;
              rows();
              renderApprovalUI();
              throw Error('供应商、模型或推理等级已变化。没有派工，请重新选择。');
            }
            if (plan.approval.mode === 'model' && !studioSupports(live,{provider:plan.approval.provider,model:plan.approval.model,effort:plan.approval.effort})) {
              choices = live;
              rows();
              renderApprovalUI();
              throw Error('审批模型或推理等级已变化。没有派工，请重新选择。');
            }
            choices = live;
            if (plan.approval.mode === 'model') plan.approval.name = live.get(plan.approval.model)?.name || plan.approval.name || studioModelLeaf(plan.approval.model);
            run = createRun(plan);
            teamDraft.runs = [run,...(teamDraft.runs || [])].slice(0,12);
            run.projectKey = teamDraft.key || storageKey();
            persistRunNow(run);
            selectedRunId = run.id;
            setTab('live');
            renderWorkbench({full:true});
            for (const task of run.tasks) {
              if (ctx.disposed) break;
              if (task.state !== 'queued') continue;
              notify('正在派发给 ' + task.role + '…');
              await startTask(task, run, teamDraft, plan);
            }
            for (const task of run.tasks) {
              if (task.state === 'queued') {
                task.state = 'cancelled'; task.cancelled = true; task.cancelledAt = Date.now(); task.endedAt = Date.now();
                task.activity = {kind:'cancel',text:'派发被中断，任务未启动',at:Date.now()};
              }
            }
            run.dispatchComplete = true;
            persistRunNow(run);
            for (const member of teamDraft.members) member.selected = false;
            if (host.isConnected) {
              refreshWorkbench();
              renderLiveBadge();
            }
            const submitted = run.tasks.filter(task => task.turnId).length;
            const failed = run.tasks.filter(task => task.state === 'error').length;
            if (run.orchestrated) {
              if (!ctx.disposed) notify(failed || !submitted ? '总控交付岗未能启动，请在工作现场查看错误。' : '已交给总控交付岗分析并拆单。工作现场会继续派工、收回成果并验收。', failed > 0 || !submitted);
            } else if (!ctx.disposed) {
              notify('已提交 ' + submitted + ' / ' + plan.members.length + ' 个任务。工作现场会持续同步。', submitted !== plan.members.length || failed > 0);
            }
          } catch (error) {
            if (run) {
              run.dispatchComplete = true;
              if (run.orchestrated && ['planning','dispatching','reviewing'].includes(run.phase)) {
                run.phase = 'error';
                run.summary = error.message;
                run.finalReport = '派工流程未能启动：' + error.message;
              }
              persistRunNow(run);
            }
            if (host.isConnected) notify(error.message,true);
          } finally {
            busy = false;
            field('send').disabled = field('back').disabled = field('copy').disabled = false;
            if (host.isConnected && draft === teamDraft) {
              review(null);
              rows();
              renderApprovalUI();
              refreshWorkbench();
            }
            if (!host.isConnected) activeView?.catalogChanged?.();
          }
        };

        function setTab(tab,remember = true) {
          leaveDetail();
          removeArmed = null;
          activeTab = tab === 'live' ? 'live' : 'desk';
          field('tab-desk').setAttribute('aria-selected',String(activeTab === 'desk'));
          field('tab-live').setAttribute('aria-selected',String(activeTab === 'live'));
          field('deskView').hidden = activeTab !== 'desk';
          field('liveView').hidden = activeTab !== 'live';
          if (remember) ctx.storage.set('ui:tab',activeTab);
          if (activeTab === 'live') renderWorkbench({full:true});
          else summary();
        }
        field('tab-desk').onclick = () => setTab('desk');
        field('tab-live').onclick = () => setTab('live');
        field('go-desk').onclick = () => setTab('desk');
        field('detail-back').onclick = () => setTab('live', false);
        field('detail-external').onclick = () => {
          const task = detail && findTaskById(detail.taskId);
          if (!task) return;
          if (!studioOpenCodexThread(task.sessionId)) {
            notify('无法打开 Codex 原生对话：该岗位的会话 ID 无效，或当前 Codex++ 页面不支持会话路由。',true);
          }
        };
        field('detail-pause').onclick = () => { const task = detail && findTaskById(detail.taskId); if (task) pauseTask(task); };
        field('detail-resume').onclick = () => { const task = detail && findTaskById(detail.taskId); if (task) resumeTask(task); };
        field('detail-cancel').onclick = () => { const task = detail && findTaskById(detail.taskId); if (task) cancelTask(task); };
        field('orch-open').onclick = async () => {
          const run = currentRun();
          if (!run?.delivery || deliveryBusy) return;
          const delivery = {...run.delivery};
          deliveryBusy = true;
          renderWorkbench();
          try {
            const result = await ctx.backend.call('openDelivery',{cwd:run.cwd,...delivery});
            notify(result?.message || '已打开总控验收的成品。');
          } catch (error) {
            notify('无法直接打开成品：' + String(error?.message || error || '未知错误') + '。可复制使用说明后手动启动。',true);
          } finally {
            deliveryBusy = false;
            if (host.isConnected) renderWorkbench();
          }
        };
        field('orch-copy').onclick = async () => {
          const run = currentRun();
          if (!run?.delivery) return;
          const report = String(run.finalReport || '').trim();
          const instructions = String(run.delivery.instructions || '').trim();
          const target = String(run.delivery.target || '').trim();
          const text = report
            ? (instructions && !report.includes(instructions) ? instructions + '\n\n' + report : report)
            : (instructions || target);
          try {
            await navigator.clipboard.writeText(text);
            notify('已复制总控签发的使用说明。');
          } catch {
            notify('无法访问剪贴板，请展开最终交付说明手动复制。',true);
          }
        };
        field('run-pick').onchange = event => {
          leaveDetail();
          removeArmed = null;
          selectedRunId = event.target.value;
          renderWorkbench({full:true});
        };
        field('sync-live').onclick = async () => {
          field('sync-live').disabled = true;
          try {
            await pollLive();
            await pollApprovals();
            renderWorkbench();
          } finally {
            field('sync-live').disabled = false;
          }
        };

        async function syncTask(task) {
          if (!task?.sessionId || syncing.has(task.id)) return false;
          syncing.add(task.id);
          try {
            let cursor = Number.isFinite(task.seq) ? task.seq : 0;
            let changed = false;
            for (let page = 0; page < 8; page += 1) {
              const result = await ctx.sessionQuery.readEventsSince({sessionId:task.sessionId,seq:cursor,limit:200});
              const events = Array.isArray(result) ? result : Array.isArray(result?.events) ? result.events : [];
              if (!events.length) break;
              for (const event of events) {
                if (Number.isFinite(event.seq) && event.seq < cursor) continue;
                if (detail?.taskId === task.id) detailOnEvent(event);
                if (studioApplyEvent(task,event)) changed = true;
                cursor = Math.max(cursor,Number.isFinite(event.seq) ? event.seq + 1 : cursor + 1);
              }
              task.seq = Math.max(task.seq ?? 0,cursor);
              if (events.length < 200) break;
            }
            if (changed) {
              task.updatedAt = task.updatedAt || Date.now();
              afterTaskChange(task);
              scheduleWorkbench();
            }
            return changed;
          } catch (error) {
            const message = String(error?.message || error || '');
            task.syncFailures = (task.syncFailures || 0) + 1;
            if (task.legacy || task.syncFailures >= 3 || /没有 rollout|没有找到|不存在|not found|no rollout/i.test(message)) {
              if (!['done','cancelled','error'].includes(task.state)) {
                task.state = 'error';
                task.error = '原会话记录不可用' + (message ? '：' + studioClip(message,60) : '');
                task.activity = {kind:'error',text:task.error,at:Date.now()};
                task.endedAt = task.endedAt || Date.now();
                task.updatedAt = Date.now();
                afterTaskChange(task);
                const run = findRunForTask(task);
                if (run?.legacy && run.tasks.every(item => item.state === 'error')) run.legacyUnavailable = true;
                scheduleWorkbench();
              }
            }
            return false;
          } finally {
            syncing.delete(task.id);
          }
        }

        async function pollLive() {
          if (!host.isConnected) return;
          const tasks = [];
          for (const teamDraft of drafts.values()) {
            for (const run of teamDraft.runs || []) {
              for (const task of run.tasks || []) {
                if (studioTaskIsLive(task)) tasks.push(task);
              }
            }
          }
          if (tasks.length) await Promise.allSettled(tasks.map(task => syncTask(task)));
          await driveOrchestrations();
        }
        function collectApprovalSessions() {
          const ids = [];
          for (const teamDraft of drafts.values()) {
            for (const run of teamDraft.runs || []) {
              for (const task of run.tasks || []) {
                if (task.approval?.mode === 'model' && task.sessionId) ids.push(task.sessionId);
              }
            }
          }
          return ids;
        }
        async function pollApprovals() {
          if (!host.isConnected) return;
          const ids = collectApprovalSessions();
          if (!ids.length && approval.mode !== 'model') return;
          try {
            const snapshot = await ctx.backend.call('approvalSnapshot',{sessionIds:ids});
            let changed = false;
            if (snapshot?.hookSeenAt && snapshot.hookSeenAt !== hookSeenAt) {
              hookSeenAt = snapshot.hookSeenAt;
              changed = true;
            }
            const decisions = snapshot?.decisions || {};
            for (const teamDraft of drafts.values()) {
              for (const run of teamDraft.runs || []) {
                for (const task of run.tasks || []) {
                  if (task.approval?.mode !== 'model' || !task.sessionId) continue;
                  const list = Array.isArray(decisions[task.sessionId]) ? decisions[task.sessionId] : [];
                  if (JSON.stringify(list) !== JSON.stringify(task.approvals || [])) {
                    task.approvals = list;
                    changed = true;
                    schedulePersist(run);
                  }
                }
              }
            }
            if (changed && host.isConnected) {
              renderApprovalUI();
              scheduleWorkbench();
            }
          } catch { /* 后端暂不可用时静默重试 */ }
        }

        function scheduleWorkbench() {
          if (!host.isConnected) return;
          renderWorkbench();
          renderLiveBadge();
          if (detail) renderDetail();
        }

        function runElapsed(run,now = Date.now()) {
          const tasks = (run?.tasks || []).filter(task => task.startedAt);
          if (!tasks.length) return 0;
          const start = Math.min(...tasks.map(task => task.startedAt));
          const live = (run?.tasks || []).some(task => ['working','starting','pausing'].includes(task.state));
          const end = live ? now : Math.max(...(run?.tasks || []).map(task => task.endedAt || task.updatedAt || task.startedAt || start));
          return Math.max(0,end - start);
        }

        function tickElapsed() {
          if (!host.isConnected || activeTab !== 'live') return;
          const now = Date.now();
          if (detail) {
            const detailTask = findTaskById(detail.taskId);
            const detailElapsed = field('detail-elapsed');
            if (detailTask && detailElapsed) detailElapsed.textContent = '用时 ' + studioFormatElapsed(studioTaskElapsed(detailTask,now));
          }
          const run = currentRun();
          if (!run) return;
          for (const task of run.tasks || []) {
            const element = root.querySelector('[data-elapsed="' + task.id + '"]');
            if (element) element.textContent = studioFormatElapsed(studioTaskElapsed(task,now));
          }
          const total = field('brief-elapsed');
          if (total) total.textContent = '总用时 ' + studioFormatElapsed(runElapsed(run,now));
        }

        function approvalInfo(task) {
          const setting = task.approval || {mode:'manual'};
          const latest = (task.approvals || []).slice(-1)[0];
          if (setting.mode === 'auto') return {kind:'auto',text:'自动放行',title:'已跳过逐条审批'};
          if (setting.mode === 'manual') return {kind:'manual',text:'人工确认',title:'使用 Codex 原生审批'};
          if (latest) {
            const label = ({allow:'模型允许',deny:'模型拒绝',ask:'转人工确认'})[latest.decision] || '模型审阅';
            return {
              kind:latest.decision,
              text:label + (latest.reason ? ' · ' + latest.reason : ''),
              title:[latest.tool,'审批模型 ' + latest.model,latest.reason].filter(Boolean).join(' · ')
            };
          }
          return {kind:'model',text:'模型审阅 · 等待权限请求',title:'审批模型：' + (setting.name || studioModelLeaf(setting.model))};
        }

        function taskPresentation(task) {
          const pausing = task.pauseRequested && ['working','starting','queued'].includes(task.state);
          const cancelling = task.cancelRequested && ['working','starting','pausing'].includes(task.state);
          const visual = cancelling ? 'pausing' : pausing ? 'pausing' : task.state;
          const label = cancelling ? '取消中' : pausing ? '暂停中' : studioTaskStateLabel(task.state);
          const activity = task.activity || {kind:'think',text:''};
          let kind = activity.kind || 'think';
          let text = activity.text || '';
          let showDots = false;
          if (cancelling) { kind = 'cancel'; text = '正在停止这一轮工作…'; }
          else if (pausing) { kind = 'pause'; text = task.state === 'starting' ? '启动后将立即暂停…' : '正在暂停，等待本轮停下…'; }
          else if (task.state === 'working' || task.state === 'starting') {
            showDots = true;
            if (!text) text = task.state === 'starting' ? '启动对话中…' : '分析任务，准备开工…';
          } else if (task.state === 'paused') { kind = 'pause'; text = '已暂停 · 点击「继续」接着做'; }
          else if (task.state === 'cancelled') { kind = 'cancel'; text = '已取消，不再继续'; }
          else if (task.state === 'error') { kind = 'error'; text = task.error || text || '执行出错'; }
          else if (task.state === 'done') { kind = 'done'; text = text || '任务已完成'; }
          else if (task.state === 'queued') { kind = 'think'; text = '等待派发…'; }
          return {visual,label,kind,text,showDots};
        }

        function makeStateBadge() {
          const badge = document.createElement('span');
          badge.className = 'state';
          badge.innerHTML = '<i></i><span></span>';
          return badge;
        }

        function makeSvgIcon(contents) {
          const span = document.createElement('span');
          span.className = 'now-ico';
          span.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + contents + '</svg>';
          return span;
        }

        function buildTaskCard(task) {
          const card = document.createElement('article');
          card.className = 'mc' + (task.coordinator ? ' coordinator' : '');
          card.dataset.taskId = task.id;
          const top = document.createElement('div');
          top.className = 'mc-top';
          const avatar = document.createElement('div');
          avatar.className = 'mc-avatar';
          const parts = studioAvatarParts(task.model,task.provider);
          avatar.style.setProperty('--ah',parts.hue);
          avatar.style.setProperty('--ah2',parts.hue2);
          avatar.title = [task.provider,task.model].filter(Boolean).join(' · ');
          avatar.innerHTML = parts.svg + '<i class="orbit"></i>';
          const who = document.createElement('div');
          who.className = 'mc-who';
          const name = document.createElement('h3');
          name.className = 'mc-name';
          name.textContent = task.role;
          const modelLine = document.createElement('p');
          modelLine.className = 'mc-model-line';
          const provider = document.createElement('span');
          provider.className = 'mc-provider';
          provider.textContent = task.provider || '模型';
          const model = document.createElement('span');
          model.className = 'mc-model';
          model.textContent = studioModelLeaf(task.model) || task.model || '未设置';
          model.title = task.model || '';
          const effort = document.createElement('span');
          effort.className = 'mc-effort';
          effort.textContent = task.effort ? '推理 ' + studioEffort(task.effort) : '默认推理';
          modelLine.append(provider,model,effort);
          who.append(name,modelLine);
          const badge = makeStateBadge();
          top.append(avatar,who,badge);

          const duty = document.createElement('p');
          duty.className = 'mc-duty';
          duty.textContent = task.duty || '';
          duty.title = task.duty || '';

          const nowLine = document.createElement('div');
          nowLine.className = 'mc-now';
          const nowIcon = makeSvgIcon(studioActivitySymbol(task.activity?.kind || 'think'));
          const nowText = document.createElement('span');
          nowText.className = 'now-text';
          const dots = document.createElement('span');
          dots.className = 'now-dots';
          dots.innerHTML = '<i></i><i></i><i></i>';
          nowLine.append(nowIcon,nowText,dots);

          const approvalLine = document.createElement('div');
          approvalLine.className = 'mc-approval';
          const shield = makeSvgIcon('<path d="M12 2.5 20 6v6c0 5.4-3.6 8.5-8 10-4.4-1.5-8-4.6-8-10V6zM8.5 12l2.4 2.4 4.6-5"/>');
          const approvalText = document.createElement('span');
          approvalText.className = 'approval-text';
          approvalLine.append(shield,approvalText);

          const meta = document.createElement('div');
          meta.className = 'mc-meta';
          const elapsed = document.createElement('span');
          elapsed.className = 'metric';
          elapsed.dataset.elapsed = task.id;
          const tools = document.createElement('span');
          tools.className = 'metric';
          const tokens = document.createElement('span');
          tokens.className = 'metric';
          meta.append(elapsed,tools,tokens);

          const actions = document.createElement('div');
          actions.className = 'mc-actions';
          const pause = document.createElement('button');
          pause.type = 'button'; pause.dataset.act = 'pause'; pause.className = 'act';
          pause.textContent = '暂停';
          const resume = document.createElement('button');
          resume.type = 'button'; resume.dataset.act = 'resume'; resume.className = 'act accent';
          resume.textContent = '继续';
          const cancel = document.createElement('button');
          cancel.type = 'button'; cancel.dataset.act = 'cancel'; cancel.className = 'act danger';
          cancel.textContent = '取消';
          const open = document.createElement('button');
          open.type = 'button';
          open.dataset.act = 'open';
          open.className = 'open-chat';
          open.textContent = '打开对话';
          actions.append(pause,resume,cancel,open);
          if (!task.sessionId) open.hidden = true;

          card.append(top,duty,nowLine,approvalLine,meta,actions);
          card.refs = {avatar,badge,stateText:badge.querySelector('span'),nowIcon,nowText,dots,approvalLine,approvalText,elapsed,tools,tokens,pause,resume,cancel,open};
          card.onclick = event => {
            const button = event.target.closest('button[data-act]');
            if (!button || button.disabled) return;
            event.preventDefault();
            if (button.dataset.act === 'pause') pauseTask(task);
            else if (button.dataset.act === 'resume') resumeTask(task);
            else if (button.dataset.act === 'cancel') cancelTask(task);
            else if (button.dataset.act === 'open') openDetail(task);
          };
          return card;
        }

        function updateTaskCard(card,task,now) {
          const refs = card.refs;
          const presentation = taskPresentation(task);
          const {visual,label,kind,text,showDots} = presentation;
          card.dataset.state = visual;
          refs.badge.dataset.state = visual;
          refs.stateText.textContent = label;
          if (refs.nowIcon.dataset.kind !== kind) {
            refs.nowIcon.dataset.kind = kind;
            refs.nowIcon.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + studioActivitySymbol(kind) + '</svg>';
          }
          if (refs.nowText.textContent !== text) refs.nowText.textContent = text;
          refs.nowText.title = text;
          refs.dots.hidden = !showDots;
          const info = approvalInfo(task);
          refs.approvalLine.dataset.kind = info.kind;
          refs.approvalText.textContent = info.text + (task.note ? ' · ' + task.note : '');
          refs.approvalText.title = [info.title,task.note].filter(Boolean).join(' · ');
          refs.elapsed.textContent = studioFormatElapsed(studioTaskElapsed(task,now));
          refs.tools.textContent = task.toolCount ? '工具 ' + task.toolCount : '尚未调用工具';
          const tokenText = studioFormatTokens(task.tokens || 0);
          refs.tokens.textContent = tokenText ? tokenText + ' tokens' : '';
          refs.tokens.hidden = !tokenText;
          const terminal = ['done','cancelled','error'].includes(task.state);
          refs.pause.hidden = !['queued','starting','working'].includes(task.state);
          refs.pause.disabled = Boolean(task.pauseRequested || task.cancelRequested);
          refs.pause.textContent = '暂停';
          refs.resume.hidden = task.state !== 'paused';
          refs.resume.disabled = Boolean(task.cancelRequested || batchPending.has(task.id));
          refs.cancel.hidden = terminal;
          refs.cancel.disabled = Boolean(task.cancelRequested || batchPending.has(task.id));
          refs.cancel.textContent = '取消';
          refs.open.hidden = !task.sessionId;
          refs.open.disabled = !task.sessionId;
          refs.open.title = '在 AI 工作室查看该岗位的具体工作轨迹';
        }

        function findTaskById(taskId) {
          for (const teamDraft of drafts.values()) {
            for (const run of teamDraft.runs || []) {
              const task = (run.tasks || []).find(item => item.id === taskId);
              if (task) return task;
            }
          }
          return null;
        }

        function leaveDetail() {
          if (!detail) return;
          detail = null;
          field('detailView').hidden = true;
        }

        function openDetail(task) {
          if (!task?.sessionId) return;
          detailStick = true;
          detail = {taskId:task.id, sessionId:task.sessionId, events:[], seq:0, loading:true, error:'', fetching:false, gap:false};
          field('detailView').hidden = false;
          field('deskView').hidden = true;
          field('liveView').hidden = true;
          field('detail-feed').scrollTop = 0;
          renderDetail();
          loadDetail(task.id, task.sessionId);
        }

        async function loadDetail(taskId, sessionId) {
          const currentDetail = detail;
          if (!currentDetail || currentDetail.taskId !== taskId) return;
          try {
            let cursor = 0;
            const events = [];
            for (let page = 0; page < 10; page += 1) {
              const result = await ctx.sessionQuery.readEventsSince({sessionId, seq:cursor, limit:200});
              const batch = Array.isArray(result) ? result : Array.isArray(result?.events) ? result.events : [];
              if (!batch.length) break;
              for (const event of batch) {
                if (Number.isFinite(event.seq) && event.seq < cursor) continue;
                events.push(event);
                cursor = Math.max(cursor, Number.isFinite(event.seq) ? event.seq + 1 : cursor + 1);
              }
              if (batch.length < 200) break;
            }
            if (detail !== currentDetail) return;
            currentDetail.events = events.slice(-600);
            currentDetail.seq = cursor;
            currentDetail.loading = false;
            currentDetail.error = '';
            renderDetail();
            if (currentDetail.gap) { currentDetail.gap = false; loadDetailMore(); }
          } catch (error) {
            if (detail !== currentDetail) return;
            currentDetail.loading = false;
            currentDetail.gap = false;
            currentDetail.error = '读取工作轨迹失败：' + studioClip(error?.message || error || '未知错误', 140);
            renderDetail();
          }
        }

        async function loadDetailMore() {
          const currentDetail = detail;
          if (!currentDetail || currentDetail.loading || currentDetail.fetching) return;
          currentDetail.fetching = true;
          try {
            let cursor = currentDetail.seq;
            let added = false;
            for (let page = 0; page < 6; page += 1) {
              const result = await ctx.sessionQuery.readEventsSince({sessionId:currentDetail.sessionId, seq:cursor, limit:200});
              const batch = Array.isArray(result) ? result : Array.isArray(result?.events) ? result.events : [];
              if (!batch.length) break;
              const seen = new Set(currentDetail.events.map(item => item.seq).filter(Number.isFinite));
              for (const event of batch) {
                const seq = Number.isFinite(event.seq) ? event.seq : null;
                if (seq !== null && seq < cursor) continue;
                cursor = Math.max(cursor, seq !== null ? seq + 1 : cursor + 1);
                if (seq !== null) {
                  if (seen.has(seq)) continue;
                  seen.add(seq);
                }
                currentDetail.events.push(event);
                added = true;
              }
              if (batch.length < 200) break;
            }
            if (detail !== currentDetail) return;
            currentDetail.seq = Math.max(currentDetail.seq, cursor);
            if (currentDetail.events.length > 600) currentDetail.events = currentDetail.events.slice(-600);
            currentDetail.error = '';
            if (added) renderDetail();
          } catch (error) {
            if (detail === currentDetail) {
              currentDetail.error = '同步最新轨迹失败：' + studioClip(error?.message || error || '', 120);
              renderDetail();
            }
          } finally {
            currentDetail.fetching = false;
            if (detail === currentDetail && currentDetail.gap && !currentDetail.loading) {
              currentDetail.gap = false;
              loadDetailMore();
            }
          }
        }

        function detailOnEvent(event) {
          if (!detail || !event) return;
          if (detail.loading) { detail.gap = true; return; }
          if (Number.isFinite(event.seq)) {
            if (event.seq < detail.seq) return;
            if (event.seq > detail.seq) {
              detail.gap = true;
              if (!detail.fetching) { detail.gap = false; loadDetailMore(); }
              return;
            }
          }
          detail.events.push(event);
          if (detail.events.length > 600) detail.events.shift();
          detail.seq = Number.isFinite(event.seq) ? event.seq + 1 : detail.seq + 1;
          detail.error = '';
          renderDetail();
        }

        function detailToolInput(name, input) {
          const lower = String(name || '').toLowerCase();
          const raw = typeof input === 'string' ? input : JSON.stringify(input ?? '', null, 2);
          let parsed = input;
          if (typeof input === 'string') {
            try { parsed = JSON.parse(input); } catch { parsed = null; }
          }
          let text = '';
          if (parsed && typeof parsed === 'object') {
            const command = parsed.cmd ?? parsed.command;
            if (Array.isArray(command)) text = command.join(' ');
            else if (typeof command === 'string') text = command;
            if (!text && typeof parsed.cmd === 'string') text = parsed.cmd;
            if (!text) text = parsed.file_path || parsed.path || parsed.query || parsed.pattern || parsed.url || parsed.prompt || '';
            if (!text && lower.includes('apply_patch')) text = raw;
            if (!text) text = JSON.stringify(parsed, null, 2);
          } else if (typeof input === 'string') {
            text = lower.includes('apply_patch') ? input : (parsed === null ? input : '');
          }
          text = String(text ?? '');
          return text.length > 9000 ? text.slice(0, 9000) + '\n…[内容过长，已截断]' : text;
        }

        function detailFeedState(text, kind = '', hint = '') {
          const box = document.createElement('div');
          box.className = 'feed-state' + (kind ? ' ' + kind : '');
          if (kind === 'loading') {
            const dots = document.createElement('span');
            dots.className = 'now-dots';
            dots.innerHTML = '<i></i><i></i><i></i>';
            box.append(dots);
          } else {
            const glyph = document.createElement('span');
            glyph.className = 'feed-glyph';
            glyph.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5l3.2 1.9"/></svg>';
            box.append(glyph);
          }
          const line = document.createElement('span');
          line.textContent = text;
          box.append(line);
          if (hint) {
            const small = document.createElement('small');
            small.textContent = hint;
            box.append(small);
          }
          return box;
        }

        function appendDetailText(parent, text, limit = 900) {
          const clean = String(text ?? '').replace(/\r\n/g, '\n');
          if (!clean.trim()) return;
          if (clean.length <= limit) {
            const paragraph = document.createElement('p');
            paragraph.className = 'tl-text';
            paragraph.textContent = clean;
            parent.append(paragraph);
            return;
          }
          const preview = document.createElement('p');
          preview.className = 'tl-text';
          preview.textContent = clean.slice(0, limit).trimEnd() + '…';
          const details = document.createElement('details');
          details.className = 'tl-long';
          const summary = document.createElement('summary');
          summary.textContent = '展开全文（' + clean.length + ' 字）';
          const full = document.createElement('div');
          full.className = 'tl-text tl-full';
          full.textContent = clean;
          details.append(summary, full);
          parent.append(preview, details);
        }

        function appendTimelineItem(parent, item, task, pendingTool) {
          if (['turn', 'turnEnd', 'turnStop', 'note'].includes(item.kind)) {
            const separator = document.createElement('div');
            separator.className = 'tl-sep';
            separator.dataset.kind = item.kind === 'turnEnd' ? 'end' : item.kind === 'turnStop' ? 'stop' : item.kind === 'note' ? 'note' : 'start';
            const label = document.createElement('span');
            if (item.kind === 'turn') label.textContent = item.label;
            else if (item.kind === 'turnEnd') label.textContent = '本轮完成' + (Number.isFinite(item.durationMs) ? ' · 用时 ' + studioFormatElapsed(item.durationMs) : '');
            else if (item.kind === 'turnStop') label.textContent = '本轮中止' + (item.reason ? ' · ' + item.reason : '');
            else label.textContent = item.text || '记录';
            separator.append(label);
            const clock = studioClock(item.at);
            if (clock) {
              const time = document.createElement('time');
              time.textContent = clock;
              separator.append(time);
            }
            parent.append(separator);
            return;
          }

          const entry = document.createElement('article');
          entry.className = 'tl-entry';
          entry.dataset.kind = item.kind;
          if (item.pending) entry.dataset.pending = 'true';
          const rail = document.createElement('span');
          rail.className = 'tl-rail';
          rail.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + studioTimelineIcon(item.kind) + '</svg>';
          const body = document.createElement('div');
          body.className = 'tl-body';
          const meta = document.createElement('div');
          meta.className = 'tl-meta';
          const heading = document.createElement('strong');
          if (item.kind === 'message') heading.textContent = '工作说明';
          else if (item.kind === 'reasoning') heading.textContent = item.pending ? '正在思考' : '思考摘要';
          else if (item.kind === 'user') heading.textContent = '工作室指令';
          else if (item.kind === 'tool') heading.textContent = studioToolActivity(item.name, item.input);
          else heading.textContent = '工具输出';
          meta.append(heading);
          if (item.kind === 'tool' || item.kind === 'result') {
            const chip = document.createElement('span');
            chip.className = 'tl-toolname';
            chip.textContent = item.kind === 'result' ? 'output' : (item.name || 'tool');
            meta.append(chip);
          }
          if (item.kind === 'tool') {
            const status = document.createElement('span');
            status.className = 'tl-status';
            if (item.result != null) {
              status.dataset.state = 'done';
              status.textContent = '已完成';
            } else if (pendingTool) {
              status.dataset.state = 'running';
              status.textContent = '执行中';
            } else {
              status.dataset.state = 'idle';
              status.textContent = '无结果记录';
            }
            meta.append(status);
          }
          const clock = studioClock(item.at || item.resultAt);
          if (clock) {
            const time = document.createElement('span');
            time.className = 'tl-time';
            time.textContent = clock;
            meta.append(time);
          }
          body.append(meta);

          if (item.kind === 'message') {
            appendDetailText(body, item.text, 1400);
          } else if (item.kind === 'reasoning') {
            const thought = document.createElement('p');
            thought.className = 'tl-text tl-thought';
            thought.textContent = item.text;
            body.append(thought);
          } else if (item.kind === 'user') {
            const clean = String(item.text || '').replace(/\r\n/g, '\n');
            const details = document.createElement('details');
            details.className = 'tl-instruction';
            const summary = document.createElement('summary');
            summary.textContent = '查看工作室派发的岗位指令 · ' + clean.split('\n').filter(Boolean).length + ' 行';
            const content = document.createElement('div');
            content.className = 'tl-text';
            content.textContent = clean;
            details.append(summary, content);
            body.append(details);
          } else if (item.kind === 'result') {
            const output = String(item.text || '');
            const pre = document.createElement('pre');
            pre.className = 'tl-code';
            pre.textContent = output.length > 12000 ? output.slice(0, 12000) + '\n…[输出过长，已截断]' : (output || '（无输出）');
            body.append(pre);
          } else if (item.kind === 'tool') {
            const inputText = detailToolInput(item.name, item.input);
            if (inputText.trim()) {
              const pre = document.createElement('pre');
              pre.className = 'tl-code';
              pre.textContent = inputText;
              body.append(pre);
            }
            if (item.result != null) {
              const output = String(item.result ?? '');
              const failed = output.trim().length > 0 && /(^|\n)\s*(error\b|error:|traceback|exception\b|failed\b|command failed|exit code [1-9])/i.test(output);
              if (failed) entry.dataset.failed = 'true';
              const details = document.createElement('details');
              details.className = 'tl-result';
              details.open = failed;
              const summary = document.createElement('summary');
              const summaryLabel = document.createElement('span');
              summaryLabel.textContent = failed ? '执行结果 · 可能失败' : '执行结果';
              const preview = document.createElement('span');
              preview.className = 'sum-preview';
              const cleanOutput = output.replace(/\r\n/g, '\n');
              preview.textContent = cleanOutput.trim() ? cleanOutput.trim().split('\n')[0].slice(0, 90) : '（无输出）';
              summary.append(summaryLabel, preview);
              const pre = document.createElement('pre');
              pre.className = 'tl-code tl-output';
              pre.textContent = cleanOutput.length > 12000 ? cleanOutput.slice(0, 12000) + '\n…[输出过长，已截断]' : (cleanOutput || '（无输出）');
              details.append(summary, pre);
              body.append(details);
            } else if (pendingTool && ['working', 'starting'].includes(task.state)) {
              const pending = document.createElement('div');
              pending.className = 'tl-pending';
              const dots = document.createElement('span');
              dots.className = 'now-dots';
              dots.innerHTML = '<i></i><i></i><i></i>';
              const label = document.createElement('span');
              label.textContent = '命令正在执行，等待返回结果…';
              pending.append(dots, label);
              body.append(pending);
            } else {
              const idle = document.createElement('div');
              idle.className = 'tl-pending tl-pending-idle';
              idle.textContent = '这条调用没有记录到执行结果。';
              body.append(idle);
            }
          }
          entry.append(rail, body);
          parent.append(entry);
        }

        function renderDetailFeed(task) {
          const feed = field('detail-feed');
          const previousTop = feed.scrollTop;
          feed.replaceChildren();
          const count = field('detail-count');
          if (detail.loading) {
            count.textContent = '读取中';
            feed.append(detailFeedState('正在读取工作轨迹…', 'loading'));
            return;
          }
          if (detail.error) {
            count.textContent = '读取失败';
            feed.append(detailFeedState(detail.error, 'bad', '仍可点击右上方「在 Codex 中打开」查看原始对话。'));
            return;
          }
          const items = studioBuildTimeline(detail.events);
          const records = items.filter(item => !['turn', 'turnEnd', 'turnStop', 'note'].includes(item.kind)).length;
          count.textContent = records ? '共 ' + records + ' 条工作记录' : '';
          if (!items.length) {
            const active = ['working', 'starting', 'pausing'].includes(task.state);
            feed.append(detailFeedState(active ? '对话已创建，等待模型开始工作…' : '这段对话还没有留下可显示的工作记录。', ''));
            return;
          }
          const fragment = document.createDocumentFragment();
          if (detail.events.length >= 600) {
            const truncation = document.createElement('div');
            truncation.className = 'feed-truncated';
            truncation.textContent = '仅显示最近 600 条事件，更早的记录请在 Codex 原对话中查看。';
            fragment.append(truncation);
          }
          const lastTool = [...items].reverse().find(item => item.kind === 'tool' && item.result == null);
          for (const item of items) appendTimelineItem(fragment, item, task, item === lastTool);
          feed.append(fragment);
          feed.scrollTop = detailStick ? feed.scrollHeight : previousTop;
        }

        function renderDetail() {
          if (!detail || !host.isConnected) return;
          const task = findTaskById(detail.taskId);
          if (!task) { leaveDetail(); return; }
          const presentation = taskPresentation(task);
          const info = approvalInfo(task);
          const parts = studioAvatarParts(task.model, task.provider);
          const hero = field('detail-hero');
          hero.dataset.state = presentation.visual;
          const avatar = field('detail-avatar');
          avatar.style.setProperty('--ah', parts.hue);
          avatar.style.setProperty('--ah2', parts.hue2);
          avatar.title = [task.provider, task.model].filter(Boolean).join(' · ');
          avatar.innerHTML = parts.svg + '<i class="orbit"></i>';
          field('detail-role').textContent = task.role;
          const state = field('detail-state');
          state.dataset.state = presentation.visual;
          state.querySelector('span').textContent = presentation.label;
          const modelLine = field('detail-model');
          modelLine.replaceChildren();
          const provider = document.createElement('span');
          provider.className = 'mc-provider';
          provider.textContent = task.provider || '模型';
          const model = document.createElement('span');
          model.className = 'mc-model';
          model.textContent = studioModelLeaf(task.model) || task.model || '未设置';
          model.title = task.model || '';
          const effort = document.createElement('span');
          effort.className = 'mc-effort';
          effort.textContent = task.effort ? '推理 ' + studioEffort(task.effort) : '默认推理';
          modelLine.append(provider, model, effort);
          const duty = field('detail-duty');
          duty.textContent = task.duty || '';
          duty.title = task.duty || '';
          duty.hidden = !task.duty;
          const external = field('detail-external');
          external.title = studioCodexSessionId(task.sessionId)
            ? '在 Codex 原生对话中打开这个岗位的完整会话'
            : '当前岗位的会话 ID 无效';
          const terminal = ['done', 'cancelled', 'error'].includes(task.state);
          const pause = field('detail-pause');
          pause.hidden = !['queued', 'starting', 'working'].includes(task.state);
          pause.disabled = Boolean(task.pauseRequested || task.cancelRequested);
          const resume = field('detail-resume');
          resume.hidden = task.state !== 'paused';
          resume.disabled = Boolean(task.cancelRequested || batchPending.has(task.id));
          const cancel = field('detail-cancel');
          cancel.hidden = terminal;
          cancel.disabled = Boolean(task.cancelRequested || batchPending.has(task.id));
          const nowIcon = field('detail-now-icon');
          if (nowIcon.dataset.kind !== presentation.kind) {
            nowIcon.dataset.kind = presentation.kind;
            nowIcon.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + studioActivitySymbol(presentation.kind) + '</svg>';
          }
          field('detail-now-text').textContent = presentation.text;
          field('detail-now-text').title = presentation.text;
          field('detail-now-dots').hidden = !presentation.showDots;
          field('detail-elapsed').textContent = '用时 ' + studioFormatElapsed(studioTaskElapsed(task, Date.now()));
          field('detail-tools').textContent = task.toolCount ? '工具调用 ' + task.toolCount + ' 次' : '尚未调用工具';
          const tokenText = studioFormatTokens(task.tokens || 0);
          field('detail-tokens').textContent = tokenText ? tokenText + ' tokens' : '';
          field('detail-tokens').hidden = !tokenText;
          const approvalLine = field('detail-approval');
          approvalLine.dataset.kind = info.kind;
          approvalLine.querySelector('.approval-text').textContent = info.text + (task.note ? ' · ' + task.note : '');
          approvalLine.title = [info.title, task.note].filter(Boolean).join(' · ');
          const sync = field('detail-sync');
          const working = ['working', 'starting', 'pausing'].includes(task.state);
          sync.className = 'live-indicator' + (working ? ' active' : '');
          sync.querySelector('span').textContent = working ? '实时同步' : task.state === 'paused' ? '已暂停' : '记录已同步';
          renderDetailFeed(task);
        }

        function renderOrchestration(run) {
          const holder = field('orchestration');
          holder.hidden = !run?.orchestrated;
          if (!run?.orchestrated) return;
          const phase = run.phase || 'planning';
          const round = Math.max(1,Number(run.round) || 1);
          const copy = {
            planning:{title:'理解请求并拆成专业任务',stage:'正在分析与拆单'},
            dispatching:{title:'按真实依赖派发给专业岗位',stage:'专业岗位执行 · 第 ' + round + ' 轮'},
            reviewing:{title:'收回成果，核对成品与入口',stage:'总控验收 · 第 ' + round + ' 轮'},
            blocked:{title:'流程已停下，等待你的补充或决定',stage:'等待用户'},
            done:{title:'总控已核验实际成品',stage:'已验收 · 可直接使用'},
            error:{title:'总控闭环未能完成',stage:'流程中断'},
            cancelled:{title:'本次自动派单已停止',stage:'已停止'}
          }[phase] || {title:'总控交付',stage:'处理中'};
          field('orch-title').textContent = copy.title;
          const stage = field('orch-stage');
          stage.dataset.phase = phase;
          stage.textContent = copy.stage;
          field('orch-summary').textContent = run.summary || '总控正在处理本次交付。';

          const tasks = (run.tasks || []).filter(task =>
            !task.coordinator && Number(task.round || 1) === round
          );
          const lines = tasks.map(task => {
            const state = task.userCancelled ? '已由你取消' : studioTaskStateLabel(task.state);
            const dependencies = Array.isArray(task.dependsOn) && task.dependsOn.length
              ? ' · 依赖 ' + task.dependsOn.join('、')
              : '';
            return '第 ' + round + ' 轮 · ' + task.role + '：' + state + dependencies;
          });
          field('orch-plan').textContent = lines.join('\n');
          field('orch-plan').hidden = !lines.length;

          const report = Boolean(run.finalReport) && ['done','blocked','error','cancelled'].includes(phase);
          const details = field('orch-report');
          details.hidden = !report;
          if (report) {
            details.querySelector('summary').textContent = phase === 'done'
              ? '查看总控最终交付说明'
              : phase === 'blocked' ? '查看需要你补充或决定的说明'
                : phase === 'cancelled' ? '查看停止说明' : '查看流程错误与交付状态';
            field('orch-report-text').textContent = run.finalReport;
            details.open = phase === 'blocked' || phase === 'error';
          } else {
            details.open = false;
            field('orch-report-text').textContent = '';
          }

          const delivery = phase === 'done' && run.delivery ? run.delivery : null;
          const open = field('orch-open');
          open.hidden = !delivery;
          open.disabled = Boolean(deliveryBusy);
          if (delivery) {
            open.textContent = deliveryBusy ? '正在打开…' : (delivery.label || '打开成品');
            open.title = delivery.instructions || delivery.target || '';
          }
          const copyButton = field('orch-copy');
          copyButton.hidden = !delivery;
          copyButton.disabled = !delivery;
        }

        function renderWorkbench({full = false} = {}) {
          if (!host.isConnected) return;
          renderLiveBadge();
          const runs = visibleRuns();
          if (selectedRunId && !runs.some(run => run.id === selectedRunId)) selectedRunId = null;
          if (!selectedRunId && runs.length) selectedRunId = defaultRun(runs)?.id || null;
          const run = currentRun();
          const picker = field('run-pick');
          picker.hidden = runs.length <= 1;
          if (runs.length > 1) {
            picker.replaceChildren(...runs.map(item => {
              const status = studioRunStatus(item);
              const shortGoal = studioClip(item.goal || item.template,22);
              return new Option(studioTimeLabel(item.time) + ' · ' + status.label + ' · ' + shortGoal,item.id);
            }));
            picker.value = selectedRunId || '';
          }
          field('wb-empty').hidden = Boolean(run);
          field('wb-run').hidden = !run;
          if (!run) {
            field('orchestration').hidden = true;
            field('wb-summary').textContent = '';
            field('wb-sub').textContent = '';
            return;
          }
          const tasks = run.tasks || [];
          const now = Date.now();
          const status = studioRunStatus(run);
          const counts = {working:0,queued:0,paused:0,done:0,error:0,cancelled:0};
          for (const task of tasks) {
            if (['working','starting','pausing'].includes(task.state)) counts.working += 1;
            else if (counts[task.state] != null) counts[task.state] += 1;
            else counts.working += 1;
          }
          const index = runs.length - runs.indexOf(run);
          field('brief-index').textContent = (run.legacy ? '早期派工' : '第 ' + String(index).padStart(2,'0') + ' 次派工') + ' · ' + (run.template || '未分类');
          field('brief-time').textContent = studioTimeLabel(run.time);
          field('brief-goal').textContent = run.goal || '（无任务说明）';
          field('brief-project').textContent = run.cwd || current || '当前项目';
          field('brief-project').title = run.cwd || current || '';
          field('brief-approval').textContent = '审批 · ' + studioApprovalLabel(run.approval);
          field('brief-elapsed').textContent = '总用时 ' + studioFormatElapsed(runElapsed(run,now));
          const briefState = field('brief-state');
          briefState.dataset.state = status.key;
          briefState.querySelector('span').textContent = status.label;
          field('brief-bar').style.width = (tasks.length ? Math.round((counts.done / tasks.length) * 100) : 0) + '%';
          const pieces = [tasks.length + ' 位成员'];
          if (counts.working) pieces.push(counts.working + ' 工作中');
          if (counts.queued) pieces.push(counts.queued + ' 排队中');
          if (counts.paused) pieces.push(counts.paused + ' 已暂停');
          if (counts.done) pieces.push(counts.done + ' 已完成');
          if (counts.error) pieces.push(counts.error + ' 出错');
          if (counts.cancelled) pieces.push(counts.cancelled + ' 已取消');
          field('wb-summary').textContent = status.label;
          field('wb-sub').textContent = pieces.join(' · ');
          const pendingBatch = batchPending.has(run.id);
          field('pause-all').disabled = pendingBatch || !tasks.some(task => ['queued','starting','working'].includes(task.state) && !task.pauseRequested);
          field('resume-all').disabled = pendingBatch || !tasks.some(task => task.state === 'paused');
          const stoppableWorkflow = run.orchestrated && ['planning','dispatching','reviewing'].includes(run.phase);
          field('cancel-all').disabled = pendingBatch || (!stoppableWorkflow && !tasks.some(task => studioTaskIsActive(task) || task.state === 'paused'));
          const removeButton = field('remove-run');
          const removeBusy = removing.has(run.id);
          const removeConfirm = removeArmed === run.id;
          const liveTasks = tasks.filter(task => ['queued','starting','working','pausing','paused'].includes(task.state)).length;
          removeButton.disabled = pendingBatch || removeBusy;
          removeButton.classList.toggle('armed',removeConfirm);
          field('remove-run-text').textContent = removeBusy ? '正在移除…' : removeConfirm ? '确认移除' : '移除现场';
          removeButton.title = removeConfirm
            ? (liveTasks ? '再次点击：先取消在忙或暂停的岗位，再移除这次工作现场记录' : '再次点击：移除这次工作现场记录（不删除 Codex 对话和文件）')
            : '从工作现场移除这次派工记录；尚未结束的岗位会先取消，不会删除 Codex 对话或文件';
          const notice = field('wb-notice');
          let noticeText = '';
          if (run.approval?.mode === 'model' && !hookSeenAt) {
            noticeText = '尚未检测到审批钩子运行。若由模型自动审批，请先在 Codex 设置 → 编码 → Hooks 中信任一次「Codex++ 拓展钩子」；在此之前权限请求会保持人工确认。';
          }
          const taskNote = tasks.find(task => task.note)?.note;
          if (taskNote) noticeText += (noticeText ? ' ' : '') + taskNote;
          notice.hidden = !noticeText;
          notice.textContent = noticeText;
          renderOrchestration(run);

          const holder = field('team-live');
          if (holder.dataset.runId !== run.id) {
            holder.replaceChildren();
            holder.dataset.runId = run.id;
          }
          const existing = new Map([...holder.children].map(child => [child.dataset.taskId,child]));
          for (const task of tasks) {
            let card = existing.get(task.id);
            if (!card) { card = buildTaskCard(task); existing.delete(task.id); }
            else existing.delete(task.id);
            updateTaskCard(card,task,now);
            holder.append(card);
          }
          for (const orphan of existing.values()) orphan.remove();
          if (full) tickElapsed();
        }
        function refreshWorkbench(options = {}) {
          renderWorkbench(options);
        }

        async function pauseTask(task,{quiet = false} = {}) {
          if (!task || ['paused','done','cancelled','error'].includes(task.state) || task.pauseRequested) return false;
          const run = findRunForTask(task);
          if (task.state === 'queued') {
            task.pauseRequested = false;
            task.state = 'paused';
            task.endedAt = Date.now();
            task.updatedAt = Date.now();
            task.activity = {kind:'pause',text:'已暂停 · 等待继续',at:Date.now()};
            if (run) { persistRunNow(run); scheduleWorkbench(); }
            return true;
          }
          task.pauseRequested = true;
          task.updatedAt = Date.now();
          scheduleWorkbench();
          if (task.state === 'starting' && !task.turnId) return true;
          try {
            if (!task.sessionId) throw Error('对话尚未创建');
            await ctx.sessions.interrupt(task.sessionId,task.turnId || '');
            if (task.state === 'working' || task.state === 'starting') {
              task.state = 'paused';
              task.pauseRequested = false;
              task.endedAt = Date.now();
              task.activity = {kind:'pause',text:'已暂停 · 等待继续',at:Date.now()};
            }
            if (run) persistRunNow(run);
            afterTaskChange(task);
            scheduleWorkbench();
            return true;
          } catch (error) {
            await syncTask(task);
            if (['done','cancelled','error','paused'].includes(task.state)) {
              task.pauseRequested = false;
              if (run) persistRunNow(run);
              scheduleWorkbench();
              return true;
            }
            task.pauseRequested = false;
            if (!quiet) notify('暂停「' + task.role + '」失败：' + error.message,true);
            scheduleWorkbench();
            return false;
          }
        }

        async function resumeTask(task,{quiet = false} = {}) {
          if (!task || task.state !== 'paused' || task.cancelRequested) return false;
          const run = findRunForTask(task);
          if (!run) return false;
          const teamDraft = drafts.get(run.projectKey);
          if (!teamDraft) return false;
          task.pauseRequested = false;
          task.cancelRequested = false;
          task.userCancelled = false;
          task.error = '';
          task.note = '';
          task.endedAt = 0;
          task.durationMs = undefined;
          task.startedAt = task.startedAt || Date.now();
          task.updatedAt = Date.now();
          task.activity = {kind:'think',text: task.sessionId ? '继续上次的进度…' : '启动对话中…',at:Date.now()};
          if (!task.sessionId) {
            task.state = 'queued';
            scheduleWorkbench();
            if (run.orchestrated && !task.coordinator) {
              task.activity = {kind:'think',text:'已恢复排队，等待依赖满足后派工…',at:Date.now()};
              persistRunNow(run);
              return true;
            }
            await startTask(task,run,teamDraft,{goal:run.goal});
            return task.state !== 'error';
          }
          task.state = 'starting';
          scheduleWorkbench();
          try {
            if (task.approval?.mode === 'model') await registerApproval(task,run);
            task.turnId = '';
            const options = studioTurnOptions(run.cwd,task,task.approval);
            const turn = await ctx.sessions.startTurn(task.sessionId,studioResumePrompt(),options);
            if (!turn?.id || turn.status === 'failed') throw Error('没有收到有效任务回执');
            task.turnId = turn.id;
            task.updatedAt = Date.now();
            if (task.cancelRequested) {
              try { await ctx.sessions.interrupt(task.sessionId,turn.id); } catch {}
              if (task.state !== 'done' && task.state !== 'error') {
                task.state = 'cancelled'; task.cancelled = true; task.cancelledAt = Date.now(); task.cancelRequested = false;
                task.endedAt = Date.now(); task.activity = {kind:'cancel',text:'已取消，不再继续',at:Date.now()};
              }
            } else if (task.pauseRequested) {
              try { await ctx.sessions.interrupt(task.sessionId,turn.id); } catch {}
              if (task.state === 'starting' || task.state === 'working') {
                task.state = 'paused'; task.pauseRequested = false; task.endedAt = Date.now();
                task.activity = {kind:'pause',text:'已暂停 · 等待继续',at:Date.now()};
              }
            } else {
              task.state = 'working';
              task.activity = {kind:'think',text:'继续上次的进度…',at:Date.now()};
            }
            persistRunNow(run);
            afterTaskChange(task);
            scheduleWorkbench();
            syncTask(task);
            return task.state !== 'error';
          } catch (error) {
            task.state = 'paused';
            task.pauseRequested = false;
            task.activity = {kind:'pause',text:'继续失败：' + studioClip(error.message,120),at:Date.now()};
            task.note = '继续失败：' + error.message;
            persistRunNow(run);
            scheduleWorkbench();
            if (!quiet) notify('继续「' + task.role + '」失败：' + error.message,true);
            return false;
          }
        }

        async function cancelTask(task,{quiet = false} = {}) {
          if (!task || ['done','cancelled','error'].includes(task.state) || task.cancelRequested) return false;
          task.userCancelled = true;
          const run = findRunForTask(task);
          if (task.state === 'queued' || task.state === 'paused') {
            task.cancelled = true;
            task.cancelRequested = false;
            task.pauseRequested = false;
            task.state = 'cancelled';
            task.cancelledAt = Date.now();
            task.endedAt = Date.now();
            task.updatedAt = Date.now();
            task.activity = {kind:'cancel',text:'已取消，不再继续',at:Date.now()};
            afterTaskChange(task);
            if (run) persistRunNow(run);
            scheduleWorkbench();
            return true;
          }
          task.cancelRequested = true;
          task.updatedAt = Date.now();
          task.activity = {kind:'cancel',text:'正在停止这一轮…',at:Date.now()};
          scheduleWorkbench();
          if (task.state === 'starting' && !task.turnId) return true;
          try {
            if (!task.sessionId) throw Error('对话尚未创建');
            await ctx.sessions.interrupt(task.sessionId,task.turnId || '');
            if (task.state !== 'done' && task.state !== 'error') {
              task.state = 'cancelled';
              task.cancelled = true;
              task.cancelledAt = Date.now();
              task.cancelRequested = false;
              task.pauseRequested = false;
              task.endedAt = Date.now();
              task.activity = {kind:'cancel',text:'已取消，不再继续',at:Date.now()};
            }
            afterTaskChange(task);
            if (run) persistRunNow(run);
            scheduleWorkbench();
            return true;
          } catch (error) {
            await syncTask(task);
            if (['done','cancelled','error'].includes(task.state)) {
              task.cancelRequested = false;
              if (run) persistRunNow(run);
              scheduleWorkbench();
              return true;
            }
            task.cancelRequested = false;
            if (!quiet) notify('取消「' + task.role + '」失败：' + error.message,true);
            scheduleWorkbench();
            return false;
          }
        }

        async function deleteRun(run) {
          if (!run || removing.has(run.id)) return false;
          removing.add(run.id);
          scheduleWorkbench();
          try {
            if (run.orchestrated && ['planning','dispatching','reviewing'].includes(run.phase)) {
              run.phase = 'cancelled';
              run.summary = '这次工作现场已由用户移除。';
              run.finalReport = '本次总控交付已停止；相关岗位正在取消，记录随后移除。';
              run.updatedAt = Date.now();
              persistRunNow(run);
            }
            const busyTasks = run.tasks.filter(task => ['queued','starting','working','pausing','paused'].includes(task.state));
            if (busyTasks.length) {
              const results = await Promise.all(busyTasks.map(task => cancelTask(task,{quiet:true})));
              if (results.some(ok => !ok)) {
                notify('有岗位未能停止，本次工作现场暂未移除，请稍后重试。',true);
                return false;
              }
            }
            for (const task of run.tasks) {
              if (task.sessionId && task.approval?.mode === 'model') ctx.backend.call('unregisterSessions',{sessionIds:[task.sessionId]}).catch(() => {});
            }
            const teamDraft = drafts.get(run.projectKey);
            if (!teamDraft) return false;
            teamDraft.runs = teamDraft.runs.filter(item => item.id !== run.id);
            if (draft === teamDraft && selectedRunId === run.id) selectedRunId = defaultRun(visibleRuns())?.id || null;
            if (detail && run.tasks.some(task => task.id === detail.taskId)) leaveDetail();
            persistRunNow(run);
            notify('已移除本次工作现场记录。' + (busyTasks.length ? '相关岗位已取消。' : '') + 'Codex 对话与文件未被删除。');
            return true;
          } finally {
            removing.delete(run.id);
            if (host.isConnected) scheduleWorkbench();
          }
        }

        field('remove-run').onclick = async () => {
          const run = currentRun();
          if (!run || removing.has(run.id) || batchPending.has(run.id)) return;
          if (removeArmed !== run.id) {
            removeArmed = run.id;
            const busy = run.tasks.some(task => ['queued','starting','working','pausing','paused'].includes(task.state));
            notify(busy
              ? '再次点击「确认移除」会先取消本次现场中尚未结束的岗位，再移除这条工作现场记录；不会删除 Codex 对话或文件。'
              : '再次点击「确认移除」将移除这条工作现场记录；不会删除 Codex 对话或文件。');
            scheduleWorkbench();
            const armedId = run.id;
            ctx.setTimeout(() => {
              if (removeArmed === armedId) {
                removeArmed = null;
                if (host.isConnected) scheduleWorkbench();
              }
            },4500);
            return;
          }
          removeArmed = null;
          await deleteRun(run);
        };

        field('pause-all').onclick = async () => {
          const run = currentRun();
          if (!run || batchPending.has(run.id)) return;
          const tasks = run.tasks.filter(task => ['queued','starting','working'].includes(task.state) && !task.pauseRequested);
          if (!tasks.length) return;
          batchPending.add(run.id);
          scheduleWorkbench();
          try {
            const results = await Promise.all(tasks.map(task => pauseTask(task,{quiet:true})));
            const ok = results.filter(Boolean).length;
            persistRunNow(run);
            notify(ok === tasks.length ? '已暂停 ' + ok + ' 个岗位。' : '已暂停 ' + ok + ' / ' + tasks.length + ' 个岗位，其余状态已变化。', ok !== tasks.length);
          } finally {
            batchPending.delete(run.id);
            scheduleWorkbench();
          }
        };
        field('resume-all').onclick = async () => {
          const run = currentRun();
          if (!run || batchPending.has(run.id)) return;
          const tasks = run.tasks.filter(task => task.state === 'paused' && !task.cancelRequested);
          if (!tasks.length) return;
          batchPending.add(run.id);
          scheduleWorkbench();
          try {
            const results = await Promise.all(tasks.map(task => resumeTask(task,{quiet:true})));
            const ok = results.filter(Boolean).length;
            persistRunNow(run);
            notify(ok === tasks.length ? '已继续 ' + ok + ' 个岗位。' : '已继续 ' + ok + ' / ' + tasks.length + ' 个岗位，其余可稍后重试。', ok !== tasks.length);
          } finally {
            batchPending.delete(run.id);
            scheduleWorkbench();
          }
        };
        field('cancel-all').onclick = async () => {
          const run = currentRun();
          if (!run || batchPending.has(run.id)) return;
          const stoppableWorkflow = run.orchestrated && ['planning','dispatching','reviewing'].includes(run.phase);
          const tasks = run.tasks.filter(task => (studioTaskIsActive(task) || task.state === 'paused') && !task.cancelRequested);
          if (!tasks.length && !stoppableWorkflow) return;
          batchPending.add(run.id);
          if (stoppableWorkflow) {
            run.phase = 'cancelled';
            run.summary = '本次总控交付已由用户停止。';
            run.finalReport = '本次总控交付已停止；不会再自动派单、验收或返工。';
            run.updatedAt = Date.now();
            persistRunNow(run);
          }
          scheduleWorkbench();
          if (!tasks.length) {
            notify('已停止总控的后续派工、验收与返工。');
            batchPending.delete(run.id);
            scheduleWorkbench();
            return;
          }
          try {
            const results = await Promise.all(tasks.map(task => cancelTask(task,{quiet:true})));
            const ok = results.filter(Boolean).length;
            persistRunNow(run);
            notify(ok === tasks.length ? '已取消 ' + ok + ' 个岗位。' : '已取消 ' + ok + ' / ' + tasks.length + ' 个岗位，其余请查看岗位卡片。', ok !== tasks.length);
          } finally {
            batchPending.delete(run.id);
            scheduleWorkbench();
          }
        };

        function onSessionEvent(event,meta) {
          if (!host.isConnected) return;
          const sessionId = meta?.sessionId;
          if (!sessionId || !event) return;
          for (const teamDraft of drafts.values()) {
            for (const run of teamDraft.runs || []) {
              const task = (run.tasks || []).find(item => item.sessionId === sessionId);
              if (!task) continue;
              if (detail?.taskId === task.id) detailOnEvent(event);
              if (!Number.isFinite(task.seq)) { syncTask(task); return; }
              if (Number.isFinite(event.seq) && event.seq < task.seq) return;
              if (Number.isFinite(event.seq) && event.seq > task.seq) { syncTask(task); return; }
              const changed = studioApplyEvent(task,event);
              if (changed) {
                afterTaskChange(task);
                scheduleWorkbench();
              }
              return;
            }
          }
        }

        async function init() {
          summary();
          renderApprovalUI();
          const session = ctx.currentSessionId();
          const [active,recent] = await Promise.all([
            session ? ctx.sessionQuery.filterSessions({id:session,limit:1}).catch(()=>[]) : [],
            ctx.sessionQuery.listSessions({limit:100}).catch(()=>[])
          ]);
          if (!host.isConnected) return;
          const folders = [active[0]?.cwd,...ctx.storage.get('paths',[]),...recent.map(item=>item.cwd)];
          const seen = new Set();
          paths = folders.filter(path=>{
            if (!path || !studioLocal(path) || seen.has(studioPath(path))) return false;
            seen.add(studioPath(path));
            return true;
          });
          const rememberedTab = ctx.storage.get('ui:tab','desk');
          if (paths.length) {
            switchProject(paths[0]);
            setTab(rememberedTab === 'live' ? 'live' : 'desk',false);
          } else {
            field('manual').hidden = false;
            setTab('desk',false);
          }
          await refresh();
          if (host.isConnected) {
            renderWorkbench({full:true});
            pollLive();
            pollApprovals();
          }
        }

        activeView = {
          catalogChanged: () => { if (host.isConnected) refresh(); },
          onSessionEvent,
          tickElapsed,
          pollLive,
          pollApprovals
        };
        init().catch(error => {if (host.isConnected) notify(error.message,true)});
      }
    }, {navLabel:'AI 工作室',order:10});
  }
});
