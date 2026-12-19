// A real custom view and unmodified module, with every route fulfilled offline.
// Optional launch sheets are read only from the local, verified output folder.
const assert = require('node:assert/strict');
const { readFileSync, mkdirSync } = require('node:fs');
const { matrix, moduleBytes } = require('./offline.cjs');
const { setup } = require('./host.cjs');
const real = process.argv.includes('--companions');
const capture = process.argv.includes('--capture');
if (capture) mkdirSync('test-results/adoption', { recursive: true, mode: 0o700 });
const origin = 'http://127.0.0.1';
const sheets = ['floaty-2f58c7e74aec.webp', 'ember-8ce0e3d81524.webp', 'sprout-1afe0cd9d765.webp'];
const custom = ['fixtures/ember/pet.json', 'fixtures/ember/spritesheet.webp'];
const savedKey = '["ha","one","/taplin/","test"]';

async function fixture(browser, width, height, colorScheme, reduced) {
  const context = await browser.newContext({ offline: true, serviceWorkers: 'block',
    viewport: { width, height }, colorScheme, hasTouch: true, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const issues = [], loads = [];
  const server = { fault: real ? '' : 'missing' };
  context.setDefaultTimeout(5500);
  context.on('page', page => page.on('pageerror', error => {
    // WebKit also reports the deliberately rejected SRI response at page level.
    if (browser.browserType().name() === 'webkit' && ['missing','corrupt'].includes(server.fault) &&
        sheets.some(file => error.message.endsWith('/127.0.0.1/assets/' + file + ' due to access control checks.'))) return;
    issues.push(error.message);
  }));
  await context.route('**/*', async route => {
    const request = route.request(), url = request.url();
    if (request.method() === 'GET') {
      if (url === origin + '/taplin/test') return route.fulfill({
        contentType: 'text/html', body: '<!doctype html><body><script type="module" src="/assets/taplin.js"></script></body>'
      });
      if (url === origin + '/assets/taplin.js') return route.fulfill({ contentType: 'text/javascript', body: moduleBytes });
      const file = sheets.find(name => url === origin + '/assets/' + name);
      if (file) {
        loads.push(file);
        const headers = await request.allHeaders();
        if (headers.referer || headers.cookie || headers.authorization) issues.push('Unnecessary metadata');
        if (server.fault === 'missing') return route.fulfill({ status: 404 });
        if (server.fault === 'redirect') return route.fulfill({ status: 302, headers: { location: '/elsewhere' } });
        if (server.fault === 'hold') await new Promise(resolve => { server.release = resolve; });
        const body = readFileSync('dist/' + file);
        if (server.fault === 'corrupt') body[body.length - 10] ^= 1;
        return route.fulfill({ contentType: 'image/webp', body });
      }
    }
    issues.push('Unexpected resource');
    await route.abort();
  });
  await context.addCookies([{ url: origin, name: 'synthetic', value: 'omit' }]);
  const openPage = async () => {
    const page = await context.newPage();
    await page.goto(origin + '/taplin/test');
    const picker = page.getByRole('dialog', { name: 'Choose a pet' });
    const action = name => page.getByRole('button', { name, exact: true });
    const pet = name => action('Open text Assist with ' + name).waitFor();
    const open = async () => {
      await page.locator('.beacon').click();
      await action('Pet and movement').click();
      await picker.waitFor();
    };
    const closed = () => picker.waitFor({ state: 'detached' });
    const choose = async () => {
      await picker.locator('input[type=file]').setInputFiles(custom);
      await picker.locator('.adopt').waitFor();
    };
    const close = async (name = 'Cancel') => { await action(name).click(); await closed(); };
    const mount = async (placement = 'floating', catalogue = true) => {
      await page.evaluate(setup, placement);
      await page.evaluate(catalogue => {
        const f = hostTest;
        f.config.taplin.pet_catalogue = catalogue;
        f.view.setConfig(f.config);
        f.view.lovelace = f.dashboard;
      }, catalogue);
      await page.locator('.beacon').waitFor();
    };
    const reload = async placement => {
      await quiet();
      await page.reload();
      await mount(placement);
    };
    const quiet = async () => {
      assert.deepEqual(await page.evaluate(() => [hostTest.calls.length, hostTest.runs.length]), [0, 0]);
      assert.deepEqual(issues, []);
    };
    const record = () => page.evaluate(key => new Promise((resolve, reject) => {
      const db = indexedDB.open('tapling-preferences', 1);
      db.onerror = reject;
      db.onsuccess = () => {
        const r = db.result.transaction('choices').objectStore('choices').get(key);
        r.onsuccess = () => resolve(r.result && [r.result.name, r.result.pace, r.result.position,
          Object.hasOwn(r.result, 'movement'), r.result.token]);
        r.onerror = reject;
        db.result.close();
      };
    }), savedKey);
    return {page, action, picker, pet, open, close, closed, choose, mount, reload, quiet, record};
  };
  return {context, loads, server, openPage, issues};
}

async function exercise(browser, width, height, theme, reduced) {
  const {context, loads, openPage} = await fixture(browser, width, height, theme, reduced);
  try {
    const {page, action, picker, pet, open, close, choose, mount, reload, quiet, record} = await openPage();
    await mount();
    await page.evaluate(k => {
      localStorage.setItem('tapling:assistant:v1:' + k, 'sentinel');
      localStorage.setItem('tapling:movement:v1:' + k, 'stay');
    }, savedKey);
    await open();
    await choose();
    if (width === 390) {
      await picker.getByRole('radio',{name:'Play', exact:true}).check();
      assert.ok(await action('Try pet and save movement').isVisible());
      assert.equal(await picker.locator('.adopt:visible').count(), 0);
    }
    await close();
    assert.deepEqual(await page.evaluate(() => indexedDB.databases()), []);
    await open();
    await choose();
    await picker.locator('.pace').selectOption('lively');
    await close('Adopt pet on this browser');
    await pet('Ember');
    assert.deepEqual((await record()).slice(0,4), ['Ember','lively',null,false]);
    await reload();
    await pet('Ember');
    await open();
    assert.ok(await picker.getByRole('radio', {name:'Stay'}).isChecked());
    assert.equal(await picker.locator('.pace').inputValue(), 'lively');
    assert.deepEqual(loads, []);
    if (capture && browser.browserType().name() === 'chromium') {
      await page.screenshot({ path: 'test-results/adoption/picker-' + width + '.png' });
    }
    assert.equal(await picker.evaluate(el => el.scrollWidth > el.clientWidth), false);
    await close();
    await page.evaluate(() => hostTest.identity('two'));
    await open();
    await petCheck(page, 'Taplin');
    assert.equal(await picker.locator('.forget:visible').count(),0);
    await close();
    await page.evaluate(() => hostTest.identity());
    await pet('Ember');
    if (real) {
      for (const [i, name] of ['Bubble','Ember','Sprout'].entries()) {
        await open();
        const before = await record();
        const preview = action(name + ' Preview');
        if (width === 736) await preview.press('Enter'); else await preview.tap();
        await picker.locator('.catalogue [aria-pressed="true"]').waitFor();
        assert.equal(await preview.getAttribute('aria-pressed'), 'true');
        assert.equal(await picker.locator('.stage bdi').textContent(), name);
        assert.equal(await picker.locator('.forget:visible').count(), 0);
        assert.ok(await picker.locator('.apply').evaluate(el => {
          const box = el.getBoundingClientRect();
          return box.y >= 0 && box.bottom <= innerHeight && box.height >= 44;
        }));
        assert.equal(await picker.locator('.pose option[value^="look"]').count(), 16);
        assert.equal(await picker.evaluate(el => el.scrollWidth > el.clientWidth), false);
        if (name === 'Ember' && capture && browser.browserType().name() === 'chromium') {
          await page.screenshot({ path: 'test-results/adoption/catalogue-ember-' + width + '.png' });
        }
        assert.ok(await picker.getByRole('button', { name: 'Use pet', exact: true }).isEnabled());
        assert.deepEqual(await record(), before);
        await petCheck(page, before[0]);
        await action('Use pet').evaluate(el => el.click());
        assert.ok(await picker.isVisible());
        assert.deepEqual(await record(), before);
        await close('Use pet');
        await pet(name);
        assert.equal(await page.locator('button.pet').count(), 1);
        assert.equal((await record())[0], name);
        await reload(i === 0 ? 'card' : 'floating');
        await pet(name);
        await open();
        assert.ok(await action('Meet your pet').isVisible(), 'Profile survives reload for ' + name);
        await close();
        assert.deepEqual(loads, sheets.slice(0,i+1));
      }
      const beforeCancel = await record();
      await open();
      await action('Ember Preview').click();
      await picker.locator('.catalogue [aria-pressed="true"]').waitFor();
      await picker.getByRole('radio',{name:'Play', exact:true}).check();
      await close();
      assert.deepEqual(await record(), beforeCancel);
      await pet('Sprout');
      await open();
      assert.ok(await picker.getByRole('radio', {name:'Stay'}).isChecked());
      await choose();
      await close('Use for now');
      await pet('Ember');
      await open();
      assert.match(await action('Adopt pet').getAttribute('aria-description'), /shown pet.*replace/i);
      await close();
      assert.deepEqual(await record(), beforeCancel);
      await reload();
      await pet('Sprout');
    }
    await open();
    await close('Remove saved pet');
    await pet('Taplin');
    assert.equal(await record(), undefined);
    await reload('card');
    await open();
    assert.equal(await picker.locator('.forget:visible').count(), 0);
    assert.ok(await picker.getByRole('radio', {name:'Stay'}).isChecked());
    await close();
    await pet('Taplin');
    assert.deepEqual(await page.evaluate(()=>Object.values(localStorage).sort()), ['sentinel','stay']);
    await quiet();
    console.log('PASS adoption, reload, account, pace, layout, removal, settings', width, real ? 'with Bubble, Ember and Sprout' : 'custom files');
  } finally { await context.close(); }
}

async function petCheck(page, name) {
  assert.equal(await page.locator('button.pet').getAttribute('aria-label'), 'Open text Assist with ' + name);
}

async function faults(browser) {
  const {context, loads, server, openPage} = await fixture(browser, 390, 844, 'light', false);
  try {
    const first = await openPage();
    const {page, picker, action, open, close, record, quiet} = first;
    await first.mount('floating', false);
    await open();
    assert.equal(await picker.locator('.catalogue button').count(), 0);
    await close();
    await first.reload();
    await open();
    await first.choose();
    await close('Adopt pet on this browser');
    const existing = await record();
    await open();
    await picker.locator('.catalogue button').first().evaluate(el => el.click());
    assert.deepEqual(loads, []);
    // WebKit's offline route fixture cannot fulfil HTTP 302 responses.
    const faults = real ? ['corrupt', 'missing'] : ['missing'];
    if (browser.browserType().name() === 'chromium') faults.push('redirect');
    for (const fault of faults) {
      server.fault = fault;
      await action('Bubble Preview').click();
      await picker.locator('.status.error').waitFor();
      assert.deepEqual(await record(), existing);
      await petCheck(page, 'Ember');
    }
    if (real) {
      server.fault = 'hold';
      await action('Sprout Preview').click();
      await picker.getByText('Checking Sprout…').waitFor();
      await close();
      assert.equal(typeof server.release, 'function');
      server.release();
      server.fault = '';
    } else await close();
    assert.deepEqual(await record(), existing);
    await open();
    const second = await openPage();
    // A saved companion must be the first artwork on a new page. Hold
    // storage across actual paints, including a slow read on a small card.
    await second.page.evaluate(() => {
      const list = indexedDB.databases.bind(indexedDB);
      indexedDB.databases = () => new Promise(resolve => { window.releaseList = () => { indexedDB.databases = list; resolve(list()); }; });
    });
    await second.mount(browser.browserType().name()==='webkit' ? 'card' : 'floating');
    await second.page.waitForFunction(() => typeof window.releaseList === 'function');
    await second.page.waitForTimeout(320);
    const pending = second.page.locator('button.pet');
    assert.equal(await pending.locator('svg,canvas').count(),0);
    assert.equal(await pending.count(),1);
    await pending.tap({trial:true});
    await second.page.evaluate(() => window.releaseList());
    await second.pet('Ember');
    await pending.locator('canvas').waitFor();
    assert.equal(await pending.locator('svg').count(),0);
    assert.deepEqual(await second.record(),existing);
    await second.open();
    await second.choose();
    await second.close('Adopt pet on this browser');
    const replaced = await second.record();
    assert.notEqual(existing[4], replaced[4]);
    await action('Remove saved pet').click();
    await picker.locator('.status.error').waitFor();
    assert.deepEqual(await record(), replaced);
    await close();
    await second.open();
    await second.choose();
    await second.page.evaluate(()=>{ IDBObjectStore.prototype.put = function(){this.transaction.abort();}; });
    await second.action('Adopt pet on this browser').click();
    await second.picker.locator('.status.error').waitFor();
    assert.deepEqual(await record(), replaced);
    await second.close();
    await quiet();
    await second.quiet();
    const blocked = await openPage();
    await blocked.page.evaluate(() => {
      indexedDB.databases = () => Promise.reject(new Error('Enumeration disabled'));
    });
    await blocked.mount();
    await blocked.page.locator('button.pet svg .sprout').waitFor();
    await blocked.open();
    await blocked.picker.locator('input[type=file]').setInputFiles(custom);
    await blocked.picker.locator('.apply:enabled').waitFor();
    assert.equal(await blocked.picker.locator('.adopt:visible,.forget:visible,.catalogue:visible').count(),0);
    await blocked.close('Use for now');
    await blocked.pet('Ember');
    assert.deepEqual(await blocked.record(), replaced);
    await blocked.quiet();
    await blocked.page.close();

    const delayed = await openPage();
    await delayed.page.evaluate(() => {
      const list = indexedDB.databases.bind(indexedDB);
      indexedDB.databases = () => new Promise(resolve => { window.resumeList = () => resolve(list()); });
    });
    await delayed.mount();
    await delayed.page.evaluate(() => {
      hostTest.connection.connected = false;
      window.resumeList();
    });
    await delayed.page.locator('taplin-view button.pet').waitFor({state:'detached'});
    assert.equal(await delayed.page.locator('button.pet canvas').count(),0);
    await delayed.quiet();
    await delayed.page.close();

    const interrupted = await openPage();
    await interrupted.mount();
    await interrupted.pet('Ember');
    await interrupted.open();
    await interrupted.page.evaluate(() => {
      const read = IDBObjectStore.prototype.get;
      IDBObjectStore.prototype.get = function(key) {
        const pending = read.call(this, key);
        if (this.transaction.mode === 'readwrite') {
          pending.addEventListener('success', () => { hostTest.connection.connected = false; });
        }
        return pending;
      };
    });
    await interrupted.close('Remove saved pet');
    await interrupted.page.locator('button.pet').waitFor({ state: 'detached' });
    assert.deepEqual(await record(), replaced);
    await interrupted.quiet();
    await interrupted.page.close();

    if (real) {
      await first.reload();
      await first.pet('Ember');
      await page.evaluate(() => {
        const decode = window.createImageBitmap;
        window.peak = window.inFlight = 0;
        window.createImageBitmap = async (...args) => {
          peak = Math.max(peak, ++inFlight);
          if (!window.releaseBitmap) await new Promise(resolve => { window.releaseBitmap = resolve; });
          try { return await decode(...args); } finally { inFlight--; }
        };
        const blob = Response.prototype.blob;
        Response.prototype.blob = async function() {
          const body = await blob.call(this);
          window.sheetReady = true;
          return body;
        };
      });
      await open();
      await picker.locator('input[type=file]').setInputFiles(custom);
      await page.waitForFunction(() => Boolean(window.releaseBitmap));
      await close();
      await open();
      await action('Bubble Preview').click();
      await page.waitForFunction(() => window.sheetReady);
      await page.evaluate(() => window.releaseBitmap());
      await picker.locator('.catalogue [aria-pressed="true"]').waitFor();
      await action('Sprout Preview').click();
      await picker.locator('.catalogue [aria-pressed="true"]').waitFor();
      assert.equal(await action('Sprout Preview').getAttribute('aria-pressed'), 'true');
      await picker.getByRole('radio', {name:'Play', exact:true}).check();
      await close('Use pet');
      assert.deepEqual(await page.evaluate(() => [peak, inFlight]), [1,0]);
      await first.reload();
      await first.pet('Sprout');
      await open();
      assert.ok(await picker.getByRole('radio', {name:'Play', exact:true}).isChecked());
      const key = 'tapling:movement:v1:' + savedKey;
      await action('Bubble Preview').click();
      await picker.locator('.catalogue [aria-pressed="true"]').waitFor();
      await picker.getByRole('radio', {name:'Wander'}).check();
      await second.page.evaluate(k => localStorage.setItem(k, 'stay'), key);
      await action('Use pet').click();
      await picker.locator('.status.error').waitFor();
      assert.equal((await record())[0], 'Sprout');
      await close();
      await open();
      assert.ok(await picker.getByRole('radio', {name:'Stay'}).isChecked());
      await close('Remove saved pet');
      await open();
      await action('Bubble Preview').click();
      await picker.locator('.catalogue [aria-pressed="true"]').waitFor();
      await picker.getByRole('radio', {name:'Play', exact:true}).check();
      await page.evaluate(() => { Storage.prototype.setItem = () => { throw Error('Full'); }; });
      await action('Use pet').click();
      await picker.locator('.status.error').waitFor();
      assert.equal((await record())[0], 'Bubble');
      assert.ok(await action('Remove saved pet').isVisible());
      await close();
      // Restore a pre-rename adoption without changing any other fields.
      const [, ...prior] = await record();
      const toggleRecolour = () => page.evaluate(key => new Promise((resolve, reject) => {
        const request = indexedDB.open('tapling-preferences', 1);
        request.onerror = reject;
        request.onsuccess = () => {
          const db = request.result;
          const tx = db.transaction('choices', 'readwrite');
          const store = tx.objectStore('choices');
          const read = store.get(key);
          read.onsuccess = () => {
            const { pixels } = read.result;
            for (let i = 0; i < pixels.length; i += 4) pixels[i] ^= 255;
            store.put({ ...read.result, name: 'Floaty' }, key);
          };
          tx.oncomplete = () => { db.close(); resolve(); };
          tx.onabort = reject;
        };
      }), savedKey);
      await toggleRecolour();
      await first.reload();
      await first.pet('Floaty');
      await toggleRecolour();
      await first.reload();
      await first.pet('Bubble');
      assert.deepEqual(await record(), ['Floaty', ...prior], 'A read must not rewrite the adoption');
      await page.evaluate(() => Object.defineProperty(window, 'localStorage', {
        get() { throw new DOMException('Denied', 'SecurityError'); }
      }));
      await open();
      await action('Sprout Preview').click();
      await picker.locator('.catalogue [aria-pressed="true"]').waitFor();
      await picker.getByRole('radio', {name:'Play', exact:true}).check();
      await close('Use pet');
      await first.pet('Sprout');
      await open();
      assert.ok(await picker.getByRole('radio', {name:'Play', exact:true}).isChecked());
      await close();
      await first.reload();
      await first.pet('Sprout');
      const savedSprout = await record();
      await open();
      assert.ok(await picker.getByRole('radio', {name:'Stay'}).isChecked());
      for (const failure of ['corrupt', 'decode']) {
        server.fault = failure;
        if (failure === 'decode') await page.evaluate(() => {
          window.createImageBitmap = async () => { window.failedDecode = true; throw Error('Decode failure'); };
        });
        await action('Ember Preview').click();
        await picker.locator('.status.error').waitFor();
        assert.ok(await action('Use pet').isDisabled());
        assert.deepEqual(await record(), savedSprout);
        await petCheck(page, 'Sprout');
      }
      assert.equal(await page.evaluate(() => window.failedDecode), true);
      await close();
      await first.reload();
      await first.pet('Sprout');
    }
    await quiet();
    console.log('PASS opt-out, untrusted click, request failures, stale tab and failed transaction');
  } finally { await context.close(); }
}
module.exports = { fixture };
if (require.main === module) matrix(exercise, faults).catch(error => { console.error(error); process.exitCode = 1; });
