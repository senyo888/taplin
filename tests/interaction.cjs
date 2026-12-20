// Offline dashboard, real input dispatch and a synthetic orientation event source.
// Intercept the listener itself so even a machine with sensors cannot supply data.
const assert = require('node:assert/strict');
const { chromium, matrix, offlinePage } = require('./offline.cjs');
const { setup } = require('./host.cjs');

function sensors() {
  const events = new EventTarget();
  const add = window.addEventListener;
  const probe = window.probe = {
    attempts: 0, listeners: 0, angle: 0, answer: 'granted',
    tilt(beta, gamma) {
      events.dispatchEvent(Object.assign(new Event('deviceorientation'), { beta, gamma }));
    },
    secure(value) { Object.defineProperty(window, 'isSecureContext', { value, configurable: true }); }
  };
  probe.secure(true);
  Object.defineProperty(window, 'DeviceOrientationEvent', { configurable: true, value: {
    requestPermission() {
      probe.attempts++;
      if (probe.answer === 'wait') return new Promise(resolve => { probe.resolve = resolve; });
      if (probe.answer === 'throw') throw Error('permission unavailable');
      return Promise.resolve(probe.answer);
    }
  }});
  Object.defineProperty(screen, 'orientation', { value: { get angle() { return probe.angle; } } });
  window.addEventListener = function(type, listener, options) {
    if (type !== 'deviceorientation') return add.call(this, type, listener, options);
    probe.listeners++;
    options.signal.addEventListener('abort', () => probe.listeners--, { once: true });
    events.addEventListener(type, listener, options);
  };
}

