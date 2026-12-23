// Isolated loopback experiment, never an installer. Run from the Taplin root.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const {execFileSync} = require('node:child_process');
const {createHash,randomUUID} = require('node:crypto');
const {gzipSync} = require('node:zlib');
const {tmpdir} = require('node:os');
const path = require('node:path');
const {nativeDashboard} = require('../overlay.cjs');
const {chromium,webkit} = require('../offline.cjs');
const sha = data => createHash('sha256').update(data).digest('hex');
const account = 'a'.repeat(32);
const tag = sha('tapling:v1:/rooms/hall:'+account);
const query = '?resident=/rooms/hall:'+tag+':bubble';
const names = ['full','trio','button','local'];

const read = p => fs.readFileSync(p);

// All variants see the same native shell. Stop the clock for button think time.
async function boot(dashboard,id,url) {
  // The fixture dispatch query is not an authorised Taplin overlay option.
  history.replaceState(null,'',location.pathname);
  const m = window.measure = {gap:0,wait:0,origin:performance.timeOrigin};
  let last = performance.now();
  function sample() {
    const now=performance.now();
    m.gap=Math.max(m.gap,now-last);
    last=now;
    if (!m.ready) requestAnimationFrame(sample);
  }
  const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  requestAnimationFrame(sample);
  const module=await import(url);
  m.module=performance.now();
  const away=location.pathname==='/rooms/away';
  if(!away && module.prepareResidents) {
    const mark=event=>{
      if (event.composedPath().some(n=>n.id==='adopt')) m.wait=performance.now()-m.prompt;
    };
    document.addEventListener('click',mark,true);
    const observer=new MutationObserver(()=>{
      if (document.querySelector('#adopt') && !m.prompt) m.prompt=performance.now();
    });
    observer.observe(document.body,{childList:true});
    await module.prepareResidents();
    observer.disconnect();
    document.removeEventListener('click',mark,true);
  }
  dashboard('hui-sections-view');
  lab.view.index=away?1:0;
  lab.root.lovelace={urlPath:'rooms',editMode:false,current_view:lab.view.index,config:{views:[{path:'hall'},{path:'away'}]}};
  lab.root.hass.user={is_admin:false,is_owner:false,id};
  window.dispatchEvent(new Event('location-changed'));
  if(away) {await frame();m.ready=performance.now();return;}
  // Require nontransparent artwork and usable controls, including on resume.
  window.petReady=()=>{
    const view=document.querySelector('taplin-view[data-overlay]')?.shadowRoot;
    const root=view?.querySelector('taplin-launcher')?.shadowRoot;
    const pet=root?.querySelector('.pet:not([data-restoring])');
    const canvas=pet?.querySelector('canvas');
    const paw=view?.querySelector('.beacon');
    function visible(el) {
      if (!el?.getBoundingClientRect().width) return false;
      for (let n=el;n;n=n.parentElement||n.getRootNode().host) {
        const style=getComputedStyle(n);
        if (style.visibility!=='visible'||style.opacity==='0'||style.display==='none')return false;
      }
      return true;
    }
    function reachable(el) {
      if (!visible(el)||el.disabled) return false;
      const r=el.getBoundingClientRect();
      const x=r.x+r.width/2,y=r.y+r.height/2;
      let hit=document.elementFromPoint(x,y);
      while(hit?.shadowRoot){
        const child=hit.shadowRoot.elementFromPoint(x,y);
        if(child===hit)break;
        hit=child;
      }
      return el.contains(hit);
    }
    if(!reachable(pet)||!reachable(paw)||!visible(canvas)||!visible(paw.querySelector('svg')))return false;
    const data=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
    for(let i=3;i<data.length;i+=4)if(data[i]>32)return true;
    return false;
  };
  do { await frame(); } while(!window.petReady());
  await frame();
  m.ready=performance.now()-m.wait;
}

