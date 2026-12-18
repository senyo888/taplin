const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium, webkit, captures, matrix, offlinePage } = require('./offline.cjs');

async function exercise(browser, width, height, theme, reduced) {
  const { page, errors } = await offlinePage(browser, width, height, theme, reduced);
  const pet = page.locator('button.pet');
  const chat = page.getByRole('dialog', { name: 'Text Assist' });
  const dismiss = chat.getByRole('button', { name: 'Dismiss text Assist' });
  const input = chat.getByRole('textbox');
  const send = chat.getByRole('button', { name: 'Send', exact: true });
  const stats = () => page.evaluate(() => window.stats);
  const baseline = await stats();
  const log = chat.getByRole('log');
  const status = chat.getByRole('status');
  const capture = async name => {
    if (captures && browser.browserType() === chromium) {
      await page.screenshot({ path: path.join(captures, width + '-' + name + '.png'), animations: 'disabled' });
    }
  };
  const choose = async values => {
    await page.locator('#settings').click();
    for (const [key, value] of Object.entries(values)) await page.selectOption('#' + key, value);
    await page.locator('#apply').click();
  };
  const changeWhileOpen = values => page.evaluate(next => {
    for (const [id, value] of Object.entries(next)) document.getElementById(id).value = value;
    document.getElementById('apply').click();
  }, values);
  const checkClosed = async () => {
    await chat.waitFor({ state: 'detached' });
    assert.equal(await page.locator('textarea,[role=log]').count(), 0);
    const state = await stats();
    if (state.timers) assert.deepEqual(await page.evaluate(() => pendingDelays()), [10000]);
    assert.equal(state.observers, baseline.observers);
    assert.equal(state.listeners, baseline.listeners);
    assert.deepEqual(state.forbidden, []);
    assert.deepEqual(errors, []);
  };
  const close = async () => {
    await page.keyboard.press('Escape');
    await checkClosed();
    assert.ok(await pet.evaluate(b => b.getRootNode().activeElement === b));
  };
  const open = async () => {
    await pet.tap();
    await chat.waitFor();
    assert.equal(await input.inputValue(), '');
    assert.equal(await log.textContent(), '');
    assert.ok(await input.evaluate(el => el.getRootNode().activeElement === el));
    assert.ok(await send.isDisabled());
  };
  const ask = async text => {
    await input.fill(text);
    await send.click();
  };
  const bounds = async () => {
    const rect = await chat.boundingBox();
    const size = page.viewportSize();
    assert.ok(rect.x >= 0 && rect.y >= 0 && rect.x + rect.width <= size.width + 1 &&
      rect.y + rect.height <= size.height + 1, JSON.stringify(rect));
    assert.ok(await chat.evaluate(d => d.scrollWidth <= d.clientWidth + 1));
    return rect;
  };

  // Same questions in both presentations. Only the mock host owns native text.
  await page.locator('#settings').tap();
  await page.selectOption('#account', 'out');
  await page.locator('#discard').tap();
  assert.ok(await pet.isVisible());
  await page.locator('#settings').click();
  assert.equal(await page.locator('#account').inputValue(), 'standard');
  await page.locator('#discard').click();
  const offset = await page.locator('main').evaluate(m => { m.scrollTop = 30; return m.scrollTop; });
  for (const mode of ['bubble', 'native']) {
    if (mode === 'native') await choose({ mode, pipeline: 'evening' });
    await open();
    const rect = await bounds();
    if (mode === 'bubble') {
      const button = await pet.boundingBox();
      assert.ok(rect.y + rect.height < button.y);
      assert.deepEqual(await dismiss.boundingBox(), button);
      assert.equal((await stats()).opens.length, 0);
    } else {
      assert.equal(await dismiss.count(), 0);
      assert.ok(Math.abs(rect.y + rect.height / 2 - height / 2) <= 1);
      assert.deepEqual((await stats()).opens, [{ pipeline: 'evening', startListening: false }]);
      assert.equal(await page.locator('taplin-launcher textarea').count(), 0);
      assert.equal(await page.locator('#host-dialog textarea').count(), 1);
    }
    await capture(mode + '-open');
    await input.fill('   ');
    assert.ok(await send.isDisabled());
    await chat.getByText('Which lights are on?', { exact: true }).click();
    assert.equal(await input.inputValue(), 'Which lights are on?');
    await input.press('Enter');
    assert.equal(await log.textContent(), '');
    assert.equal((await stats()).runs.length, mode === 'bubble' ? 0 : 2);
    await input.focus();
    await page.keyboard.press(browser.browserType() === webkit && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab');
    assert.ok(await send.evaluate(b => b.getRootNode().activeElement === b &&
      getComputedStyle(b).outlineColor !== getComputedStyle(b).backgroundColor));
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    await chat.getByText(/floor lamp is on/).waitFor();
    await ask('How bright is it?');
    await chat.getByText(/70%/).waitFor();
    await capture(mode + '-reply');
    await close();
    assert.equal(await page.locator('main').evaluate(m => m.scrollTop), offset);
    assert.deepEqual((await stats()).runs, [
      { pipeline: 'preferred', followUp: false }, { pipeline: 'preferred', followUp: true }
    ]);
  }
  await choose({ mode: 'bubble', account: 'admin' });
  await open();
  await ask('How bright is it?');
  await chat.getByText(/Which lights do you mean/).waitFor();
  assert.deepEqual((await stats()).runs.at(-1), { pipeline: 'evening', followUp: false });
  await input.fill('draft for this session');
  await changeWhileOpen({ account: 'standard' });
  await checkClosed();
  await open();
  await changeWhileOpen({ pipeline: 'missing' });
  await checkClosed();
  await pet.click();
  await page.getByRole('heading', { name: 'Assist unavailable' }).waitFor();
  assert.equal(await page.locator('textarea').count(), 0);
  assert.deepEqual((await stats()).opens.at(-1), { pipeline: 'missing', startListening: false });
  await page.keyboard.press('Escape');
  for (const mode of ['native', 'bubble']) {
    await choose({ mode, pipeline: 'preferred', scenario: 'slow' });
    await open();
    await ask('How warm is it?');
    await status.filter({ hasText: /Waiting/ }).waitFor();
    await changeWhileOpen({ account: 'out' });
    assert.equal(await pet.count(), 0);
    assert.ok(await page.locator('#hint').isHidden());
    assert.ok(await page.locator('#reset').isDisabled());
    assert.equal(await page.locator('textarea,[role=log]').count(), 0);
    assert.equal((await stats()).timers, 0);
    await choose({ account: 'standard', scenario: 'normal' });
    await checkClosed();
    await open();
    await close();
  }

  // A mid-screen launcher uses the compact fallback if neither side fits.
  await pet.focus();
  for (let i = 0; i < 9; i++) await page.keyboard.press('ArrowUp');
  await open();
  await bounds();
  await page.setViewportSize({ width: 580, height: 340 });
  await page.waitForFunction(() => {
    const launcher = document.querySelector('taplin-launcher').shadowRoot;
    const d = launcher.lastElementChild.shadowRoot.querySelector('dialog');
    return d.getBoundingClientRect().bottom <= innerHeight;
  });
  await bounds();
  assert.ok(await chat.locator('header .companion').isVisible());
  await dismiss.tap();
  await checkClosed();
  await page.setViewportSize({ width, height });
  await page.locator('#reset').click();

  if (width === 390) {
    for (const [scenario, message] of [
      ['error', /failed/i], ['empty', /no reply/i], ['disconnect', /disconnected/i], ['silent', /timed out/i]
    ]) {
      await choose({ scenario });
      await open();
      const before = (await stats()).runs.length;
      await ask('How warm is it?');
      await status.filter({ hasText: message }).waitFor({ timeout: 6500 });
      assert.ok(await input.isVisible());
      assert.ok(await send.isDisabled());
      assert.equal((await stats()).runs.length, before + 1);
      assert.equal((await stats()).timers, 0);
      if (scenario === 'silent') await capture('timeout');
      await close();
    }
    await choose({ scenario: 'long' });
    await open();
    await ask('Room report');
    await chat.getByText(/Sample room report/).waitFor();
    assert.ok(await chat.locator('.feed').evaluate(d => d.scrollHeight > d.clientHeight));
    const feedTop = (await chat.locator('.feed').boundingBox()).y;
    const replyTop = (await chat.locator('.reply').boundingBox()).y;
    assert.ok(replyTop >= feedTop && replyTop < feedTop + 40);
    await bounds();
    await close();
    const second = await offlinePage(browser, 390, 844, 'light', false);
    try {
      await second.page.locator('#settings').click();
      await second.page.selectOption('#account', 'admin');
      await second.page.selectOption('#pipeline', 'evening');
      await second.page.locator('#apply').click();
      await second.page.locator('button.pet').click();
      const other = second.page.getByRole('textbox');
      await other.fill('How bright is it?');
      await second.page.getByRole('button', { name: 'Send', exact: true }).click();
      await second.page.getByText(/Which lights do you mean/).waitFor();
      await other.fill('second client');
      await open();
      assert.equal(await log.textContent(), '');
      await input.fill('first client');
      await page.evaluate(() => document.getElementById('garden').click());
      assert.equal(await page.locator('textarea').count(), 0);
      assert.equal(await other.inputValue(), 'second client');
      assert.deepEqual(second.errors, []);
      assert.deepEqual(await second.page.evaluate(() => window.stats.forbidden), []);
      await page.locator('#home').click();
    } finally { await second.page.close(); }
  }

  // A deliberately uncooperative transport lets tests resolve promises out of
  // order, even after abort, and supply arbitrary response data.
  await page.evaluate(() => {
    const el = document.querySelector('taplin-launcher');
    const state = { active: true, enabled: true, editing: false, preview: false, blocked: false };
    window.waiting = [];
    const adapter = {
      label: 'Test', pipeline: 'explicit',
      runText(request) {
        return new Promise(resolve => waiting.push({ signal: request.signal, resolve }));
      }
    };
    for (const invalid of [{ pipeline: '' }, { pipeline: null }, { label: '' }, { openText() {} }]) {
      el.configure(state, { ...adapter, ...invalid });
      if (el.shadowRoot.querySelector('.pet')) throw Error('invalid adapter mounted');
    }
    el.configure(state, adapter);
  });
  await open();
  await input.fill('First turn');
  await send.evaluate(b => { b.click(); b.click(); });
  assert.equal(await page.evaluate(() => waiting.length), 1);
  await chat.getByRole('button', { name: 'Stop waiting' }).click();
  assert.ok(await page.evaluate(() => waiting[0].signal.aborted));
  await ask('Second turn');
  const closeButton = chat.getByRole('button', { name: 'Close' });
  await closeButton.focus();
  await page.evaluate(() => waiting[0].resolve({ text: 'late first result', conversationId: 'stale' }));
  assert.ok(await status.filter({ hasText: /Waiting/ }).isVisible());
  const markup = '<img src=x onerror="throw Error()">\nSecond line';
  await page.evaluate(text => waiting[1].resolve({ text, conversationId: 'current' }), markup);
  assert.equal(await log.locator('.reply div').textContent(), markup);
  assert.equal(await log.locator('img').count(), 0);
  assert.ok(await closeButton.evaluate(b => b.getRootNode().activeElement === b));
  await ask('One more');
  assert.ok((await stats()).runs.at(-1).followUp);
  await dismiss.tap();
  await checkClosed();
  assert.ok(await pet.evaluate(b => b.getRootNode().activeElement === b));
  assert.ok(await page.evaluate(() => waiting[2].signal.aborted));
  await open();
  await page.evaluate(() => waiting[2].resolve({ text: 'late from another session' }));
  assert.equal(await log.textContent(), '');
  await ask('Fresh chat');
  assert.equal((await stats()).runs.at(-1).followUp, false);
  await page.evaluate(() => waiting[3].resolve({ text: 'x'.repeat(4097) }));
  await status.filter({ hasText: /too long/ }).waitFor();
  if (width === 736) {
    await page.evaluate(() => {
      document.documentElement.dir = 'rtl';
      document.documentElement.style.fontSize = '150%';
    });
    await bounds();
    await input.fill('a'.repeat(501));
    assert.ok((await input.inputValue()).length <= 500);
    await input.fill(' ');
    assert.ok(await send.isDisabled());
    await page.evaluate(() => {
      document.documentElement.dir = 'ltr';
      document.documentElement.style.fontSize = '';
    });
  }
  await ask('Leave now');
  await page.evaluate(() => document.querySelector('taplin-launcher').remove());
  assert.ok(await page.evaluate(() => waiting[4].signal.aborted));
  const end = await stats();
  assert.deepEqual([end.timers, end.observers, end.listeners], [0, 0, 0]);
  assert.deepEqual(end.forbidden, []);
  assert.deepEqual(errors, []);
  await page.close();
  console.log('PASS conversations', width, height, theme);
}

matrix(exercise).catch(error => { console.error(error); process.exitCode = 1; });
