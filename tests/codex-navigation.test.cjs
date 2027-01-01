'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'main.js'), 'utf8');
const sessionId = '01A2D075-517C-7CE2-9185-9C98719AC39B';
const normalizedId = sessionId.toLowerCase();

function loadHarness() {
  const dispatched = [];
  class FakeMessageEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.data = init.data;
      this.source = init.source;
      this.origin = init.origin;
    }
  }
  const windowStub = {
    location: {origin:'app://codex'},
    MessageEvent: FakeMessageEvent,
    dispatchEvent(event) {
      dispatched.push(event);
      return true;
    },
    codexPlus: {extension() {}}
  };
  const context = vm.createContext({
    window: windowStub,
    crypto: globalThis.crypto,
    console
  });
  vm.runInContext(source, context, {filename:'main.js'});
  const helpers = vm.runInContext(
    '({studioCodexSessionId, studioOpenCodexThread})',
    context
  );
  return {dispatched, helpers, MessageEvent: FakeMessageEvent, windowStub};
}

test('会话 ID 只接受 Codex 使用的 UUID，并进行首尾清理和小写规范化', () => {
  const {helpers} = loadHarness();

  assert.equal(helpers.studioCodexSessionId('  ' + sessionId + '  '), normalizedId);
  assert.equal(helpers.studioCodexSessionId(''), '');
  assert.equal(helpers.studioCodexSessionId('demo-session-coordinator'), '');
  assert.equal(helpers.studioCodexSessionId('../../settings'), '');
  assert.equal(helpers.studioCodexSessionId('01a2d075-517c-7ce2-9185-9c98719ac39g'), '');
  assert.equal(helpers.studioCodexSessionId(null), '');
});

test('在 Codex 中打开会派发桌面原生会话路由消息', () => {
  const {dispatched, helpers, MessageEvent, windowStub} = loadHarness();

  assert.equal(helpers.studioOpenCodexThread(sessionId), true);
  assert.equal(dispatched.length, 1);
  const event = dispatched[0];
  assert.ok(event instanceof MessageEvent);
  assert.equal(event.type, 'message');
  assert.equal(event.data.type, 'navigate-to-route');
  assert.equal(event.data.path, '/local/' + normalizedId);
  assert.equal(event.source, windowStub);
  assert.equal(event.origin, 'app://codex');
});

test('无效会话 ID 不派发消息，派发异常会安全返回失败', () => {
  const {dispatched, helpers, windowStub} = loadHarness();

  assert.equal(helpers.studioOpenCodexThread('demo-session-coordinator'), false);
  assert.equal(helpers.studioOpenCodexThread(''), false);
  assert.equal(dispatched.length, 0);

  windowStub.dispatchEvent = () => {
    throw new Error('navigation unavailable');
  };
  assert.equal(helpers.studioOpenCodexThread(sessionId), false);
});

test('详情按钮不再使用外部 codex 协议或新窗口', () => {
  assert.match(source, /<button type="button" id="detail-external" class="btn-link">在 Codex 中打开 ↗<\/button>/);
  assert.doesNotMatch(source, /codex:\/\/threads\//);
  assert.doesNotMatch(source, /external\.href\s*=/);
  assert.match(source, /studioOpenCodexThread\(task\.sessionId\)/);
});
