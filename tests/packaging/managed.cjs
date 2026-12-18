// 5.2f. Real Taplin modules, synthetic HA dashboards and source-derived URLs.
// No installer, actual account, network, HA process or release API is involved.
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');
const {tmpdir}=require('node:os');
const {chromium,webkit}=require('../offline.cjs');
const {nativeDashboard}=require('../overlay.cjs');
const {setup}=require('../host.cjs');
const {registry}=require('../setup.cjs');
const hash=b=>createHash('sha256').update(b).digest('hex');
const origin='http://127.0.0.1';
const resident='a'.repeat(32);
const label=hash('tapling:v1:/rooms/hall:'+resident);
const permit=hash('tapling:assistant:v1:'+JSON.stringify(['other','conversation.other','Other']));

function load(directory){
  const report=JSON.parse(execFileSync('python3',['-IB',path.join(__dirname,'marketplace.py'),directory],
    {maxBuffer:1024*1024}));
  const builds={};
  for(const [key,v] of Object.entries(report.versions)){
    const read=(n,pin)=>{
      const data=fs.readFileSync(path.join(directory,key,n));
      assert.equal(hash(data),pin);
      return data;
    };
    builds[key]={embedded:read('embedded.js',v.embedded),files:new Map(
      Object.entries(v.assets).map(([n,pin])=>[n,read(n,pin)]))};
    console.log(report.previous,key,v.assets['taplin.js'],v.embedded,v.zip);
  }
  return builds;
}

