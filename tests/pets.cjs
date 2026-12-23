const assert = require('node:assert/strict');
const path = require('node:path');
const { readFileSync } = require('node:fs');
const { chromium, captures, matrix, offlinePage } = require('./offline.cjs');

const fixture = name => path.join(__dirname, '..', 'fixtures', 'ember', name);
const metadata = JSON.parse(readFileSync(fixture('pet.json')));
const sheet = readFileSync(fixture('spritesheet.webp'));
const json = body => ({ name: 'pet.json', mimeType: 'application/json', buffer: Buffer.from(body) });
const manifest = fields => json(JSON.stringify({ ...metadata, ...fields }));
const image = (buffer = sheet) => ({ name: 'spritesheet.webp', mimeType: 'image/webp', buffer });
const pair = displayName => [manifest({ displayName }), image()];

async function exercise(browser, width, height, theme, reduced) {
  const { page, errors } = await offlinePage(browser, width, height, theme, reduced);
  const pet = page.locator('button.pet');
  const menu = page.locator('#pets');
  const picker = page.getByRole('dialog', { name: 'Choose a pet' });
  const use = picker.locator('.apply');
  const files = picker.locator('input[type=file]');
  const canvas = pet.locator('canvas');
  // Compare pixels beside the artwork with the very same surface uncovered.
  // This catches opaque button chrome and baked-in backing layers alike.
  const checkClearEdge = async (element, layer = element) => {
    const { x, y, height } = await element.boundingBox();
    const clip = { x: Math.ceil(x) + 2, y: Math.floor(y + height / 2) - 5, width: 2, height: 10 };
    const visible = await page.screenshot({ clip });
    await layer.evaluate(el => { el.style.visibility = 'hidden'; });
    try {
      assert.ok(visible.equals(await page.screenshot({ clip })), 'Background visible beside pet');
    } finally {
      await layer.evaluate(el => el.style.removeProperty('visibility'));
    }
  };
  const name = picker.locator('.stage bdi');
  const chat = page.getByRole('dialog', { name: 'Text Assist' });
  const state = () => page.evaluate(() => window.stats);
  const baseline = await state();
  const capture = async label => {
    if (captures && browser.browserType() === chromium) {
      await page.screenshot({ path: path.join(captures, width + '-pet-' + label + '.png'), animations: 'disabled' });
    }
  };
  const sample = async () => {
    await picker.locator('.sample').click();
    await picker.locator('.apply:enabled').waitFor();
  };
  const settings = async (key, value) => {
    await page.click('#settings');
    await page.selectOption('#' + key, value);
    await page.click('#apply');
  };
  const ember = async () => {
    assert.equal(await pet.getAttribute('aria-label'), 'Open text Assist with Ember');
    assert.equal(await pet.locator('svg').count(), 0);
    assert.equal(await canvas.count(), 1);
  };
  const sprout = async () => {
    assert.equal(await pet.locator('svg').count(), 1);
    assert.equal(await canvas.count(), 0);
    assert.equal(await pet.getAttribute('aria-label'), 'Open text Assist with Taplin');
  };
  const ready = async expected => {
    await picker.locator('.apply:enabled').waitFor();
    assert.equal(await name.textContent(), expected);
    assert.equal(await files.inputValue(), '');
  };

  await sprout();
  await checkClearEdge(pet);
  await menu.press('Enter');
  assert.ok(await picker.locator('.choose').evaluate(b => b.getRootNode().activeElement === b));
  assert.ok(await picker.getByRole('button', { name: 'Pick both files (local)', exact: true }).evaluate(el =>
    el.getRootNode().getElementById(el.getAttribute('aria-describedby')).textContent.includes('spritesheet.webp')));
  assert.ok(await use.isDisabled());
  await sample();
  await sprout();
  await page.keyboard.press('Escape');
  assert.ok(await menu.evaluate(b => document.activeElement === b));
  await sprout();

  // Use the native file input with a real, synthetic pair in reverse order.
  await menu.tap();
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), picker.locator('.choose').click()]);
  assert.ok(chooser.isMultiple());
  await chooser.setFiles([fixture('spritesheet.webp'), fixture('pet.json')]);
  await ready('Ember');
  await checkClearEdge(picker.locator('.art'), picker.locator('.stage'));
  assert.match(await picker.getByRole('status').textContent(), /Ember/);
  await capture('preview');
  if (width === 736) {
    await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
    assert.equal(await picker.locator('.frames').evaluate(el => getComputedStyle(el).direction), 'ltr');
  }
  assert.ok(await picker.evaluate(d => d.scrollWidth <= d.clientWidth + 1 && d.clientHeight < innerHeight));
  await sprout();
  await use.press('Enter');
  await ember();
  await checkClearEdge(pet);
  const timeline = await canvas.evaluate(strip => {
    const [animation] = strip.getAnimations();
    const offsets = [];
    if (animation) {
      animation.pause();
      const frame = strip.parentElement.getBoundingClientRect();
      for (const time of [20, 1700, 2360, 3020, 3860, 4700, 6620]) {
        animation.currentTime = time;
        offsets.push(Math.round((frame.left - strip.getBoundingClientRect().left) / frame.width));
      }
      animation.play();
    }
    return [strip.width, strip.height, offsets];
  });
  assert.deepEqual(timeline, [1152, 208, reduced ? [] : [0, 1, 2, 3, 4, 5, 0]]);
  if (width === 736) await page.evaluate(() => { document.documentElement.dir = 'ltr'; });
  await capture('used');
  await pet.press('ArrowLeft');
  const position = await pet.boundingBox();
  await menu.click();
  await files.setInputFiles(pair('Proposed'));
  await ready('Proposed');
  await files.setInputFiles([manifest({}), image(Buffer.from('invalid'))]);
  await picker.locator('.error').waitFor();
  assert.ok(await use.isDisabled());
  assert.equal(await name.textContent(), 'Ember');
  await capture('rejected');
  await picker.locator('.cancel').click();
  await ember();
  assert.deepEqual(await pet.boundingBox(), position);
  assert.deepEqual(await state(), baseline);

  // Appearance changes never send text, affect the selected pipeline or grant access.
  await settings('pipeline', 'evening');
  await ember();
  await pet.tap();
  await chat.waitFor();
  assert.equal(await page.locator('textarea').count(), 1);
  assert.deepEqual(await state().then(s => s.runs), []);
  await capture('assist');
  await chat.getByRole('textbox').fill('Which lights are on?');
  await chat.getByRole('button', { name: 'Send', exact: true }).click();
  await chat.getByText(/floor lamp is on/).waitFor();
  await page.keyboard.press('Escape');
  assert.deepEqual((await state()).runs, [{ pipeline: 'evening', followUp: false }]);

  for (const [away, back] of [['garden', 'home'], ['hide', 'hide'], ['edit', 'edit']]) {
    const old = await canvas.elementHandle();
    await page.click('#' + away);
    assert.ok(await menu.isDisabled());
    assert.ok(await old.evaluate(c => !c.isConnected && !c.getAnimations().length));
    await page.click('#' + back);
    await ember();
  }
  await pet.press('ArrowUp');
  const moved = await pet.boundingBox();
  await menu.click();
  await sample();
  await picker.locator('.restore').click();
  await sprout();
  assert.deepEqual(await pet.boundingBox(), moved);
  for (const account of ['admin', 'out']) {
    await menu.click();
    await sample();
    await use.click();
    const old = await canvas.elementHandle();
    await settings('account', account);
    assert.ok(await old.evaluate(c => !c.width && !c.isConnected));
    if (account === 'out') {
      assert.ok(await menu.isDisabled());
      await settings('account', 'standard');
    }
    await sprout();
  }
  await menu.click();
  await sample();
  await use.click();
  assert.deepEqual(await state(), { ...baseline, runs: [{ pipeline: 'evening', followUp: false }] });
  await page.reload();
  await sprout();
  assert.deepEqual(await state(), baseline);
  assert.deepEqual(errors, []);
  await page.close();
  console.log('PASS pet picker', width, height, theme, reduced ? 'reduced' : 'normal');
}

