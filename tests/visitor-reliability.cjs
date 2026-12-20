// Measure payload crossing the IndexedDB boundary, without retaining records.
// An optional, hash-checked pre-change module reproduces the original faults.
const {exercise} = require('./friends.cjs');
const {matrix} = require('./offline.cjs');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const baseline = process.argv.includes('--baseline');
const source = baseline ? readFileSync(process.argv[process.argv.indexOf('--baseline')+1]) :
  execFileSync('python3',['-IB','scripts/panel_candidate.py']);
const digest = createHash('sha256').update(source).digest('hex');
if (baseline) assert.equal(digest,'325732b51c3243fcec40f16ff2e61e8b908abbc85d365e8f1e4df7ec40bfd8b9');
console.log('Visitor reliability',digest);

function instrumentation() {
  window.reads = [];
  const get = IDBObjectStore.prototype.get;
  IDBObjectStore.prototype.get = function(key) {
    const request = get.call(this,key);
    request.addEventListener('success',()=>{
      const value = request.result;
      if (!value?.pixels) return;
      const size = value.pixels.byteLength +
        Object.values(value.motions ?? {}).reduce((n,v)=>n+v.byteLength,0);
      reads.push([key.includes('friend-art')?'guest':'regular',size]);
    });
    return request;
  };
}
function blockOnce() {
  delete window.releaseList;
  const list = indexedDB.databases.bind(indexedDB);
  indexedDB.databases = () => {
    indexedDB.databases = list;
    return new Promise(resolve=>{ window.releaseList = () => resolve(list()); });
  };
}
const wake = () => {
  const pulse = new BroadcastChannel('taplin:visit:1');
  pulse.postMessage('changed');
  pulse.close();
};

