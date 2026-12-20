// Exercise the real custom view with a disconnected fixture, synthetic
// accounts and a disposable browser profile. No host messages are needed.
const assert = require('node:assert/strict');
const { matrix, offlinePage } = require('./offline.cjs');
const { setup } = require('./host.cjs');

async function mount(page, placement = 'floating') {
  await page.evaluate(setup, placement);
  await page.evaluate(() => { hostTest.view.lovelace = hostTest.dashboard; });
  await page.locator('button.pet').waitFor();
}

function controls(page) {
  const picker = page.getByRole('dialog', { name: 'Choose a pet' });
  const radio = name => picker.getByRole('radio', { name });
  const open = async expected => {
    await page.locator('.beacon').click();
    await page.locator('taplin-view nav .choose').click();
    await picker.waitFor();
    if (expected) assert.ok(await radio(expected).isChecked(), 'Expected ' + expected);
    else assert.equal(await picker.getByRole('radio').count(), 0);
  };
  const select = async mode => {
    await radio(mode).check();
    assert.ok(await radio(mode).isChecked());
  };
  const close = async (control = '.apply') => {
    await picker.locator(control).click();
    await picker.waitFor({ state: 'detached' });
  };
  const check = async mode => { await open(mode); await close('.cancel'); };
  return { picker, open, select, close, check };
}

async function clean(page, errors) {
  const { calls, runs, stats } = await page.evaluate(() => {
    hostTest.view.remove();
    return { calls: hostTest.calls, runs: hostTest.runs, stats: window.stats };
  });
  assert.deepEqual([calls, runs, stats.runs, stats.opens, stats.forbidden, errors], [[], [], [], [], [], []]);
  assert.deepEqual([stats.timers, stats.observers, stats.listeners], [0, 0, 0]);
}

