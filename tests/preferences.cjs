// Browser storage is real and isolated in a fresh offline context per case.
// Only the synthetic Ember fixture and synthetic accounts enter these tests.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { chromium, matrix, offlinePage, captures } = require('./offline.cjs');

async function fixture(browser, width = 390, height = 844, theme = 'light', reduced = false) {
  const { page, errors } = await offlinePage(browser, width, height, theme, reduced, true);
  const picker = page.getByRole('dialog', { name: 'Choose a pet' });
  const pet = page.locator('button.pet');
  const choose = async () => { await page.click('#pets'); await picker.waitFor(); };
  const remember = picker.getByRole('checkbox', { name: 'Remember pet and position' });
  const use = picker.locator('.apply');
  const forget = picker.getByRole('button', { name: 'Forget and reset' });
  const done = async control => {
    await control.click();
    await picker.waitFor({ state: 'detached' });
  };
  const settings = async (key, value) => {
    await page.click('#settings');
    await page.selectOption('#' + key, value);
    await page.click('#apply');
  };
  const changed = async name => {
    await page.getByRole('button', { name: 'Open text Assist with ' + name, exact: true }).waitFor();
    assert.equal(await pet.locator('canvas').count(), name === 'Taplin' ? 0 : 1);
  };
  const sample = async () => {
    await picker.locator('.sample').click();
    await picker.locator('.apply:enabled').waitFor();
  };
  const storage = () => page.evaluate(async () => {
    if (!(await indexedDB.databases()).length) return [];
    const request = indexedDB.open('tapling-preferences');
    const db = await new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = reject;
    });
    const tx = db.transaction('choices');
    const store = tx.objectStore('choices');
    const keys = store.getAllKeys(), values = store.getAll();
    db.close();
    await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onabort = reject; });
    return keys.result.map((key, i) => {
      const value = values.result[i];
      return [key, { ...value, pixels: value.pixels?.byteLength,
        motions: Object.values(value.motions ?? {}).map(data => data.byteLength) }];
    });
  });
  const close = async () => {
    assert.deepEqual(errors, []);
    const stats = await page.evaluate(() => window.stats);
    assert.deepEqual(stats.forbidden, []);
    if (stats.timers) assert.deepEqual(await page.evaluate(() => pendingDelays()), [10000]);
    await page.locator('taplin-launcher').evaluateAll(els => els.forEach(el => el.remove()));
    assert.equal(await page.evaluate(() => window.stats.timers), 0);
    await page.context().close();
  };
  return { page, pet, picker, choose, remember, use, forget, sample, done, settings, changed, storage, close };
}

