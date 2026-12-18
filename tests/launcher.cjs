const assert = require('node:assert/strict');
const manifest = require('../hacs.json');
const path = require('node:path');
const { chromium, webkit, captures, moduleBytes, matrix, offlinePage } = require('./offline.cjs');

const selector = 'taplin-launcher button.pet';
const active = { enabled: true, active: true, editing: false, preview: false, blocked: false };
const centre = box => [box.x + box.width / 2, box.y + box.height / 2];
const expected = { pipeline: 'preferred', startListening: false };

async function geometry(browser) {
  const page = await browser.newPage({ offline: true, serviceWorkers: 'block', viewport: { width: 390, height: 760 } });
  await page.route('**/*', route => route.abort());
  await page.setContent(`<style>
    body{margin:0}section{position:relative;overflow:clip;transform:translateZ(0);height:600px}
    main{overflow:auto;height:100%}article{transform:translateZ(0);overflow:hidden;height:82px}
    span{display:block;height:1300px}button{width:56px;height:56px;bottom:10px;right:10px}
    </style><section><main><article><button style="position:fixed">inside</button></article>
    <span></span></main><button style="position:absolute">sibling</button></section>`);
  const tops = () => page.locator('button').evaluateAll(list => list.map(b => b.getBoundingClientRect().top));
  assert.deepEqual(await tops(), [16, 534]);
  await page.locator('main').evaluate(m => m.scrollTop = 300);
  assert.deepEqual(await tops(), [-284, 534]);
  // Loading twice registers once without presenting or reading any host context.
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const n of [1, 2]) {
    await page.addScriptTag({ type: 'module', content: moduleBytes.toString() + '\nwindow.loaded = ' + n });
    await page.waitForFunction(i => window.loaded === i, n, { timeout: 3000 });
    if (n === 1) await page.evaluate(() => { window.first = customElements.get('taplin-launcher'); });
  }
  assert.deepEqual(errors, []);
  assert.ok(await page.evaluate(() => Boolean(first)));
  assert.ok(await page.evaluate(() => first === customElements.get('taplin-launcher')));
  assert.equal(await page.locator('taplin-launcher').count(), 0);
  await page.close();
}

