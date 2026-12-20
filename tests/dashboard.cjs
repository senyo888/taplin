// The real custom view receives only synthetic host nodes and connection data.
const assert = require('node:assert/strict');
const { matrix, offlinePage } = require('./offline.cjs');
const { setup } = require('./host.cjs');

async function exercise(browser, width, height, theme, reduced) {
  const { page, errors } = await offlinePage(browser, width, height, theme, reduced, false, undefined, true);
  const epoch = new Date('2026-01-01T00:00:00Z');
  await page.clock.install({ time: epoch });
  await page.clock.pauseAt(new Date(epoch.getTime() + 1000));
  await page.evaluate(setup, 'card');
  await page.evaluate(rtl => {
    const { view, dashboard } = hostTest;
    if (rtl) view.dir = 'rtl';
    const control = view.shadowRoot.querySelector('.cards button');
    // Common names in a supplied card must never become Taplin settings.
    control.className = 'beacon head slot choose toggle';
    control.style.height = '1200px';
    view.style.setProperty('--taplin-card-height', '186px');
    // Opaque host cards and invisible dividers must not obscure Taplin's
    // backdrop or erase its boundary.
    view.style.setProperty('--ha-card-background', 'linear-gradient(red, blue)');
    view.style.setProperty('--card-background-color', 'white');
    view.style.setProperty('--divider-color', 'transparent');
    view.lovelace = dashboard;
  }, width === 736);
  const light = page.getByRole('button', { name: /^Taplin settings/ });
  const settings = page.getByRole('dialog', { name: 'Taplin settings' });
  const chat = page.getByRole('dialog', { name: 'Text Assist' });
  const pet = page.locator('button.pet');
  const portrait = pet.locator('.portrait');
  const state = () => light.getAttribute('data-state');
  const advance = async ms => { await page.clock.fastForward(ms); await page.clock.runFor(40); };
  const idle = async () => {
    assert.deepEqual(await page.evaluate(() => [hostTest.calls, hostTest.runs, stats.forbidden]), [[], [], []]);
    assert.deepEqual(errors, []);
  };
  await light.waitFor();
  const bounds = await pet.boundingBox();
  assert.equal(bounds.height, 186);
  const surface = await pet.evaluate(el => {
    const s = getComputedStyle(el);
    return [s.backgroundImage, s.backgroundColor, s.borderTopStyle, s.borderTopWidth, s.borderTopColor];
  });
  assert.deepEqual(surface.slice(0, 4), ['none', 'rgba(0, 0, 0, 0)', 'solid', '1px']);
  assert.doesNotMatch(surface[4], /^(transparent|rgba\(0, 0, 0, 0\))$|\/ 0\)$/);
  assert.ok(await light.locator('svg.speech-paw').isHidden(), 'Card shows only the LED');
  const dot = await light.boundingBox();
  assert.ok(dot.width >= 48 && dot.height >= 48);
  const lamp = () => light.evaluate(button => {
    const style = getComputedStyle(button, '::after');
    return { width: style.width, height: style.height, fill: style.backgroundImage,
      glow: style.boxShadow, animation: style.animationName, border: style.borderWidth };
  });
  const resting = await lamp();
  assert.deepEqual([resting.width, resting.height], ['5px', '5px']);
  assert.notEqual(resting.glow, 'none');
  assert.equal(resting.animation, 'none');
  assert.equal(dot.x - bounds.x, 2);
  assert.equal(bounds.y + bounds.height - (dot.y + dot.height), 2);
  const supplied = page.getByRole('button', { name: 'Independent room control' });
  assert.equal(await supplied.evaluate(b => getComputedStyle(b, '::after').content), 'none');
  assert.equal(await supplied.evaluate(b => getComputedStyle(b).position), 'static');
  assert.equal(await state(), 'visible');
  assert.equal(await page.locator('taplin-view nav button:visible').count(), 0);
  assert.equal((await pet.innerText()).trim(), '');
  const initial = await portrait.boundingBox();
  assert.ok(Math.abs(initial.x + initial.width / 2 - bounds.x - bounds.width / 2) < 1);
  await advance(10500);
  assert.equal(await state(), reduced ? 'visible' : 'moving');
  const travelling = await lamp();
  assert.equal(travelling.glow === resting.glow, reduced);
  assert.notEqual(travelling.glow, 'none');
  assert.deepEqual(await light.boundingBox(), dot);
  await page.evaluate(() => hostTest.identity());
  assert.equal(await state(), reduced ? 'visible' : 'moving');
  const xs = [], ys = [];
  for (let i = 0; i < 9; i++) {
    await advance(120);
    const p = await portrait.boundingBox();
    assert.ok(p.x >= bounds.x && p.y >= bounds.y &&
      p.x + p.width <= bounds.x + bounds.width && p.y + p.height <= bounds.y + bounds.height);
    assert.ok(p.x + p.width <= dot.x || p.x >= dot.x + dot.width);
    xs.push(p.x);
    ys.push(p.y);
  }
  assert.deepEqual(await pet.boundingBox(), bounds);
  if (reduced) {
    assert.deepEqual(await portrait.boundingBox(), initial);
  } else {
    assert.ok(new Set(xs).size > 4 && new Set(ys).size > 4);
  }
  // An outside modal taking focus during a trip must stop the artwork.
  if (!reduced) {
    await page.evaluate(() => {
      const modal = document.createElement('dialog');
      modal.innerHTML = '<button autofocus>Room settings</button>';
      hostTest.view.shadowRoot.querySelector('.cards').append(modal);
      hostTest.modal = modal;
    });
    assert.equal(await state(), 'moving');
    await page.evaluate(() => hostTest.modal.showModal());
    assert.equal(await state(), 'visible');
    assert.equal(await portrait.evaluate(p => p.style.transform), '');
    await advance(125000);
    assert.equal(await state(), 'visible');
    await page.evaluate(() => { hostTest.modal.close(); hostTest.modal.remove(); });
  }
  // A tap well outside the small visible light must still open settings.
  await light.tap({position:{x:8,y:12}});
  assert.ok(await settings.isVisible());
  assert.ok(await settings.locator('.move').isHidden(), 'The card light stays fixed');
  assert.ok(await settings.locator('h2 svg.at-home').isVisible());
  assert.ok(await chat.isHidden());
  assert.equal(await light.getAttribute('aria-expanded'), 'true');
  const held = await portrait.boundingBox();
  await advance(125000);
  assert.deepEqual(await portrait.boundingBox(), held);
  await page.evaluate(() => {
    const f = hostTest;
    const copy = f.copy = document.createElement('taplin-view');
    document.body.append(copy);
    copy.setConfig(f.config);
    copy.lovelace = f.dashboard;
    copy.hass = { connected: true, user: { id: 'one' }, connection: f.connection, callWS() {} };
    copy.lovelace = f.dashboard;
  });
  await settings.locator('.toggle').click();
  assert.equal(await page.locator('taplin-view [data-taplin="beacon"]:visible').count(), 1);
  assert.equal(await pet.count(), 0);
  assert.equal(await state(), 'hidden');
  const hidden = await lamp();
  assert.equal(hidden.width, '8px', 'The hidden pet still has a header indicator');
  assert.equal(hidden.fill, 'none', 'The hidden ring must not retain the active light');
  await light.focus();
  await page.keyboard.down('Enter');
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  assert.ok(await settings.isVisible());
  await settings.locator('.toggle').press('Enter');
  await pet.waitFor();
  assert.equal(await pet.count(), 1);
  await page.evaluate(() => hostTest.copy.remove());
  await light.press('Space');
  await page.keyboard.press('Escape');
  assert.ok(await settings.isHidden());
  assert.ok(await light.evaluate(el => el.getRootNode().activeElement === el));
  assert.equal(await light.getAttribute('aria-expanded'), 'false');
  await idle();

  await pet.tap();
  await chat.waitFor();
  await chat.getByRole('button', { name: 'Dismiss text Assist' }).tap();
  await chat.waitFor({ state: 'detached' });
  const scroller = page.locator('taplin-view .scroll');
  await scroller.evaluate(s => { s.scrollTop = 360; });
  await page.waitForFunction(() =>
    !hostTest.view.shadowRoot.querySelector('taplin-launcher').shadowRoot.querySelector('.pet')
      .getAnimations({ subtree: true }).length);
  const offscreen = await portrait.boundingBox();
  await advance(123000);
  assert.deepEqual(await portrait.boundingBox(), offscreen);
  await supplied.tap();
  await page.getByText('Room control works').waitFor();
  assert.ok(await settings.isHidden());
  await scroller.evaluate(s => { s.scrollTop = 0; });
  await light.tap();
  await page.evaluate(() => { hostTest.dashboard.editMode = true; hostTest.view.lovelace = hostTest.dashboard; });
  assert.ok(await settings.isHidden());
  assert.equal(await pet.count(), 0);
  assert.equal(await light.count(), 0);
  await page.evaluate(() => {
    const f = hostTest;
    f.dashboard.editMode = false;
    f.view.setConfig({ ...f.config, taplin: { placement: 'floating' } });
    f.view.lovelace = f.dashboard;
  });
  const paw = page.locator('.head .beacon');
  await paw.waitFor();
  // Moving the paw into the header shortens the travel surface. Wait for
  // the resize observer to put the pet inside it before timing departure.
  await page.waitForFunction(() => {
    const launcher = hostTest.view.shadowRoot.querySelector('taplin-launcher');
    const button = launcher.shadowRoot.querySelector('.pet');
    return launcher.getBoundingClientRect().bottom - button.getBoundingClientRect().bottom === 48;
  }, undefined, {polling: 20});
  const mark = paw.locator('svg.speech-paw');
  assert.ok(await mark.isVisible());
  assert.ok(await mark.evaluate(svg => {
    const icon = svg.getBoundingClientRect(), button = svg.parentElement;
    const led = getComputedStyle(button, '::after');
    const box = button.getBoundingClientRect(), row = button.parentElement.getBoundingClientRect();
    const onLeft = box.left + box.width / 2 < row.left + row.width / 2;
    const gap = parseFloat(onLeft ? led.right : led.left);
    const extent = gap + parseFloat(led.width);
    const inward = onLeft ? box.right - extent >= icon.right : box.left + extent <= icon.left;
    return icon.width >= 24 && icon.height >= 24 && gap === 5 && inward &&
      ['rgb(94, 105, 119)', 'rgb(189, 199, 210)'].includes(getComputedStyle(svg).fill);
  }), 'The LED sits clear of the paw on the inward side, including in RTL');
  await paw.hover();
  assert.ok(await paw.evaluate(el => {
    const css = getComputedStyle(el);
    return css.appearance === 'none' && css.backgroundColor === 'rgba(0, 0, 0, 0)' &&
      css.backgroundImage === 'none' && css.boxShadow === 'none';
  }), 'Header paw stays transparent under the pointer');
  const target = await paw.boundingBox();
  assert.ok(target.width >= 48 && target.height >= 48);
  assert.deepEqual(await lamp(), resting);
  await advance(10500);
  assert.equal(await state(), reduced ? 'visible' : 'moving');
  assert.deepEqual(await lamp(), travelling);
  assert.deepEqual(await paw.boundingBox(), target);
  await paw.tap({position:{x:13,y:35}});
  await settings.locator('.toggle').click();
  assert.deepEqual(await lamp(), hidden);
  await paw.tap();
  await settings.locator('.toggle').click();
  await pet.waitFor();
  assert.deepEqual(await lamp(), resting);
  await paw.tap();
  await settings.getByRole('button', { name: 'Reset position' }).click();
  assert.ok(await settings.isHidden());
  assert.equal((await pet.boundingBox()).width, Math.min(width,height) >= 700 ? 83 : 72);
  const spot = await pet.boundingBox();
  await pet.tap();
  const dismiss = chat.getByRole('button', { name: 'Dismiss text Assist' });
  if (width === 736) assert.deepEqual(await dismiss.boundingBox(), spot);
  await dismiss.tap();
  await light.tap();
  await settings.getByRole('button',{name:'Move paw'}).click();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  assert.ok((await paw.boundingBox()).y > target.y);
  await page.keyboard.press('Escape');
  assert.deepEqual(await paw.boundingBox(),target);
  await light.tap();
  await page.evaluate(() => hostTest.view.remove());
  assert.equal(await page.locator('dialog[open]').count(), 0);
  await idle();
  assert.deepEqual(await page.evaluate(() => [stats.listeners, stats.observers, hostTest.refs.size]), [0, 0, 0]);
  await page.close();
  console.log('PASS bounded card, status light, independent controls, settings, edit and teardown', width);
}

matrix(exercise).catch(error => { console.error(error); process.exitCode = 1; });