async function exercise(browser, width, height, theme, reduced) {
  const { page, pet, picker, choose, remember, use, forget, sample, done, settings, changed, storage, close } =
    await fixture(browser, width, height, theme, reduced);
  const capture = async label => {
    if (captures && browser.browserType() === chromium) {
      await page.screenshot({ path: path.join(captures, width + '-preferences-' + label + '.png'), animations: 'disabled' });
    }
  };
  const origin = await pet.boundingBox();
  await choose();
  assert.ok(!await remember.isChecked());
  await sample();
  await remember.check();
  await page.keyboard.press('Escape');
  await pet.press('ArrowLeft');
  assert.deepEqual(await page.evaluate(() => indexedDB.databases()), []);
  await page.reload();
  await choose();
  assert.ok(!await remember.isChecked());
  await sample();
  await done(use);
  await pet.press('ArrowLeft');
  await pet.press('ArrowUp');
  assert.deepEqual(await page.evaluate(() => indexedDB.databases()), []);
  await choose();
  await remember.check();
  await capture('opt-in');
  await done(use);
  const saved = await pet.boundingBox();
  assert.equal(saved.x, origin.x - 24);
  const pixels = () => pet.locator('canvas').evaluate(async el =>
    Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',
      el.getContext('2d').getImageData(0, 0, el.width, el.height).data))));
  const original = await pixels();
  const records = await storage();
  assert.equal(records.length, 1);
  assert.deepEqual(Object.keys(records[0][1]).sort(), ['motions', 'movement', 'name', 'pace', 'pixels', 'position', 'token', 'version']);
  assert.equal(records[0][1].movement, 'wander');
  assert.equal(records[0][1].name, 'Ember');
  assert.equal(records[0][1].pixels, 1152 * 208 * 4);
  assert.equal(records[0][1].motions.reduce((total, bytes) => total + bytes, 0), 68 * 192 * 208 * 4);

  await page.reload();
  await changed('Ember');
  assert.deepEqual(await pet.boundingBox(), saved);
  assert.deepEqual(await pixels(), original);
  assert.equal(await pet.locator('canvas').evaluate(c => c.getAnimations().length), reduced ? 0 : 1);
  await capture('restored');
  const { x, y } = saved;
  await page.mouse.move(x + 30, y + 30);
  await page.mouse.down();
  await page.mouse.move(x - 50, y - 50);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  assert.deepEqual(await pet.boundingBox(), saved);
  await page.setViewportSize({ width: 430, height: 540 });
  await page.waitForFunction(() => {
    const el = document.querySelector('taplin-launcher');
    const b = el.shadowRoot.querySelector('.pet');
    return b.offsetLeft + b.offsetWidth <= el.clientWidth && b.offsetTop + b.offsetHeight <= el.clientHeight;
  });
  await page.setViewportSize({ width, height });
  await page.waitForFunction(left => document.querySelector('taplin-launcher').shadowRoot
    .querySelector('.pet').getBoundingClientRect().x === left, x);
  assert.deepEqual(await storage(), records);

  await page.mouse.move(x + 30, y + 30);
  await page.mouse.down();
  await page.mouse.move(x - 40, y - 30);
  await page.waitForTimeout(110);
  await page.mouse.up();
  await pet.press('Shift+ArrowUp');
  const moved = await pet.boundingBox();
  assert.equal(moved.x, x - 70);
  assert.equal(moved.y, y - 64);
  await page.reload();
  await changed('Ember');
  assert.deepEqual(await pet.boundingBox(), moved);
  assert.deepEqual(await page.evaluate(() => window.stats.runs), []);
  await choose();
  assert.ok(await forget.isVisible());
  assert.ok(await picker.evaluate(d => d.scrollWidth <= d.clientWidth + 1 && d.clientHeight < innerHeight));
  await capture('saved');
  await done(picker.locator('.cancel'));

  await settings('dashboard', 'studio');
  await choose();
  assert.ok(await remember.isVisible());
  await done(picker.locator('.cancel'));
  await changed('Taplin');
  assert.deepEqual(await pet.boundingBox(), origin);
  await pet.press('ArrowUp');
  await choose();
  await remember.check();
  await done(use);
  await settings('dashboard', 'house');
  await changed('Ember');
  assert.deepEqual(await pet.boundingBox(), moved);
  await settings('account', 'admin');
  await choose();
  assert.ok(await remember.isVisible());
  await sample();
  await remember.check();
  await done(use);
  await pet.press('ArrowLeft');
  await settings('account', 'out');
  assert.equal(await pet.count(), 0);
  assert.ok(await page.isDisabled('#pets'));
  await settings('account', 'standard');
  await changed('Ember');
  assert.deepEqual(await pet.boundingBox(), moved);
  assert.equal((await storage()).length, 3);
  await page.click('#reset');
  await page.reload();
  await changed('Ember');
  assert.deepEqual(await pet.boundingBox(), origin);
  await pet.press('ArrowLeft');
  await choose();
  await done(picker.locator('.restore'));
  await changed('Taplin');
  assert.ok(!(await storage()).some(([,v]) => v.name === null && v.pixels));
  await page.reload();
  await choose();
  assert.ok(await forget.isVisible());
  assert.equal((await pet.boundingBox()).x, origin.x - 24);
  await done(forget);
  assert.deepEqual(await pet.boundingBox(), origin);
  assert.equal((await storage()).length, 2);
  await page.reload();
  await choose();
  assert.ok(await remember.isVisible());
  assert.ok(!await remember.isChecked());
  await done(picker.locator('.cancel'));
  await settings('account', 'admin');
  await changed('Ember');
  assert.equal((await pet.boundingBox()).x, origin.x - 24);
  await close();
  console.log('PASS preferences', width, theme, reduced ? 'still' : 'animated');
}

