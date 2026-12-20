// Check the visible frames, not just the names the player gives them.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium, captures, matrix, offlinePage } = require('./offline.cjs');
const atlas = fs.readFileSync(path.join(__dirname, '../fixtures/ember/spritesheet.webp'));
const expected = [
  ['idle', 0, 0, [1680, 660, 660, 840, 840, 1920]],
  ['right', 1, 0, [120, 120, 120, 120, 120, 120, 120, 220]],
  ['left', 2, 0, [120, 120, 120, 120, 120, 120, 120, 220]],
  ['wave', 3, 0, [140, 140, 140, 280]],
  ['jump', 4, 0, [140, 140, 140, 140, 280]],
  ['failed', 5, 0, [140, 140, 140, 140, 140, 140, 140, 240]],
  ['waiting', 6, 0, [150, 150, 150, 150, 150, 260]],
  ['running', 7, 0, [120, 120, 120, 120, 120, 220]],
  ['review', 8, 0, [150, 150, 150, 150, 150, 280]],
  ['rest', 0, 6, []],
  ...Array.from({ length: 16 }, (_, i) => ['look' + i, i < 8 ? 9 : 10, i % 8, []])
];

async function checkAtlas(picker, bytes, reduced, factor = 1) {
  const result = await picker.evaluate(async (dialog, { source, expected, reduced, factor }) => {
    const bitmap = await createImageBitmap(new Blob([Uint8Array.from(atob(source), c => c.charCodeAt(0))]));
    const reference = document.createElement('canvas');
    reference.width = bitmap.width;
    reference.height = bitmap.height;
    const ctx = reference.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close();
    const select = dialog.querySelector('.pose');
    let checked = 0;
    for (const [key, row, column, times] of expected) {
      select.value = key;
      if (select.value !== key) return 'missing ' + key;
      select.dispatchEvent(new Event('change'));
      const canvas = dialog.querySelector('.art canvas');
      const count = times.length || 1;
      if (canvas.width !== count * 192 || canvas.height !== 208) return 'size ' + key;
      const sample = document.createElement('canvas');
      sample.width = canvas.width;
      sample.height = canvas.height;
      const painted = sample.getContext('2d', { willReadFrequently: true });
      painted.drawImage(canvas, 0, 0);
      const animations = canvas.getAnimations();
      if (animations.length !== Number(!reduced && count > 1)) return 'clock ' + key;
      const [animation] = animations;
      if (animation) animation.pause();
      let elapsed = 0;
      for (let i = 0; i < count; i++) {
        const actual = painted.getImageData(i * 192, 0, 192, 208).data;
        const target = ctx.getImageData((column + i) * 192, row * 208, 192, 208).data;
        for (let k = 0; k < target.length; k++) {
          if (Math.abs(actual[k] - target[k]) > 1) return ['pixel', key, i, k, actual[k], target[k]];
        }
        if (animation) {
          for (const t of [elapsed + 5, elapsed + times[i] - 5]) {
            animation.currentTime = t * factor;
            const clip = canvas.parentElement.getBoundingClientRect();
            const offset = (clip.left - canvas.getBoundingClientRect().left) / clip.width;
            if (Math.abs(offset - i) > .01) return ['timing', key, i, t, offset];
          }
          elapsed += times[i];
        }
        checked++;
      }
    }
    return checked;
  }, { source: bytes.toString('base64'), expected, reduced, factor });
  assert.equal(result, 74, JSON.stringify(result));
}

