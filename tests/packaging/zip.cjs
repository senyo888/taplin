// ZIP lifecycle on real browser caches with synthetic HA accounts. No live service.
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const {tmpdir} = require('node:os');
const path = require('node:path');
const {setTimeout:pause} = require('node:timers/promises');
const {chromium,webkit} = require('../offline.cjs');
const {nativeDashboard} = require('../overlay.cjs');
const {setup} = require('../host.cjs');
const {registry} = require('../setup.cjs');
const hash = data => createHash('sha256').update(data).digest('hex');
const prefix = '/local/community/taplin/';
const singleTrial = process.argv.includes('--dual');
const resident = 'a'.repeat(32);
const tag = hash('tapling:v1:/rooms/hall:'+resident);
const rules = 'resident=/rooms/hall:'+tag+':ember:all&look=/rooms/hall:'+tag+':stay:110';
const settings = {
  row:{id:'taplin_settings',url_path:'taplin-settings',title:'Taplin settings',mode:'storage',
    show_in_sidebar:false,require_admin:false},
  doc:{views:[{title:'Taplin settings',path:'settings',cards:[{type:'markdown',
    content:'Manage floating pets in **Taplin → Set up Taplin**. Leave this dashboard unchanged.'}]}],
    taplin:{format:'taplin-settings-v1',rules,sha256:hash('taplin-settings-v1\n'+rules)},revision:1}
};

// Opt-in captures use a fresh private directory and only the synthetic first-card account.
const guide=process.argv.includes('--capture-guide') ? fs.mkdtempSync(path.join(tmpdir(),'taplin-guide-')) : null;
function prepare(folder) {
  const result=JSON.parse(execFileSync('python3',['-IB',path.join(__dirname,'zip_fixture.py'),folder,...process.argv.slice(2).filter(arg=>arg!=='--capture-guide')]));
  for(const [key,info] of Object.entries(result)){
    info.url=prefix+'taplin.js?v=123-'+info.version;
    const read=name=>fs.readFileSync(path.join(folder,key,name));
    if(!singleTrial || key==='A')assert.equal(hash(read('taplin.zip')),info.sha256);
    for(const [name,pin] of Object.entries(info.files)){
      const data=read(name);
      assert.equal(hash(data),pin);
      info.files[name]=data;
    }
    console.log(key,info.version,info.sha256?'ZIP SHA-256 '+info.sha256:'single file',
      'packaged launcher SHA-256',hash(info.files['taplin.js']));
  }
  return result;
}

async function serve() {
  const state={issues:[],reads:[]};
  const server=http.createServer((req,res)=>{
    const reject=()=>{state.issues.push('unexpected request');res.writeHead(403);res.end();};
    if(req.method!=='GET'||req.headers.host!==new URL(state.origin).host)return reject();
    if(req.url==='/favicon.ico'){res.writeHead(204);return res.end();}
    if(['/rooms/hall','/setup/test'].includes(req.url)){
      res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store',
        'Content-Security-Policy':"default-src 'none'; script-src 'self'; connect-src 'self'; "+
          "img-src 'self' blob: data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"});
      return res.end('<!doctype html><meta charset=utf-8><body><script type=module src="'+state.url+'"></script>');
    }
    const name=req.url===state.url?'taplin.js':req.url.slice(prefix.length);
    if((!req.url.startsWith(prefix)&&!(singleTrial&&req.url===state.url))||
       !Object.hasOwn(state.files,name))return reject();
    if(req.headers['sec-fetch-dest']!=='script' && (req.headers.cookie||req.headers.referer||req.headers.authorization))return reject();
    state.reads.push(name);
    const mime=name.endsWith('.js')?'text/javascript':name.endsWith('.png')?'image/png':'image/webp';
    let data=state.files[name];
    if(name===state.missing){res.writeHead(404);return res.end();}
    if(name===state.corrupt){data=Buffer.from(data);data[data.length-2]^=1;}
    if(name===state.stall){
      res.on('close',()=>state.cancelled=true);
      if(state.partial){
        res.writeHead(200,{'Content-Type':mime});
        res.write(data.subarray(0,65536));
      }
      state.resume=()=>{
        if(!res.headersSent)res.writeHead(200,{'Content-Type':mime});
        res.end(state.partial?data.subarray(65536):data);
      };
      return;
    }
    if(state.validators && name==='taplin.js'){
      const tag='"'+hash(data)+'"';
      res.setHeader('ETag',tag);
      if(req.headers['if-none-match']===tag){
        state.confirmations++;
        res.writeHead(304);
        return res.end();
      }
    }
    res.writeHead(200,{'Content-Type':mime,'Content-Length':data.length,
      'Cache-Control':singleTrial?'no-store':'public, max-age=2678400'});
    res.end(data);
  });
  server.on('connect',(_,socket)=>socket.destroy());
  await new Promise((resolve,reject)=>{
    server.once('error',reject);
    server.listen(0,'127.0.0.1',()=>{
      server.off('error',reject);
      resolve();
    });
  });
  state.origin='http://127.0.0.1:'+server.address().port;
  state.close=()=>{server.closeAllConnections();server.close();};
  return state;
}