async function links(browser) {
  const { page, pet, picker, choose, remember, use, forget, done, changed, storage, close } = await fixture(browser);
  // Intercept the handoff itself, before a browsing context can navigate.
  await page.context().route('**/*', route => route.abort());
  await page.evaluate(() => {
    window.links = [];
    const record = el => window.links.push([el.href, el.target, el.rel]);
    HTMLAnchorElement.prototype.click = function() { record(this); };
    document.addEventListener('click', event => {
      const link = event.composedPath().find(el => el instanceof HTMLAnchorElement);
      if (link) { event.preventDefault(); record(link); }
    }, true);
  });
  await choose();
  const address = picker.getByRole('textbox', { name: 'Custom download link' });
  const expand = () => picker.locator('summary').click();
  const open = picker.locator('.open-link');
  const switches = async () => {
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    assert.ok(await picker.isHidden());
    await page.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
    assert.ok(await picker.isVisible());
    assert.ok(await picker.locator('.choose').evaluate(b => b.getRootNode().activeElement === b));
  };
  const expected = [];
  for (const petName of ['Bubble', 'Sprout', 'Ember']) {
    await expand();
    await picker.getByRole('link', { name: new RegExp(petName) }).click();
    expected.push(['https://senyo888.github.io/codex-pets/install/' + (petName === 'Bubble' ? 'floaty' : petName.toLowerCase()) + '/', '_blank', 'noopener noreferrer']);
    await switches();
  }
  await expand();
  for (const value of ['javascript:void(0)', 'data:text/plain,pet', 'file:///demo', 'http://example.invalid',
    'https://', '//example.invalid', 'https://a:b@example.invalid/', 'https://@example.invalid',
    'https://example.invalid\\@another.invalid', 'https://example.invalid/' + 'a'.repeat(2050)]) {
    await address.fill(value);
    assert.ok(await open.isDisabled());
  }
  const url = 'https://pets.example.invalid/my-custom-pet?code=private-demo';
  await address.fill(url);
  assert.deepEqual(await page.evaluate(() => window.links), expected);
  assert.ok(!(await picker.locator('#destination').textContent()).includes('private-demo'));
  assert.match(await picker.locator('#destination').textContent(), /pets\.example\.invalid/);
  if (captures && browser.browserType() === chromium) {
    await address.fill('https://pets.example.invalid/ember');
    await page.screenshot({ path: path.join(captures, '390-downloads.png'), animations: 'disabled' });
    await address.fill(url);
  }
  await open.press('Enter');
  expected.push([url, '_blank', 'noopener noreferrer']);
  await switches();
  assert.deepEqual(await page.evaluate(() => window.links), expected);
  assert.equal(await picker.locator('.address').inputValue(), '');
  assert.ok(await use.isDisabled());
  assert.deepEqual(await page.evaluate(() => indexedDB.databases()), []);
  assert.equal(await page.evaluate(() => localStorage.length), 0);

  // A custom name and synthetic artwork, with unrelated metadata that
  // must never become part of the stored record.
  const source = fs.readFileSync(path.join(__dirname, '../fixtures/ember/spritesheet.webp'));
  const manifest = { displayName: 'Mint', spriteVersionNumber: 2, spritesheetPath: 'spritesheet.webp',
    url, description: 'discard-me', pipeline: 'discard-me' };
  await picker.locator('input[type=file]').setInputFiles([
    { name: 'pet.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(manifest)) },
    { name: 'spritesheet.webp', mimeType: 'image/webp', buffer: source }
  ]);
  await picker.locator('.apply:enabled').waitFor();
  await remember.check();
  await done(use);
  await changed('Mint');
  await pet.tap();
  const chat = page.getByRole('dialog', { name: 'Text Assist' });
  await chat.getByRole('textbox').fill('private-demo lights');
  await chat.getByRole('button', { name: 'Send', exact: true }).click();
  await chat.getByText(/floor lamp is on/).waitFor();
  await page.keyboard.press('Escape');
  const [row] = await storage();
  assert.deepEqual(Object.keys(row[1]).sort(), ['motions', 'movement', 'name', 'pace', 'pixels', 'position', 'token', 'version']);
  assert.equal(row[1].movement, 'wander');
  assert.equal(row[1].name, 'Mint');
  const local = await page.evaluate(() => Object.entries(localStorage));
  assert.equal(local.length, 1);
  assert.deepEqual(JSON.parse(local[0][1]), { token: row[1].token, position: null });
  assert.doesNotMatch(JSON.stringify([row, local]), /private-demo|discard-me|lights|example.invalid/);
  await page.reload();
  await changed('Mint');
  await choose();
  await done(forget);
  assert.equal((await storage()).length, 0);
  assert.equal(await page.evaluate(() => localStorage.length), 0);
  await close();
  console.log('PASS download handoff, link rejection, file selection and privacy');
}

async function failures(browser) {
  const { page, pet, picker, choose, sample, remember, done, forget, use, changed, settings, storage, close } = await fixture(browser);
  await choose();
  await sample();
  await remember.check();
  // Hold a write open without creating the DB. Even a programmatic attempt
  // to follow the built-in link must be rejected while this dialog is busy.
  await page.evaluate(() => {
    const open = IDBFactory.prototype.open;
    IDBFactory.prototype.open = function() {
      IDBFactory.prototype.open = open;
      return {};
    };
  });
  await use.click();
  assert.ok(await picker.locator('details').evaluate(el => el.inert));
  assert.equal(await picker.locator('a').first().evaluate(link => {
    const event = new MouseEvent('click', { cancelable: true });
    link.addEventListener('click', e => {
      link.dataset.prevented = String(e.defaultPrevented);
      e.preventDefault();
    }, { once: true });
    link.dispatchEvent(event);
    return link.dataset.prevented;
  }), 'true');
  await done(picker.locator('.cancel'));
  assert.ok(await pet.isVisible());
  assert.deepEqual(await page.evaluate(() => indexedDB.databases()), []);
  await choose();
  await sample();
  await remember.check();
  const fail = type => page.evaluate(type => {
    const original = IDBObjectStore.prototype[type];
    IDBObjectStore.prototype[type] = function(...args) {
      IDBObjectStore.prototype[type] = original;
      this.transaction.abort();
    };
  }, type);
  await fail('put');
  await use.click();
  await picker.locator('.error').waitFor();
  assert.ok(await picker.isVisible());
  assert.deepEqual(await storage(), []);
  await remember.uncheck();
  await done(use);
  await changed('Ember');
  await choose();
  await remember.check();
  await done(use);
  const records = await storage();
  await choose();
  await fail('delete');
  await forget.click();
  await picker.locator('.error').waitFor();
  assert.deepEqual(await storage(), records);
  await done(picker.locator('.cancel'));
  await changed('Ember');
  const second = await fixture(browser);
  await second.choose();
  assert.ok(await second.remember.isVisible());
  assert.deepEqual(await second.storage(), []);
  await second.close();

  // Delay the read across identity rotation, then release the old result.
  await settings('account', 'admin');
  await choose();
  await done(picker.locator('.cancel'));
  await page.evaluate(() => {
    const original = IDBFactory.prototype.databases;
    IDBFactory.prototype.databases = function() {
      IDBFactory.prototype.databases = original;
      return new Promise(resolve => { window.resume = () => resolve(original.call(this)); });
    };
  });
  await settings('account', 'standard');
  await settings('account', 'admin');
  await page.evaluate(() => window.resume());
  await choose();
  assert.ok(await remember.isVisible());
  await done(picker.locator('.cancel'));
  await changed('Taplin');
  await settings('account', 'standard');
  await changed('Ember');
  // Force a pending preference read while the user moves the pet, requests
  // the picker and then opens Assist. The last interaction must win.
  await settings('account', 'admin');
  await choose();
  await done(picker.locator('.cancel'));
  await page.evaluate(() => {
    const original = IDBFactory.prototype.databases;
    IDBFactory.prototype.databases = function() {
      IDBFactory.prototype.databases = original;
      return new Promise(resolve => { window.resume = () => resolve(original.call(this)); });
    };
  });
  await settings('account', 'standard');
  await pet.press('ArrowLeft');
  const earlierMove = await pet.boundingBox();
  await page.click('#pets');
  await pet.tap();
  const chat = page.getByRole('dialog', { name: 'Text Assist' });
  await chat.waitFor();
  await page.evaluate(() => window.resume());
  await chat.locator('.companion canvas').waitFor();
  assert.equal(await pet.locator('.pet-visual').count(), 0);
  assert.equal(await picker.count(), 0);
  await page.keyboard.press('Escape');
  await changed('Ember');
  await page.reload();
  await changed('Ember');
  assert.deepEqual(await pet.boundingBox(), earlierMove);

  // Cross-tab replacement and deletion must invalidate an older writer.
  const other = await page.context().newPage();
  const url = page.url();
  await other.route('**/*', route => route.request().url() === url ? route.continue() : route.abort());
  await other.goto(url);
  const stale = other.getByRole('button', { name: 'Open text Assist with Ember' });
  await stale.waitFor();
  await choose();
  await sample();
  await done(use);
  const replacement = await storage();
  const currentPlacement = await page.evaluate(() => Object.entries(localStorage));
  await stale.press('ArrowLeft');
  assert.deepEqual(await page.evaluate(() => Object.entries(localStorage)), currentPlacement);
  await other.click('#pets');
  await other.click('.forget');
  await other.locator('.status.error').waitFor();
  assert.deepEqual(await storage(), replacement);
  await other.keyboard.press('Escape');

  // Simulate partial removal across the two browser stores. Retry remains
  // available after reloading, without showing the discarded artwork.
  await page.evaluate(() => {
    Storage.prototype.removeItem = () => { throw new DOMException('Unavailable', 'SecurityError'); };
  });
  await choose();
  await done(forget);
  assert.equal(await page.evaluate(() => localStorage.length), 1);
  await page.reload();
  await choose();
  await picker.locator('.error').waitFor();
  await changed('Taplin');
  await done(forget);
  await stale.press('ArrowLeft');
  assert.equal(await page.evaluate(() => localStorage.length), 0);
  await other.close();
  await choose();
  await sample();
  await remember.check();
  await done(use);
  await page.evaluate(() => {
    localStorage.setItem(localStorage.key(0), '{"position":{"x":99,"y":-9}}');
  });
  await page.reload();
  await changed('Ember');
  await choose();
  await picker.locator('.error').waitFor();
  await done(picker.locator('.cancel'));
  // Malformed pixel counts and unknown schemas fail closed. Only explicit
  // removal may discard an unreadable choice.
  for (const corruption of ['pixels', 'version']) {
    await page.evaluate(async corruption => {
      const req = indexedDB.open('tapling-preferences');
      const db = await new Promise(resolve => { req.onsuccess = () => resolve(req.result); });
      const tx = db.transaction('choices', 'readwrite');
      const cursor = tx.objectStore('choices').openCursor();
      cursor.onsuccess = () => {
        const value = cursor.result.value;
        if (corruption === 'pixels') value.pixels = new Uint8ClampedArray(12);
        else value.version = 999;
        cursor.result.update(value);
      };
      db.close();
      await new Promise(resolve => { tx.oncomplete = resolve; });
    }, corruption);
    await page.reload();
    await choose();
    await picker.locator('.error').waitFor();
    await changed('Taplin');
    await done(forget);
    assert.deepEqual(await storage(), []);
    if (corruption === 'pixels') {
      await choose();
      await sample();
      await remember.check();
      await done(use);
    }
  }
  await page.addInitScript(() => {
    Object.defineProperty(window, 'indexedDB', { get() { throw new DOMException('Denied', 'SecurityError'); } });
  });
  await page.reload();
  await choose();
  assert.ok(await remember.isHidden());
  await picker.locator('.error').waitFor();
  await sample();
  await done(use);
  await changed('Ember');
  await close();
  console.log('PASS rollback, device isolation, stale reads, invalid records and denied storage');
}

// Delay delivery of the first tab's commit event while a second tab opens
// the new generation, saves its own pet and moves it. Both tabs use real IDB.
async function latePlacement(browser) {
  for (const remove of [false,true]) {
    const first = await fixture(browser);
    await first.choose();await first.sample();await first.remember.check();await first.done(first.use);
    await first.choose();
    if (!remove) await first.sample();
    await first.page.evaluate(()=>{
      const original=IDBDatabase.prototype.transaction;
      IDBDatabase.prototype.transaction=function(...args){
        const tx=original.apply(this,args);
        if(tx.mode==='readwrite'){
          IDBDatabase.prototype.transaction=original;
          const prop=Object.getOwnPropertyDescriptor(IDBTransaction.prototype,'oncomplete');
          Object.defineProperty(tx,'oncomplete',{set(fn){
            prop.set.call(this, event=>{window.deliver=()=>fn.call(tx,event);});
          }});
        }
        return tx;
      };
    });
    await (remove ? first.forget : first.use).click();
    await first.page.waitForFunction(()=>!!window.deliver);
    const second=await first.page.context().newPage(), url=first.page.url();
    second.setDefaultTimeout(3500);
    await second.route('**/*',r=>r.request().url()===url ? r.continue() : r.abort());
    await second.goto(url);
    await second.click('#pets');
    const picker=second.getByRole('dialog',{name:'Choose a pet'});
    if (remove) {
      // The first delete committed, leaving the old position for cleanup.
      await picker.getByRole('button',{name:'Forget and reset'}).click();
      await picker.waitFor({state:'detached'});
      await second.click('#pets');
    }
    await picker.locator('.sample').click();
    if (remove) await picker.getByRole('checkbox',{name:'Remember pet and position'}).check();
    await picker.locator('.apply').click();
    await picker.waitFor({state:'detached'});
    await second.locator('button.pet').press('ArrowLeft');
    const positions=()=>second.evaluate(()=>Object.entries(localStorage));
    const newer=await positions();
    assert.equal(newer.length,1);
    assert.ok(JSON.parse(newer[0][1]).position);
    await first.page.evaluate(()=>window.deliver());
    await first.picker.waitFor({state:'detached'});
    assert.deepEqual(await positions(),newer,'late completion changed newer position');
    await second.close();await first.close();
  }
  console.log('PASS delayed save and Forget preserve the newer position');
}

// Delay just the read that publishes the position after a successful write.
// Closing the picker must leave the visible choice and the next save in sync.
async function interruptedPosition(browser, denyPosition = false) {
  const f = await fixture(browser);
  const origin = await f.pet.boundingBox();
  await f.pet.press('ArrowLeft');
  assert.notDeepEqual(await f.pet.boundingBox(), origin);
  for (const remove of [false, true]) {
    await f.choose();
    if (!remove) {
      await f.sample();
      await f.remember.check();
      await f.picker.getByRole('radio',{name:'Stay'}).check();
    }
    await f.page.evaluate(() => {
      const original = IDBDatabase.prototype.transaction;
      IDBDatabase.prototype.transaction = function(...args) {
        const tx = original.apply(this, args);
        if (tx.mode === 'readonly') {
          IDBDatabase.prototype.transaction = original;
          const prop = Object.getOwnPropertyDescriptor(IDBTransaction.prototype, 'oncomplete');
          Object.defineProperty(tx, 'oncomplete', { set(fn) {
            prop.set.call(this, event => { window.publish = () => fn.call(tx, event); });
          } });
        }
        return tx;
      };
    });
    await (remove ? f.forget : f.use).click();
    await f.page.waitForFunction(() => !!window.publish);
    if (remove && denyPosition) await f.page.evaluate(() => {
      const get = Storage.prototype.getItem;
      Storage.prototype.getItem = function(key) {
        if (key.startsWith('tapling:position:')) throw new DOMException('Denied', 'SecurityError');
        return get.call(this, key);
      };
    });
    await f.page.keyboard.press('Escape');
    await f.picker.waitFor({state:'detached'});
    await f.page.evaluate(() => { window.publish(); delete window.publish; });
    const expected = remove ? 'Taplin' : 'Ember';
    await f.changed(expected);
    await f.choose();
    if (remove) {
      if (denyPosition) assert.match(await f.picker.locator('.status').innerText(), /position/);
      else assert.ok(!await f.remember.isChecked());
      assert.ok(await f.picker.getByRole('radio',{name:'Wander'}).isChecked());
      await f.done(f.picker.locator('.cancel'));
      assert.deepEqual(await f.pet.boundingBox(), origin);
    } else {
      assert.ok(await f.forget.isVisible());
      assert.ok(await f.picker.getByRole('radio',{name:'Stay'}).isChecked());
      await f.picker.locator('select.pace').selectOption('calm');
      await f.done(f.use);
    }
    assert.deepEqual((await f.storage()).map(([,record])=>[record.name,record.pace]), remove ? [] : [['Ember','calm']]);
  }
  await f.close();
  console.log('PASS closing after a committed save or removal reloads the visible choice');
}

matrix(exercise, async browser => {
  await interruptedPosition(browser);
  await interruptedPosition(browser, true);
  await latePlacement(browser);
  await links(browser);
  await failures(browser);
}).catch(error => { console.error(error); process.exitCode = 1; });