async function exercise(browser, width, height, theme, reduced) {
  const { page, errors } = await offlinePage(browser, width, height, theme, reduced, true);
  const picker = page.getByRole('dialog', { name: 'Choose a pet' });
  const pet = page.locator('button.pet');
  const art = page.locator('taplin-launcher .pet-visual').first();
  const chat = page.getByRole('dialog', { name: 'Text Assist' });
  const input = chat.getByRole('textbox');
  const state = async key => {
    const pose = reduced ? 'idle' : key;
    await page.locator('taplin-launcher .pet-visual[data-pose="' + pose + '"]').waitFor();
    assert.equal(await art.getAttribute('data-pose'), pose);
    if (reduced) assert.equal(await art.evaluate(el => el.getAnimations({ subtree: true }).length), 0);
  };
  const capture = async label => {
    if (captures && browser.browserType() === chromium) {
      await page.screenshot({ path: path.join(captures, width + '-motion-' + label + '.png') });
    }
  };
  const settings = async options => {
    await page.click('#settings');
    for (const [k, v] of Object.entries(options)) await page.selectOption('#' + k, v);
    await page.click('#apply');
  };
  const finish = () => art.evaluate(el => {
    for (const animation of el.getAnimations({ subtree: true })) animation.finish();
  });
  await page.click('#pets');
  await picker.locator('.sample').click();
  await picker.locator('.apply:enabled').waitFor();
  await checkAtlas(picker, atlas, reduced);
  await picker.locator('.pose').selectOption('wave');
  if (!reduced) {
    await picker.locator('.art canvas').evaluate(el => el.getAnimations()[0].finish());
    await picker.locator('.art [data-pose=rest]').waitFor();
  }
  await picker.locator('.pace').selectOption('lively');
  const clock = picker.locator('.art canvas');
  if (!reduced) {
    assert.equal(await clock.evaluate(el => el.getAnimations()[0].effect.getTiming().duration), 560);
    await clock.evaluate(el => { const a = el.getAnimations()[0]; a.pause(); a.currentTime = 142; });
  }
  await picker.locator('.remember').check();
  await capture('preview');
  await picker.locator('.apply').click();
  await picker.waitFor({ state: 'detached' });
  await page.reload();
  await pet.locator('canvas').waitFor();
  if (!reduced) {
    assert.equal(await art.evaluate(el => el.querySelector('canvas').getAnimations()[0].effect.getTiming().duration), 5280);
    await finish();
    await state('rest');
    assert.equal(await art.evaluate(el => el.getAnimations({ subtree: true }).length), 0);
  }
  await page.click('#pets');
  assert.equal(await picker.locator('.pace').inputValue(), 'lively');
  await checkAtlas(picker, atlas, reduced, .8);
  await picker.locator('.pace').selectOption('calm');
  await picker.locator('.cancel').click();
  await settings({ scenario: 'slow' });
  const box = await pet.boundingBox();
  await page.mouse.move(box.x + 36, box.y + 36);
  await page.mouse.down();
  await page.mouse.move(box.x - 100, box.y + 36);
  await state('left');
  await page.mouse.move(box.x - 65, box.y + 36);
  await state('right');
  await page.mouse.move(box.x - 65, box.y - 90);
  await state('running');
  await page.waitForTimeout(110);
  await page.mouse.up();
  const moved = await pet.boundingBox();
  const x = moved.x + 36, y = moved.y + 36;
  for (let i = 0; i < 16; i++) {
    await page.mouse.move(x + 48 * Math.sin(i * Math.PI / 8), y - 48 * Math.cos(i * Math.PI / 8));
    await state('look' + i);
  }
  await page.mouse.move(x, y);
  await state('idle');
  await pet.press('ArrowRight');
  await state('right');
  assert.deepEqual(await page.evaluate(() => window.stats.runs), []);
  await pet.press('Enter');
  await chat.waitFor();
  await state('wave');
  await input.fill('Which lights are on?');
  await state('review');
  assert.deepEqual(await page.evaluate(() => window.stats.runs), []);
  await chat.locator('.send').click();
  await state('running');
  await finish();
  await state('waiting');
  await capture('waiting');
  await chat.locator('.stop').click();
  await state('rest');
  await page.keyboard.press('Escape');
  await state('wave');
  await settings({ scenario: 'normal' });
  await pet.tap();
  await chat.locator('.start button').first().click();
  await state('review');
  await chat.locator('.send').click();
  await chat.locator('article.reply').waitFor();
  await state('jump');
  await capture('reply');
  await page.keyboard.press('Escape');
  await settings({ scenario: 'error' });
  await pet.tap();
  await input.fill('Sample question');
  await chat.locator('.send').click();
  await chat.getByText(/Assist failed/).waitFor();
  await state('failed');
  await page.keyboard.press('Escape');
  await settings({ mode: 'native', scenario: 'slow' });
  await pet.tap();
  await chat.waitFor();
  await finish();
  await state('rest');
  await input.fill('Mock host');
  await chat.locator('.send').click();
  await state('rest');
  await page.keyboard.press('Escape');
  const stats = await page.evaluate(() => window.stats);
  assert.equal(stats.runs.length, 3);
  assert.deepEqual(stats.opens, [{ pipeline: 'preferred', startListening: false }]);
  assert.deepEqual(stats.forbidden, []);
  await page.click('#garden');
  assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
  assert.deepEqual(errors, []);
  await page.context().close();
  console.log('PASS 74 cells, reload, gaze and reactions', width, reduced ? 'still' : 'animated');
}

