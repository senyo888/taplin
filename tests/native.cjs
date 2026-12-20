// An opt-in mock host is the only endpoint in these tests. Check the
// delivered action independently from the launcher request recorder.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { matrix, chromium, captures, offlinePage } = require('./offline.cjs');

async function contract(browser) {
  const { page, errors } = await offlinePage(browser, 390, 844, 'light', false);
  const checks = await page.evaluate(async () => {
    const Launcher = customElements.get('taplin-launcher');
    const el = document.querySelector('taplin-launcher');
    el.configure(null, null);
    const state = { enabled: true, active: true, editing: false, preview: false, blocked: false };
    const results = [];
    const check = (pass, label) => {
      if (!pass) throw Error(label);
      results.push(label);
    };
    let calls = 0;
    const never = () => { calls++; };
    for (const pipeline of [null, '', ' ', ' x', 'x\n', 'x\u2066y', 'x'.repeat(129), {}, true]) {
      assertThrows(() => Launcher.nativeAdapter({ pipeline, dispatch: never }));
    }
    function assertThrows(fn) {
      try { fn(); } catch { return; }
      throw Error('Invalid pipeline was accepted');
    }
    const adapter = Launcher.nativeAdapter({ dispatch: never });
    const request = { signal: new AbortController().signal, pipeline: 'preferred', startListening: false };
    for (const patch of [{ signal: null }, { signal: AbortSignal.abort() }, { startListening: true },
      { startListening: undefined }, { pipeline: 'different' }]) {
      let refused = false;
      try { await adapter.openText({ ...request, ...patch }); } catch { refused = true; }
      check(refused && calls === 0, 'No dispatch for invalid or cancelled request');
    }
    for (const dispatch of [
      () => { throw Error('Synthetic diagnostic'); },
      () => Promise.reject(Error('Synthetic diagnostic')),
      () => Promise.resolve({ text: 'Unexpected response' }),
      () => undefined
    ]) {
      let failed = false, ended;
      const bad = Launcher.nativeAdapter({ dispatch(action, lifecycle) {
        ended = lifecycle.signal;
        return dispatch();
      } });
      try { await bad.openText(request); } catch (error) {
        failed = !String(error).includes('Synthetic diagnostic');
      }
      check(failed && ended.aborted && window.stats.timers === 0, 'Require acknowledgement and dismissal');
    }
    const deliveries = [];
    function dispatch(action, lifecycle) {
      return new Promise((resolve, reject) => deliveries.push({ action, lifecycle, resolve, reject }));
    }
    const native = Launcher.nativeAdapter({ pipeline: 'exact-choice', dispatch });
    const button = () => el.shadowRoot.querySelector('.pet');
    el.configure(state, native);
    button().click();
    button().click();
    check(deliveries.length === 1 && window.stats.timers === 1, 'One unconfirmed handoff');
    const first = deliveries[0];
    check(Object.isFrozen(first.action) && Object.isFrozen(first.lifecycle) &&
      Object.keys(first.lifecycle).sort().join(',') === 'opened,signal', 'Isolated action and lifecycle');
    el.cancelPending();
    check(first.lifecycle.signal.aborted && pendingDelays().join() === '10000', 'Only the next wander remains');
    button().click();
    first.lifecycle.opened();
    first.reject(Error('Synthetic diagnostic'));
    await Promise.resolve();
    await Promise.resolve();
    check(!el.shadowRoot.querySelector('dialog[open]') && window.stats.timers === 1, 'Ignore stale rejection');
    const current = deliveries[1];
    current.lifecycle.opened();
    current.lifecycle.opened();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    button().click();
    check(!current.lifecycle.signal.aborted && deliveries.length === 2 && !window.stats.timers,
      'Host owns Escape after confirmation, with no timeout or second opening');
    current.resolve({ text: 'Private host content' });
    await Promise.resolve();
    await Promise.resolve();
    check(current.lifecycle.signal.aborted && !el.shadowRoot.textContent.includes('Private host content') &&
      button() === el.shadowRoot.activeElement, 'Dismissal returns focus without exposing content');
    let lost;
    const interrupted = Launcher.nativeAdapter({ dispatch(action, lifecycle) {
      lifecycle.opened();
      return Promise.reject(Error('Synthetic diagnostic'));
    } });
    try { await interrupted.openText(request); } catch (error) { lost = error.shown; }
    check(lost === true && !window.stats.timers, 'Distinguish failure after opening from no confirmation');

    // A confirmed handoff must still be revoked by view or identity change.
    button().click();
    deliveries[2].lifecycle.opened();
    el.configure({ ...state, active: false }, native);
    check(!button() && deliveries[2].lifecycle.signal.aborted, 'Leaving view cancels confirmed handoff');
    const next = Launcher.nativeAdapter({ dispatch });
    el.configure(state, next);
    button().click();
    const last = deliveries.at(-1);
    el.remove();
    last.lifecycle.opened();
    last.resolve();
    deliveries[2].resolve();
    await Promise.resolve();
    await Promise.resolve();
    check(!button() && last.lifecycle.signal.aborted && !window.stats.timers &&
      !window.stats.observers && !window.stats.listeners, 'Detach removes active resources');
    return { actions: deliveries.map(d => d.action), results, forbidden: window.stats.forbidden };
  });
  assert.deepEqual(checks.actions, ['exact-choice', 'exact-choice', 'exact-choice', 'preferred']
    .map(pipeline_id => ({ action: 'assist', start_listening: false, pipeline_id })));
  assert.deepEqual(checks.forbidden, []);
  assert.deepEqual(errors, []);
  await page.close();

  // A slow preference read cannot bring a picker back over another dialog.
  const delayed = await offlinePage(browser, 390, 844, 'light', false);
  const second = await offlinePage(browser, 736, 900, 'dark', false);
  for (const [account, control] of [['admin', 'stock'], ['standard', 'settings']]) {
    const p = delayed.page;
    await p.evaluate(next => {
      indexedDB.databases = () => new Promise(resolve => { window.release = () => resolve([]); });
      document.querySelector('#account').value = next;
      document.querySelector('#apply').click();
    }, account);
    await p.click('#pets');
    await p.click('#' + control);
    await p.evaluate(() => window.release());
    await p.waitForFunction(() => window.stats.timers === 0);
    assert.equal(await p.locator('dialog[open]').count(), 1);
    assert.equal(await p.locator('taplin-launcher dialog[open]').count(), 0);
    await p.keyboard.press('Escape');
    await p.click('#pets');
    await p.getByRole('dialog', { name: 'Choose a pet' }).waitFor();
    await p.keyboard.press('Escape');
  }
  await delayed.page.click('#settings');
  await delayed.page.selectOption('#mode', 'native');
  await delayed.page.click('#apply');
  await delayed.page.locator('button.pet').tap();
  await delayed.page.getByRole('textbox').fill('First client only');
  assert.equal(await second.page.locator('dialog[open]').count(), 0);
  await second.page.click('#stock');
  assert.equal(await second.page.getByRole('textbox').inputValue(), '');
  assert.equal(await delayed.page.getByRole('textbox').inputValue(), 'First client only');
  for (const client of [delayed, second]) {
    assert.deepEqual(client.errors, []);
    assert.deepEqual(await client.page.evaluate(() => window.stats.forbidden), []);
    await client.page.close();
  }

  // The source template should direct people to the built preview instead of
  // displaying an inert dashboard. No external page may be requested.
  const source = pathToFileURL(path.resolve(__dirname, '../fixtures/dashboard.html')).href;
  const preview = pathToFileURL(path.resolve(__dirname, '../build/preview.html')).href;
  const p = await browser.newPage({ offline: true, serviceWorkers: 'block' });
  const requested = [];
  p.setDefaultTimeout(3200);
  p.on('request', r => requested.push(r.url()));
  await p.route('**/*', r => [source, preview].includes(r.request().url()) ? r.continue() : r.abort());
  await p.goto(source);
  assert.equal(await p.getByRole('button').count(), 0);
  await p.getByRole('link', { name: 'Open the preview' }).click();
  await p.locator('button.pet').waitFor();
  assert.deepEqual(requested, [source, preview]);
  await p.close();
  console.log('PASS action contract, host lifetime, cancelled requests and source recovery');
}

