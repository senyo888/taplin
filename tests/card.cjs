// Exercise the same launcher both beside a scroller and inside a clipped slot.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium, captures, matrix, offlinePage } = require('./offline.cjs');

async function configure(page, next, apply = true) {
  await page.click('#settings');
  for (const [key, value] of Object.entries(next)) await page.selectOption('#' + key, value);
  await page.click(apply ? '#apply' : '#discard');
}

async function sample(page, save = false) {
  await page.click('#pets');
  await page.locator('.sample').click();
  if (save) await page.locator('.remember').check();
  await page.locator('.apply').click();
  await page.getByRole('button', { name: 'Open text Assist with Ember' }).waitFor();
}

async function exercise(browser, width, height, theme, reduced) {
  const { page, errors } = await offlinePage(browser, width, height, theme, reduced);
  const pet = page.locator('button.pet');
  const slot = page.locator('#card-slot');
  const chat = page.getByRole('dialog', { name: 'Text Assist' });
  const box = () => pet.boundingBox();
  const stats = () => page.evaluate(() => window.stats);
  const focus = async () => assert.ok(await pet.evaluate(b => b.getRootNode().activeElement === b));
  const controls = () => page.locator('.tile').first().boundingBox();
  const scroll = async y => page.locator('main').evaluate(async (main, y) => {
    main.scrollTop = y;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return main.scrollTop;
  }, y);
  const capture = async name => {
    if (captures && browser.browserType() === chromium) {
      await page.screenshot({ path: path.join(captures, width + '-card-' + name + '.png') });
    }
  };
  const idle = async () => {
    const s = await stats();
    assert.deepEqual(s.opens, []);
    assert.deepEqual(s.runs, []);
    assert.deepEqual(s.forbidden, []);
    assert.deepEqual(errors, []);
  };
  const start = await controls();
  await sample(page);
  await configure(page, { placement: 'card' }, false);
  assert.ok(await slot.isHidden());
  assert.equal((await box()).width, 72);
  await page.click('#settings');
  assert.equal(await page.inputValue('#placement'), 'floating');
  await page.selectOption('#placement', 'card');
  await capture('settings');
  await page.click('#apply');
  await focus();
  const card = await box();
  assert.equal(await pet.count(), 1);
  assert.equal(await pet.getAttribute('aria-label'), 'Open text Assist with Ember');
  assert.equal(await slot.locator('button.pet').count(), 1);
  assert.deepEqual(await slot.boundingBox(), card);
  assert.ok(card.height >= 90 && card.width >= 240);
  assert.equal(Math.round((await controls()).y - start.y), Math.round(card.height + 12));
  assert.ok(await page.locator('#reset').isHidden());
  assert.equal(await pet.evaluate(b => b.getAnimations({ subtree: true }).length), reduced ? 0 : 1);
  await capture('home');

  // Normal flow means the card and neighbouring controls move together.
  const distance = await scroll(90);
  assert.equal(Math.round((await box()).y - card.y), -distance);
  assert.ok(distance > 0);
  await scroll(10000);
  const view = await page.locator('#view').boundingBox();
  const clipped = await box();
  if (width <= 390) {
    assert.ok(clipped.y + clipped.height < view.y);
    await page.waitForFunction(() => document.querySelector('taplin-launcher').shadowRoot
      .querySelector('button').getAnimations({ subtree: true }).length === 0);
    await page.click('#pets');
    await page.locator('.cancel').click();
    assert.equal(await pet.evaluate(b => b.getAnimations({ subtree: true }).length), 0);
  }
  await page.click('#find');
  await focus();
  const found = await box();
  assert.ok(found.y >= view.y - 1 && found.y + found.height <= view.y + view.height + 1);
  if (!reduced && width === 390) {
    // The visible strip must actually advance again after returning from
    // a clipped picker. A running animation alone could show a stale cell.
    const strip = pet.locator('canvas');
    const left = await strip.evaluate(el => el.getBoundingClientRect().left);
    await page.waitForFunction(x => document.querySelector('taplin-launcher').shadowRoot
      .querySelector('canvas').getBoundingClientRect().left !== x, left);
  }
  await idle();
  await scroll(0);
  const { mouse } = page;
  await mouse.move(card.x + 60, card.y + 40);
  await mouse.down();
  await mouse.move(card.x + 100, card.y + 40);
  await mouse.up();
  await mouse.down();
  await scroll(20);
  await mouse.up();
  await scroll(0);
  await pet.press('ArrowLeft');
  await pet.press('Home');
  assert.deepEqual(await box(), card);
  assert.equal(await chat.count(), 0);
  await idle();
  await page.locator('.tile').first().tap();
  assert.equal(await page.locator('.tile').first().getAttribute('aria-pressed'), 'false');
  await page.tap('#pin');
  assert.equal(await page.locator('#pin').getAttribute('aria-pressed'), 'true');
  if (browser.browserType() === chromium && width === 390) {
    await scroll(0);
    await page.locator('main').evaluate(m => {
      window.swipeDone = false;
      m.addEventListener('scrollend', () => { window.swipeDone = true; }, { once: true });
    });
    const driver = await page.context().newCDPSession(page);
    const x = card.x + 60, y = card.y + 50;
    await driver.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (const dy of [15, 30, 50, 75, 90, 100, 104, 105]) {
      await driver.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - dy }] });
    }
    await driver.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await driver.detach();
    await page.waitForFunction(() => window.swipeDone && document.querySelector('main').scrollTop > 25);
    assert.equal(await chat.count(), 0);
    await idle();
  }

  // The whole card is a single target. Its top-layer dialog escapes the clip.
  const beforeTap = await scroll(24);
  assert.ok(beforeTap > 0);
  await pet.tap({ position: { x: card.width - 20, y: 32 } });
  const input = chat.getByRole('textbox');
  assert.equal(await input.inputValue(), '');
  await idle();
  await input.fill('Are the blinds open?');
  await page.setViewportSize({ width, height: 360 });
  await page.waitForFunction(() => {
    const app = document.querySelector('taplin-launcher').shadowRoot;
    const dialog = [...app.children].find(el => el.shadowRoot).shadowRoot.querySelector('dialog');
    return dialog.getBoundingClientRect().bottom <= innerHeight;
  });
  for (const el of [input, chat.locator('.send'), chat.locator('.close')]) {
    const rect = await el.boundingBox();
    assert.ok(rect.y >= 0 && rect.y + rect.height <= 360);
  }
  await page.setViewportSize({ width, height });
  await chat.locator('.send').click();
  await chat.getByText('The blinds are open.').waitFor();
  await chat.locator('.companion canvas').waitFor();
  await capture('answer');
  await chat.getByRole('button', { name: 'Dismiss text Assist' }).tap();
  await chat.waitFor({ state: 'detached' });
  await focus();
  assert.equal(await page.locator('main').evaluate(m => m.scrollTop), beforeTap);
  await scroll(0);
  assert.deepEqual((await stats()).runs, [{ pipeline: 'preferred', followUp: false }]);

  // A host transition must cancel the old turn and clear the draft.
  await configure(page, { scenario: 'slow' });
  await pet.press('Enter');
  await input.fill('Which lights are on?');
  await chat.locator('.send').click();
  await chat.locator('.stop').waitFor();
  await page.evaluate(() => {
    document.querySelector('#placement').value = 'floating';
    document.querySelector('#apply').click();
  });
  assert.equal(await page.locator('textarea,[role=log]').count(), 0);
  assert.deepEqual(await page.evaluate(() => pendingDelays()), reduced ? [] : [10000]);
  assert.equal((await box()).width, 72);
  assert.equal(await pet.getAttribute('aria-label'), 'Open text Assist with Ember');
  assert.deepEqual(await controls(), start);
  await configure(page, { placement: 'card', mode: 'native', pipeline: 'evening', scenario: 'normal' });
  await pet.press('Space');
  assert.equal(await input.inputValue(), '');
  assert.equal(await page.locator('taplin-launcher textarea').count(), 0);
  await page.keyboard.press('Escape');
  await chat.waitFor({ state: 'detached' });
  await focus();
  assert.deepEqual((await stats()).opens, [{ pipeline: 'evening', startListening: false }]);
  assert.equal((await stats()).runs.length, 2);
  for (const [leave, back] of [['hide','hide'], ['edit','edit'], ['garden','home']]) {
    await page.click('#' + leave);
    assert.equal(await pet.count(), 0);
    assert.ok(await slot.isHidden());
    assert.equal((await stats()).observers, 0);
    if (leave !== 'garden') assert.deepEqual(await controls(), start);
    await page.click('#' + back);
    assert.equal(await pet.getAttribute('aria-label'), 'Open text Assist with Ember');
  }
  await configure(page, { account: 'out' });
  assert.ok(await slot.isHidden());
  assert.equal(await pet.count(), 0);
  await page.click('#stock');
  await page.getByRole('heading', { name: 'Dashboard Assist' }).waitFor();
  await page.keyboard.press('Escape');
  await configure(page, { account: 'standard' });
  assert.equal(await pet.getAttribute('aria-label'), 'Open text Assist with Taplin');
  if (width === 736) {
    await slot.evaluate(s => {
      document.documentElement.dir = 'rtl';
      document.documentElement.style.fontSize = '200%';
      s.style.width = '230px';
    });
    assert.ok(await pet.evaluate(b => b.scrollWidth <= b.clientWidth && b.offsetHeight >= 90));
  }
  await page.locator('taplin-launcher').evaluate(el => el.remove());
  const end = await stats();
  assert.deepEqual([end.timers, end.observers, end.listeners], [0, 0, 0]);
  assert.deepEqual(end.forbidden, []);
  assert.deepEqual(errors, []);
  await page.close();
  console.log('PASS dashboard card', width, 'footprint', card.height + 12);
}