async function exercise(browser, width, height, theme, reduced) {
  const { page, errors } = await offlinePage(browser, width, height, theme, reduced, true, undefined, true);
  // Dispose the preview's original real-time departure before replacing its clock.
  await page.evaluate(() => document.body.replaceChildren());
  const epoch = new Date('2026-01-01T00:00:00Z');
  await page.clock.install({ time: epoch });
  await page.clock.pauseAt(new Date(epoch.getTime() + 1000));
  await page.evaluate(sensors);
  await page.evaluate(setup, 'floating');
  await page.evaluate(() => { hostTest.view.lovelace = hostTest.dashboard; });
  const pet = page.locator('button.pet');
  const light = page.getByRole('button', { name: /^Taplin settings/ });
  const settings = page.getByRole('dialog', { name: 'Taplin settings' });
  const close = () => settings.getByRole('button', { name: 'Close settings' }).tap();
  const toggle = settings.getByRole('switch', { name: 'Follow tilt' });
  const hint = settings.locator('#tilt-hint');
  const counts = () => page.evaluate(() => [probe.attempts, probe.listeners]);
  const saved = () => page.evaluate(() => Object.entries(localStorage));
  const moving = async () => (await light.getAttribute('data-state')) === 'moving';
  const pose = () => pet.locator('.pet-visual').getAttribute('data-pose');
  const position = () => pet.boundingBox();
  const inset = () => pet.evaluate(button => {
    const surface = button.getRootNode().host.getBoundingClientRect();
    const rect = button.getBoundingClientRect();
    return [surface.right - rect.right, surface.bottom - rect.bottom];
  });
  const reset = async () => {
    await light.tap();
    await settings.getByRole('button', { name: 'Reset position' }).tap();
  };
  const flick = async (dx, dy, hold = 0) => {
    const p = await position();
    const x = p.x + 36, y = p.y + 36;
    const driver = browser.browserType() === chromium && width < 600 ?
      await page.context().newCDPSession(page) : null;
    const touch = (type, points) => driver.send('Input.dispatchTouchEvent', { type, touchPoints: points });
    if (driver) await touch('touchStart', [{ x, y }]);
    else {
      await page.mouse.move(x, y);
      await page.mouse.down();
    }
    for (let i = 1; i <= 3; i++) {
      await page.clock.runFor(16);
      const a = x + i * dx / 3, b = y + i * dy / 3;
      if (driver) await touch('touchMove', [{ x: a, y: b }]);
      else await page.mouse.move(a, b);
    }
    if (hold) {
      // PointerEvent.timeStamp can use the platform clock in automation.
      await page.clock.runFor(hold);
      await page.waitForTimeout(hold);
    }
    if (driver) {
      await touch('touchEnd', []);
      await driver.detach();
    } else await page.mouse.up();
    await page.mouse.move(1, 1);
  };
  await pet.waitFor();
  await page.waitForFunction(diameter => {
    const host = hostTest.view.shadowRoot.querySelector('taplin-launcher');
    const pet = host.shadowRoot.querySelector('.pet');
    return pet.offsetWidth === diameter && host.clientHeight - pet.offsetTop === diameter + 48;
  }, width >= 700 ? 83 : 72, { polling: 20 });
  assert.deepEqual(await inset(), [32, 48]);
  const start = await position();
  await flick(36, -18);
  const release = await position();
  assert.ok(release.x > start.x && release.y < start.y);
  assert.equal(await moving(), !reduced);
  const samples = [];
  for (let i = 0; i < 40; i++) {
    await page.clock.runFor(48);
    const p = await position();
    assert.ok(p.x >= 11.9 && p.y >= 59.9 && p.x + p.width <= width - 11.9 &&
      p.y + p.height <= height - 11.9);
    samples.push(p);
  }
  if (reduced) assert.deepEqual(samples.at(-1), release);
  else {
    assert.ok(samples[0].y < release.y);
    assert.ok(samples[5].x < release.x && samples[5].y < samples[0].y);
    assert.ok(samples[12].x < samples[4].x);
  }
  assert.equal(await moving(), false);
  assert.deepEqual(samples.at(-1), samples.at(-3));
  assert.equal(await page.locator('dialog[open]').count(), 0);
  await reset();
  assert.deepEqual(await position(), start);
  await flick(-42, -42, 130);
  assert.equal(await moving(), false);
  const precise = await position();
  await page.clock.runFor(110);
  assert.deepEqual(await position(), precise);
  await reset();
  if (!reduced) {
    await flick(-60, -30);
    await page.clock.runFor(140);
    assert.equal(await moving(), true);
    const catchSpot = await position();
    await page.touchscreen.tap(catchSpot.x + 36, catchSpot.y + 36);
    await page.getByRole('dialog', { name: 'Text Assist' }).waitFor();
    assert.equal(await page.getByRole('textbox').inputValue(), '');
    assert.equal(await moving(), false);
    await page.keyboard.press('Escape');
    const caught = await position();
    assert.ok(Math.hypot(caught.x - catchSpot.x, caught.y - catchSpot.y) < 1);
    await reset();
    await flick(-42, -30);
    await page.clock.runFor(100);
    await page.keyboard.press('Escape');
    assert.equal(await moving(), false);
    await reset();
  }
  assert.deepEqual(await counts(), [0, 0]);
  await light.tap();
  assert.ok(await toggle.isVisible());
  assert.ok(await settings.evaluate(d => d.scrollHeight <= d.clientHeight + 1));
  assert.equal(await toggle.isDisabled(), reduced);
  if (reduced) {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.waitForFunction(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  await close();
  await page.evaluate(() => probe.secure(false));
  await light.tap();
  assert.ok(await toggle.isDisabled());
  assert.match(await hint.innerText(), /HTTPS/);
  assert.deepEqual(await counts(), [0, 0]);
  await close();
  await page.evaluate(() => probe.secure(true));
  await light.tap();
  assert.equal(await page.locator('taplin-launcher').evaluate(el => typeof el.toggleTilt), 'undefined');
  await toggle.evaluate(button => button.click());
  assert.deepEqual(await counts(), [0, 0]);
  for (const answer of ['denied', 'throw']) {
    await page.evaluate(a => { probe.answer = a; }, answer);
    await toggle.tap();
    assert.equal(await toggle.isChecked(), false);
    assert.equal((await counts())[1], 0);
  }
  await page.evaluate(() => { probe.answer = 'granted'; });
  await toggle.tap();
  assert.deepEqual(await counts(), [3, 1]);
  await page.evaluate(() => { probe.tilt(null, null); probe.tilt(NaN, 9); });
  await page.clock.fastForward(4600);
  assert.deepEqual(await counts(), [3, 0]);
  assert.equal(await toggle.isChecked(), false);
  assert.deepEqual(await saved(), []);
  const tilt = async (beta, gamma, steps = 1) => {
    for (let i = 0; i < steps; i++) {
      await page.clock.runFor(40);
      await page.evaluate(([b,g]) => probe.tilt(b,g), [beta,gamma]);
    }
  };
  await toggle.tap();
  await tilt(30, 2);
  assert.ok(await toggle.isChecked());
  const key = 'taplin:tilt:v1:["ha","one"]';
  assert.deepEqual(await saved(), [[key, 'on']]);
  await tilt(30, 23, 4);
  await close();
  await tilt(30, 23, 2);
  assert.equal(await pose(), 'look4', 'direction held across closing settings');
  await tilt(30, 2, 8);
  const fixed = await position();
  await tilt(31, 3, 4);
  assert.doesNotMatch(await pose(), /^look/);
  await tilt(30, 23, 4);
  assert.equal(await pose(), 'look4');
  await tilt(10, -18, 7);
  assert.equal(await pose(), 'look14');
  await tilt(30, 2, 8);
  assert.equal(await pose(), 'idle');
  await page.evaluate(() => { probe.angle = 90; });
  await tilt(60, -10);
  assert.equal(await pose(), 'idle');
  await tilt(60, 12, 5);
  assert.equal(await pose(), 'look0');
  assert.deepEqual(await position(), fixed);
  await page.clock.fastForward(2500);
  assert.equal(await pose(), 'idle');
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await tilt(-20, 50);
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await tilt(20, 10);
  assert.equal(await pose(), 'idle', 'fresh centre after focus');
  await light.tap();
  assert.deepEqual(await saved(), [[key, 'on']]);
  await toggle.tap();
  assert.deepEqual(await saved(), []);
  assert.deepEqual(await counts(), [4, 0]);
  await page.evaluate(() => { probe.answer = 'wait'; });
  await toggle.tap();
  await page.evaluate(() => {
    window.dispatchEvent(new Event('blur'));
    probe.resolve('granted');
  });
  await tilt(10, 10);
  assert.equal(await toggle.isChecked(), false);
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await tilt(50, 20);
  assert.ok(await toggle.isChecked());
  await toggle.tap();
  await toggle.tap();
  await page.evaluate(() => {
    hostTest.identity('other');
    probe.resolve('granted');
  });
  assert.deepEqual(await counts(), [6, 0]);
  assert.deepEqual(await saved(), []);
  assert.ok(await settings.isHidden());
  await page.evaluate(() => {
    delete DeviceOrientationEvent.requestPermission;
    hostTest.view.setConfig({ ...hostTest.config, taplin: { placement: 'card' } });
  });
  await page.clock.runFor(100);
  await light.tap();
  await toggle.tap();
  await tilt(40, 0);
  await close();
  await tilt(65, 0, 4);
  assert.equal(await pose(), 'look4');
  assert.deepEqual(await counts(), [6, 1]);
  const background = async hidden => {
    await page.evaluate(hidden => {
      if (hidden) Object.defineProperty(document, 'hidden', { value: true, configurable: true });
      else delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
    await page.clock.runFor(100);
  };
  await light.tap();
  assert.ok(await toggle.isChecked());
  await background(true);
  assert.ok(await settings.isHidden());
  assert.deepEqual(await counts(), [6, 0]);
  await background(false);
  await page.waitForFunction(() => probe.listeners === 1);
  await light.tap();
  assert.ok(await toggle.isChecked());
  await background(true);
  assert.ok(await settings.isHidden());
  assert.deepEqual(await counts(), [6, 0]);
  await background(false);
  await page.waitForFunction(() => probe.listeners === 1);
  await pet.tap();
  await page.getByRole('dialog', { name: 'Text Assist' }).waitFor();
  await page.clock.fastForward(4300);
  assert.deepEqual(await counts(), [6, 1], 'chat does not consume calibration timeout');
  await page.keyboard.press('Escape');
  await pet.locator('.pet-visual[data-pose="idle"]').waitFor();
  await page.clock.fastForward(500);
  assert.deepEqual(await counts(), [6, 1], 'full calibration window after closing chat');
  await tilt(45, 0);
  assert.doesNotMatch(await pose(), /^look/, 'recalibrate on return');
  await tilt(65, 0, 5);
  assert.equal(await pose(), 'look4');
  assert.deepEqual(await counts(), [6, 1]);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForFunction(() => probe.listeners === 0);
  assert.doesNotMatch(await pose(), /^look/);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.waitForFunction(() => probe.listeners === 1);
  await tilt(20, 0);
  await page.clock.fastForward(5000);
  await light.tap();
  const retry = settings.getByRole('button', { name: 'Retry tilt' });
  await retry.waitFor();
  await tilt(21, 0);
  assert.ok(await retry.isHidden());
  await page.evaluate(() => {
    probe.remove = Storage.prototype.removeItem;
    Storage.prototype.removeItem = () => { throw Error('unavailable'); };
  });
  await toggle.tap();
  assert.ok(!await toggle.isChecked());
  await background(true);
  await background(false);
  await light.tap();
  assert.deepEqual(await counts(), [6, 0], 'a failed removal cannot reactivate tilt on resume');
  await page.evaluate(() => { Storage.prototype.removeItem = probe.remove; });
  await settings.getByRole('button', { name: 'Retry saving Off' }).tap();
  assert.deepEqual(await saved(), []);
  await toggle.tap();
  await tilt(23, 2);
  assert.deepEqual(await counts(), [6, 1]);
  await page.evaluate(() => { hostTest.connection.connected = false; probe.tilt(35, 19); });
  assert.deepEqual(await counts(), [6, 0]);
  await page.evaluate(() => { hostTest.connection.connected = true; });
  await page.evaluate(() => hostTest.identity('one'));
  assert.deepEqual(await counts(), [6, 0]);
  await page.evaluate(() => hostTest.view.remove());
  assert.deepEqual(await page.evaluate(() =>
    [hostTest.calls, hostTest.runs, stats.forbidden, stats.listeners, stats.observers, stats.timers]),
  [[], [], [], 0, 0, 0]);
  assert.deepEqual(errors, []);
  await page.close();
  console.log('PASS inset, coast, bounce, catch, tilt, rotation, permission and teardown', width);
}

// Two dashboards on the same origin share an account preference. Permission
// is mocked before each navigation, including a fresh page with no grant.
async function persistence(browser) {
  const { fixture } = require('./adoption.cjs');
  const { context, openPage } = await fixture(browser, 390, 844, 'dark', false);
  const key = 'taplin:tilt:v1:["ha","one"]';
  try {
    await context.addInitScript(sensors);
    const { page, action, mount, reload, quiet } = await openPage();
    const paw = page.locator('.beacon');
    const toggle = page.getByRole('switch', { name: 'Follow tilt' });
    const retry = action('Retry tilt');
    const count = () => page.evaluate(() => [probe.attempts, probe.listeners]);
    const reading = () => page.evaluate(() => probe.tilt(20, 0));
    const listening = () => page.waitForFunction(() => probe.listeners === 1);
    const stopped = () => page.waitForFunction(() => probe.listeners === 0);
    await mount();
    await paw.tap();
    await toggle.tap();
    await reading();
    await quiet();
    await reload('card');
    await listening();
    assert.deepEqual(await count(), [0, 1], 'reload does not request permission');
    await reading();
    await paw.tap();
    assert.ok(await toggle.isChecked());
    await action('Hide pet').tap();
    await stopped();
    await paw.tap();
    await action('Show pet').tap();
    await listening();
    await reading();
    assert.deepEqual(await count(), [0, 1]);
    await page.evaluate(() => hostTest.identity('different'));
    await stopped();
    await paw.tap();
    assert.ok(!await toggle.isChecked());
    await page.evaluate(() => hostTest.identity('one'));
    await listening();
    // No sensor events after resuming. Keep the choice without repeatedly
    // requesting permission. Retry is an explicit, trusted action only.
    await paw.tap();
    await retry.waitFor({timeout: 8000});
    assert.deepEqual(await count(), [0, 0]);
    await retry.evaluate(b => b.click());
    assert.deepEqual(await count(), [0, 0]);
    await page.evaluate(() => { probe.answer = 'denied'; });
    await retry.tap();
    assert.deepEqual(await count(), [1, 0]);
    assert.ok(await toggle.isChecked());
    await page.evaluate(() => { probe.answer = 'granted'; });
    await retry.tap();
    await reading();
    assert.deepEqual(await count(), [2, 1]);
    assert.ok(await retry.isHidden());
    await action('Close settings').tap();
    const other = await openPage();
    await other.page.evaluate(() => history.replaceState({}, '', '/second/test'));
    await other.mount();
    await other.page.waitForFunction(() => probe.listeners === 1);
    await other.page.evaluate(() => probe.tilt(10, 4));
    await other.page.locator('.beacon').tap();
    await other.page.getByRole('switch').tap();
    await stopped();
    assert.equal(await page.evaluate(k => localStorage.getItem(k), key), null);
    await other.quiet();
    await other.page.close();
    await reload();
    await paw.tap();
    assert.deepEqual(await count(), [0, 0]);
    assert.ok(!await toggle.isChecked());
    await page.evaluate(() => { Storage.prototype.setItem = () => { throw Error('storage unavailable'); }; });
    await toggle.tap();
    await reading();
    assert.ok(await toggle.isChecked());
    assert.match(await page.locator('#tilt-hint').innerText(), /visit/);
    await reload();
    await paw.tap();
    assert.deepEqual(await count(), [0, 0]);
    await quiet();
    console.log('PASS automatic tilt, reload, hide, accounts, retry, cross-view revocation and unavailable storage');
  } finally { await context.close(); }
}

matrix(exercise, persistence).catch(error => { console.error(error); process.exitCode = 1; });
