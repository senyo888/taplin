// Change the session inside real IndexedDB callbacks, between permission
// checks and requests. No real account or browser profile is used.
const { chromium, webkit } = require('./offline.cjs');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const source = ['pet-files','preferences','setup-rules','friends']
  .map(name => readFileSync('src/'+name+'.js','utf8')).join('\n');

async function check(engine) {
  const browser = await engine.launch({executablePath:process.env[engine.name().toUpperCase()+'_EXECUTABLE']});
  try {
    const page = await browser.newPage({offline:true,serviceWorkers:'block'});
    const errors = [];
    page.on('pageerror',error => errors.push(error.name));
    await page.route('**/*', r => r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}));
    await page.goto('http://127.0.0.1/test');
    await page.addScriptTag({type:'module',content:source+'\nObject.assign(window,{withStore,VisitingFriend,PetPreferences});'});
    await page.waitForFunction(()=>typeof window.withStore==='function',null,{timeout:3500});
    const traces = await page.evaluate(async () => {
      const key = JSON.stringify(['ha','one','/taplin/','first']);
      const header = JSON.stringify(['taplin:friend:1','one']);
      const signal = new AbortController().signal;
      await withStore(signal,true,store=>{
        store.put({token:'a'.repeat(32),name:'Guest',views:[key],extra:'discard'},header);
      });
      let stale, boundary;
      const session = () => { if (stale) throw Error('Changed account'); };
      const slot = new VisitingFriend(key,session);
      // A valid header with obsolete fields must be rewritten minimally.
      await slot.restore(signal,true);
      await slot.change('regular',null,signal);
      const info = await withStore(signal,false,s=>s.get(header));
      if ('extra' in info.result || info.result.views.length) throw Error('Unexpected retained data');
      await slot.change('host',null,signal);
      const open = indexedDB.open.bind(indexedDB);
      const get = IDBObjectStore.prototype.get;
      let reads;
      indexedDB.open = (...args) => {
        const req = open(...args);
        if (boundary==='open') req.addEventListener('success',()=>{stale=true;},{once:true});
        return req;
      };
      IDBObjectStore.prototype.get = function(k) {
        reads.push([stale,k===header?'header':'pixels']);
        const req = get.call(this,k);
        if (boundary==='header') req.addEventListener('success',()=>{stale=true;},{once:true});
        return req;
      };
      const result = {};
      for (const [name,fn] of Object.entries({
        restore:()=>slot.restore(signal,true),
        header:()=>slot.restore(signal,true),
        reconcile:()=>slot.changed(signal,()=>false),
        preview:()=>slot.read(signal),
        write:()=>slot.change('leave',null,signal),
        regular:()=>new PetPreferences(key,session).load(signal),
      })) {
        stale=false;
        boundary=name==='header'?'header':'open';
        reads=[];
        try { await fn(); } catch { /* Session checks may reject or return a local fallback. */ }
        result[name]={stale,reads};
      }
      return result;
    });
    for (const [name,trace] of Object.entries(traces)) {
      assert.equal(trace.stale,true,name);
      assert.deepEqual(trace.reads,name==='header'?[[false,'header']]:[],name);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS',engine.name(),'session loss at store open and between header and artwork, bounded rewrites');
  } finally { await browser.close(); }
}
(async()=>{for(const engine of [chromium,webkit])await check(engine);})().catch(e=>{console.error(e);process.exitCode=1;});