async function exercise(browser,builds,modern){
  const prefix=modern?'/local/community/taplin/':'/hacsfiles/taplin/';
  const viewport=modern?{width:390,height:844}:{width:1180,height:820};
  const context=await browser.newContext({offline:true,serviceWorkers:'block',hasTouch:true,
    viewport,reducedMotion:'reduce'});
  context.setDefaultTimeout(8500);
  const page=await context.newPage();
  const errors=[],requests=[];
  const button=name=>page.getByRole('button',{name,exact:true});
  const tap=name=>button(name).tap();
  const paw=()=>page.locator('.beacon').tap();
  const select=(name,value)=>page.locator('select[name='+name+']').selectOption(value);
  // Both reviewed installers construct a new URL instead of merging the query.
  function managed(key,split=modern){
    const version=key==='A'?'1.0.0':'1.0.1';
    const tag=modern?'v=123-'+version:'hacstag=123'+version.replace(/\D/g,'');
    return {key,split,url:prefix+'taplin.js?'+tag};
  }
  let active=managed('A');
  let fail=false,served;
  const clean=async()=>{
    assert.deepEqual(errors,[]);
    assert.equal(await page.evaluate(()=>window.hostTest?.runs.length||window.lab?.runs.length||0),0);
  };
  async function go(route){
    await clean();
    requests.length=0;
    served=undefined;
    await page.goto(origin+route);
    assert.equal(await page.evaluate(()=>window.customCards?.filter(c=>c.type==='taplin-card').length||0),
      active?1:0);
    assert.equal(requests.filter(n=>n==='taplin.js').length,active?1:0);
  }
  async function native(id,card=false){
    await go(card?'/rooms/card':'/rooms/hall');
    await page.evaluate(nativeDashboard,modern?'hui-sections-view':'hui-masonry-view');
    await page.evaluate(({id,card,url})=>{
      const hass=lab.root.hass;
      hass.user={id,is_admin:id==='admin',is_owner:false};
      lab.view.index=0;
      lab.root.lovelace={urlPath:'rooms',editMode:false,current_view:0,
        config:{views:[{path:card?'card':'hall'}]}};
      hass.callWS=async req=>{
        if(req.type==='lovelace/resources')return [{id:'tap',type:'module',url}];
        if(req.type!=='assist_pipeline/pipeline/list')throw Error('Unexpected call');
        return {preferred_pipeline:'local',pipelines:[
          {id:'other',conversation_engine:'conversation.other',name:'Other'},
          {id:'local',conversation_engine:'conversation.home_assistant',name:'Local'}]};
      };
      if(card){
        const element=document.createElement('taplin-card');
        element.setConfig({type:'custom:taplin-card',...element.constructor.getStubConfig()});
        element.hass=hass;
        lab.grid.replaceChildren(element);
      }
    },{id,card,url:active?.url});
  }
  async function present(name){
    await button('Open text Assist with '+name).tap({trial:true});
    await page.locator('.beacon').tap({trial:true});
    assert.equal(await page.locator('button.pet').count(),1);
    assert.ok(await page.locator('button.pet canvas').evaluate(c=>{
      const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
      return pixels.some((v,i)=>i%4===3&&v>32);
    }));
    await clean();
  }
  async function absent(id){
    await native(id);
    await page.waitForTimeout(650);
    assert.equal(await page.locator('taplin-view[data-overlay],.beacon,button.pet').count(),0);
    assert.deepEqual(requests,active?['taplin.js']:[]);
    await button('Original card 0').tap();
    assert.equal(await page.evaluate(()=>lab.clicks),1);
  }
  async function cardCheck(count=5){
    await native('admin',true);
    await present('Sprout');
    await paw();
    await tap('Quick start');
    await tap('Check installation');
    const guide=page.getByRole('dialog',{name:'Installation check'});
    await guide.getByText(new RegExp(count+' of 5 checks passed')).waitFor();
    if(count===4)assert.match(await guide.locator('[data-result=issue]').innerText(),/Ember/);
    assert.equal(new Set(requests.filter(n=>n.endsWith('.webp'))).size,active.split?3:0);
    await clean();
  }
  async function settings(){
    await go('/setup/test');
    await page.evaluate(setup,'floating');
    await page.evaluate(()=>{
      const f=hostTest;
      Object.assign(f.config.taplin,{pet_catalogue:true,conversation:'full',assistant_picker:'built_in'});
      f.view.setConfig(f.config);
    });
    await page.evaluate(registry,active.url);
    await page.locator('.beacon').waitFor();
  }
  async function enrol(race=false,name="ember",size="110"){
    await settings();
    await present('Bubble'); // previously saved on this synthetic setup view
    await paw();
    await tap('Set up Taplin');
    await select('dashboard','rooms');
    await select('view','hall');
    await tap('Continue');
    await tap('Choose an account');
    const wizard=page.getByRole('dialog',{name:'Set up Taplin'});
    await wizard.getByRole('button',{name:/^Alex .*Resident/}).tap();
    await wizard.locator('[value='+name+']').check();
    await select('movement','stay');
    await select('size',size);
    await select('policy','only');
    await wizard.getByRole('checkbox',{name:/^Other ·/}).check();
    await tap('Review');
    if(race)await page.evaluate(url=>{hostTest.items[1].url=url;},managed('B').url);
    await tap('Apply');
    const writes=()=>page.evaluate(()=>hostTest.calls.filter(c=>c.type.endsWith('/update')).length);
    if(race){
      await page.getByText(/Nothing was overwritten/).waitFor();
      assert.equal(await writes(),0);
      return;
    }
    await button('Undo').waitFor();
    assert.equal(await writes(),1);
    const updated=await page.evaluate(()=>hostTest.items[1].url);
    assert.equal(updated,active.url+'&resident=/rooms/hall:'+label+':'+name+':only-'+permit+
      '&look=/rooms/hall:'+label+':stay:'+size);
    active={...active,url:updated};
  }
  async function verifyResident(name='Ember',size='110',snapshot){
    const response=snapshot && page.waitForResponse(r=>r.request().resourceType()==='script');
    await native(resident);
    if(snapshot){
      const restored=await response;
      assert.equal(restored.url(),origin+snapshot.url);
      assert.equal(served,snapshot.digest);
    }
    await present(name);
    assert.ok(await page.evaluate(()=>JSON.stringify(lab.original)===JSON.stringify(lab.rects())));
    await paw();
    assert.equal(await button('Set up Taplin').count(),0);
    assert.equal(await page.locator('#pet-size').inputValue(),size);
    await tap('Pet and movement');
    assert.equal(await page.locator('input[value=stay]').isChecked(),true);
    await tap('Cancel');
    await page.locator('button.pet').tap();
    await page.locator('select#assistant:enabled').waitFor();
    assert.deepEqual(await page.locator('select#assistant option').evaluateAll(els=>
      els.map(e=>e.textContent).filter(t=>/Other|Local/.test(t))),['Other']);
    await clean();
    await absent('b'.repeat(32));
  }

  try{
    await page.addInitScript(()=>{
      window.Date=new Proxy(Date,{construct:(D,args)=>new D(...(args.length?args:[2026,5,15,12]))});
    });
    page.on('pageerror',e=>{
      if(fail&&/ember-.*due to access control checks/.test(e.message))return;
      errors.push(e.message.slice(0,120));
    });
    await context.addCookies([{url:origin,name:'synthetic',value:'omit'}]);
    await context.route('**/*',async route=>{
      const req=route.request(),url=req.url();
      if(req.method()==='GET'){
        if(['/setup/test','/rooms/hall','/rooms/card'].some(p=>origin+p===url)){
          // SRI verifies the restored module inside the browser. WebKit can
          // evict the 40 MB response from its inspector before a test reads it.
          const sri=active?.pin?' integrity="sha256-'+Buffer.from(active.pin,'hex').toString('base64')+'"':'';
          const script=active?'<script type="module"'+sri+' src="'+active.url.replaceAll('&','&amp;')+'"></script>':'';
          return route.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="utf-8"><body>'+script});
        }
        if(active&&origin+active.url===url){
          requests.push('taplin.js');
          const b=builds[active.key];
          const body=active.split?b.files.get('taplin.js'):b.embedded;
          served=hash(body);
          return route.fulfill({contentType:'text/javascript',body});
        }
        if(active?.split&&url.startsWith(origin+prefix)){
          const file=url.slice((origin+prefix).length);
          if(file!=='taplin.js'&&builds[active.key].files.has(file)){
            const headers=await req.allHeaders();
            if(headers.authorization||headers.cookie||headers.referer)errors.push('Unexpected metadata');
            requests.push(file);
            if(fail&&file.startsWith('ember-'))return route.fulfill({status:404});
            return route.fulfill({contentType:file.endsWith('.png')?'image/png':'image/webp',
              body:builds[active.key].files.get(file)});
          }
        }
      }
      errors.push('Unexpected request');return route.abort();
    });
    await cardCheck();
    await settings();
    await paw();await tap('Pet and movement');await tap('Bubble Preview');await tap('Use pet');
    await present('Bubble');
    await enrol(true);
    await enrol();
    await verifyResident();
    const backup={...active};
    const moduleHash=key=>hash(modern?builds[key].files.get('taplin.js'):builds[key].embedded);
    const previousDigest=moduleHash('A');
    assert.notEqual(previousDigest,moduleHash('B'));
    if(!modern){
      // Core's one-time storage migration keeps the same embedded file, recodes
      // the query, changes hacstag to v and moves the public serving path.
      const params=new URLSearchParams(new URL(backup.url,origin).search);
      const migrated=new URLSearchParams();
      for(const [k,v] of params)migrated.append(k==='hacstag'?'v':k,v);
      active={...backup,url:'/local/community/taplin/taplin.js?'+migrated,pin:previousDigest};
      const expected='/local/community/taplin/taplin.js?v=123100&resident='+
        encodeURIComponent('/rooms/hall:'+label+':ember:only-'+permit)+'&look='+
        encodeURIComponent('/rooms/hall:'+label+':stay:110');
      await verifyResident('Ember','110',{url:expected,digest:previousDigest});
      console.log('PASS',browser.browserType().name(),'modelled HACS path migration kept the rule');
      active=backup;
    }
    active=managed('B');
    await cardCheck();
    await absent(resident);
    // Isolate loss of the query from a change to the browser, account or code.
    // Only replay these known fictional assignments in this test.
    const plain=active;
    active={...plain,url:plain.url+backup.url.slice(managed('A').url.length)};
    await verifyResident();
    active=plain;
    await settings();
    await present('Bubble');
    // Different settings make a no-op restoration observable.
    await enrol(false,'sprout','120');
    await verifyResident('Sprout','120');
    assert.notEqual(active.url,backup.url);
    active={...backup,pin:previousDigest}; // Model restoring matching files and the complete registration.
    await verifyResident('Ember','110',{url:backup.url,digest:previousDigest});
    await settings();
    await present('Bubble');
    active=null;
    await absent(resident);
    active=managed('B',!modern); // Broken ZIP fallback or flat release on HACS
    await cardCheck();
    active=managed('B',true);
    fail=true;
    await cardCheck(4);
    fail=false;
    await cardCheck();
    await clean();
    console.log('PASS',browser.browserType().name(),prefix,
      'card, stale save refusal, lost rules reproduced, re-enrolment, snapshot return, removal, alternative and missing image');
  }finally{await context.close();}
}

(async()=>{
  const temp=fs.mkdtempSync(path.join(tmpdir(),'taplin-managed-'));
  try{
    const builds=load(path.join(temp,'fixture'));
    for(const engine of [chromium,webkit]){
      const browser=await engine.launch({executablePath:process.env[engine.name().toUpperCase()+'_EXECUTABLE']});
      try{for(const modern of [true,false])await exercise(browser,builds,modern);}
      finally{await browser.close();}
    }
  }finally{fs.rmSync(temp,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
