// Offline dashboard recovery. Substitute only the launcher script in a
// disposable copy of the built page, leaving the reference host untouched.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium, matrix, moduleBytes, offlinePage, captures } = require('./offline.cjs');

async function probe(browser) {
  const source = fs.readFileSync(path.resolve(__dirname, '../build/preview.html'), 'utf8');
  const scratch = path.resolve(__dirname, '../.tmp');
  fs.mkdirSync(scratch, { recursive: true, mode: 0o700 });
  const dir = fs.mkdtempSync(path.join(scratch, 'resource-'));
  const file = path.join(dir, 'dashboard.html');
  try {
    const stale = `customElements.define('taplin-launcher', class extends HTMLElement {
      constructor() { super(); window.usedOldResource = true; }
    });`;
    const partial = `customElements.define('taplin-launcher', class extends HTMLElement {
      static get dashboardApi() { return 1; }
      constructor() { super(); window.usedOldResource = true; }
    });`;
    const incompatible = `customElements.define('taplin-launcher', class extends HTMLElement {
      static get dashboardApi() { return 1; }
      static nativeAdapter() {}
      cancelPending() {}
      choosePet() { throw Error('Private error'); }
      resetPosition() {}
      focusCard() {}
      updateDashboard() {}
      placeIn(parent) { parent.append(this); }
      setConfig() { throw Error('Private error'); }
    });`;
    const faultyControl = incompatible.replace("setConfig() { throw Error('Private error'); }", 'setConfig() {}');
    for (const substitute of ['', stale, partial, incompatible, faultyControl]) {
      const copy = source.replace(moduleBytes.toString(), () => substitute);
      assert.ok(!copy.includes(moduleBytes.toString()));
      fs.writeFileSync(file, copy, { mode: 0o600 });
      const { page, errors } = await offlinePage(browser, 390, 844, 'light', false, false, file);
      if (substitute === faultyControl) await page.click('#pets');
      await page.locator('#recovery').waitFor();
      assert.equal(await page.locator('taplin-launcher').count(), 0);
      assert.ok(await page.isHidden('#recover'));
      assert.equal(await page.evaluate(() => Boolean(window.usedOldResource)), false);
      assert.ok(!(await page.locator('body').innerText()).includes('Private error'));
      await page.locator('.tile').first().tap();
      await page.click('#stock');
      await page.getByRole('textbox').fill('Which lights are on?');
      await page.locator('.send').click();
      await page.getByText('Both lights are off.').waitFor();
      await page.keyboard.press('Escape');
      assert.deepEqual(errors, []);
      const stats = await page.evaluate(() => window.stats);
      assert.deepEqual(stats, { observers: 0, listeners: 0, timers: 0, opens: [], runs: [], forbidden: [] });
      await page.close();
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }

  const { page, errors } = await offlinePage(browser, 390, 844, 'light', false);
  await page.evaluate(() => {
    const el = document.querySelector('taplin-launcher');
    const parent = el.parentElement;
    el.remove();
    parent.append(el);
    const state = { active: true, enabled: true, editing: false, blocked: false, preview: false };
    const config = { type: 'custom:taplin-launcher', placement: 'floating' };
    const adapter = { openText() { throw Error('Must not activate'); } };
    const mounted = () => el.shadowRoot.querySelector('.pet');
    const rejected = fn => {
      let failed = false;
      try { fn(); } catch { failed = true; }
      if (!failed || mounted()) throw Error('Invalid dashboard binding left an active launcher');
    };
    for (const patch of [{ type: 'other' }, { placement: 'auto' }, { pipeline_id: null },
      { pipeline_id: ' ' }, { pipeline_id: 'x'.repeat(129) }, { start_listening: true },
      { text: 'ignored' }, { account: 'other' }]) {
      el.setConfig(config);
      if (mounted()) throw Error('Configuration alone mounted a pet');
      el.updateDashboard(state, adapter);
      const original = mounted();
      el.setConfig({ ...config });
      el.updateDashboard(state, adapter);
      if (!original || mounted() !== original) throw Error('Repeated state replaced the launcher');
      rejected(() => el.setConfig({ ...config, ...patch }));
      rejected(() => el.updateDashboard(state, adapter));
    }
    const explicit = { ...config, pipeline_id: 'evening' };
    el.setConfig(explicit);
    explicit.pipeline_id = 'preferred';
    rejected(() => el.updateDashboard(state, adapter));
    el.updateDashboard(state, { ...adapter, pipeline: 'evening' });
    if (!mounted()) throw Error('Matching assistant failed');
    el.setConfig(config);
    if (mounted()) throw Error('Old session survived configuration change');
    el.updateDashboard(state, adapter);
    el.remove();
    parent.append(el);
    rejected(() => el.updateDashboard(state, adapter));
    const owner = document.createElement('div');
    const shadow = owner.attachShadow({ mode: 'open' });
    parent.append(owner);
    shadow.append(el);
    el.setConfig(config);
    rejected(() => el.updateDashboard(state, adapter));
    const container = document.createElement('div');
    shadow.append(container);
    el.placeIn(container);
    el.setConfig({ ...config, placement: 'card' });
    el.updateDashboard(state, adapter);
    if (!mounted()) throw Error('Wrapped shadow card failed to mount');
    owner.remove();
    if (mounted()) throw Error('Detached shadow card still mounted');
  });
  assert.deepEqual(errors, []);
  assert.deepEqual(await page.evaluate(() => window.stats), {
    observers: 0, listeners: 0, timers: 0, opens: [], runs: [], forbidden: []
  });
  await page.close();
  console.log('PASS missing, stale and failed resource, independent Assist, validated setup');
}

async function exercise(browser, width, height, theme, reduced) {
  const { page, errors } = await offlinePage(browser, width, height, theme, reduced, true);
  const pet = page.locator('button.pet');
  const change = async next => {
    await page.click('#settings');
    for (const [key, value] of Object.entries(next)) await page.selectOption('#' + key, value);
    await page.click('#apply');
  };
  const capture = async name => {
    if (captures && browser.browserType() === chromium) {
      await page.screenshot({ path: path.join(captures, width + '-resource-' + name + '.png') });
    }
  };
  await page.click('#pets');
  await page.click('.sample');
  await page.locator('.remember').check();
  await page.click('.apply');
  await pet.locator('canvas').waitFor();
  await pet.press('ArrowLeft');
  const saved = await pet.boundingBox();
  for (const [placement, mode, fault] of [['floating','bubble','removed'], ['card','native','stale']]) {
    await change({ placement, mode, pipeline: 'evening', scenario: 'slow' });
    await pet.tap();
    await page.getByRole('textbox').fill('Which lights are on?');
    await page.click('.send');
    await page.locator('.stop').waitFor();
    // A host replacement while a turn is pending cancels it without replay.
    await page.evaluate(resource => {
      document.querySelector('#resource').value = resource;
      document.querySelector('#apply').click();
    }, fault);
    await page.locator('#recovery').waitFor();
    assert.equal(await page.locator('taplin-launcher, textarea, [role=log]').count(), 0);
    assert.ok(await page.isDisabled('#pets'));
    assert.ok(await page.isHidden('#card-slot'));
    const before = await page.evaluate(() => window.stats);
    assert.deepEqual([before.listeners, before.observers, before.timers], [0, 0, 0]);
    await capture(fault);
    await page.click('#stock');
    assert.equal(await page.getByRole('textbox').inputValue(), '');
    assert.equal(await page.getByRole('log').textContent(), '');
    await page.keyboard.press('Escape');
    await page.click('#recover');
    await pet.locator('canvas').waitFor();
    assert.equal(await pet.count(), 1);
    assert.equal(await page.locator('#card-slot button.pet').count(), placement === 'card' ? 1 : 0);
    if (placement === 'floating') assert.deepEqual(await pet.boundingBox(), saved);
    assert.ok(await page.locator('#pets').evaluate(el => el === document.activeElement));
    const after = await page.evaluate(() => window.stats);
    assert.deepEqual(after.opens, before.opens);
    assert.deepEqual(after.runs, before.runs);
    assert.deepEqual(await page.evaluate(() => pendingDelays()),
      reduced ? [] : [10000]);
    await capture(placement);
  }
  await page.click('#pets');
  await page.click('.forget');
  await page.locator('.forget').waitFor({ state: 'detached' });
  await page.click('#pets');
  await page.click('.sample');
  await page.click('.apply');
  await pet.locator('canvas').waitFor();
  await change({ resource: 'removed' });
  await page.click('#recover');
  await pet.locator('svg').waitFor();
  assert.equal(await page.evaluate(() => localStorage.length), 0);
  assert.deepEqual(await page.evaluate(() => window.stats.forbidden), []);
  assert.deepEqual(errors, []);
  await page.context().close();
  console.log('PASS resource teardown and recovery in both layouts', width);
}

matrix(exercise, probe).catch(error => { console.error(error); process.exitCode = 1; });
