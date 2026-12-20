// Managed delivery with the browser's real HTTP cache. No host or store credentials.
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const {tmpdir} = require('node:os');
const path = require('node:path');
const {gzipSync} = require('node:zlib');
const {chromium,webkit} = require('../offline.cjs');
const {nativeDashboard} = require('../overlay.cjs');

const prefix = '/local/community/taplin/';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const moduleURL = version => prefix+'taplin.js?v=123-'+version;
function build(directory) {
  const report = JSON.parse(execFileSync('python3',['-IB',path.join(__dirname,'marketplace.py'),
    '--managed',directory],{encoding:'utf8'}));
  assert.equal(report.previous,'synthetic');
  const modules = {}, hashes = {};
  let artwork;
  for (const [version,pins] of Object.entries(report.versions)) {
    const read = (file,expected) => {
      const data = fs.readFileSync(path.join(directory,version,file));
      assert.equal(sha(data),expected);
      return data;
    };
    const file = Object.keys(pins.assets).find(n=>/^ember-[a-f0-9]{12}\.webp$/.test(n));
    const sheet = read(file,pins.assets[file]);
    if (artwork) assert.deepEqual(artwork,{file,sheet});
    artwork = {file,sheet};
    modules[version] = {split:read('taplin.js',pins.assets['taplin.js']),
      standalone:gzipSync(read('embedded.js',pins.embedded))};
    hashes[version] = {split:pins.assets['taplin.js'],standalone:pins.embedded};
    console.log(version,pins.assets['taplin.js'],pins.embedded,pins.zip);
  }
  return {modules,hashes,...artwork};
}

async function serve(files) {
  const state = {requests:[],issues:[],mode:'healthy'};
  const server = http.createServer((req,res)=>{
    const reject = () => { state.issues.push('Unexpected request'); res.writeHead(403); res.end(); };
    if (req.headers.host!==new URL(state.origin).host || req.method!=='GET') return reject();
    if (req.url==='/favicon.ico') { res.writeHead(204); return res.end(); }
    if (req.url==='/rooms/card') {
      res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store',
        'Content-Security-Policy':"default-src 'none'; script-src 'self'; connect-src 'self'; "+
          "img-src 'self' blob: data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"});
      return res.end('<!doctype html><meta charset="utf-8"><body></body>');
    }
    const headers = {'Cache-Control':'public, max-age=2678400'};
    let body;
    if (req.url===moduleURL(state.version)) {
      headers['Content-Type']='text/javascript';
      if (state.format==='standalone') headers['Content-Encoding']='gzip';
      const served=state.mode==='stale'?'A':state.version;
      body=files.modules[served][state.format];
    } else if (req.url===prefix+files.file && state.format==='split') {
      if (req.headers.cookie || req.headers.authorization || req.headers.referer) return reject();
      headers['Content-Type']='image/webp';
      body=files.sheet;
      if (state.mode==='corrupt') {
        body=Buffer.from(body);
        body[120]^=1;
      }
      if (state.mode==='missing') {
        state.requests.push(req.url);
        res.writeHead(404,headers);
        return res.end();
      }
    } else return reject();
    state.requests.push(req.url);
    res.writeHead(200,{...headers,'Content-Length':body.length});
    res.end(body);
  });
  server.on('connect',(_,socket)=>socket.destroy());
  await new Promise((resolve,reject)=>{
    server.once('error',reject);
    server.listen(0,'127.0.0.1',resolve);
  });
  state.origin='http://127.0.0.1:'+server.address().port;
  state.close=()=>server.close();
  return state;
}