async function boundaries(browser) {
  const { page, errors } = await offlinePage(browser, 390, 844, 'light', false, true);
  const pet = page.locator('button.pet');
  const picker = page.getByRole('dialog', { name: 'Choose a pet' });
  const choose = () => page.click('#pets');
  const apply = async () => {
    await picker.locator('.apply').click();
    await picker.waitFor({ state: 'detached' });
  };
  const modify = async kind => page.evaluate(async kind => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('tapling-preferences');
      request.onsuccess = () => resolve(request.result);
      request.onerror = reject;
    });
    const tx = db.transaction('choices', 'readwrite');
    const cursor = tx.objectStore('choices').openCursor();
    let version;
    cursor.onsuccess = () => {
      const record = cursor.result.value;
      if (kind === 'damage') {
        record.motions.wave = new Uint8ClampedArray(8);
        record.motions.jump.fill(0);
        record.motions.look2.fill(255);
        delete record.motions.running;
        record.pace = 'invalid';
      } else if (kind === 'legacy') {
        record.version = 1;
        delete record.motions;
        delete record.pace;
      }
      version = record.version;
      if (kind !== 'inspect') cursor.result.update(record);
    };
    db.close();
    await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onabort = reject; });
    return version;
  }, kind);
  const count = () => pet.evaluate(b => b.getAnimations({ subtree: true }).length);
  await pet.press('ArrowLeft');
  await pet.locator('[data-pose=left] svg').waitFor();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await pet.locator('[data-pose=idle]').waitFor();
  assert.equal(await count(), 0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await choose();
  await picker.locator('.sample').click();
  await picker.locator('.apply:enabled').waitFor();
  await picker.locator('.remember').check();
  await apply();
  await pet.press('ArrowRight');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await pet.locator('[data-pose=idle]').waitFor();
  assert.equal(await count(), 0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.waitForFunction(() => document.querySelector('taplin-launcher').shadowRoot
    .querySelector('button.pet canvas').getAnimations().length === 1);
  await pet.press('ArrowLeft');
  await pet.locator('[data-pose=left]').waitFor();
  assert.equal(await count(), 1);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
  await page.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
  await pet.locator('canvas').waitFor();
  // Reject just the preview copy after a successful decode. Restore and
  // cancel must still work, and no unpreviewed pet can be applied.
  await choose();
  await page.evaluate(() => {
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function(source, ...args) {
      if (source instanceof HTMLCanvasElement) throw new Error('Preview unavailable');
      return draw.call(this, source, ...args);
    };
  });
  await picker.locator('.sample').click();
  await picker.locator('.status.error').waitFor();
  assert.ok(await picker.locator('.apply').isDisabled());
  assert.ok(await picker.locator('.restore').isEnabled());
  await picker.locator('.cancel').click();
  await page.reload();
  await pet.locator('canvas').waitFor();
  await choose();
  await page.evaluate(() => {
    const original = window.createImageBitmap;
    window.createImageBitmap = async (...args) => {
      const bitmap = await original(...args);
      await new Promise(resolve => { window.resumeDecode = resolve; });
      return bitmap;
    };
  });
  await picker.locator('.sample').click();
  await page.waitForFunction(() => Boolean(window.resumeDecode));
  await picker.locator('summary').click();
  await page.evaluate(() => window.resumeDecode());
  await picker.locator('.apply:enabled').waitFor({ state: 'attached' });
  assert.equal(await picker.evaluate(d => d.getAnimations({ subtree: true }).length), 0);
  await picker.locator('summary').click();
  await picker.locator('.art canvas').waitFor();
  await picker.locator('.cancel').click();
  await modify('damage');
  await page.reload();
  await choose();
  const choices = picker.locator('.pose option');
  assert.equal(await choices.count(), 22);
  assert.equal(await picker.locator('.pace').inputValue(), 'normal');
  await picker.locator('.cancel').click();
  await pet.tap();
  const chat = page.getByRole('dialog', { name: 'Text Assist' });
  await chat.locator('.companion [data-pose=rest] canvas').waitFor();
  await chat.getByRole('textbox').fill('Sample');
  await chat.locator('.send').click();
  await chat.locator('.companion [data-pose=waiting] canvas').waitFor();
  await page.keyboard.press('Escape');
  // An absent wave and a rejected animation both lack an onfinish event.
  // Neither may postpone a short rest or disable future trips.
  const checkLanding = async (deny, expected) => {
    await page.reload();
    await pet.locator('canvas').waitFor();
    const epoch = new Date('2026-01-01T00:00:00Z');
    await page.clock.install({ time: epoch });
    await page.clock.pauseAt(new Date(epoch.getTime() + 1000));
    await page.evaluate(reject => {
      Math.random = () => 0;
      if (reject) Element.prototype.animate = () => { throw Error('Animation denied'); };
    }, deny);
    await page.click('#float');
    await page.clock.fastForward(12500);
    await page.clock.runFor(32);
    assert.equal(await pet.locator('.pet-visual').getAttribute('data-pose'), expected);
    assert.equal(await pet.evaluate(el => el.style.transform), '');
    await page.clock.fastForward(15100);
    await page.clock.runFor(32);
    assert.ok(await pet.evaluate(el => el.style.transform));
    await page.keyboard.press('Escape');
    await page.clock.resume();
  };
  await checkLanding(false, 'idle');
  await modify('legacy');
  await page.reload();
  await pet.locator('canvas').waitFor();
  await choose();
  assert.equal(await choices.count(), 1);
  assert.equal(await picker.locator('.pose').isDisabled(), true);
  assert.equal(await modify('inspect'), 1);
  await picker.locator('.sample').click();
  await picker.locator('.apply:enabled').waitFor();
  assert.equal(await choices.count(), 26);
  await apply();
  assert.equal(await modify('inspect'), 2);
  await checkLanding(true, 'rest');
  await page.reload();
  await choose();
  assert.equal(await choices.count(), 26);
  await picker.locator('.forget').click();
  await pet.locator('svg').waitFor();
  assert.deepEqual(await page.evaluate(() => window.stats.forbidden), []);
  assert.deepEqual(errors, []);
  await page.context().close();
  console.log('PASS reduced motion changes, hidden teardown, incomplete art, legacy upgrade and removal');
}

matrix(exercise, boundaries).catch(error => { console.error(error); process.exitCode = 1; });