async function run({context,open,sheets}) {
  await context.addInitScript(instrumentation);
  const a = await open();
  await a.page.clock.setFixedTime(new Date(2026,5,1,12));
  await a.picker();
  await a.tap('Sprout Preview');
  await a.tap('Use pet');
  await a.loaded('Sprout');
  await a.gallery();
  await a.tap('Bella');
  await a.tap('Invite to stay');
  await a.loaded('Bella');
  sheets.length = 0;
  await a.mount();
  await a.loaded('Bella');
  const reads = await a.page.evaluate(()=>window.reads);
  assert.deepEqual(reads.map(r=>r[0]).sort(),baseline?['guest','regular']:['guest']);
  assert.ok(reads.every(r=>r[1]>10000000));
  assert.deepEqual(sheets,[]);
  console.log('Restored bytes',reads.reduce((n,r)=>n+r[1],0),reads);
  if (!baseline) {
    // Interrupt the write after it has queued the new image. Neither half of
    // the replacement may take effect, even across a fresh page.
    await a.gallery();
    await a.tap('Scarlet');
    await a.button('Replace friend').waitFor();
    await a.page.evaluate(()=>{
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function(value,key) {
        const req = put.call(this,value,key);
        if (key.includes('taplin:friend:1')) this.transaction.abort();
        return req;
      };
    });
    await a.tap('Replace friend');
    await a.page.locator('.visit-status.error').waitFor();
    // Stall a single cold read. No broadcast, refresh, picker or navigation
    // should be required to recover the saved visitor.
    // Arm only this document, after navigation and before host setup.
    await a.mount(blockOnce);
    await a.page.waitForFunction(()=>!!window.releaseList, undefined, {polling:50});
    await a.loaded('Bella');
    await a.page.evaluate(()=>releaseList());
    assert.deepEqual(await a.page.evaluate(()=>reads.map(r=>r[0])),['guest']);

    // Pause just before a generation transaction starts. Reopening the paw
    // cancels the request, so releasing it cannot start another artwork read.
    await a.page.evaluate(()=>{
      const open = indexedDB.open.bind(indexedDB);
      indexedDB.open = (...args)=>{
        indexedDB.open = open;
        const request = open(...args);
        request.addEventListener('success',event=>{
          event.stopImmediatePropagation();
          window.resumeOpen = ()=>request.onsuccess();
        });
        return request;
      };
    });
    await a.page.locator('.beacon').tap();
    await a.tap('Pet and movement');
    await a.page.waitForFunction(()=>!!window.resumeOpen);
    const notice = a.page.locator('[role=status][data-checking]');
    await notice.waitFor();
    assert.ok((await notice.boundingBox()).width>60);
    await a.page.locator('.beacon').tap();
    await a.page.evaluate(()=>resumeOpen());
    await notice.waitFor({state:'hidden'});
    await a.tap('Close settings');
    assert.equal(await a.page.locator('dialog.visiting').count(),0);
    assert.deepEqual(await a.page.evaluate(()=>reads.map(r=>r[0])),['guest']);

    // A failed deferred generation check must leave End visit accessible.
    await a.page.evaluate(()=>{
      const get = IDBObjectStore.prototype.get;
      IDBObjectStore.prototype.get = function(key) {
        const req = get.call(this,key);
        if (key.startsWith('["ha",')) {
          IDBObjectStore.prototype.get = get;
          this.transaction.abort();
        }
        return req;
      };
    });
    await a.picker();
    await a.button('Bella Manage visit').waitFor();
    assert.equal(await a.button('Ember Preview').isVisible(),false);
    await a.tap('Bella Manage visit');
    await a.button('End visit').waitFor();
    await a.tap('Back to picker');
    await a.tap('Cancel');
    await a.picker();
    await a.tap('Ember Preview');
    await a.button('Use pet').waitFor();
    // Simulate another writer changing only the adoption while the picker
    // is open. Comparing the guest generation alone cannot detect this.
    await a.page.evaluate(()=>new Promise((resolve,reject)=>{
      const open = indexedDB.open('tapling-preferences',1);
      open.onsuccess = ()=>{
        const db = open.result;
        const tx = db.transaction('choices','readwrite');
        const store = tx.objectStore('choices');
        const key = JSON.stringify(['ha','one','/taplin/','test']);
        const read = store.get(key);
        read.onsuccess = ()=>{
          if (!read.result) return tx.abort();
          store.put({...read.result,token:'b'.repeat(32)},key);
        };
        tx.oncomplete = ()=>{db.close();resolve();};
        tx.onabort = ()=>{db.close();reject(new Error('fixture adoption absent'));};
      };
    }));
    await a.tap('Use pet');
    await a.page.locator('.status.error').waitFor();
    await a.tap('Cancel');
    await a.loaded('Bella');
    console.log('PASS interrupted write, cold retry, failed picker read and stale adoption');
  }
  const b = await open();
  await b.loaded('Bella');
  await b.picker();
  await b.tap('Bella Manage visit');
  await b.tap('End visit');
  await a.page.evaluate(blockOnce);
  await a.page.evaluate(wake);
  await a.page.waitForFunction(()=>!!window.releaseList, undefined, {polling:50});
  await b.tap('End visit');
  await b.loaded('Sprout');
  await a.page.evaluate(wake);
  if (baseline) await a.page.waitForTimeout(3400);
  await a.loaded(baseline?'Bella':'Sprout');
  console.log(baseline?'Reproduced stuck visitor':'Recovered while first enumeration still pending');
  await a.page.evaluate(()=>releaseList());
  await a.loaded('Sprout');
  await b.page.close();
  if (!baseline) {
    await a.gallery();
    await a.tap('Bella');
    await a.button('Invite to stay').waitFor();
    // Let the transaction commit, then delay delivery of its success event
    // past the cancellation timer. A completed save cannot be rolled back.
    await a.page.evaluate(holdCompletion);
    await a.tap('Invite to stay');
    await a.page.waitForFunction(()=>!!window.completeWrite);
    await a.page.waitForTimeout(3200);
    await a.page.evaluate(()=>completeWrite());
    await a.loaded('Bella');
    for (const action of ['Return to regular pet','End visit']) {
      await a.picker();
      await a.tap('Bella Manage visit');
      if (action==='End visit') await a.tap(action);
      await a.page.evaluate(blockOnce);
      await a.tap(action);
      await a.page.waitForFunction(()=>!!window.releaseList, undefined, {polling:50});
      await a.close();
      await a.loaded('Sprout');
      await a.page.evaluate(()=>releaseList());
      if (action==='Return to regular pet') {
        await a.picker();
        await a.tap('Bella Manage visit');
        await a.tap('Use on this view');
        await a.loaded('Bella');
      }
    }
    console.log('PASS late commit, single-tab stand-down and end with stalled restore');
    // A transaction-level artwork error used to take the header and adoption
    // down with it. Keep failing that record, including inside Manage visit.
    await a.gallery();
    await a.tap('Bella');
    await a.tap('Invite to stay');
    await a.loaded('Bella');
    await a.page.addInitScript(()=>{
      const get = IDBObjectStore.prototype.get;
      IDBObjectStore.prototype.get = function(key) {
        const request = get.call(this,key);
        if (key.includes('taplin:friend-art:1')) this.transaction.abort();
        return request;
      };
    });
    await a.mount(blockOnce);
    await a.page.waitForFunction(()=>!!window.releaseList, undefined, {polling:50});
    await a.page.evaluate(()=>releaseList());
    await a.loaded('Sprout');
    await a.picker();
    await a.tap('Bella Manage visit');
    await a.page.locator('.visit-status.error').waitFor();
    await a.tap('End visit');
    await a.tap('End visit');
    await a.close();
    await a.loaded('Sprout');
    await a.picker();
    assert.equal(await a.page.locator('.manage-visit').count(),0);
    await a.tap('Cancel');
    console.log('PASS artwork transaction abort, regular recovery and End visit');
  }
  assert.deepEqual(await a.page.evaluate(()=>[hostTest.calls.length,hostTest.runs.length]),[0,0]);
}