// Use an explicit card to keep the test independent of account enrolment.
async function mount({url,integrity,cancelOn}) {
  window.attempts=[];
  let firstSignal;
  const original=window.fetch;
  window.fetch=(input,options)=>{
    const u=new URL(input,location.href);
    firstSignal??=options.signal;
    window.attempts.push({file:u.pathname,cache:options.cache,pin:options.integrity,
      redirect:options.redirect,credentials:options.credentials,mode:options.mode,
      sameSignal:options.signal===firstSignal});
    if (cancelOn && window.attempts.length<cancelOn) return Promise.resolve(new Response(null,{status:404}));
    if (window.attempts.length===cancelOn) return new Promise((_,reject)=>{
      options.signal.addEventListener('abort',()=>{
        window.cancelled=true;
        reject(new TypeError('Cancelled read'));
      },{once:true});
    });
    const request=original(input,options);
    if (window.attempts.length===1) {
      // Record the real browser result independently of Taplin's retry decision.
      window.firstResult=request.then(response=>response.status,error=>error.name);
    }
    return request;
  };
  // Have the browser verify the actual decoded bytes, including cache hits.
  // A second fetch would change the cache behaviour this fixture measures.
  await new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.type='module';
    script.integrity=integrity;
    script.src=url;
    script.onload=resolve;
    script.onerror=()=>reject(new Error('Launcher load or integrity check failed'));
    document.head.append(script);
  });
  const {root,view,grid}=window.lab;
  root.hass.user={id:'a'.repeat(32),is_admin:false,is_owner:false};
  view.index=0;
  root.lovelace={urlPath:'rooms',editMode:false,current_view:0,config:{views:[{path:'card'}]}};
  const card=document.createElement('taplin-card');
  card.setConfig({type:'custom:taplin-card',pet:'ember',movement:'stay'});
  card.hass=root.hass;
  grid.replaceChildren(card);
}