async function exercise(browser, width, height, theme, reduced) {
  const { page, errors } = await offlinePage(browser, width, height, theme, reduced);
  const pet = page.locator('button.pet');
  const stock = page.locator('#stock');
  const alert = page.getByRole('alertdialog');
  const host = page.locator('#host-dialog');
  const dashboard = host.getByRole('dialog', { name: 'Dashboard Assist' });
  const chat = host.getByRole('dialog', { name: 'Text Assist' });
  const stats = () => page.evaluate(() => window.stats);
  const set = async options => {
    await page.click('#settings');
    for (const [key, value] of Object.entries(options)) await page.selectOption('#' + key, value);
    await page.click('#apply');
  };
  const capture = async name => {
    if (captures && browser.browserType() === chromium) {
      await page.screenshot({ path: path.join(captures, width + '-handoff-' + name + '.png') });
    }
  };
  const close = async () => {
    await page.keyboard.press('Escape');
    await page.locator('dialog[open]').waitFor({ state: 'detached' });
  };
  const verifyBlank = async (dialog, label) => {
    await dialog.waitFor();
    assert.equal(await dialog.getByRole('textbox').inputValue(), '');
    assert.equal(await dialog.getByRole('log').textContent(), '');
    assert.ok(await dialog.locator('.send').isDisabled());
    assert.ok((await dialog.locator('#identity').textContent()).startsWith(label + ' ·'));
    assert.equal(await page.locator('taplin-launcher textarea').count(), 0);
    assert.equal((await stats()).timers, 0);
  };

  const baseline = await stats();
  for (const placement of ['floating', 'card']) {
    const pipeline = placement === 'card' ? 'evening' : 'preferred';
    const label = placement === 'card' ? 'Evening' : 'Preferred';
    await set({ placement, mode: 'native', pipeline, handoff: 'unsupported' });
    if (placement === 'floating') await pet.press('ArrowLeft');
    const before = await pet.boundingBox();
    await pet.tap();
    await alert.waitFor();
    assert.equal(await host.locator('dialog').count(), 0);
    await capture(placement + '-unsupported');
    await alert.getByRole('button').click();
    await alert.waitFor({ state: 'hidden' });
    const failed = await stats();
    await stock.tap();
    await verifyBlank(dashboard, label);
    assert.deepEqual(await pet.boundingBox(), before);
    await dashboard.locator('.start button').first().click();
    assert.equal(await dashboard.getByRole('log').textContent(), '');
    await dashboard.locator('.send').click();
    await dashboard.getByText(/floor lamp is on/).waitFor();
    await capture(placement + '-reference');
    await close();
    assert.ok(await stock.evaluate(el => el === document.activeElement));
    assert.deepEqual(await pet.boundingBox(), before);
    const pending = reduced ? [] : [10000];
    assert.deepEqual(await page.evaluate(() => pendingDelays()), pending);
    assert.deepEqual(await stats(), { ...failed, timers: pending.length });

    await set({ handoff: 'ready' });
    await pet.press('Enter');
    await verifyBlank(chat, label);
    await chat.getByRole('textbox').fill('How bright is it?');
    await chat.locator('.send').click();
    await chat.getByText(/Which lights do you mean/).waitFor();
    await close();
    assert.ok(await pet.evaluate(el => el.getRootNode().activeElement === el));
    assert.deepEqual((await stats()).opens.at(-1), { pipeline, startListening: false });
    assert.deepEqual((await stats()).runs, []);
    await set({ handoff: 'silent' });
    await pet.tap();
    assert.equal((await stats()).timers, 1);
    await stock.focus();
    await page.keyboard.press('Escape');
    assert.ok(await stock.evaluate(el => el === document.activeElement));
    assert.deepEqual(await page.evaluate(() => pendingDelays()),
      reduced ? [] : [10000]);
    await pet.tap();
    await page.click('#settings');
    assert.equal((await stats()).timers, 0);
    assert.equal(await page.locator('dialog[open]').count(), 1);
    await page.click('#discard');
  }

  // A missing acknowledgement never switches to another assistant or view.
  await set({ handoff: 'silent' });
  const prior = (await stats()).opens.length;
  await pet.press('Space');
  await pet.press('Enter');
  await alert.waitFor({ timeout: 5000 });
  assert.equal((await stats()).opens.length, prior + 1);
  assert.equal((await stats()).timers, 0);
  assert.equal(await host.locator('dialog').count(), 0);
  await capture('unconfirmed');
  await close();
  await pet.press('Enter');
  assert.equal((await stats()).timers, 1);
  await stock.click();
  await verifyBlank(dashboard, 'Evening');
  assert.deepEqual((await stats()).runs, []);
  await dashboard.getByRole('textbox').fill('Draft for this session only');
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  assert.equal(await page.locator('textarea, [role=log], .pet').count(), 0);
  await page.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await pet.waitFor();
  await set({ scenario: 'slow' });
  await stock.click();
  await verifyBlank(dashboard, 'Evening');
  await dashboard.getByRole('textbox').fill('How warm is it?');
  await dashboard.locator('.send').click();
  await dashboard.locator('.stop').waitFor();
  await page.evaluate(() => {
    document.querySelector('#account').value = 'out';
    document.querySelector('#apply').click();
  });
  assert.equal(await page.locator('textarea,[role=log],.pet').count(), 0);
  assert.equal((await stats()).timers, 0);
  await stock.click();
  await page.getByRole('heading', { name: 'Dashboard Assist' }).waitFor();
  assert.equal(await page.locator('textarea').count(), 0);
  await close();
  await set({ account: 'standard', pipeline: 'missing' });
  await stock.click();
  await page.getByRole('heading', { name: 'Assist unavailable' }).waitFor();
  assert.equal(await page.locator('textarea').count(), 0);
  await close();
  await set({ mode: 'bubble', placement: 'floating', pipeline: 'preferred', scenario: 'normal' });
  await pet.tap();
  await page.locator('taplin-launcher textarea').waitFor();
  await close();
  const end = await stats();
  assert.deepEqual(end.opens.length, prior + 2);
  if (end.timers) assert.deepEqual(await page.evaluate(() => pendingDelays()), [10000]);
  assert.deepEqual({ ...end, opens: [], timers: 0 }, { ...baseline, timers: 0 });
  await page.locator('taplin-launcher').evaluate(el => el.remove());
  await stock.click();
  await verifyBlank(dashboard, 'Preferred');
  await close();
  assert.equal(await pet.count(), 0);
  const teardown = await stats();
  assert.deepEqual([teardown.observers, teardown.listeners, teardown.timers], [0, 0, 0]);
  assert.deepEqual(teardown.forbidden, []);
  assert.deepEqual(errors, []);
  await page.close();
  console.log('PASS native handoff, dashboard shortcut, focus and interruption', width);
}

matrix(exercise, contract).catch(error => { console.error(error); process.exitCode = 1; });
