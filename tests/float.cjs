const assert = require('node:assert/strict');
const { matrix, offlinePage } = require('./offline.cjs');

async function exercise(browser, width, height, theme, reduced) {
  const { page, errors } = await offlinePage(browser, width, height, theme, reduced, true);
  const pet = page.locator('button.pet');
  const control = page.locator('#float');
  const atRest = () => page.getByRole('button', { name: 'Float', exact: true }).waitFor({ timeout: 1500 });
  const travel = async () => {
    await control.click();
    await page.getByRole('button', { name: 'Stop', exact: true }).waitFor();
    await page.waitForFunction(() => {
      const button = document.querySelector('taplin-launcher').shadowRoot.querySelector('.pet');
      return button.style.transform && Math.abs(button.getBoundingClientRect().x -
        button.getRootNode().host.getBoundingClientRect().x - parseFloat(button.style.left)) > 12;
    });
  };
  const box = () => pet.boundingBox();
  const centre = b => [b.x + b.width / 2, b.y + b.height / 2];
  const saved = () => page.evaluate(() => Object.entries(localStorage));
  const check = async () => {
    const { runs, opens, forbidden } = await page.evaluate(() => stats);
    assert.deepEqual({ runs, opens, forbidden }, { runs: [], opens: [], forbidden: [] });
    assert.deepEqual(errors, []);
  };
  if (reduced) {
    assert.ok(await control.isHidden());
    const start = await box();
    assert.equal(await page.evaluate(() => document.querySelector('taplin-launcher').previewFloat()), undefined);
    assert.deepEqual(await box(), start);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  }
  await atRest();
  // Let layout settle after reduced motion reveals the header control.
  await control.click({ trial: true });
  assert.ok((await page.locator('header').boundingBox()).height < 88);
  await control.focus();
  await page.keyboard.down('Enter');
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  assert.equal((await control.textContent()).trim(), 'Stop');
  await control.press('Enter');
  await atRest();
  if (width === 390 || width === 736) {
    await page.click('#pets');
    await page.click('.sample');
    await page.locator('.apply:enabled').waitFor();
    await page.getByRole('checkbox').check();
    await page.click('.apply');
    await pet.locator('canvas').waitFor();
    await pet.press('ArrowLeft');
    await pet.press('ArrowUp');
  }
  if (width === 736) await pet.press('Home');
  if (width === 1180) {
    await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
    await page.click('#reset');
  }
  const start = await box();
  const before = await saved();
  const bounds = await page.locator('taplin-launcher').boundingBox();
  await travel();
  const samples = await pet.evaluate(async (b) => {
    const list = [];
    const deadline = performance.now() + 13500;
    do {
      await new Promise(requestAnimationFrame);
      const { x, y } = b.getBoundingClientRect();
      list.push({ x, y, pose: b.querySelector('.pet-visual').dataset.pose });
    } while (b.style.transform && performance.now() < deadline);
    return list;
  });
  await atRest();
  // travel() waits for horizontal displacement. A steep opening segment
  // can already have covered much of the vertical range by that point.
  const xs = [start.x, ...samples.map(p => p.x)];
  const ys = [start.y, ...samples.map(p => p.y)];
  // Routes can turn on either axis. The first trip starts near a corner
  // and must make a substantial excursion and land away from the start.
  assert.ok(Math.max(...xs) - Math.min(...xs) > (bounds.width - 72) * .25);
  assert.ok(Math.max(...ys) - Math.min(...ys) > (bounds.height - 72) * .25);
  assert.ok(samples.every(p => p.x >= bounds.x - 1 && p.x + 72 <= bounds.x + bounds.width + 1 &&
    p.y >= bounds.y - 1 && p.y + 72 <= bounds.y + bounds.height + 1));
  assert.ok(samples.some(p => ['left', 'right', 'running'].includes(p.pose)));
  const landed = await box();
  assert.notDeepEqual(landed, start);
  assert.ok((await page.evaluate(() => pendingDelays())).every(n => n >= 15000 && n <= 120000));
  assert.deepEqual(await saved(), before);
  await check();
  for (const stop of [
    () => control.click(),
    () => page.keyboard.press('Escape'),
    () => page.locator('main').evaluate(m => m.dispatchEvent(new Event('scroll'))),
    () => page.evaluate(() => window.dispatchEvent(new Event('blur'))),
    () => page.click('#settings').then(() => page.click('#discard'))
  ]) {
    await travel();
    await stop();
    await atRest();
    assert.deepEqual(await box(), landed);
  }
  await travel();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForFunction(() => document.getElementById('float').textContent.trim() === 'Float');
  assert.deepEqual(await box(), landed);
  assert.ok(await control.isHidden());
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await travel();
  await page.setViewportSize({width: width + 40, height: height + 20});
  await atRest();
  assert.equal(await pet.evaluate(el => el.style.transform), '');
  await page.setViewportSize({width, height});
  await page.locator('#float').click({ trial: true });
  const original = await box();
  assert.ok(Math.abs(original.x - landed.x) < 1 && Math.abs(original.y - landed.y) < 1);
  await travel();
  await pet.focus();
  await control.focus();
  await atRest();
  assert.deepEqual(await box(), original);
  await travel();
  const [x, y] = centre(await box());
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - 50);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await atRest();
  assert.deepEqual(await box(), original);
  await check();
  await travel();
  await page.touchscreen.tap(...centre(await box()));
  await page.getByRole('dialog', { name: 'Text Assist' }).waitFor();
  assert.equal(await page.getByRole('textbox').inputValue(), '');
  assert.ok(await page.locator('.send').isDisabled());
  await page.keyboard.press('Escape');
  await atRest();
  assert.deepEqual(await box(), original);
  assert.deepEqual(await saved(), before);
  await check();
  await travel();
  await page.click('#edit');
  assert.equal(await pet.count(), 0);
  assert.equal(await control.isVisible(), false);
  await page.click('#edit');
  await atRest();
  await travel();
  await page.click('#garden');
  assert.equal(await pet.count(), 0);
  await page.click('#home');
  await atRest();
  await page.click('#settings');
  await page.selectOption('#placement', 'card');
  await page.click('#apply');
  assert.ok(await control.isHidden());
  const card = await box();
  assert.equal(await page.evaluate(() => document.querySelector('taplin-launcher').previewFloat()), undefined);
  assert.deepEqual(await box(), card);
  await page.click('#hide');
  await check();
  const { timers, listeners, observers } = await page.evaluate(() => stats);
  assert.deepEqual({ timers, listeners, observers }, { timers: 0, listeners: 0, observers: 0 });
  await page.context().close();
  console.log('PASS landing, interruptions, catch, no send and card isolation', width);
}