function build(folder) {
  const report=JSON.parse(execFileSync('python3',['-IB',path.join(__dirname,'build.py'),folder]));
  const modules={},images={};
  for(const name of names) {
    const bytes=read(path.join(folder,name+'.js'));
    assert.equal(sha(bytes),report.modules[name].sha256);
    modules[name]=gzipSync(bytes,{level:6});
    report.modules[name].served=modules[name].length;
  }
  for(const [name,pin] of Object.entries(report.assets)) {
    const bytes=read('dist/'+name);
    assert.equal(sha(bytes),pin);
    images[name]=bytes;
  }
  return {report,modules,images};
}

// Playwright request routing disables the HTTP cache. Use a non-forwarding
// loopback proxy, a restrictive CSP and an exact in-memory response map.
async function serve({report,modules,images}) {
  const ledger=[],issues=[];
  const failure={};
  // Prebuild every page from fixture constants. A request can only select one.
  const pages=new Map();
  for(const variant of names) {
    const url='/'+variant+'/taplin.js'+query;
    const html='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width">'+
      '<style>body{margin:0}</style><body><script type="module">('+boot+')('+nativeDashboard+','+
      JSON.stringify(account)+','+JSON.stringify(url)+')</script>';
    pages.set('/rooms/hall?'+variant,html);
    pages.set('/rooms/away?'+variant,html);
  }
  const server=http.createServer((req,res)=>{
    const reject=()=>{issues.push('rejected request');res.writeHead(403);res.end();};
    if(req.method!=='GET'||req.headers.host!==new URL(origin).host||!req.url.startsWith('/'))return reject();
    if(req.url==='/favicon.ico'){res.writeHead(204);return res.end();}
    const page=pages.get(req.url);
    if(page!==undefined) {
      const csp="default-src 'none'; connect-src 'self'; script-src 'self' 'unsafe-inline'; "+
        "img-src 'self' blob: data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'";
      res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store','Content-Security-Policy':csp});
      return res.end(page);
    }
    const [,variant,name]=req.url.match(/^\/(full|trio|button|local)\/([a-z0-9.-]+)(?:\?.*)?$/)||[];
    if(!variant)return reject();
    const script=name==='taplin.js';
    const headers={'Cache-Control':'public,max-age=86400,immutable'};
    let body;
    if(script) {
      if(req.url!=='/'+variant+'/taplin.js'+query)return reject();
      headers['Content-Encoding']='gzip';
      headers['Content-Type']='text/javascript';
      body=modules[variant];
    } else {
      if(!Object.hasOwn(images,name)||req.url!=='/'+variant+'/'+name||variant==='full'||
          (variant==='trio' && report.residents.includes(name)))return reject();
      if(req.headers.authorization||req.headers.referer||req.headers.cookie)return reject();
      body=images[name];
      headers['Content-Type']=name.endsWith('.png')?'image/png':'image/webp';
    }
    ledger.push({name,bytes:body.length,variant});
    if(failure.file===name) {
      if(failure.mode==='missing'){res.writeHead(404);return res.end();}
      if(failure.mode==='corrupt'){body=Buffer.from(body);body[120]^=1;}
    }
    res.writeHead(200,{...headers,'Content-Length':body.length});
    res.end(body);
  });
  server.on('connect',(_,socket)=>socket.destroy());
  await new Promise((resolve,reject)=>{
    server.once('error',reject);
    server.listen(0,'127.0.0.1',()=>{
      server.off('error',reject);
      resolve();
    });
  });
  const origin='http://127.0.0.1:'+server.address().port;
  return {origin,ledger,issues,failure,server,report};
}