// Commit before the UI can cancel, but withhold the notification until after
// the picker closes. Rollback is no longer possible in this interval.
function holdCompletion() {
  const transaction = IDBDatabase.prototype.transaction;
  delete window.completeWrite;
  IDBDatabase.prototype.transaction = function(...args) {
    const tx = transaction.apply(this,args);
    if (tx.mode==='readwrite') {
      IDBDatabase.prototype.transaction = transaction;
      tx.addEventListener('complete',event=>{
        event.stopImmediatePropagation();
        window.completeWrite = ()=>tx.oncomplete();
      });
    }
    return tx;
  };
}

async function interrupted({open}) {
  const a = await open();
  const {page,tap,loaded,picker} = a;
  await page.clock.setFixedTime(new Date(2026,5,1,12));
  await picker();
  await tap('Sprout Preview');
  await tap('Use pet');
  await loaded('Sprout');
  await a.gallery();
  await tap('Bella');
  await a.button('Invite to stay').waitFor();
  await page.evaluate(holdCompletion);
  await tap('Invite to stay');
  await page.waitForFunction(()=>!!window.completeWrite);
  const visibility = hidden=>{
    Object.defineProperty(document,'hidden',{value:hidden,configurable:true});
    document.dispatchEvent(new Event('visibilitychange'));
  };
  await page.evaluate(visibility,true);
  await page.evaluate(()=>completeWrite());
  await page.evaluate(visibility,false);
  await a.close();
  await loaded('Bella');
  await page.addInitScript(()=>{
    const get = IDBObjectStore.prototype.get;
    IDBObjectStore.prototype.get = function(key) {
      const request = get.call(this,key);
      if (key.includes('taplin:friend-art:1')) {
        IDBObjectStore.prototype.get = get;
        this.transaction.abort();
      }
      return request;
    };
  });
  await a.mount();
  await loaded('Bella');
  await picker();
  await tap('Ember Preview');
  await a.button('Use pet').waitFor();
  await page.evaluate(holdCompletion);
  await tap('Use pet');
  await page.waitForFunction(()=>!!window.completeWrite);
  await tap('Cancel');
  await a.close();
  await loaded('Ember');
  await page.evaluate(()=>completeWrite());
  await picker();
  await a.button('Bella Manage visit').waitFor();
  await tap('Bella Manage visit');
  await a.button('Use on this view').waitFor();
  await page.keyboard.press('Escape');
  await tap('Cancel');
  await a.mount();
  await loaded('Ember');
  assert.deepEqual(await page.evaluate(()=>[hostTest.calls.length,hostTest.runs.length]),[0,0]);
  console.log('PASS committed invitation hidden, one-shot read failure, committed adoption cancelled and remount');
}

async function withoutCatalogue({open}) {
  const a = await open('test','one',false);
  const {page,tap,loaded,picker} = a;
  await picker();
  const dialog = page.getByRole('dialog',{name:'Choose a pet'});
  await dialog.locator('input[type=file]').setInputFiles(['fixtures/ember/pet.json','fixtures/ember/spritesheet.webp']);
  const adopt = dialog.locator('.adopt');
  await adopt.waitFor();
  await page.evaluate(holdCompletion);
  await adopt.tap();
  await page.waitForFunction(()=>!!window.completeWrite);
  await tap('Cancel');
  await loaded('Ember');
  await page.waitForTimeout(3200);
  await page.evaluate(()=>completeWrite());
  await picker();
  await a.button('Remove saved pet').waitFor();
  assert.equal(await dialog.locator('.visitors').isVisible(),false);
  await tap('Cancel');
  await loaded('Ember');
  console.log('PASS late cancellation with catalogue disabled');
}

matrix(async (browser,w,h,theme,reduce)=>{
  if (!baseline && w===390) await exercise(browser,w,h,theme,reduce,withoutCatalogue,source);
  if (!baseline && w===390) await exercise(browser,w,h,theme,reduce,interrupted,source);
  if (w===390 || w===1180) await exercise(browser,w,h,theme,reduce,run,source);
}).catch(error=>{console.error(error); process.exitCode=1;});