async function exercise(browser,host,files,format,mode) {
  host.format=format;
  host.mode=mode;
  const ctx=await browser.newContext({hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',
    viewport:{width:390,height:844}});
  try {
    ctx.on('request',r=>{if(new URL(r.url()).origin!==host.origin)host.issues.push('Unexpected origin');});
    await ctx.addCookies([{url:host.origin,name:'fixture',value:'omit'}]);
    const page=await ctx.newPage();
    page.setDefaultTimeout(9000);
    await page.addInitScript(()=>{
      window.Date=new Proxy(Date,{construct:(D,args)=>new D(...(args.length?args:[2026,5,15,12]))});
    });
    page.on('pageerror',e=>{
      if (mode==='stale' && e.message==='Cannot load script due to integrity mismatch') return;
      // WebKit also reports the first, cached failure during repair.
      if (['missing','corrupt'].includes(mode) && e.message.endsWith('/'+files.file+' due to access control checks.')) return;
      host.issues.push(e.message.slice(0,120));
    });
    async function visit(version,attempts,{afterRepair=false}={}) {
      host.version=version;
      host.requests.length=0;
      await page.goto(host.origin+'/rooms/card');
      await page.evaluate(nativeDashboard,'hui-masonry-view');
      const cancelOn=mode==='cancel'?1:mode==='cancel-retry'?2:0;
      const integrity='sha256-'+Buffer.from(files.hashes[version][format],'hex').toString('base64');
      await page.evaluate(mount,{url:moduleURL(version),integrity,cancelOn});
      const modules=await page.evaluate(()=>performance.getEntriesByType('resource')
        .map(e=>new URL(e.name)).filter(u=>u.pathname.endsWith('/taplin.js')).map(u=>u.pathname+u.search));
      assert.deepEqual(modules,[moduleURL(version)]);
      if (cancelOn) {
        await page.waitForFunction(n=>window.attempts.length===n,cancelOn);
        await page.evaluate(()=>lab.grid.replaceChildren());
        await page.waitForFunction(()=>window.cancelled);
        // The only retry follows the rejected promise directly. Let its microtasks,
        // a paint and a subsequent task settle before inspecting the request log.
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0))));
      }
      if (!cancelOn) {
        await page.locator('button.pet:not([data-restoring])').tap({trial:true});
        await page.locator('.beacon').tap({trial:true});
        const pet=page.getByRole('button',{name:'Open text Assist with Ember',exact:true});
        assert.equal(await pet.count(),host.mode==='healthy'?1:0);
      }
      if (host.mode==='healthy') {
        assert.ok(await page.locator('button.pet canvas').evaluate(c=>
          c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>32)));
      }
      const calls=await page.evaluate(()=>window.attempts);
      if (afterRepair) {
        const first=await page.evaluate(()=>window.firstResult);
        assert.ok([200,404,'TypeError'].includes(first),'unexpected response after repair');
        if (first===200) attempts=normal;
        console.log('First fetch after repair',browser.browserType().name(),mode,first);
      }
      assert.deepEqual(calls,attempts.map(cache=>({file:prefix+files.file,cache,
        pin:'sha256-'+createHash('sha256').update(files.sheet).digest('base64'),
        redirect:'error',credentials:'omit',mode:'same-origin',sameSignal:true})));
      assert.equal(await page.evaluate(()=>lab.runs.length),0);
      assert.deepEqual(host.issues,[]);
      return host.requests.slice();
    }
    const sheet=prefix+files.file;
    const normal=format==='split'?['default']:[];
    if (mode==='healthy') {
      const cold=await visit('A',normal);
      assert.deepEqual(cold,format==='split'?[moduleURL('A'),sheet]:[moduleURL('A')]);
      assert.deepEqual(await visit('A',normal),[]);
      assert.deepEqual(await visit('B',normal),[moduleURL('B')]);
      // Large modules may be evicted. A rollback must never load the wrong version.
      const back=await visit('A',normal);
      assert.ok(back.length===0 || (back.length===1 && back[0]===moduleURL('A')));
    } else if (mode==='stale') {
      // Correct address, valid JavaScript, wrong version. No card may mount.
      await assert.rejects(visit('B',normal),/Launcher load or integrity check failed/);
      assert.deepEqual(host.requests,[moduleURL('B')]);
      assert.equal(await page.evaluate(()=>!!customElements.get('taplin-card')),false);
    } else if (mode==='cancel'||mode==='cancel-retry') {
      const attempts=mode==='cancel'?normal:['default','reload'];
      assert.deepEqual(await visit('B',attempts),[moduleURL('B')]);
    } else {
      const retry=['default','reload'];
      assert.deepEqual(await visit('B',retry),[moduleURL('B'),sheet,sheet]);
      host.mode='healthy';
      // A cache may discard a failed response despite its 31-day lifetime.
      // A retained failure requires a retry. Either way exactly one sheet
      // must cross the network and the next visit must use the repaired cache.
      const repaired=await visit('B',retry,{afterRepair:true});
      assert.deepEqual(repaired,[sheet]);
      assert.deepEqual(await visit('B',normal),[]);
    }
    console.log('PASS',browser.browserType().name(),format,mode);
  } finally { await ctx.close(); }
}

(async()=>{
  const folder=fs.mkdtempSync(path.join(tmpdir(),'taplin-delivery-'));
  let host;
  try {
    const files=build(path.join(folder,'versions'));
    host=await serve(files);
    for (const engine of [webkit,chromium]) {
      // HTTP routing disables caching. The proxy never forwards a request.
      const browser=await engine.launch({executablePath:process.env[engine.name().toUpperCase()+'_EXECUTABLE'],
        proxy:{server:host.origin,bypass:'127.0.0.1'},args:engine===chromium?
          ['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']:[]});
      try {
        for(const mode of ['healthy','stale','missing','corrupt','cancel','cancel-retry']){
          await exercise(browser,host,files,'split',mode);
        }
        await exercise(browser,host,files,'standalone','healthy');
        await exercise(browser,host,files,'standalone','stale');
      } finally {await browser.close();}
    }
    assert.deepEqual(host.issues,[]);
  } finally {
    host?.close();
    fs.rmSync(folder,{recursive:true,force:true});
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