async function client(browser,host,width,height,light=false) {
  const context=await browser.newContext({viewport:{width,height},hasTouch:true,
    colorScheme:light?'light':'dark',reducedMotion:'reduce',serviceWorkers:'block'});
  context.setDefaultTimeout(10000);
  context.on('request',r=>{
    if(new URL(r.url()).origin!==host.origin)host.issues.push('non-fixture origin');
  });
  await context.addCookies([{url:host.origin,name:'synthetic',value:'omit'}]);
  const page=await context.newPage();
  // Keep navigation-relative performance.now() and native animation frames.
  // Only choose an ordinary date for the seasonal eligibility check.
  await page.addInitScript(()=>{
    window.Date=new Proxy(Date,{construct:(D,args)=>new D(...(args.length?args:[2026,5,15,12]))});
  });
  page.on('pageerror',e=>{
    if(['missing','corrupt'].includes(host.failure.mode) &&
        e.message.includes('/'+host.failure.file+' due to access control checks.'))return;
    host.issues.push(e.message.slice(0,140));
  });
  const cdp=browser.browserType()===chromium ? await context.newCDPSession(page) : null;
  if(cdp)await cdp.send('Performance.enable');
  return {context,page,async heap(){
    if(!cdp)return {};
    await cdp.send('HeapProfiler.collectGarbage');
    const m=await cdp.send('Performance.getMetrics');
    const usage=await cdp.send('Runtime.getHeapUsage');
    return {heap:Math.round(m.metrics.find(v=>v.name==='JSHeapUsedSize').value/1024),
      backing:Math.round(usage.backingStorageSize/1024)};
  }};
}

async function visit(c,host,variant,away=false,download=false,pet='Bubble') {
  const {page}=c;
  const index=host.ledger.length;
  await page.goto(host.origin+'/rooms/'+(away?'away':'hall')+'?'+variant,{waitUntil:'domcontentloaded'});
  if(download){
    const button=page.getByRole('button',{name:'Download all three pets'});
    await button.waitFor();
    assert.equal(host.ledger.slice(index).length,1,'No artwork before the one tap');
    await button.tap();
  }
  await page.waitForFunction(()=>window.measure?.ready).catch(async error=>{
    console.error({away,variant,issues:host.issues,stats:await page.evaluate(()=>window.measure),
      overlays:await page.locator('taplin-view').count(),pets:await page.locator('.pet').count(),
      canvases:await page.locator('canvas').count(),name:await page.locator('.pet').evaluateAll(a=>a.map(b=>b.ariaLabel))});
    throw error;
  });
  const times=await page.evaluate(()=>window.measure);
  if(away)assert.equal(await page.locator('button.pet,.beacon,#adopt').count(),0);
  else {
    await page.getByRole('button',{name:'Open text Assist with '+pet,exact:true}).waitFor();
    assert.equal(await page.locator('.beacon').count(),1);
    assert.equal(await page.evaluate(()=>lab.runs.length),0);
  }
  const heap=await c.heap();
  const assets=host.ledger.slice(index);
  assert.deepEqual(host.issues,[]);
  return {...times,...heap,bytes:assets.reduce((a,b)=>a+b.bytes,0),files:assets.map(x=>x.name)};
}