async function exercise(browser,state,{A,B}) {
  const name=browser.browserType().name();
  let context,page;
  const button=label=>page.getByRole('button',{name:label,exact:true});
  const tap=label=>button(label).tap();
  const paw=()=>page.locator('.beacon').tap();
  const results=()=>page.getByRole('dialog',{name:'Installation check'});
  async function fresh(localHttp=false){
    await context?.close();
    context=await browser.newContext({hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',
      viewport:name==='webkit'?{width:390,height:844}:{width:1024,height:768}});
    await context.addCookies([{url:state.origin,name:'fixture',value:'omit'}]);
    // Loopback is a secure context even over HTTP. Also exercise the fallback
    // used on a plain local network where Web Crypto is unavailable.
    if(localHttp)await context.addInitScript(()=>Object.defineProperty(crypto,'subtle',{value:undefined}));
    await context.addInitScript(()=>{
      window.Date=new Proxy(Date,{construct:(D,args)=>new D(...(args.length?args:[2026,5,15,12]))});
      window.customIcons={};
    });
    context.on('request',r=>{if(new URL(r.url()).origin!==state.origin)state.issues.push('unexpected origin');});
    page=await context.newPage();
    page.setDefaultTimeout(8500);
    page.on('pageerror',e=>{
      const expected=state.corrupt || state.missing;
      if(expected && e.message.endsWith('/'+expected+' due to access control checks.'))return;
      state.issues.push(e.message.slice(0,90));
    });
  }
  async function visit(admin,id=resident,card=false) {
    state.reads=[];
    await page.goto(state.origin+(admin?'/setup/test':'/rooms/hall'));
    assert.ok(await page.evaluate(()=>!!customElements.get('taplin-view')));
    if(admin){
      await page.evaluate(setup,'floating');
      await page.evaluate(()=>{
        Object.assign(hostTest.config.taplin,{pet_catalogue:true,conversation:"full",assistant_picker:"built_in"});
        hostTest.view.setConfig(hostTest.config);
      });
      await page.evaluate(registry,state.url);
    }else await page.evaluate(nativeDashboard,'hui-masonry-view');
    await page.evaluate(({admin,id,url,settings,card,resident})=>{
      const host=admin?hostTest:lab;
      const hass=admin?host.hass:host.root.hass;
      if(!admin){
        hass.user={id,is_admin:card && id!==resident,is_owner:false};
        host.view.index=0;
        host.grid.replaceChildren(host.grid.firstElementChild);
        host.grid.firstElementChild.style.height='72px';
        host.view.style.height='calc(100vh - 56px)';
        host.root.lovelace={urlPath:'rooms',editMode:false,current_view:0,config:{views:[{path:'hall'}]}};
      }
      window.unexpected=[];
      if(admin)window.concurrentEdit=()=>{settings.doc.revision++;};
      const original=hass.callWS;
      hass.callWS=async req=>{
        if(req.type==='lovelace/resources')return admin?structuredClone(host.items):[{id:'tap',type:'module',url}];
        if(req.type==='lovelace/dashboards/list'){
          if(window.delayList)await new Promise(resolve=>{window.continueList=resolve;});
          return card?[]:admin?[...host.dashboards,settings.row]:[settings.row];
        }
        if(req.type==='lovelace/config'&&req.url_path==='taplin-settings'&&req.force){
          if(window.finished)unexpected.push('settings read after Back');
          if(window.beforeSwitch && --window.beforeSwitch===0){
            await new Promise(resolve=>{window.resumeSave=resolve;});
          }
          if(window.holdPolicy)await new Promise(resolve=>{window.releasePolicy=resolve;});
          window.readSettingsDone=true;
          return settings.doc;
        }
        if(req.type==='assist_pipeline/pipeline/list')return original(req);
        if(admin && req.type==='lovelace/config' && req.url_path==='rooms')return original(req);
        if(admin && window.testWrites && req.type==='lovelace/config/save' && req.url_path==='taplin-settings'){
          testWrites.push(structuredClone(req.config));
          settings.doc=structuredClone(req.config);
          return null;
        }
        unexpected.push(req.type);
        throw Error('unexpected call');
      };
      const app=document.createElement('home-assistant');
      app.hass=hass;
      document.body.append(app);
      if(admin)host.view.hass=hass;
      else if(card){
        const pet=document.createElement('taplin-card');
        pet.setConfig({type:'custom:taplin-card',...pet.constructor.getStubConfig()});
        pet.hass=hass;
        host.grid.replaceChildren(pet);
      }
      else window.dispatchEvent(new Event('connection-status'));
    },{admin,id,url:state.url,settings,card,resident});
  }
  async function clean(){
    assert.deepEqual(state.issues,[]);
    assert.deepEqual(await page.evaluate(()=>[...unexpected,...(window.lab||hostTest).runs]),[]);
  }
  async function short(size="110"){
    await visit(false);
    await button('Open text Assist with Ember').tap({trial:true});
    await page.locator('.beacon').tap({trial:true});
    assert.equal(await page.locator('button.pet').count(),1);
    assert.ok(await page.locator('button.pet canvas').evaluate(c=>
      c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((b,i)=>i%4===3&&b>32)));
    await paw();
    assert.equal(await page.locator('#pet-size').inputValue(),size);
    await tap('Pet and movement');
    assert.ok(await page.locator('input[value=stay]').isChecked());
    await clean();
  }
  async function open(){
    await visit(true);
    await paw();
    await tap('Quick start');
    await button('Check installation').waitFor();
    assert.ok(state.reads.every(n=>n==='taplin.js'));
  }
  // During an interrupted upgrade the new launcher can still have the old URL.
  const mismatch = (singleTrial || B.paired) ? /installed Taplin version/i : /registered version differs/i;
  async function setupGate(stale){
    await visit(true);
    await paw();await tap('Set up Taplin');
    const dialog=page.getByRole('dialog',{name:'Set up Taplin'});
    await dialog.getByText(/Where should your pet float|Setup paused/).waitFor();
    if(stale){
      assert.match(await dialog.innerText(),mismatch);
      assert.equal(await dialog.locator('select').count(),0);
    }else{
      await dialog.locator('select[name=dashboard]').waitFor();
    }
    await clean(); // Unexpected calls include every attempted write.
  }
  async function saveAndUndo(staleBranch=false,swapTo=null,submit=tap){
    // Only this synthetic admin in this page can write the in-memory copy.
    await page.evaluate(()=>{window.testWrites=[];});
    await page.locator('select[name=dashboard]').selectOption('rooms');
    await page.locator('select[name=view]').selectOption('hall');
    await tap('Continue');await tap('All administrators');
    await page.getByRole('dialog',{name:'Set up Taplin'}).locator('input[value=ember]').check();
    await tap('Review');
    assert.deepEqual(await page.evaluate(()=>testWrites),[]);
    if(swapTo==='edit'||swapTo==='dashboard'){
      Object.assign(state,{stall:'taplin.js',resume:null,cancelled:false});
      await tap('Apply');
      await waitFor(()=>state.resume);
      if(swapTo==='edit')await page.evaluate(()=>window.concurrentEdit());
      else await page.evaluate(()=>{hostTest.dashboards=[];});
      state.resume();
      state.stall=state.resume=null;
      await page.getByText('Setup paused',{exact:true}).waitFor();
      assert.deepEqual(await page.evaluate(()=>testWrites),[]);
      await clean();
      return;
    }
    if(staleBranch){
      // The first policy read belongs to the review. Hold the second
      // inside saveSettings, after a save-entry check would have passed.
      await page.evaluate(()=>{window.beforeSwitch=2;});
      try {
        await tap('Apply');
        await page.waitForFunction(()=>!!window.resumeSave);
        if(swapTo)state.files=swapTo.files;
        else state.corrupt='taplin.js';
        await page.evaluate(()=>window.resumeSave());
        await page.getByText('Setup paused',{exact:true}).waitFor();
        assert.deepEqual(await page.evaluate(()=>testWrites),[]);
        await clean();
      } finally {state.corrupt=null;}
      return;
    }
    await submit('Apply');await submit('Undo');
    await page.getByText('Previous setup restored').waitFor();
    const writes=await page.evaluate(()=>testWrites);
    assert.deepEqual(writes.map(v=>v.revision),[2,3]);
    assert.ok(writes[0].taplin.rules.startsWith('float=/rooms/hall:ember&'));
    assert.deepEqual(writes[1],{...settings.doc,revision:3});
    await clean();
    console.log('PASS',name,'version matched, explicit save and Undo, original rules restored');
  }
  async function check(expected,again=false){
    state.reads=[];
    await tap(again?'Check again':'Check installation');
    await button('Check again').waitFor({timeout:25000});
    const failed=await results().locator('[data-result=issue]').allTextContents();
    if(expected)assert.match(failed.join(' '),expected);
    else{
      assert.deepEqual(failed,[]);
      await results().getByText(state.version,{exact:true}).waitFor();
      assert.ok(await results().evaluate(box=>box.scrollWidth<=box.clientWidth+1));
      assert.equal(await results().locator('[data-result=ok]').count(),5);
      assert.equal(state.reads.at(0),'taplin.js');
      assert.equal(state.reads.at(-1),'taplin.js');
      assert.deepEqual(state.reads.slice().sort(),[...Object.keys(state.files),'taplin.js'].sort());
    }
    await clean();
  }
  async function waitFor(condition){
    for(let n=0;n<100;n++){
      if(condition())return;
      await pause(25);
    }
    throw Error('Expected a request or cancellation');
  }
  // Delay only the standalone verification, after the module has loaded.
  async function slowSettings(outcome){
    await fresh();
    await page.clock.install();
    await visit(true);
    await paw();
    Object.assign(state,{stall:'taplin.js',partial:true,resume:null,cancelled:false});
    try {
      await tap('Set up Taplin');
      await waitFor(()=>state.resume);
      await page.clock.fastForward(16000);
      const dialog=page.getByRole('dialog',{name:'Set up Taplin'});
      assert.equal(await dialog.getByText('Setup paused').count(),0);
      if(outcome==='resume'){
        state.resume();
        await dialog.locator('select[name=dashboard]').waitFor();
        await saveAndUndo(false,null,async label=>{
          state.resume=null;
          await tap(label);
          await waitFor(()=>state.resume);
          await page.clock.fastForward(16000);
          assert.equal(await page.evaluate(()=>testWrites.length),label==='Apply'?0:1);
          state.resume();
        });
      }else{
        if(outcome==='close')await tap('Close setup');
        else {
          await page.clock.fastForward(120000);
          await dialog.getByText('Setup paused').waitFor();
        }
        await waitFor(()=>state.cancelled);
        assert.equal(await dialog.locator('select').count(),0);
      }
      await clean();
    } finally {
      state.stall=state.resume=null;
      state.partial=false;
    }
  }
  try {
    const image=pattern=>Object.keys(B.files).find(n=>pattern.test(n));
    if(singleTrial){
      assert.equal(A.version,B.version);
      Object.assign(state,B);
      for(const outcome of ['resume','close','timeout'])await slowSettings(outcome);
      console.log('PASS',name,'slow standalone settings, cancellation and bounded timeout');
      const legacy='/hacsfiles/taplin/taplin.js?hacstag=123'+B.version.replace(/\D/g,'');
      const stable=!B.version.includes('-');
      for(const url of [legacy+'7',legacy+'&extra=1',B.url+'-rc.1',B.url+'&extra=1',...(stable?[]:[legacy])]){
        Object.assign(state,B,{url});
        await fresh();await setupGate(true);
      }
      Object.assign(state,B,{url:stable?legacy:B.url,validators:true,confirmations:0});
      await fresh();await short();await setupGate(false);await saveAndUndo();
      assert.ok(state.confirmations>=2);
      await open();await check();
      await fresh();await setupGate(false);await saveAndUndo(true);
      await fresh();await setupGate(false);await saveAndUndo(false,'edit');
      await fresh();await setupGate(false);await saveAndUndo(false,'dashboard');
      for(const [from,to] of [[A,B],[B,A]]){
        Object.assign(state,from);
        await fresh();await setupGate(false);await saveAndUndo(true,to);
      }
      Object.assign(state,B,{validators:false});
      await fresh();await short();await open();await check();
      // A repair can switch formats without changing the URL or the version.
      state.files=A.files;
      await check(/launcher has changed/i,true);
      await fresh();await open();await check();
      state.missing=Object.keys(A.files).find(n=>/^ember-/.test(n));
      assert.ok(state.missing);
      await check(/Ember/,true);
      state.missing=null;
      state.files=B.files;
      await check(/launcher has changed/i,true);
      await fresh();await open();await check();
      Object.assign(state,{stall:'taplin.js',partial:true,resume:null,cancelled:false,reads:[]});
      const response=page.waitForResponse(r=>r.url()===state.origin+state.url);
      await tap('Check again');await waitFor(()=>state.resume);
      await response;
      await tap('Back');await waitFor(()=>state.cancelled);
      assert.deepEqual(state.reads,['taplin.js']);
      state.stall=state.resume=null;
      state.partial=false;
      await clean();
      await short();await tap('Sprout Preview');await tap('Use pet');
      const sprout=button('Open text Assist with Sprout');
      await sprout.waitFor();
      for(const next of [A,B]){
        Object.assign(state,next);
        await visit(false);await sprout.tap({trial:true});await clean();
      }
      await visit(false,'d'.repeat(32));
      await page.waitForFunction(()=>window.readSettingsDone);
      await page.waitForTimeout(500);
      assert.equal(await page.locator('button.pet,.beacon').count(),0);
      await clean();
      await fresh(true);await short();await open();
      assert.equal(await page.evaluate(()=>!!crypto.subtle),false);
      await check();
      console.log('PASS',name,'paired same-version recovery, missing Ember, HACS address, stale save and cancellation');
      return;
    }
    // Core registers a default branch by its abbreviated commit, not the
    // version embedded in the release file. Only that exact format qualifies.
    for (const tag of ['abcdef','abcdef12','a3ff290&extra=1']) {
      Object.assign(state,B,{url:prefix+'taplin.js?v=123-'+tag});
      await fresh();await setupGate(true);
    }
    Object.assign(state,B,{url:prefix+'taplin.js?v=123-a3ff290'});
    await fresh();
    if(B.paired){
      // The new pair can only come from a release. A branch hash cannot
      // identify that release, even when its seven digits look valid.
      await setupGate(true);
      console.log('PASS',name,'paired build refused branch registration before writing');
    }else{
      await setupGate(false);await saveAndUndo();
      await open();await check();
      await fresh();await setupGate(false);await saveAndUndo(true);
      console.log('PASS',name,'branch install, all checks, Undo and stale branch write refusal');
    }
    Object.assign(state,A);
    await fresh();
    await setupGate(false);
    await saveAndUndo();
    await short();
    await open();
    await check();
    await results().getByText('Configured',{exact:true}).waitFor();
    // Preserve a personal override across the full version cycle, on one
    // origin and browser. The assigned default is still 110 on a fresh visit.
    await visit(false);
    await paw();
    await page.locator('#pet-size').press('End');
    await tap('Close settings');
    for(const target of [B,A,B]){
      Object.assign(state,target);
      await short('150');await open();await check();
    }
    console.log('PASS',name,'upgrade, rollback, re-upgrade, saved size and visible version');
    // Store a personal adoption and a guest in version A. Neither is in
    // the synthetic server settings, so losing local storage cannot pass.
    Object.assign(state,A);
    await short('150');
    await tap('Sprout Preview');await tap('Use pet');
    await button('Open text Assist with Sprout').waitFor();
    await paw();await tap('Pet and movement');
    await page.locator('.browse').tap();
    await tap('Bella');await tap('Invite to stay');
    const guest=button('Open text Assist with Bella');
    await guest.waitFor();
    await clean();
    for(const target of [B,A,B]){
      Object.assign(state,target);
      await visit(false);await guest.tap({trial:true});await clean();
    }
    await paw();await tap('Pet and movement');await tap('Bella Manage visit');
    await tap('End visit');await tap('End visit');
    await button('Open text Assist with Sprout').waitFor();
    await visit(false);
    await button('Open text Assist with Sprout').tap({trial:true});
    await clean();
    console.log('PASS',name,'local guest across versions and return to personal adoption');
    Object.assign(state,A);
    await fresh();
    // Keep application state through a managed recheck, but never process
    // chooser data on a different account or before the read has completed.
    const hidden = value => page.evaluate(v=>{
      Object.defineProperty(document,'hidden',{configurable:true,value:v});
      document.dispatchEvent(new Event('visibilitychange'));
    },value);
    await visit(false);
    await paw();await tap('Hide pet');
    await hidden(true);await hidden(false);
    await paw();await tap('Show pet');
    const launch=button('Open text Assist with Ember');
    await launch.waitFor();
    const same=await launch.elementHandle();
    await page.evaluate(()=>{
      window.externalApp={getExternalAuth(){}};
      for(const suffix of ['?external_auth=1','']){
        history.replaceState({},'',location.pathname+suffix);
        window.dispatchEvent(new Event('location-changed'));
      }
    });
    assert.ok(await same.evaluate(node=>node.isConnected));
    await paw();await tap('Pet and movement');
    await button('Adopt pet').waitFor();
    assert.ok(await button('Use pet').isHidden());
    await tap('Bubble Preview');
    await page.locator('.catalogue button[aria-pressed=true]').waitFor();
    assert.ok(await button('Adopt pet').isHidden());
    assert.ok(await button('Use pet').isEnabled());
    const leavePicker=async()=>{
      await tap('Cancel');
      await page.locator('dialog.visiting').waitFor({state:'detached'});
      // The pet can be visible underneath a closing modal. Check that it
      // actually accepts a press before starting the next independent test.
      await launch.tap({trial:true});
    };
    await leavePicker();
    await page.evaluate(()=>{
      const read=File.prototype.arrayBuffer;
      window.localFileReads=0;
      File.prototype.arrayBuffer=function(){window.localFileReads++;return read.call(this);};
    });
    for(const changed of [false,true]){
      await page.evaluate(()=>{window.localFileReads=0;});
      await paw();await tap('Pet and movement');
      const [chooser]=await Promise.all([page.waitForEvent('filechooser'),tap('Local files')]);
      await page.evaluate(()=>{window.holdPolicy=true;window.releasePolicy=null;});
      await hidden(true);
      await chooser.setFiles(['fixtures/ember/pet.json','fixtures/ember/spritesheet.webp']);
      await hidden(false);
      await page.waitForFunction(()=>typeof releasePolicy==='function');
      assert.equal(await page.evaluate(()=>window.localFileReads),0);
      assert.equal(await page.locator('dialog:visible,button.pet:visible,.beacon:visible').count(),0);
      await page.evaluate(changed=>{
        if(changed)document.querySelector('home-assistant').hass.user.id='d'.repeat(32);
        window.holdPolicy=false;
        releasePolicy();
      },changed);
      if(changed){
        await page.locator('taplin-view').waitFor({state:'detached'});
        assert.equal(await page.locator('dialog,button.pet,.beacon').count(),0);
      }else{
        await button('Adopt pet on this browser').waitFor();
        await leavePicker();
      }
      assert.equal(await page.evaluate(()=>window.localFileReads),changed ? 0 : 2);
      await clean();
    }
    console.log('PASS',name,'hidden state, Companion flag, default adoption and chooser return after a fresh policy');
    await fresh();await open();await check();
    // Interrupt the update after checking the old launcher but before
    // returning its last resident sheet. Both builds have identical art.
    state.stall=image(/^ember-/);
    await tap('Check again');
    await waitFor(()=>state.resume);
    state.files=B.files;
    state.resume();
    state.stall=state.resume=null;
    await button('Check again').waitFor();
    const raced=await results().getByRole('status').innerText();
    console.log(name,'file switch during scan',raced);
    const changedFile = A.paired ? /launcher has changed/i : /launcher does not match/i;
    assert.match(await results().innerText(),changedFile);
    await check(changedFile,true);
    assert.deepEqual(state.reads,['taplin.js']);
    await fresh();
    await setupGate(true);
    console.log('PASS',name,'stale version blocked setup before any write');
    await open();
    await check(mismatch);
    assert.deepEqual(state.reads,[]);
    Object.assign(state,B);
    await page.evaluate(url=>hostTest.items[1].url=url,B.url);
    await check(/Reload Home Assistant/i,true);
    await short();
    await open();
    await check();
    await visit(false);await paw();
    await page.locator('#pet-size').press('End');
    await tap('Close settings');
    // This browser fetched B under A's URL during the interrupted update.
    // A cache hit must report the mismatch. A new fetch must pass.
    Object.assign(state,A);
    await open();
    const cached=!state.reads.includes('taplin.js');
    await check(cached ? mismatch : null);
    console.log('PASS',name,'interrupted rollback',cached?'stale detected':'refetched');
    // Playwright routing bypasses HTTP cache. Keep the same profile
    // and actual loopback server. Never fulfil a replacement response.
    const bypass=route=>route.continue();
    await page.route(state.origin+A.url,bypass);
    try{
      await open();
      assert.ok(state.reads.includes('taplin.js'));
      await check();
      await short('150');
      await setupGate(false);
    } finally {await page.unroute(state.origin+A.url,bypass);}
    console.log('PASS',name,'same profile recovery with cache bypass and personal size');
    await fresh();
    await short();await open();await check();
    Object.assign(state,B);
    await fresh();
    await short();
    await open();
    state.missing=image(/^ember-/);
    await check(/Ember artwork/);
    state.missing=image(/^pocket-santa-/);
    await check(/Pocket Santa artwork/,true);
    state.missing=null;
    state.corrupt=image(/^bella-.*png$/);
    await check(/Bella artwork/,true);
    state.corrupt='taplin.js';
    await check(B.paired ? /launcher has changed/i : /launcher does not match/i,true);
    state.corrupt=null;
    await check(null,true);
    // Change the registration after the initial check, during an artwork read.
    state.stall=image(/^ember-/);
    await tap('Check again');
    await waitFor(()=>state.resume);
    await page.evaluate(url=>hostTest.items[1].url=url,A.url);
    state.resume();
    await results().getByText(/registration changed during/).waitFor();
    await page.evaluate(url=>hostTest.items[1].url=url,B.url);
    for (const file of ['taplin.js', image(/^ember-/)]) {
      state.resume=null;
      state.cancelled=false;
      state.reads=[];
      state.stall=file;
      await tap(file==='taplin.js'?'Check again':'Check installation');
      await waitFor(()=>state.resume);
      await tap('Back');
      await waitFor(()=>state.cancelled);
      assert.ok(state.reads.includes(file));
      assert.equal(state.reads.filter(n=>n==='taplin.js').length,1);
      if(file==='taplin.js')assert.deepEqual(state.reads,['taplin.js']);
    }
    state.resume=null;
    state.stall=null;
    await clean();
    await page.evaluate(()=>{window.delayList=true;});
    await tap('Check installation');
    await page.waitForFunction(()=>!!window.continueList);
    await tap('Back');
    await page.evaluate(async()=>{
      window.finished=true;
      window.continueList();
      await new Promise(resolve=>setTimeout(resolve,0));
    });
    await clean();
    await visit(false,resident,true);
    await paw();
    await tap('Quick start');
    assert.equal(await button('Check installation').count(),0);
    await clean();
    // Follow the public guide on a fresh card, including a reload and a paused follow-up.
    const snap=async (label,locator)=>{
      if(guide && name==='webkit')await locator.screenshot({path:path.join(guide,label+'.png'),animations:'disabled'});
    };
    await page.emulateMedia({colorScheme:'dark'});
    await visit(false,'f'.repeat(32),true);
    await button('Open text Assist with Sprout').waitFor();
    await paw();
    await tap('Quick start');
    await check();
    await results().getByText('None saved',{exact:true}).waitFor();
    await button('Back').tap({trial:true});
    await button('Check again').tap({trial:true});
    await snap('check',results());
    await tap('Back');await tap('Back');await tap('Close settings');
    await paw();await tap('Pet and movement');
    await tap('Bubble Preview');
    await button('Use pet').waitFor();
    await snap('preview',page.locator('dialog.visiting'));
    await tap('Use pet');
    const chosen=button('Open text Assist with Bubble');
    await chosen.waitFor();
    await clean();
    await visit(false,'f'.repeat(32),true);
    await chosen.tap();
    const chat=page.getByRole('dialog',{name:'Text Assist'});
    await button('Use as default').tap({trial:true});
    await snap('assistant',chat);
    await tap('Use as default');
    const input=chat.getByRole('textbox');
    await input.fill('Which lights are still on?');
    await clean();
    await tap('Send');
    await page.waitForFunction(()=>window.lab.runs.length===1);
    const respond=async text=>{
      await page.evaluate(speech=>{
        lab.reply({type:'run-start',data:{pipeline:'built'}});
        lab.reply({type:'intent-start'});
        lab.reply({type:'intent-end',data:{intent_output:{conversation_id:'fixture',continue_conversation:false,
          response:{response_type:'query_answer',speech:{plain:{speech}}}}}});
        lab.reply({type:'run-end'});
      },text);
      await chat.getByText(text,{exact:true}).waitFor();
    };
    await respond('The reading lamp is on.');
    await input.fill('And upstairs?');
    await tap('Dismiss text Assist');
    await chosen.tap();
    await chat.getByText('The reading lamp is on.',{exact:true}).waitFor();
    assert.equal(await input.inputValue(),'And upstairs?');
    await input.press('Enter');
    await page.waitForFunction(()=>window.lab.runs.length===2);
    assert.equal(await page.evaluate(()=>lab.runs[1].conversation_id),'fixture');
    await respond('All the upstairs lights are off.');
    await snap('chat',chat);
    await input.fill('Discard this unsent draft');
    await tap('Close');
    await chosen.tap();
    await input.waitFor();
    assert.equal(await input.inputValue(),'');
    assert.equal(await chat.getByRole('log').locator('article').count(),0);
    await tap('Close');
    assert.deepEqual(await page.evaluate(()=>lab.runs.map(x=>[x.type,x.pipeline,x.input.text])),
      [['assist_pipeline/run','built','Which lights are still on?'],
       ['assist_pipeline/run','built','And upstairs?']]);
    assert.deepEqual(await page.evaluate(()=>unexpected),[]);
    assert.deepEqual(state.issues,[]);
    console.log('PASS',name,'first card, saved Bubble, synthetic reply, pause, resume and clear');

    // A guest can leave one view, return and end a visit without a replacement.
    const visiting=button('Open text Assist with Bella');
    const reopenCard=()=>visit(false,'f'.repeat(32),true);
    const manageGuest=async()=>{
      await paw();await tap('Pet and movement');await tap('Bella Manage visit');
    };
    await reopenCard();
    await chosen.waitFor();
    await paw();await tap('Pet and movement');
    await page.locator('.browse').tap();
    await tap('Bella');
    await button('Invite to stay').tap({trial:true});
    await snap('friend',page.locator('dialog.visiting'));
    await tap('Invite to stay');
    await visiting.waitFor();
    await clean();
    await reopenCard();
    await visiting.waitFor();
    await manageGuest();
    await tap('Return to regular pet');
    await chosen.waitFor();
    await manageGuest();
    await tap('Use on this view');
    await visiting.waitFor();
    await manageGuest();
    await tap('End visit');await tap('End visit');
    await chosen.waitFor();
    await clean();
    await reopenCard();
    await chosen.waitFor();
    await paw();await tap('Pet and movement');
    await page.locator('dialog.visiting').getByText('Adopted · 74 poses',{exact:true}).waitFor();
    assert.equal(await page.locator('dialog.visiting #pet-name').innerText(),'Bubble');
    assert.equal(await button('Bella Manage visit').count(),0);
    await clean();
    console.log('PASS',name,'visitor invite, reload, return, host again and end without replacement');
    await visit(false,'d'.repeat(32));
    await page.waitForFunction(()=>window.readSettingsDone);
    await page.waitForTimeout(500);
    assert.equal(await page.locator('button.pet,.beacon').count(),0);
    await clean();
    console.log('PASS',name,'short views, interrupted registration, repair, missing and corrupt files, cancellation, excluded resident');
  } finally {await context?.close();}
}

(async()=>{
  const tmp=fs.mkdtempSync(path.join(tmpdir(),'taplin-zip-'));
  let host;
  try {
    const files=prepare(path.join(tmp,'versions'));
    host=await serve();
    for(const engine of [webkit,chromium]){
      const browser=await engine.launch({executablePath:process.env[engine.name().toUpperCase()+'_EXECUTABLE'],
        proxy:{server:host.origin,bypass:'127.0.0.1'},args:engine===chromium?
          ['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']:[]});
      try {await exercise(browser,host,files);} finally {await browser.close();}
    }
    if(guide)console.log('Synthetic guide captures',guide);
  } finally {host?.close();fs.rmSync(tmp,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
