// Optional offline Chromium endurance check with local or embedded artwork.
// The visibility events are synthetic. OS suspension needs a physical device.
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { execFileSync } = require('node:child_process');
const { chromium, moduleBytes } = require('./offline.cjs');
const { nativeDashboard } = require('./overlay.cjs');
const { fixture } = require('./adoption.cjs');

async function exercise(browser) {
  const visitor = process.argv.includes('--visitor');
  const custom = process.argv.includes('--custom');
  const managed = process.argv.includes('--marketplace') && require('./managed-session.cjs');
  assert.ok(!managed || (!custom && visitor));
  assert.ok(custom !== process.argv.includes('--companions'), 'Choose --custom or --companions');
  let candidate = visitor && !custom ? execFileSync('python3',['-IB','scripts/panel_candidate.py']) : moduleBytes;
  if (managed) candidate=managed.moduleData;
  if (custom) {
    const build = JSON.parse(execFileSync('python3',['-I','-B','scripts/custom_candidate.py']));
    candidate = readFileSync(build.module);
    assert.equal(createHash('sha256').update(candidate).digest('hex'), build.sha256);
    console.log('Custom module SHA-256', build.sha256);
  }
  console.log('Served module SHA-256',createHash('sha256').update(candidate).digest('hex'));
  const { context, issues, loads } = await fixture(browser,1180,820,'dark',false);
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Performance.enable');
  const origin = 'http://127.0.0.1';
  const account = 'a'.repeat(32);
  const tag = createHash('sha256').update('tapling:v1:/rooms/hall:'+account).digest('hex');
  const url = managed ? managed.url : '/assets/taplin.js?resident=/rooms/hall:'+tag+':ember';
  await page.route(origin+'/rooms/**', route => route.fulfill({contentType:'text/html',
    body:'<!doctype html><body><script type="module" src="'+url+'"></script>'}));
  let reads=0;
  if(managed) await managed.managedClient(page,loads,()=>managed.documentFor('resident='+managed.rule,++reads));
  else await page.route(origin+url.replace('?', '\\?'), route => route.fulfill({contentType:'text/javascript',body:candidate}));
  if (visitor) {
    await page.clock.setFixedTime(new Date(2026,11,15,12));
    const santa = 'pocket-santa-ee6397c56d8d.webp';
    if (!custom) await page.route(origin+'/assets/'+santa, route => {
      loads.push(santa);
      return route.fulfill({contentType:'image/webp',body:readFileSync('dist/'+santa)});
    });
  }
  await page.goto(origin+'/rooms/hall');
  await page.evaluate(nativeDashboard,'hui-sections-view');
  await page.evaluate(id=>{
    lab.view.index = 0;
    lab.root.lovelace = {urlPath:'rooms',editMode:false,current_view:0,config:{views:[{path:'hall'},{path:'away'}]}};
    lab.root.hass.user = {is_admin:false,is_owner:false,id};
    lab.navigate = index=>{
      history.replaceState({},'',index ? '/rooms/away' : '/rooms/hall');
      lab.root.lovelace.current_view = lab.view.index = index;
      window.dispatchEvent(new Event('location-changed'));
    };
    lab.hide = hidden=>{
      Object.defineProperty(document,'hidden',{value:hidden,configurable:true});
      document.dispatchEvent(new Event('visibilitychange'));
    };
  },account);
  if (managed) await managed.connect(page);
  const overlay = page.locator('taplin-view[data-overlay]');
  const paw = overlay.locator('.beacon');
  const pet = overlay.getByRole('button',{name:'Open text Assist with '+(visitor?'Pocket Santa':'Ember')});
  if (visitor) {
    const action = name=>page.getByRole('button',{name,exact:true}).tap();
    await overlay.getByRole('button',{name:'Open text Assist with Ember'}).waitFor();
    await paw.tap();
    await action('Pet and movement');
    await action('Sprout Preview');
    await action('Use pet');
    await overlay.getByRole('button',{name:'Open text Assist with Sprout'}).waitFor();
    await paw.tap();
    await action('Pet and movement');
    await action('Special guest');
    await action('Invite Pocket Santa');
    await pet.waitFor();
  }
  const initialLoads = loads.length;
  const dialog = overlay.getByRole('dialog',{name:'Text Assist'});
  const samples = [];
  async function measure(cycle) {
    await cdp.send('HeapProfiler.collectGarbage');
    const { metrics } = await cdp.send('Performance.getMetrics');
    const values = Object.fromEntries(metrics.map(m=>[m.name,m.value]));
    const { JSHeapUsedSize, Nodes, JSEventListeners, Documents } = values;
    const {backingStorageSize} = await cdp.send('Runtime.getHeapUsage');
    const row = { cycle, heapKiB:Math.round(JSHeapUsedSize/1024), Nodes, JSEventListeners, Documents };
    if (Number.isFinite(backingStorageSize)) row.backingKiB = Math.round(backingStorageSize/1024);
    samples.push(row);
    console.log(row);
  }
  await pet.waitFor();
  for (let i=1; i<=100; i++) {
    if (i%5===1) await page.setViewportSize(i%10===1 ? {width:390,height:844} : {width:1180,height:820});
    if (i%3===1) {
      await pet.tap();
      await dialog.waitFor();
      if (i===1) await dialog.getByRole('button',{name:'Use as default'}).click();
      assert.equal(await dialog.getByRole('textbox').inputValue(),'');
      await dialog.getByRole('textbox').fill('Unsent fixture '+i);
    }
    await page.evaluate(()=>lab.hide(true));
    await page.waitForTimeout(180);
    assert.equal(await dialog.count(),0);
    await page.evaluate(()=>lab.hide(false));
    await pet.waitFor();
    await paw.tap({trial:true});
    if (i%3===1) {
      // No unsolicited dialog on return. A tap must recover the same draft.
      assert.equal(await dialog.count(),0);
      await pet.tap();
      assert.equal(await dialog.getByRole('textbox').inputValue(),'Unsent fixture '+i);
    }
    await page.evaluate(()=>lab.navigate(1));
    await overlay.waitFor({state:'detached'});
    // A paused chat keeps exactly one disconnect guard until consumed.
    assert.equal(await page.evaluate(()=>lab.listeners.size),i%3===1 ? 1 : 0);
    await page.waitForTimeout(160);
    await page.evaluate(()=>lab.navigate(0));
    await pet.waitFor();
    assert.equal(await overlay.count(),1);
    await paw.tap({trial:true});
    if (i%3===1) {
      assert.equal(await dialog.count(),0);
      await pet.tap();
      assert.equal(await dialog.getByRole('textbox').inputValue(),'Unsent fixture '+i);
      await dialog.getByRole('button',{name:'Close',exact:true}).tap();
      await dialog.waitFor({state:'hidden'});
    }
    assert.equal(await page.evaluate(()=>lab.runs.length),0);
    if (i%10===0) {
      await page.waitForTimeout(700);
      await measure(i);
    }
    await page.waitForTimeout(460);
  }
  await page.evaluate(()=>lab.navigate(1));
  await overlay.waitFor({state:'detached'});
  await page.waitForTimeout(500);
  assert.deepEqual(issues,[]);
  assert.equal(await page.evaluate(()=>lab.listeners.size),0);
  await measure('detached');
  if (visitor) assert.equal(loads.length,initialLoads,'remount requested artwork');
  if (custom) assert.deepEqual(loads, []);
  else assert.ok(loads.length > 0);
  // Compare like-for-like tablet samples after warm-up. Allow allocation
  // noise but catch retained documents and repeated listener or tree growth.
  const warm = samples[1], end = samples.at(-2);
  assert.equal(end.Documents,warm.Documents);
  const detached = samples.at(-1);
  assert.ok(detached.Nodes < end.Nodes && detached.JSEventListeners < end.JSEventListeners);
  assert.ok(detached.Documents <= end.Documents);
  assert.ok(end.heapKiB < warm.heapKiB+4096);
  if (visitor && warm.backingKiB !== undefined) {
    assert.ok(end.backingKiB < warm.backingKiB+4096, 'extra artwork retained across visits');
    assert.ok(detached.backingKiB < end.backingKiB, 'guest buffers retained after detach');
  }
  assert.ok(end.JSEventListeners < warm.JSEventListeners+40);
  assert.ok(end.Nodes < warm.Nodes+180);
  if (managed) {
    assert.ok(reads >= 200, 'expected fresh policy after resume and return');
    console.log('Verified managed settings reads', reads);
  }
  await context.close();
  console.log(visitor?'Visitor':'Resident','PASS 100 resume and remount cycles, 34 drafts, 20 viewport changes, zero sends');
}

(async()=>{
  const browser = await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,
    args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
  try { await exercise(browser); } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