async function sample(browser,host,variant,width,height,round) {
  const label={run:host.report.run,engine:browser.browserType().name(),width,height,round,variant};
  const c=await client(browser,host,width,height);
  try {
    const away=await visit(c,host,variant,true);
    assert.deepEqual(away.files,['taplin.js']);
    const cachedAway=await visit(c,host,variant,true);
    assert.ok(cachedAway.origin>away.origin);
    assert.ok(cachedAway.files.every(n=>n==='taplin.js'));
    Object.assign(label,{away,cachedAway});
  } finally {await c.context.close();}
  const active=await client(browser,host,width,height);
  try {
    const cold=await visit(active,host,variant,false,variant==='button');
    const extra=variant==='button'?host.report.residents:variant==='local'?host.report.residents.slice(0,1):[];
    assert.deepEqual(cold.files,['taplin.js',...extra]);
    const warm=await visit(active,host,variant);
    assert.ok(warm.origin>cold.origin);
    assert.ok(warm.files.every(n=>cold.files.includes(n)));
    Object.assign(label,{cold,warm});
    const {page}=active;
    const start=host.ledger.length;
    label.resume=await page.evaluate(async()=>{
      const frame=()=>new Promise(r=>requestAnimationFrame(r));
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'));
      await frame();
      const t=performance.now();
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
      for(let i=0;i<150;i++){
        await frame();
        if(window.petReady())
          return performance.now()-t;
      }
    });
    assert.ok(Number.isFinite(label.resume),'Missing pet or paw after return');
    assert.equal(host.ledger.length,start,'Return unexpectedly downloaded bytes');
    await page.locator('.beacon').tap();
    await page.getByRole('button',{name:'Pet and movement',exact:true}).tap();
    await page.locator('.browse').tap();
    const grid=page.locator('.visitor-grid canvas');
    await grid.first().waitFor();
    for(let i=0;i<70 && !await grid.evaluateAll(els=>els.length===7&&els.every(el=>el.width>0));i++)
      await page.waitForTimeout(50);
    assert.ok(await grid.evaluateAll(els=>els.length===7&&els.every(el=>el.width>0&&
      el.getContext('2d').getImageData(0,0,el.width,el.height).data.some(n=>n>32))));
    const thumbs=host.ledger.slice(start);
    assert.ok(thumbs.every(f=>f.name.endsWith('.png')));
    assert.equal(thumbs.length,variant==='full'?0:7);
    const base=host.ledger.length;
    const bella=page.getByRole('button',{name:'Bella',exact:true});
    await bella.evaluate(el=>el.addEventListener('click',()=>{
      const root=el.getRootNode(), start=performance.now();
      function frame(){
        const invite=root.querySelector('button[aria-describedby="visit-warning"]');
        if(invite?.getClientRects().length && !invite.disabled) window.previewMs=performance.now()-start;
        else requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    },{once:true,capture:true}));
    await bella.tap();
    await page.getByRole('button',{name:'Invite to stay',exact:true}).waitFor();
    await page.waitForFunction(()=>Number.isFinite(window.previewMs));
    label.preview=await page.evaluate(()=>window.previewMs);
    const selected=host.ledger.slice(base);
    assert.equal(selected.length,variant==='full'?0:1);
    if(selected.length)assert.match(selected[0].name,/^bella-.*\.webp$/);
    assert.equal(await page.evaluate(()=>lab.runs.length),0);
    Object.assign(label,{gallery:thumbs.reduce((a,b)=>a+b.bytes,0),visitor:selected[0]?.bytes??0});
    assert.deepEqual(host.issues,[]);
    console.log(JSON.stringify(label));
  } finally {await active.context.close();}
}
async function main() {
  const folder=fs.mkdtempSync(path.join(tmpdir(),'taplin-52e-'));
  let host;
  try {
    const files=build(path.join(folder,'variants'));
    const rounds=Number(process.env.TAPLIN_ROUNDS||8);
    assert.ok(Number.isInteger(rounds)&&rounds>=1&&rounds<=20);
    Object.assign(files.report,{run:randomUUID(),rounds});
    console.log(JSON.stringify(files.report));
    host=await serve(files);
    for(const engine of [chromium,webkit]){
      const browser=await engine.launch({executablePath:process.env[engine.name().toUpperCase()+'_EXECUTABLE'],
        proxy:{server:host.origin,bypass:'127.0.0.1'},args:engine===chromium?
          ['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']:[]});
      try {
        for(let r=0;r<rounds;r++)for(const [w,h] of [[390,844],[1180,820]]) {
          const order=(r+(w===390?0:2))%4;
          const variants=[...names.slice(order),...names.slice(0,order)];
          if(r%8>=4)variants.reverse();
          for(const n of variants) {
            console.error(engine.name(),w,r,n);
            await sample(browser,host,n,w,h,r);
          }
        }
      } finally {await browser.close();}
    }
    assert.deepEqual(host.issues,[]);
  } finally {
    host?.server.close();
    fs.rmSync(folder,{recursive:true,force:true});
  }
}
module.exports={build,serve,client,visit};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});
