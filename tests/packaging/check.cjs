// Failure and recovery checks for the 5.2e experiments. Only synthetic profiles.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {tmpdir}=require('node:os');
const {chromium,webkit}=require('../offline.cjs');
const {build,serve,client,visit}=require('./compare.cjs');

const button=(page,name)=>page.getByRole('button',{name,exact:true});
const launch=(page,host,variant='button')=>page.goto(host.origin+'/rooms/hall?'+variant);
const pet=(page,name)=>button(page,'Open text Assist with '+name).waitFor();
async function fixturePages(host){
  for(const name of ['full','trio','button','local']){
    const hall=await fetch(host.origin+'/rooms/hall?'+name);
    const away=await fetch(host.origin+'/rooms/away?'+name);
    assert.equal(hall.status,200);
    assert.equal(away.status,200);
    const body=await hall.text();
    assert.equal(await away.text(),body);
    assert.ok(body.includes('"/'+name+'/taplin.js?resident=/rooms/hall:'));
  }
  assert.deepEqual(host.issues,[]);
  for(const path of ['/rooms/extra?local','/rooms/away?unknown','/rooms/hall?full&extra=1','/rooms/hall?full%20']){
    const response=await fetch(host.origin+path);
    assert.equal(response.status,403);
    assert.equal(await response.text(),'');
    assert.deepEqual(host.issues.splice(0),['rejected request']);
  }
}
async function check(c,host){
  assert.deepEqual(host.issues,[]);
  assert.equal(await c.page.evaluate(()=>window.lab?.runs.length??0),0);
}

// Inspect only the test pack. Flip a byte without changing the length.
function record(page,damage=false){
  return page.evaluate(async damage=>{
    const db=await new Promise((resolve,reject)=>{
      const req=indexedDB.open('taplin-52e-fixture');
      // Inspection must never create an empty database if setup regresses.
      req.onupgradeneeded=()=>req.transaction.abort();
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error);
    });
    try {
      const row=await new Promise((resolve,reject)=>{
        const tx=db.transaction('images',damage?'readwrite':'readonly');
        const store=tx.objectStore('images');
        const req=store.get('trio');
        if(damage)req.onsuccess=()=>{
          const pack=req.result;
          new Uint8Array(Object.values(pack)[0])[120]^=1;
          store.put(pack,'trio');
        };
        tx.oncomplete=()=>resolve(req.result);
        tx.onabort=()=>reject(tx.error);
      });
      return row && Object.entries(row).map(([name,b])=>[name,b.byteLength,new Uint8Array(b)[120]]);
    } finally { db.close(); }
  },damage);
}
async function start(c,host,screen){
  const {page}=c;
  const first=host.ledger.length;
  await launch(page,host);
  const begin=button(page,'Download all three pets');
  await begin.waitFor();
  assert.deepEqual(host.ledger.slice(first).map(a=>a.name),['taplin.js']);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
    document.documentElement.scrollHeight<=innerHeight));
  assert.equal(await record(page),undefined);
  if(screen && process.argv.includes('--screens')){
    const dir='test-results/packaging';
    fs.mkdirSync(dir,{recursive:true,mode:0o700});
    await page.screenshot({path:path.join(dir,'adopt-'+screen+'.png')});
  }
  return begin;
}
async function blocked(page){
  await button(page,'Try again').waitFor();
  assert.equal(await page.locator('taplin-view').count(),0);
  assert.equal(await record(page),undefined);
}

async function download(browser,host){
  const c=await client(browser,host,390,844);
  const {page}=c;
  const {failure,ledger,report:{residents}}=host;
  try {
    const begin=await start(c,host,browser.browserType()===webkit?'phone':null);
    const first=ledger.length;
    Object.assign(failure,{file:residents[1],mode:'missing'});
    await begin.evaluate(b=>{b.click();b.click();});
    await blocked(page);
    assert.deepEqual(ledger.slice(first).map(a=>a.name),residents.slice(0,2));
    Object.assign(failure,{file:residents[2],mode:'corrupt'});
    await button(page,'Try again').tap();
    await blocked(page);
    assert.deepEqual(ledger.slice(first+2).map(a=>a.name),residents);
    failure.mode='';
    await button(page,'Try again').tap();
    await pet(page,'Bubble');
    const valid=await record(page);
    assert.deepEqual(valid.map(([name])=>name),residents);
    assert.deepEqual(ledger.slice(first+5).map(a=>a.name),residents);
    await page.locator('.beacon').tap();
    for(const label of ['Pet and movement','Ember Preview','Use pet'])await button(page,label).tap();
    await pet(page,'Ember');
    await check(c,host);
    Object.assign(failure,{file:residents[2],mode:'missing'});
    const cached=await visit(c,host,'button',false,false,'Ember');
    assert.equal(cached.bytes,0);
    const broken=await record(page,true);
    assert.notDeepEqual(broken,valid);
    const before=ledger.length;
    await launch(page,host);
    await button(page,'Download all three pets').waitFor();
    assert.equal(ledger.length,before);
    await button(page,'Download all three pets').tap();
    await button(page,'Try again').waitFor();
    assert.deepEqual(await record(page),broken,'Failed replacement changed existing record');
    failure.mode='';
    await button(page,'Try again').press('Enter');
    await pet(page,'Ember');
    assert.deepEqual(await record(page),valid);
    await check(c,host);
  }finally{failure.mode='';await c.context.close();}
}

