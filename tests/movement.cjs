const assert = require('node:assert/strict');
const { matrix, offlinePage } = require('./offline.cjs');

async function exercise(browser, width, height, theme, reduced) {
  const { page, errors } = await offlinePage(browser, width, height, theme, reduced);
  const pet = page.locator('button.pet');
  const picker = page.getByRole('dialog', { name: 'Choose a pet' });
  const radio = name => picker.getByRole('radio', { name });
  const trip = () => pet.evaluate(b => Boolean(b.style.transform));
  const label = async () => (await page.locator('#float').textContent()).trim();
  const advance = async ms => {
    await page.clock.fastForward(ms);
    await page.clock.runFor(32);
  };
  const counters = () => page.evaluate(() => window.journeys);
  const changeMotion = async reducedMotion => {
    await page.evaluate(() => {
      window.motionChange = new Promise(resolve => {
        matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => resolve(), { once: true });
      });
    });
    await page.emulateMedia({ reducedMotion });
    await page.evaluate(() => window.motionChange);
  };
  const still = async () => {
    const previous = await counters();
    await advance(125000);
    assert.deepEqual(await counters(), previous);
    assert.equal(await trip(), false);
  };
  const choose = async (name, apply = true) => {
    await page.click('#pets');
    await radio(name).check();
    await picker.locator(apply ? '.apply' : '.cancel').click();
    await picker.waitFor({ state: 'detached' });
  };

  // Remount after installing the controlled clock. Observe transitions as
  // well as geometry so a complete trip between samples cannot go unnoticed.
  const epoch = new Date('2026-01-01T00:00:00Z');
  await page.clock.install({ time: epoch });
  await page.clock.pauseAt(new Date(epoch.getTime() + 1000));
  await page.evaluate(() => {
    const el = document.querySelector('taplin-launcher');
    // Exercise the shortest rest first. Use a stable route draw so the
    // exposed-control test can hold the same button on all view sizes.
    Math.random = () => 0;
    window.journeys = [];
    for (const type of ['taplin-depart', 'taplin-return']) {
      el.addEventListener(type, () => journeys.push(type));
    }
    document.querySelector('#hide').click();
    document.querySelector('#hide').click();
  });
  if (reduced) {
    await still();
    await changeMotion('no-preference');
    await page.locator('#float').waitFor();
  }
  await page.locator('#float').click({ trial: true });
  const start = await pet.boundingBox();
  await advance(9000);
  assert.deepEqual(await counters(), []);
  await advance(2000);
  assert.equal(await label(), 'Stop');
  assert.ok(await trip());
  await advance(12500);
  const firstLanding = await pet.boundingBox();
  assert.ok(firstLanding.x < start.x - 60 && firstLanding.y < start.y - 60);
  assert.deepEqual(await counters(), ['taplin-depart', 'taplin-return']);
  const finishGreeting = async () => {
    await pet.evaluate(el => el.getAnimations({ subtree: true }).forEach(a => a.finish()));
    await pet.locator('[data-pose=idle]').waitFor();
  };
  await finishGreeting();
  await advance(14500);
  assert.equal(await trip(), false);
  assert.deepEqual(await pet.boundingBox(), firstLanding);
  await advance(600);
  assert.ok(await trip());
  assert.ok(Math.abs((await pet.boundingBox()).x - firstLanding.x) < 12);
  await page.click('#float');
  assert.deepEqual(await pet.boundingBox(), firstLanding);
  assert.equal(await label(), 'Float');

  // A newly exposed control stays reachable throughout the press, even
  // beyond the time the pet would otherwise have finished moving.
  const star = page.locator('#pin');
  const target = await star.boundingBox();
  const centre = b => [b.x + b.width / 2, b.y + b.height / 2];
  await page.mouse.move(...centre(firstLanding));
  await page.mouse.down();
  await page.mouse.move(...centre(target), { steps: 4 });
  await advance(110);
  await page.mouse.up();
  await page.mouse.move(0, 0);
  const home = await pet.boundingBox();
  const covered = () => page.evaluate(([x, y]) =>
    document.elementFromPoint(x, y).localName === 'taplin-launcher', centre(target));
  assert.ok(await covered());
  await advance(15100);
  for (let i = 0; i < 10 && await covered(); i++) await advance(220);
  assert.ok(await trip());
  assert.equal(await covered(), false);
  await page.mouse.move(...centre(target));
  await page.mouse.down();
  await advance(13000);
  assert.equal(await covered(), false);
  await page.mouse.up();
  await advance(48);
  assert.equal(await star.getAttribute('aria-pressed'), 'true');
  assert.deepEqual(await pet.boundingBox(), home);
  await page.click('#reset');

  await page.click('#pets');
  assert.ok(await radio('Wander').isChecked());
  await still();
  await radio('Stay').check();
  await picker.locator('.apply').click();
  await still();
  await choose('Play', false);
  await still();
  await page.click('#float');
  await advance(500);
  assert.ok(await trip());
  await page.keyboard.press('Escape');
  await still();
  await choose('Play');
  // Keep the picker pointer out of the travel field. A pointer crossing
  // the animated button is an independent reason to pause departures.
  await page.mouse.move(0, 0);
  await advance(3000);
  assert.equal(await trip(), false);
  await advance(1100);
  assert.ok(await trip());
  await page.evaluate(() => { Math.random = () => .999999; });
  const pose = () => pet.locator('.pet-visual').getAttribute('data-pose');
  for (let i = 0; i < 45 && await pose() !== 'jump'; i++) await advance(215);
  assert.equal(await pose(), 'jump');
  const top = await pet.boundingBox();
  // The jump is now at impact. Longer diagonal rebounds take longer to coast.
  for (let i = 0; i < 32 && await trip(); ++i) await advance(150);
  assert.equal(await pose(), 'wave');
  const secondLanding = await pet.boundingBox();
  assert.notDeepEqual(secondLanding, start);
  assert.notDeepEqual(top, secondLanding);
  await finishGreeting();
  // Exercise a deliberate hover and departure independently of WebKit's
  // hit testing during animation. The full rest starts on pointer exit.
  await page.mouse.move(...centre(secondLanding));
  await still();
  await page.mouse.move(0, 0);
  await advance(119000);
  assert.equal(await trip(), false);
  assert.deepEqual(await pet.boundingBox(), secondLanding);
  await advance(1200);
  assert.ok(await trip());
  await changeMotion('reduce');
  await page.locator('#float').waitFor({ state: 'hidden' });
  await advance(48);
  assert.deepEqual(await pet.boundingBox(), secondLanding);
  await still();
  await changeMotion('no-preference');
  await page.locator('#float').waitFor();
  await page.click('#settings');
  await still();
  await page.click('#discard');
  await page.click('#stock');
  await page.getByRole('textbox').waitFor();
  await still();
  await page.keyboard.press('Escape');
  await pet.press('ArrowLeft');
  await still();
  await pet.press('Enter');
  await page.getByRole('textbox').fill('Unsent draft');
  await still();
  assert.equal(await page.getByRole('textbox').inputValue(), 'Unsent draft');
  await page.keyboard.press('Escape');
  // The browser's artwork clock is independent of the test's timer clock.
  await pet.locator('[data-pose=wave]').waitFor();
  await pet.evaluate(el => el.getAnimations({ subtree: true }).forEach(a => a.finish()));
  await pet.locator('[data-pose=idle]').waitFor();
  await page.locator('#home').focus();
  await advance(120100);
  assert.ok(await trip());
  await page.locator('main').evaluate(el => el.dispatchEvent(new Event('scroll')));
  assert.equal(await trip(), false);
  await page.click('#settings');
  await page.selectOption('#placement', 'card');
  await page.click('#apply');
  await page.click('#pets');
  assert.ok(await radio('Play').isChecked());
  await picker.locator('.cancel').click();
  await page.locator('#home').focus();
  await advance(5000);
  assert.ok(await pet.locator('.portrait').evaluate(p => Boolean(p.style.transform)));
  assert.equal(await trip(), false, 'Card must stay in place');
  await page.click('#settings');
  await page.selectOption('#placement', 'floating');
  await page.click('#apply');
  await page.locator('#float').click({ trial: true });
  await advance(5000);
  assert.ok(await trip());
  await page.click('#hide');
  const last = await counters();
  await advance(125000);
  assert.deepEqual(await counters(), last);
  assert.equal(await pet.count(), 0);
  const { listeners, observers, forbidden, runs, opens } = await page.evaluate(() => stats);
  assert.deepEqual([listeners, observers, forbidden, runs, opens, errors], [0, 0, [], [], [], []]);
  await page.close();
  console.log('PASS Wander, Stay, Play, pauses and layout isolation', width);
}