async function probe(browser) {
  const { page, errors } = await offlinePage(browser, 390, 844, 'light', false, true);
  await page.evaluate(() => {
    const original = IDBFactory.prototype.databases;
    IDBFactory.prototype.databases = function() {
      IDBFactory.prototype.databases = original;
      return new Promise(resolve => { window.resume = () => resolve([]); });
    };
  });
  await page.click('#settings');
  await page.selectOption('#account', 'admin');
  await page.click('#apply');
  await page.waitForFunction(() => !!window.resume);
  await page.click('#pets');
  await page.click('#float');
  await page.evaluate(() => window.resume());
  await page.waitForFunction(() => !!document.querySelector('taplin-launcher')
    .shadowRoot.querySelector('.pet').style.transform);
  assert.equal(await page.getByRole('dialog').count(), 0);
  await page.click('#float');
  await page.click('#pets');
  await page.getByRole('dialog').waitFor();
  assert.equal(await page.evaluate(() => document.querySelector('taplin-launcher').previewFloat()), undefined);
  await page.keyboard.press('Escape');
  for (const reject of [false, true]) {
    await page.locator('taplin-launcher').evaluate((el, reject) => {
      el.previewFloat = () => {
        if (reject) return Promise.reject(Error('Failed preview'));
        throw Error('Failed preview');
      };
    }, reject);
    await page.click('#float');
    await page.locator('#recovery').waitFor();
    assert.equal((await page.locator('#float').textContent()).trim(), 'Float');
    assert.equal(await page.locator('taplin-launcher').count(), 0);
    assert.deepEqual(errors, []);
    await page.reload();
  }
  await page.context().close();
  console.log('PASS delayed picker, open picker and failure recovery');
}

matrix(exercise, probe).catch(error => { console.error(error); process.exitCode = 1; });