async function exercise(browser, width, height, theme, reduced) {
  const { page, errors } = await offlinePage(browser, width, height, theme, reduced);
  const pet = page.locator(selector);
  const dialog = page.getByRole('dialog');
  const click = id => page.locator('#' + id).click();
  const check = async count => {
    const state = await page.evaluate(() => window.stats);
    assert.deepEqual(state.opens, Array(count).fill(expected));
    assert.deepEqual(state.forbidden, []);
    assert.deepEqual(errors, []);
    return state;
  };
  const capture = async name => {
    if (captures && browser.browserType() === chromium) {
      await page.screenshot({ path: path.join(captures, width + '-' + name + '.png'), animations: 'disabled' });
    }
  };
  const within = async () => {
    const box = await pet.boundingBox();
    const area = await page.locator('#view').boundingBox();
    assert.ok(box && box.width >= 48 && box.height >= 48);
    assert.ok(box.x >= area.x + 11 && box.y >= area.y + 11);
    assert.ok(box.x + box.width <= area.x + area.width - 11 && box.y + box.height <= area.y + area.height - 11);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    return box;
  };

  await click('settings');
  await page.selectOption('#mode', 'native');
  await click('apply');
  await pet.waitFor();
  const baseline = await check(0);
  const start = await within();
  assert.equal(manifest.name, 'Taplin');
  assert.ok((await page.title()).startsWith(manifest.name));
  assert.ok((await page.locator('.brand').innerText()).startsWith(manifest.name));
  assert.equal(await pet.count(), 1);
  const pinTarget = () => page.evaluate(() => {
    const pin = document.querySelector('#pin').getBoundingClientRect();
    return document.elementFromPoint(pin.x + pin.width / 2, pin.y + pin.height / 2).closest('button,taplin-launcher')?.localName;
  });
  assert.equal(await pinTarget(), 'button');
  assert.equal(await page.getByRole('button', { name: 'Open text Assist with ' + manifest.name }).count(), 1);
  if (reduced) assert.equal(await pet.evaluate(b => b.getAnimations({ subtree: true }).length), 0);
  await capture('home');
  const focused = async () => assert.ok(await pet.evaluate(b => b.getRootNode().activeElement === b));
  const close = async () => {
    await dialog.waitFor();
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.querySelector('taplin-launcher').shadowRoot.activeElement);
    await focused();
  };
  // A tap opens the unavailable case once. No retries or silent fallback.
  await click('availability');
  // Two quick touches on the same spot must not queue a second handoff.
  // Put the target below the Close button on the smallest screen.
  for (let i = 0; i < 3; i++) await pet.press('ArrowDown');
  const target = centre(await within());
  await page.touchscreen.tap(...target);
  await page.touchscreen.tap(...target);
  await page.getByRole('heading', { name: 'Assist unavailable' }).waitFor();
  await capture('unavailable');
  await close();
  await check(1);
  await pet.press('Home');
  await click('availability');
  const scroller = page.locator('main');
  const scroll = async top => scroller.evaluate((m, y) => { m.scrollTop = y; return m.scrollTop; }, top);
  const offset = await scroll(120);
  assert.ok(offset > 0);
  assert.deepEqual(await within(), start);
  await pet.tap();
  await page.getByRole('heading', { name: 'Text Assist' }).waitFor();
  assert.equal(await dialog.getByRole('textbox').inputValue(), '');
  assert.ok(await dialog.getByRole('button', { name: 'Send' }).isDisabled());
  await capture('tap');
  await dialog.getByRole('button', { name: 'Close' }).click();
  await page.waitForFunction(() => document.querySelector('taplin-launcher').shadowRoot.activeElement);
  await focused();
  assert.equal(await scroller.evaluate(m => m.scrollTop), offset);
  await check(2);
  await scroll(0);
  await page.locator('.tile').first().tap();
  assert.equal(await page.locator('.tile').first().getAttribute('aria-pressed'), 'false');

  const [x, y] = centre(start);
  const mouse = page.mouse;
  const drag = async (dx, dy, fromX = x, fromY = y) => {
    await mouse.move(fromX, fromY);
    await mouse.down();
    await mouse.move(fromX + dx, fromY + dy, { steps: 6 });
    await page.waitForTimeout(110); // hold to place precisely instead of flicking
    await mouse.up();
  };
  const hero = await page.locator('.scene').boundingBox();
  // Cover a real control deliberately, then recover it without activating Assist.
  const [px, py] = centre(await page.locator('#pin').boundingBox());
  await drag(px - x, py - y);
  assert.equal(await pinTarget(), 'taplin-launcher');
  const [cx, cy] = centre(await within());
  await drag(x - 145 - cx, hero.y + hero.height / 2 - cy, cx, cy);
  assert.equal(await pinTarget(), 'button');
  const moved = await within();
  assert.ok(moved.x <= start.x - 140);
  await capture('drag');
  await page.locator('#pin').tap();
  assert.equal(await page.locator('#pin').getAttribute('aria-pressed'), 'true');
  await click('reset');
  assert.deepEqual(await within(), start);
  // Long press, out and back, scroll mid-press, cancellation and lost capture.
  await mouse.move(x, y);
  await mouse.down();
  await page.waitForTimeout(580);
  await mouse.up();
  await check(2);
  await mouse.down();
  await mouse.move(x - 60, y);
  await mouse.move(x, y);
  await page.waitForTimeout(110);
  await mouse.up();
  await check(2);
  await mouse.down();
  await page.keyboard.press('Escape');
  await mouse.up();
  await check(2);
  await mouse.down();
  await scroll(95);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await mouse.up();
  await scroll(0);
  for (const type of ['pointercancel', 'lostpointercapture']) {
    await mouse.down();
    await pet.dispatchEvent(type, { pointerId: 1, isPrimary: true });
    await mouse.up();
  }
  await check(2);
  assert.ok(await dialog.isHidden());
  // Real touch drag where the browser driver exposes the touch sequence.
  if (browser.browserType() === chromium) {
    const driver = await page.context().newCDPSession(page);
    for (const [type, touchPoints] of [
      ['touchStart', [{ x, y }]], ['touchMove', [{ x: x - 145, y: y - 50 }]], ['touchEnd', []]
    ]) await driver.send('Input.dispatchTouchEvent', { type, touchPoints });
    assert.ok((await within()).x <= start.x - 140);
    await check(2);
    await click('reset');
    await driver.detach();
  }

  await click('reset');
  await page.locator('#pin').focus();
  // WebKit on macOS uses Option+Tab when full keyboard navigation is off.
  await page.keyboard.press(browser.browserType() === webkit && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab');
  await focused();
  assert.ok(await pet.evaluate(b => {
    const style = getComputedStyle(b), mark = getComputedStyle(b, '::after');
    return b.matches(':focus-visible') && style.outlineStyle === 'none' && style.boxShadow === 'none' &&
      mark.content !== 'none' && parseFloat(mark.height) >= 3 && parseFloat(mark.width) >= 30 &&
      mark.backgroundColor !== 'rgba(0, 0, 0, 0)' && mark.pointerEvents === 'none';
  }));
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Shift+ArrowUp');
  const shifted = await within();
  assert.equal(shifted.x, start.x - 96);
  assert.equal(shifted.y, start.y - 4);
  for (let i = 0; i < Math.floor((shifted.y - hero.y - 32) / 24); i++) {
    await page.keyboard.press('ArrowUp');
  }
  await focused();
  await capture('keyboard');
  await page.keyboard.press('Home');
  assert.deepEqual(await within(), start);
  await check(2);
  for (const key of ['ArrowLeft', 'Escape']) {
    await page.keyboard.down('Space');
    await page.keyboard.press(key);
    await page.keyboard.up('Space');
    await check(2);
  }
  await page.keyboard.press('Home');
  await page.keyboard.press('Enter');
  await close();
  await check(3);
  await page.keyboard.press('Space');
  await close();
  await check(4);
  await pet.dblclick();
  await close();
  await check(5);
  // Keep the pet in bounds in a transformed, clipped, resized host.
  await drag(400, 400);
  const corner = await within();
  assert.equal(corner.x - start.x, 32);
  assert.equal(corner.y - start.y, 48);
  await page.setViewportSize({ width: 640, height: 350 });
  await page.waitForFunction(() => {
    const view = document.querySelector('#view');
    const b = view.querySelector('taplin-launcher').shadowRoot.querySelector('button');
    return b.getBoundingClientRect().bottom <= view.getBoundingClientRect().bottom;
  });
  await within();
  await page.setViewportSize({ width, height });
  await click('reset');
  await mouse.move(x, y);
  await mouse.down();
  await page.locator('#view').evaluate(v => { v.style.width = '97%'; });
  await page.waitForFunction(() => {
    const el = document.querySelector('taplin-launcher');
    return el.shadowRoot.querySelector('button').offsetLeft + 72 + 32 === el.clientWidth;
  });
  await mouse.up();
  await page.locator('#view').evaluate(v => { v.style.width = ''; });
  await check(5);
  await page.locator('#view').evaluate(v => { v.style.height = '68px'; });
  await pet.waitFor({ state: 'hidden' });
  await page.locator('#view').evaluate(v => { v.style.height = ''; });
  await pet.waitFor();
  await within();
  await check(5);
  const [beforeX, beforeY] = centre(await within());
  await drag(px - beforeX, py - beforeY, beforeX, beforeY);
  assert.equal(await pinTarget(), 'taplin-launcher');
  await click('hide');
  assert.equal(await pet.count(), 0);
  await page.locator('#pin').click();
  assert.equal(await page.locator('#pin').getAttribute('aria-pressed'), 'false');
  await click('hide');
  await click('garden');
  await capture('garden');
  assert.equal(await pet.count(), 0);
  await click('stock');
  await page.getByText('Dashboard Assist', { exact: true }).waitFor();
  await page.keyboard.press('Escape');
  await click('home');
  await click('edit');
  assert.equal(await pet.count(), 0);
  await click('edit');
  await pet.waitFor();
  await check(5);

  // Navigate away while the fake host is showing a dialog.
  await pet.tap();
  await dialog.waitFor();
  await page.evaluate(() => document.querySelector('#garden').click());
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(await pet.count(), 0);
  await click('home');
  await check(6);

  // Explicit hidden-page notifications remove the active surface and animation.
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  assert.equal(await pet.count(), 0);
  assert.equal((await check(6)).observers, 0);
  await page.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await pet.waitFor();

  // Host state churn, invalid opt-in, duplicates and a genuinely detached node.
  const identities = await page.evaluate(state => {
    const el = document.querySelector('taplin-launcher');
    const adapter = { openText() {} };
    const count = () => [...document.querySelectorAll('taplin-launcher')]
      .filter(node => node.shadowRoot.querySelector('button')).length;
    const observations = [];
    for (const patch of [{ enabled: 'true' }, { active: false }, { preview: true },
      { editing: true }, { blocked: true }, { blocked: undefined }]) {
      el.configure({ ...state, ...patch }, adapter);
      observations.push(count());
    }
    el.configure(state, {});
    observations.push(count());
    el.configure(state, adapter);
    const other = document.createElement('taplin-launcher');
    other.configure(state, adapter);
    el.after(other);
    observations.push(count());
    other.remove();
    const parent = el.parentElement;
    for (let i = 0; i < 30; i++) {
      el.configure(state, adapter);
      el.configure({ ...state, active: false }, adapter);
      el.configure(state, adapter);
      el.remove();
      parent.append(el);
      if (count()) throw new Error('Stale opt-in followed a detached element');
      el.configure(state, adapter);
    }
    window.dispatchEvent(new Event('pagehide'));
    observations.push(count());
    window.dispatchEvent(new Event('pageshow'));
    observations.push(count());
    return observations;
  }, active);
  assert.deepEqual(identities, [0, 0, 0, 0, 0, 0, 0, 1, 0, 1]);
  const churn = await check(6);
  assert.equal(churn.observers, 1);
  assert.equal(churn.listeners, baseline.listeners);

  // One request even for repeated activation while pending. Old callbacks cannot
  // reclaim focus, reopen or change the replacement instance after cancellation.
  await page.evaluate(state => {
    const el = document.querySelector('taplin-launcher');
    const adapter = {
      openText({ signal }) {
        window.pending = signal;
        return new Promise((_, reject) => { window.late = reject; });
      }
    };
    el.configure(state, adapter);
    const b = el.shadowRoot.querySelector('button');
    b.click();
    b.click();
    el.configure({ ...state, active: false }, adapter);
    el.configure(state, adapter);
    document.querySelector('#home').focus();
    window.late(new Error('synthetic detail'));
  }, active);
  assert.deepEqual(await page.evaluate(() => [
    pending.aborted, document.activeElement.id,
    document.querySelector('taplin-launcher').shadowRoot.querySelector('[role=status]').textContent
  ]), [true, 'home', '']);
  await check(7);
  await page.evaluate(state => {
    const el = document.querySelector('taplin-launcher');
    el.configure(state, { openText() { throw Error('synthetic detail'); } });
  }, active);
  await page.evaluate(() => {
    document.documentElement.dir = 'rtl';
    document.documentElement.style.fontSize = '150%';
    document.querySelector('taplin-launcher').resetPosition();
  });
  await within();
  assert.equal((await within()).x - (await page.locator('#view').boundingBox()).x, 12 + 32);
  await pet.focus();
  for (let i = 0; i < 32; i++) await page.keyboard.press('ArrowUp');
  const edge = await within();
  assert.ok(edge.y < (await page.locator('#view').boundingBox()).y + 24);
  await pet.tap();
  const error = page.getByRole('alertdialog');
  await error.waitFor();
  assert.ok(!(await error.textContent()).includes('synthetic detail'));
  await page.touchscreen.tap(...centre(edge));
  await check(8);
  await error.getByRole('button').tap();
  await error.waitFor({ state: 'hidden' });
  await page.waitForFunction(() => document.querySelector('taplin-launcher').shadowRoot.activeElement);
  await focused();
  await page.evaluate(() => document.querySelector('taplin-launcher').remove());
  await capture('removed');
  const end = await check(8);
  assert.deepEqual([end.listeners, end.observers, end.timers], [0, 0, 0]);
  assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
  await page.close();
  console.log('PASS', width, height, theme, reduced ? 'reduced' : 'normal');
}

matrix(exercise, geometry).catch(error => { console.error(error); process.exitCode = 1; });