// Hold a real decode across replacement or teardown. For post-decode checks,
// substitute a bitmap with a known bad size, empty cell or missing transparency.
function observeBitmaps() {
  const counts = window.bitmaps = { started: 0, closed: 0, active: 0, peak: 0 };
  const decode = window.createImageBitmap.bind(window);
  const close = ImageBitmap.prototype.close;
  ImageBitmap.prototype.close = function() {
    counts.closed++;
    counts.active--;
    close.call(this);
  };
  window.createImageBitmap = async blob => {
    counts.started++;
    counts.peak = Math.max(counts.peak, ++counts.active);
    const mode = window.mode;
    window.mode = '';
    let result;
    if (['empty', 'opaque', 'wrong'].includes(mode)) {
      const c = document.createElement('canvas');
      c.width = mode === 'wrong' ? 20 : 1536;
      c.height = 2288;
      const ctx = c.getContext('2d');
      if (mode === 'opaque') ctx.fillRect(0, 0, c.width, c.height);
      else ctx.fillRect(0, 0, 5 * 192, 90); // Missing the sixth pose.
      result = await decode(c);
    } else {
      result = await decode(blob);
    }
    if (mode === 'hold') await new Promise(resolve => { window.release = resolve; });
    return result;
  };
}

async function boundaries(browser) {
  const { page, errors } = await offlinePage(browser, 390, 844, 'light', false);
  const menu = page.locator('#pets');
  const pet = page.locator('button.pet');
  const picker = page.getByRole('dialog', { name: 'Choose a pet' });
  const input = picker.locator('input[type=file]');
  const use = picker.locator('.apply');
  const canvas = pet.locator('canvas');
  const choose = files => input.setInputFiles(files);
  const count = () => page.evaluate(() => ({ ...window.bitmaps }));
  const started = await page.evaluate(() => window.stats);
  const setMode = mode => page.evaluate(m => { window.mode = m; }, mode);
  await page.evaluate(observeBitmaps);
  await menu.click();
  const reject = async files => {
    await choose(files);
    await picker.locator('.error').waitFor();
    assert.ok(await use.isDisabled());
    assert.equal(await input.inputValue(), '');
    assert.equal(await picker.locator('canvas').count(), 0);
    assert.ok(await pet.locator('svg').isVisible());
  };
  const changed = (at, mask) => {
    const bytes = Buffer.from(sheet);
    bytes[at] ^= mask;
    return image(bytes);
  };
  assert.equal(sheet.toString('ascii', 12, 16), 'VP8X');
  const vp8 = sheet.indexOf('VP8L');
  assert.ok(vp8 > 0);
  const valid = manifest({});
  // Keep both spellings on the wire, even when metadata contains nested objects.
  const duplicateKey = '{"data":[{"key":0,"k\\u0065y":1}],' + JSON.stringify(metadata).slice(1);
  assert.deepEqual(JSON.parse(duplicateKey), { ...metadata, data: [{ key: 1 }] });
  const invalid = [
    [image()], [valid], [valid, valid], [valid, image(), image()],
    [valid, { ...image(), name: 'other.webp' }], [json(''), image()], [valid, image(Buffer.alloc(0))],
    [json(Buffer.alloc(65537)), image()], [json(Buffer.of(255)), image()],
    [json('[]'), image()], [json('bad'), image()],
    [json('{"displayName":"A","displayName":"B","spriteVersionNumber":2,"spritesheetPath":"spritesheet.webp"}'), image()],
    [json(duplicateKey), image()],
    ...[null, '2', 1, 3].map(spriteVersionNumber => [manifest({ spriteVersionNumber }), image()]),
    ...['../spritesheet.webp', 'https://example.invalid/file', 'other.webp']
      .map(spritesheetPath => [manifest({ spritesheetPath }), image()]),
    ...[null, [], ' ', '\u2800', '\u200d', '\u202eabc', 'Hi\n', 'z'.repeat(65)]
      .map(displayName => [manifest({ displayName }), image()]),
    ...[image(Buffer.from('PK')), changed(0, 1), changed(4, 1), changed(20, 2), // Animation bit.
      changed(24, 1), changed(vp8 + 9, 1), changed(vp8 + 11, 1), // Outer and inner sizes.
      changed(vp8 + 7, 128), image(sheet.subarray(0, sheet.length - 1))].map(file => [valid, file])
  ];
  for (const files of invalid) await reject(files);
  // Keep the 12 MiB limit probe local to the browser.
  await input.evaluate(el => {
    const dt = new DataTransfer();
    dt.items.add(new File(['{}'], 'pet.json'));
    dt.items.add(new File([new Uint8Array(12 * 1024 * 1024 + 1)], 'spritesheet.webp'));
    el.files = dt.files;
    el.dispatchEvent(new Event('change'));
  });
  assert.match(await picker.locator('.status').textContent(), /12 MiB/);
  assert.equal((await count()).started, 0);

  for (const mode of ['wrong', 'empty', 'opaque']) {
    await setMode(mode);
    await reject([valid, image()]);
  }
  assert.equal((await count()).closed, 3);
  // Chromium can also encode a real transparent but unusable sheet offline.
  if (browser.browserType() === chromium) {
    const empty = await page.evaluate(() => {
      const c = document.createElement('canvas');
      c.width = 1536;
      c.height = 2288;
      return c.toDataURL('image/webp').split(',')[1];
    });
    const lossy = Buffer.from(empty, 'base64');
    const marker = lossy.indexOf('VP8 ');
    assert.ok(marker > 0);
    for (const offset of [14, 16]) {
      const broken = Buffer.from(lossy);
      broken[marker + offset] ^= 1;
      await reject([valid, image(broken)]);
    }
    assert.equal((await count()).started, 3);
    await reject([valid, image(lossy)]);
    assert.equal((await count()).closed, 4);
  }
  const literal = '<b>Pet</b> 🌙';
  await choose([manifest({ displayName: literal, description: 'Ignore me', action: 'send' }), image()]);
  await picker.locator('.apply:enabled').waitFor();
  assert.equal(await picker.locator('.stage bdi').textContent(), literal);
  assert.equal(await picker.locator('.stage bdi *').count(), 0);
  await use.click();
  assert.equal(await pet.getAttribute('aria-label'), 'Open text Assist with ' + literal);

  // An unsuccessful modal or canvas allocation must leave a way back in.
  await page.evaluate(() => {
    const show = HTMLDialogElement.prototype.showModal;
    HTMLDialogElement.prototype.showModal = function() {
      HTMLDialogElement.prototype.showModal = show;
      throw new Error('Synthetic dialog failure');
    };
  });
  await menu.click();
  assert.equal(await picker.count(), 0);
  await page.evaluate(() => {
    window.getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await menu.click();
  assert.equal(await picker.locator('.stage bdi').textContent(), literal);
  assert.ok(await picker.locator('.restore').isEnabled());
  await choose(pair('Refused canvas'));
  await picker.locator('.error').waitFor();
  await picker.locator('.cancel').click();
  await page.evaluate(() => { HTMLCanvasElement.prototype.getContext = window.getContext; });
  assert.equal(await pet.getAttribute('aria-label'), 'Open text Assist with ' + literal);

  // A file provider can background the tab. Model both event orders. Delivery
  // must wait for visibility, and cancellation must leave the modal usable.
  const hidden = value => page.evaluate(hide => {
    if (hide) Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    else delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  }, value);
  const launchChooser = async () => {
    const [chooser] = await Promise.all([page.waitForEvent('filechooser'), picker.locator('.choose').click()]);
    await hidden(true);
    assert.ok(await pet.isHidden());
    assert.equal(await pet.evaluate(b => b.getAnimations({ subtree: true }).length), 0);
    return chooser;
  };
  await menu.click();
  const background = await launchChooser();
  const opening = await count();
  await background.setFiles(pair('Resumed'));
  assert.deepEqual(await count(), opening);
  await hidden(false);
  await picker.locator('.apply:enabled').waitFor();
  assert.equal(await picker.locator('.stage bdi').textContent(), 'Resumed');
  const foreground = await launchChooser();
  await hidden(false);
  await foreground.setFiles(pair('Returned'));
  await picker.getByText('Returned', { exact: true }).first().waitFor();
  const beforeCancel = await count();
  await launchChooser();
  await page.locator('input[type=file]').dispatchEvent('cancel', { bubbles: true });
  await hidden(false);
  assert.deepEqual(await count(), beforeCancel);
  assert.equal(await picker.locator('.stage bdi').textContent(), 'Returned');
  assert.ok(await use.isEnabled());
  await hidden(true);
  assert.equal(await page.locator('input[type=file]').count(), 0);
  await hidden(false);
  assert.equal(await pet.getAttribute('aria-label'), 'Open text Assist with ' + literal);

  const hold = async () => {
    await menu.click();
    await setMode('hold');
    await choose(pair('Old'));
    await page.waitForFunction(() => !!window.release);
  };
  const release = () => page.evaluate(() => { window.release(); delete window.release; });
  await hold();
  const before = await count();
  await choose(pair('Intermediate'));
  await choose(pair('Newest'));
  assert.ok(await use.isDisabled());
  await release();
  await picker.locator('.apply:enabled').waitFor();
  assert.equal((await count()).started, before.started + 1);
  assert.equal(await picker.locator('.stage bdi').textContent(), 'Newest');
  await use.click();

  await hold();
  await page.keyboard.press('Escape');
  await release();
  await page.waitForFunction(() => !window.bitmaps.active);
  assert.equal(await pet.getAttribute('aria-label'), 'Open text Assist with Newest');
  for (let i = 0; i < 12; i++) {
    const old = await canvas.elementHandle();
    await menu.click();
    await choose(pair('Change ' + i));
    await picker.locator('.apply:enabled').waitFor();
    await use.click();
    assert.ok(await old.evaluate(c => !c.width && !c.isConnected));
    assert.equal(await canvas.count(), 1);
  }
  await hold();
  const previous = await canvas.elementHandle();
  await page.evaluate(() => {
    document.querySelector('#account').value = 'admin';
    document.querySelector('#apply').click();
  });
  await release();
  await page.waitForFunction(() => !window.bitmaps.active);
  assert.equal(await picker.count(), 0);
  assert.ok(await previous.evaluate(c => !c.width && !c.isConnected));
  assert.ok(await pet.locator('svg').isVisible());
  assert.deepEqual(await page.evaluate(() => window.stats), started);

  // In contrast to a temporary visibility change, sign-out while the files
  // are waiting for the page to return invalidates them permanently.
  await menu.click();
  const suspended = await launchChooser();
  const prior = await count();
  await suspended.setFiles(pair('Earlier session'));
  await page.evaluate(() => {
    document.querySelector('#account').value = 'out';
    document.querySelector('#apply').click();
  });
  await hidden(false);
  assert.ok(await menu.isDisabled());
  await page.click('#settings');
  await page.selectOption('#account', 'standard');
  await page.click('#apply');
  assert.deepEqual(await count(), prior);
  assert.ok(await pet.locator('svg').isVisible());
  assert.equal(await picker.count(), 0);

  await menu.click();
  await choose(pair('Temporary'));
  await picker.locator('.apply:enabled').waitFor();
  await use.click();
  const last = await canvas.elementHandle();
  await hold();
  await page.locator('taplin-launcher').evaluate(el => el.remove());
  await release();
  await page.waitForFunction(() => !window.bitmaps.active);
  assert.ok(await last.evaluate(c => !c.width && !c.isConnected));
  assert.deepEqual(await page.evaluate(() => window.stats), { ...started, observers: 0, listeners: 0, timers: 0 });
  const totals = await count();
  assert.equal(totals.peak, 1);
  assert.equal(totals.started, totals.closed);
  assert.deepEqual(errors, []);
  await page.close();
  console.log('PASS import boundaries', invalid.length + 1, 'predecode rejections, bitmaps', totals);
}

matrix(exercise, boundaries).catch(error => { console.error(error); process.exitCode = 1; });