async function preferences(browser) {
  const { page, errors } = await offlinePage(browser, 390, 844, 'light', false, true);
  const pet = page.locator('button.pet');
  const picker = page.getByRole('dialog', { name: 'Choose a pet' });
  const radio = name => picker.getByRole('radio', { name });
  const open = async name => {
    await page.click('#pets');
    await picker.waitFor();
    assert.ok(await radio(name).isChecked());
  };
  const close = async action => {
    await picker.locator(action).click();
    await picker.waitFor({ state: 'detached' });
  };
  const settings = async (field, value) => {
    await page.click('#settings');
    await page.selectOption('#' + field, value);
    await page.click('#apply');
  };

  await open('Wander');
  await radio('Stay').check();
  await close('.apply');
  assert.deepEqual(await page.evaluate(() => indexedDB.databases()), []);
  await page.reload();
  await open('Wander');
  await radio('Stay').check();
  await picker.locator('.remember').check();
  await close('.apply');
  await page.reload();
  await open('Stay');
  await picker.locator('.sample').click();
  await picker.locator('.apply:enabled').waitFor();
  await radio('Play').check();
  await close('.apply');
  await pet.press('ArrowLeft');
  const saved = await pet.boundingBox();
  await page.reload();
  await pet.locator('canvas').waitFor();
  assert.deepEqual(await pet.boundingBox(), saved);
  assert.deepEqual(await page.evaluate(() => pendingDelays()), [4000]);
  await settings('placement', 'card');
  await page.click('#pets');
  await picker.locator('.pace').selectOption('calm');
  await close('.apply');
  assert.deepEqual(await page.evaluate(() => pendingDelays()), [4000]);
  await page.reload();
  await open('Play');
  assert.equal(await picker.locator('.pace').inputValue(), 'calm');
  await close('.cancel');
  assert.deepEqual(await pet.boundingBox(), saved);
  await settings('account', 'admin');
  await open('Wander');
  await close('.cancel');
  await settings('account', 'standard');
  await open('Play');
  await close('.cancel');
  for (const mode of [undefined, 'unknown']) {
    // Older and damaged optional fields must not discard the usable artwork.
    await page.evaluate(async mode => {
      const req = indexedDB.open('tapling-preferences');
      const db = await new Promise(resolve => { req.onsuccess = () => resolve(req.result); });
      const tx = db.transaction('choices', 'readwrite');
      const cursor = tx.objectStore('choices').openCursor();
      cursor.onsuccess = () => {
        const record = cursor.result.value;
        if (mode) record.movement = mode;
        else delete record.movement;
        cursor.result.update(record);
      };
      db.close();
      await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onabort = reject; });
    }, mode);
    await page.reload();
    await pet.locator('canvas').waitFor();
    await open('Wander');
    await radio('Stay').check();
    await close('.apply');
  }
  await open('Stay');
  await close('.forget');
  await open('Wander');
  assert.equal(await page.evaluate(() => localStorage.length), 0);
  await close('.cancel');
  await page.click('#hide');
  const { timers, listeners, observers, forbidden, runs, opens } = await page.evaluate(() => stats);
  assert.deepEqual([timers, listeners, observers, forbidden, runs, opens, errors], [0, 0, 0, [], [], [], []]);
  await page.context().close();
  console.log('PASS opt-in, reload, card edits, account isolation, legacy fallback and forgetting');
}

matrix(exercise, preferences).catch(error => { console.error(error); process.exitCode = 1; });