// Fresh browser, failed commit, integrity verification without SubtleCrypto.
async function another(browser,host){
  const c=await client(browser,host,1180,820,true);
  const {page}=c;
  try{
    await page.addInitScript(()=>{
      Object.defineProperty(crypto,'subtle',{value:undefined});
      const put=IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put=function(...args){
        if(window.failCommit && this.transaction.db.name==='taplin-52e-fixture'){
          this.transaction.abort();
          throw new DOMException('Synthetic full storage','QuotaExceededError');
        }
        return put.apply(this,args);
      };
    });
    const begin=await start(c,host,browser.browserType()===webkit?'tablet':null);
    await page.evaluate(()=>window.failCommit=true);
    await begin.press('Enter');
    await blocked(page);
    const afterDownload=host.ledger.length;
    await c.context.setOffline(true);
    await button(page,'Try again').tap();
    await button(page,'Use for this visit').waitFor();
    await blocked(page);
    await page.evaluate(()=>window.failCommit=false);
    await button(page,'Try again').tap();
    await pet(page,'Bubble');
    assert.equal(host.ledger.length,afterDownload);
    await c.context.setOffline(false);
    assert.equal((await record(page)).length,3);
    assert.equal((await visit(c,host,'button')).bytes,0);
    await record(page,true);
    await launch(page,host);
    await button(page,'Download all three pets').waitFor();
    await check(c,host);
  }finally{await c.context.close();}
}

// Simulate leaving during a fetch, then a storage request that finishes late.
async function interrupted(browser,host){
  const c=await client(browser,host,320,568);
  const {page}=c;
  try {
    const begin=await start(c,host);
    await page.evaluate(second=>{
      const original=window.fetch;
      window.fetch=async (url,options)=>{
        if(!String(url).endsWith(second))return original(url,options);
        window.fetch=original;
        window.dispatchEvent(new Event('pagehide'));
        window.interrupted=options.signal.aborted;
        return original(url,options);
      };
    },host.report.residents[1]);
    await begin.tap();
    await blocked(page);
    assert.equal(await page.evaluate(()=>window.interrupted),true);
    await page.evaluate(()=>{
      const open=IDBFactory.prototype.open;
      IDBFactory.prototype.open=function(...args){
        if(args[0]!=='taplin-52e-fixture')return open.apply(this,args);
        IDBFactory.prototype.open=open;
        return window.delayed={};
      };
    });
    await button(page,'Try again').tap();
    await page.waitForFunction(()=>!!window.delayed);
    await button(page,'Use for this visit').waitFor();
    await page.evaluate(()=>{
      window.closedLate=false;
      window.delayed.result={
        close:()=>window.closedLate=true,
        transaction:()=>{window.unexpectedWrite=true;}
      };
      window.delayed.onsuccess();
    });
    assert.equal(await page.evaluate(()=>window.closedLate&&!window.unexpectedWrite),true);
    const before=host.ledger.length;
    await c.context.setOffline(true);
    await button(page,'Use for this visit').tap();
    await pet(page,'Bubble');
    await page.waitForFunction(()=>window.measure.ready);
    assert.equal(await record(page),undefined);
    assert.equal(host.ledger.length,before);
    await c.context.setOffline(false);
    await check(c,host);
    await launch(page,host);
    await button(page,'Download all three pets').waitFor();
  }finally{await c.context.close();}
}

async function separate(browser,host,variant){
  const c=await client(browser,host,390,844);
  const {page}=c;
  const {failure,report}=host;
  try{
    if(variant==='local'){
      Object.assign(failure,{file:report.residents[0],mode:'missing'});
      await launch(page,host,variant);
      await pet(page,'Taplin');
      await page.locator('.beacon').waitFor();
      await check(c,host);
      failure.mode='';
    }
    await visit(c,host,variant);
    await page.locator('.beacon').tap();
    await button(page,'Pet and movement').tap();
    await page.locator('.browse').tap();
    Object.assign(failure,{file:Object.keys(report.assets).find(n=>/^bella-.*\.webp$/.test(n)),mode:'missing'});
    await button(page,'Bella').tap();
    await page.locator('.visit-status.error').waitFor();
    assert.equal(await button(page,'Invite to stay').count(),0);
    await button(page,'Back').tap();
    await button(page,'Back to picker').tap();
    await button(page,'Cancel').tap();
    await pet(page,'Bubble');
    await check(c,host);
    failure.mode='';
    await page.locator('.beacon').tap();
    await button(page,'Pet and movement').tap();
    await page.locator('.browse').tap();
    await button(page,'Bella').tap();
    await button(page,'Invite to stay').tap();
    await pet(page,'Bella');
    failure.mode='missing';
    const restored=await visit(c,host,variant,false,false,'Bella');
    assert.ok(!restored.files.includes(failure.file));
    await check(c,host);
  }finally{failure.mode='';await c.context.close();}
}

async function main(){
  const temp=fs.mkdtempSync(path.join(tmpdir(),'taplin-check-'));
  let host;
  try{
    host=await serve(build(path.join(temp,'modules')));
    await fixturePages(host);
    for(const engine of [chromium,webkit]){
      const browser=await engine.launch({executablePath:process.env[engine.name().toUpperCase()+'_EXECUTABLE'],
        proxy:{server:host.origin,bypass:'127.0.0.1'},args:engine===chromium?
          ['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']:[]});
      try{
        console.log(engine.name(),browser.version());
        await download(browser,host);
        console.log('PASS one tap, missing, damaged, retry, choice, cache repair');
        await another(browser,host);
        console.log('PASS second profile, storage failure, chunk checks and recovery');
        await interrupted(browser,host);
        console.log('PASS interruption, storage timeout, late completion and one-visit use');
        for(const variant of ['local','trio']){
          await separate(browser,host,variant);
          console.log('PASS',variant,'missing file and friend recovery');
        }
        assert.deepEqual(host.issues,[]);
      }finally{await browser.close();}
    }
  }finally{
    host?.server.close();
    fs.rmSync(temp,{recursive:true,force:true});
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