async function placePaw(page, browser) {
  const paw = page.locator('.head .beacon');
  const pet = page.locator('button.pet');
  const cmd = name => page.getByRole('button',{name, exact:true});
  const save = cmd('Save new paw location');
  const p = await pet.boundingBox();
  const start = await paw.boundingBox();
  const destination = { x:p.x+36, y:p.y+36 };
  // Put the paw directly over the normal landing spot, then remount without a resize.
  if (browser.browserType().name() === 'chromium') {
    const device = await page.context().newCDPSession(page);
    const touch = (type,point) => device.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
    await touch('touchStart',{ x:start.x+24, y:start.y+24 });
    await page.waitForTimeout(1050);
    assert.ok(await save.isHidden());
    await save.waitFor({timeout:500});
    await touch('touchMove', destination);
    await touch('touchEnd');
    await device.detach();
  } else {
    await paw.tap();
    await cmd('Move paw').click();
    const grip = await paw.boundingBox();
    await page.mouse.move(grip.x+24,grip.y+24);
    await page.mouse.down();
    await page.mouse.move(destination.x,destination.y,{steps:4});
    await page.mouse.up();
  }
  assert.equal(await page.getByRole('dialog').count(),0);
  assert.equal(await page.evaluate(()=>localStorage.length),0);
  await save.tap();
  const placed = await paw.boundingBox();
  assert.ok(Math.abs(placed.x+24-destination.x)<1 && Math.abs(placed.y+24-destination.y)<1);
  const apart = async () => {
    const r = await pet.boundingBox();
    assert.ok(r.x+72<=placed.x || r.y+72<=placed.y || r.x>=placed.x+48 || r.y>=placed.y+48);
    await paw.tap({trial:true});
    await pet.tap({trial:true});
  };
  await apart();
  await page.evaluate(() => {
    Object.defineProperty(document,'hidden',{value:true,configurable:true});
    document.dispatchEvent(new Event('visibilitychange'));
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForTimeout(120);
  await apart();
  await paw.tap();
  await cmd('Reset paw').tap();
  assert.deepEqual(await paw.boundingBox(),start);
  assert.equal(await page.evaluate(()=>localStorage.length),0);
  console.log('PASS dedicated paw, saved collision protection, background return and reset',browser.browserType().name());
}

async function exercise(browser, width, height, theme, reduced) {
  const { page, errors } = await offlinePage(browser, width, height, theme, reduced, true, undefined, true);
  await mount(page);
  if (width === 390) await placePaw(page,browser);
  const { open, select, close, check, picker } = controls(page);
  const saved = () => page.evaluate(() => Object.entries(localStorage).sort());
  const reload = async placement => { await clean(page, errors); await page.reload(); await mount(page, placement); };
  const modeKey = 'tapling:movement:v1:["ha","one","/taplin/","test"]';
  const assistantKey = 'tapling:assistant:v1:["ha","one","/taplin/","test"]';
  const sentinel = '["example","homeassistant","Local"]';
  assert.deepEqual(await saved(), []);
  await page.evaluate(([key, val]) => localStorage.setItem(key, val), [assistantKey, sentinel]);
  await open('Wander');
  await select('Play');
  await close('.cancel');
  assert.deepEqual(await saved(), [[assistantKey, sentinel]]);
  await open('Wander');
  await select('Stay');
  await close();
  await reload();
  assert.deepEqual(await page.evaluate(() => pendingDelays().filter(n => n !== 250)), []);
  await open('Stay');
  await select('Play');
  await close();
  await reload();
  const one = [[assistantKey, sentinel], [modeKey, 'playful']];
  assert.deepEqual(await saved(), one);
  await check('Play');
  assert.deepEqual(await page.evaluate(() => pendingDelays().filter(n => n !== 250)), reduced ? [] : [4000]);
  await page.locator('.beacon').click();
  await page.locator('.toggle').click();
  await page.locator('.beacon').click();
  await page.locator('.toggle').click();
  await check('Play');
  await page.evaluate(() => hostTest.identity('two'));
  await open('Wander');
  await select('Stay');
  await close();
  await page.evaluate(() => hostTest.identity());
  await check('Play');
  const switchView = (base, path, placement) => page.evaluate(([base, path, placement]) => {
    const f = hostTest;
    f.view.remove();
    history.replaceState({}, '', base + path);
    f.view.setConfig({ path, taplin: { placement } });
    document.body.append(f.view);
    f.identity();
  }, [base, path, placement]);
  await switchView('/taplin/', 'other', 'floating');
  await check('Wander');
  await switchView('/another/', 'test', 'floating');
  await check('Wander');
  await switchView('/taplin/', 'test', 'card');
  await check('Play');
  await open('Play');
  await select('Stay');
  await close();
  await reload('card');
  await open('Stay');
  await select('Play');
  await close();
  await switchView('/taplin/', 'test', 'floating');
  await open('Play');
  // A pet-only replacement does not rewrite the preference or persist files.
  await picker.locator('input[type=file]').setInputFiles([
    'fixtures/ember/pet.json', 'fixtures/ember/spritesheet.webp'
  ]);
  await picker.locator('.apply:enabled').waitFor();
  await close();
  await page.locator('button.pet canvas').waitFor();
  await reload();
  assert.equal(await page.locator('button.pet canvas').count(), 0);
  assert.deepEqual(await page.evaluate(() => indexedDB.databases()), []);
  await open('Play');
  await select('Wander');
  await close();
  await reload();
  await check('Wander');
  assert.deepEqual(await saved(), [[assistantKey, sentinel], [modeKey.replace('"one"', '"two"'), 'stay']]);
  await clean(page, errors);
  await page.context().close();
  console.log('PASS independent movement, reload, mounting, view, dashboard, account and artwork', width);
}

async function faults(browser) {
  const { page, errors } = await offlinePage(browser, 390, 844, 'light', false, true, undefined, true);
  await mount(page);
  const { open, select, close, picker, check } = controls(page);
  await open('Wander');
  await select('Stay');
  await close();
  const key = await page.evaluate(() => localStorage.key(0));
  await page.evaluate(key => localStorage.setItem(key, '{"movement":"playful"}'), key);
  await check('Wander');
  const other = await page.context().newPage();
  const url = page.url();
  await other.route('**/*', route => route.request().url() === url ?
    route.fulfill({ contentType: 'text/html', path: 'build/preview.html' }) : route.abort());
  await other.goto(url);
  await mount(other);
  const second = controls(other);
  await open('Wander');
  await select('Play');
  await second.open('Wander');
  await second.select('Stay');
  await second.close();
  await picker.locator('.apply').click();
  await picker.locator('.error').waitFor();
  assert.equal(await page.evaluate(k => localStorage.getItem(k), key), 'stay');
  await close('.cancel');
  await check('Stay');
  const failSaveOnce = async () => {
    await page.evaluate(() => {
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = () => {
        Storage.prototype.setItem = set;
        throw Error('Full');
      };
    });
    await picker.locator('.apply').click();
    await picker.locator('.error').waitFor();
    await close('.apply');
  };
  await open('Stay');
  await select('Play');
  await failSaveOnce();
  await open('Play');
  assert.ok(await picker.locator('.apply').isDisabled());
  await picker.locator('input[type=file]').setInputFiles([
    'fixtures/ember/pet.json', 'fixtures/ember/spritesheet.webp'
  ]);
  await close();
  assert.equal(await page.evaluate(k => localStorage.getItem(k), key), 'stay');
  await second.open('Stay');
  await second.select('Wander');
  await second.close();
  await open('Wander');
  await picker.locator('input[type=file]').setInputFiles([
    'fixtures/ember/pet.json', 'fixtures/ember/spritesheet.webp'
  ]);
  await close();
  assert.equal(await page.evaluate(k => localStorage.getItem(k), key), null);
  await other.close();
  await open('Wander');
  await select('Stay');
  await failSaveOnce();
  await open('Stay');
  await picker.getByRole('radio', { name: 'Stay' }).click();
  await close();
  await page.reload();
  await mount(page);
  await check('Stay');
  await page.evaluate(() => Object.defineProperty(window, 'localStorage', {
    get() { throw new DOMException('Denied', 'SecurityError'); }
  }));
  await page.evaluate(() => hostTest.identity('blocked'));
  await open('Wander');
  await select('Stay');
  await close('.apply');
  await check('Stay');
  await clean(page, errors);
  await page.context().close();
  console.log('PASS invalid record, competing tab, failed writes, blocked reads and temporary recovery');
}

matrix(exercise, faults).catch(error => { console.error(error); process.exitCode = 1; });