async function transitions(browser) {
  const { page, errors } = await offlinePage(browser, 390, 844, 'light', false, true);
  const pet = page.locator('button.pet');
  await sample(page, true);
  await pet.press('ArrowLeft');
  await pet.press('ArrowUp');
  const saved = await pet.boundingBox();
  const position = () => page.evaluate(() => JSON.parse(localStorage.getItem(localStorage.key(0))).position);
  const original = await position();
  assert.ok(original.x < 1 && original.y < 1);
  await configure(page, { placement: 'card', account: 'admin' });
  await page.click('#pets');
  await page.locator('.cancel').click();
  assert.equal(await pet.getAttribute('aria-label'), 'Open text Assist with Taplin');

  // A delayed read finishing while the card is open must preserve the
  // floating coordinates even when a subsequent pace change rewrites the pet.
  await page.evaluate(() => {
    const databases = IDBFactory.prototype.databases;
    IDBFactory.prototype.databases = function() {
      IDBFactory.prototype.databases = databases;
      return new Promise(resolve => { window.releaseRead = () => resolve(databases.call(this)); });
    };
  });
  await configure(page, { account: 'standard' });
  await pet.tap();
  await page.getByRole('textbox').waitFor();
  await page.evaluate(() => window.releaseRead());
  await page.locator('.companion canvas').waitFor();
  await page.keyboard.press('Escape');
  await page.click('#pets');
  await page.selectOption('.pace', 'calm');
  await page.click('.apply');
  await page.locator('.apply').waitFor({ state: 'detached' });
  assert.deepEqual(await position(), original);
  await configure(page, { placement: 'floating' });
  assert.deepEqual(await pet.boundingBox(), saved);
  await page.reload();
  await pet.locator('canvas').waitFor();
  assert.deepEqual(await pet.boundingBox(), saved);
  // Two tabs share an artwork generation. A card-only change must keep
  // the latest move, including a reset to the default corner, from the other.
  const other = await page.context().newPage();
  const url = page.url();
  await other.route('**/*', route => route.request().url() === url ? route.continue() : route.abort());
  await other.goto(url);
  await other.locator('button.pet canvas').waitFor();
  await configure(page, { placement: 'card' });
  for (const [key, pace] of [['ArrowLeft', 'lively'], ['Home', 'normal']]) {
    await page.click('#pets');
    await page.selectOption('.pace', pace);
    await other.locator('button.pet').press(key);
    const latest = await position();
    if (key === 'Home') assert.equal(latest, null);
    else assert.ok(latest.x < original.x);
    await page.click('.apply');
    await page.locator('.apply').waitFor({ state: 'detached' });
    assert.deepEqual(await position(), latest);
    await other.reload();
    await other.locator('button.pet canvas').waitFor();
  }
  await other.close();
  await page.click('#pets');
  await page.click('.forget');
  await page.locator('.forget').waitFor({ state: 'detached' });

  // Model a second host with its own encapsulated scrolling layout, without
  // looking for a host DOM, global helpers, route changes or session tokens.
  await page.evaluate(() => {
    document.querySelector('taplin-launcher').remove();
    const host = document.createElement('div');
    host.id = 'probe';
    const outer = document.createElement('div');
    outer.id = 'outer';
    outer.style.cssText = 'height:200px;overflow:auto';
    outer.append(host);
    document.body.replaceChildren(outer);
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = '<section style="height:240px;overflow:auto;transform:translateZ(0)">' +
      '<div><taplin-launcher></taplin-launcher></div><div style="height:500px"></div></section>';
    const launcher = root.querySelector('taplin-launcher');
    const state = { active: true, enabled: true, preview: false, editing: false,
      blocked: false, placement: 'card', petScope: {} };
    const adapter = { label: 'Sample', runText({ signal }) {
      window.held = signal;
      return new Promise(resolve => { window.finish = resolve; });
    } };
    const other = document.createElement('taplin-launcher');
    const mounted = el => Boolean(el.shadowRoot.querySelector('.pet'));
    for (const patch of [{ blocked: true }, { editing: true }, { preview: true },
      { active: false }, { placement: 'invalid' }, { placement: null }]) {
      launcher.configure({ ...state, ...patch }, adapter);
      if (mounted(launcher)) throw Error('Mounted without an eligible card slot');
    }
    for (let i = 0; i < 30; i++) {
      launcher.configure(state, adapter);
      launcher.configure(state, adapter);
      launcher.after(other);
      other.configure(state, adapter);
      if (!mounted(launcher) || mounted(other)) throw Error('Wrong card ownership');
      other.remove();
      launcher.configure({ ...state, blocked: true }, adapter);
      if (window.stats.listeners || window.stats.observers) throw Error('Incomplete teardown');
    }
    launcher.configure(state, adapter);
    window.reconnect = () => {
      launcher.configure({ ...state, blocked: true }, adapter);
      launcher.configure(state, { ...adapter });
    };
  });
  // Scroll outside the card's own shadow root during a stationary press.
  const r = await pet.boundingBox();
  await page.mouse.move(r.x + 44, r.y + 36);
  await page.mouse.down();
  await page.locator('#outer').evaluate(el => { el.scrollTop = 20; });
  assert.equal((await pet.boundingBox()).y, r.y - 20);
  await page.mouse.up();
  assert.equal(await page.locator('textarea').count(), 0);
  await pet.tap();
  await page.getByRole('textbox').fill('Which lights are on?');
  await page.locator('.send').click();
  assert.ok(await page.evaluate(() => {
    window.reconnect();
    return window.held.aborted;
  }));
  assert.equal(await page.locator('textarea,[role=log]').count(), 0);
  await pet.tap();
  await page.evaluate(() => window.finish({ text: 'Late reply', conversationId: 'previous' }));
  assert.equal(await page.getByRole('log').textContent(), '');
  assert.equal(await page.getByRole('textbox').inputValue(), '');
  await page.locator('#probe').evaluate(el => el.remove());
  const stats = await page.evaluate(() => window.stats);
  assert.deepEqual(stats.runs, [{ pipeline: 'preferred', followUp: false }]);
  assert.deepEqual([stats.listeners, stats.observers, stats.timers], [0, 0, 0]);
  assert.deepEqual(stats.forbidden, []);
  assert.deepEqual(errors, []);
  await page.context().close();
  console.log('PASS saved position, isolated card, reconnect and late reply');
}

matrix(exercise, transitions).catch(error => { console.error(error); process.exitCode = 1; });
