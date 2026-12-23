// 5.2g. The server is a synthetic object outside the disposable browser.
// The existing fixture supplies user, dashboard and assistant lists.
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const {tmpdir} = require('node:os');
const {execFileSync} = require('node:child_process');
const {chromium,webkit} = require('../offline.cjs');
const {nativeDashboard} = require('../overlay.cjs');
const {registry} = require('../setup.cjs');
const {setup} = require('../host.cjs');
const root = path.resolve(__dirname,'../..');
const hash = b => createHash('sha256').update(b).digest('hex');
const origin = 'http://127.0.0.1';
const resident = 'a'.repeat(32), admin = 'c'.repeat(32), other = 'd'.repeat(32);
const owner = 'b'.repeat(32);
const tag = id => hash('tapling:v1:/rooms/hall:'+id);
const permit = hash('tapling:assistant:v1:'+JSON.stringify(['other','conversation.other','Other']));
const record = {id:'taplin_settings',url_path:'taplin-settings',title:'Taplin settings',mode:'storage',
  show_in_sidebar:false,require_admin:false};
const prefix = ['/local/community/taplin/','/hacsfiles/taplin/'];
const version = (embedded,n) => prefix[+embedded]+'taplin.js?'+(embedded?'hacstag=12310':'v=123-1.0.')+n;
const stamp = rules => JSON.stringify({format:'taplin-settings-v1',rules,sha256:hash('taplin-settings-v1\n'+rules)});
const first = 'resident=/rooms/hall:'+tag(resident)+':ember:only-'+permit+'&look=/rooms/hall:'+tag(resident)+':stay:110';
const full = 'float=/rooms/hall:sprout&admin_pet=/rooms/hall:'+tag(admin)+':bubble&'+first+
  ',/rooms/hall:admin:playful:120,/rooms/hall:admin-'+tag(admin)+':wander:95&overlay=/rooms/guest&sidebar=1';

async function exercise(browser,files,embedded){
  const kind = browser.browserType().name();
  const log = (...values) => console.log(kind,embedded?'HACS':'Marketplace',...values);
  const state = {url:version(embedded,0),writes:[],errors:[],reads:0};
  const old = Buffer.from('// Previous compatible settings build (synthetic)\n');
  let context,page,previous=true,served,external=0,attempts=0;
  const bytes = () => files[embedded?'embedded.js':'taplin.js'];
  const button = name => page.getByRole('button',{name,exact:true});
  const tap = name => button(name).tap();
  const select = (name,value) => page.locator('select[name='+name+']').selectOption(value);
  const paw = () => page.locator('.beacon').tap();
  const dialog = () => page.getByRole('dialog',{name:'Set up Taplin'});
  async function clean(){
    assert.deepEqual(state.errors,[]);
    assert.equal(external,0);
    if(page) assert.equal(await page.evaluate(()=>window.lab?.runs.length||window.hostTest?.runs.length||0),0);
  }
  async function fresh(){
    await clean();
    await context?.close();
    page = undefined;
    context = await browser.newContext({offline:true,serviceWorkers:'block',hasTouch:true,
      viewport:embedded?{width:1024,height:768}:{width:390,height:844},reducedMotion:'reduce'});
    context.setDefaultTimeout(6500);
    await context.addInitScript(()=>{
      window.Date = new Proxy(Date,{construct:(D,args)=>new D(...(args.length?args:[2026,5,15,12]))});
      window.customIcons = {};
    });
    await context.route('**/*',route=>{
      const req = route.request(),url=req.url();
      if(req.method()==='GET'){
        if(['/setup/test','/rooms/hall','/rooms/guest?taplin=1'].some(p=>url===origin+p)){
          const sri = Buffer.from(hash(previous?Buffer.concat([old,bytes()]):bytes()),'hex').toString('base64');
          return route.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="utf-8"><body>'+
            '<script type="module" integrity="sha256-'+sri+'" src="'+state.url.replaceAll('&','&amp;')+'"></script>'});
        }
        if(url===origin+state.url){
          if(state.missing){state.failed=true;return route.fulfill({status:404,body:''});}
          const body = previous?Buffer.concat([old,bytes()]):bytes();
          served = hash(body);
          return route.fulfill({contentType:'text/javascript',body});
        }
        if(!embedded && url.startsWith(origin+prefix[0])){
          const name = url.slice((origin+prefix[0]).length);
          if(/^(ember|sprout|floaty)-[a-f0-9]{12}\.webp$/.test(name)){
            const data = fs.readFileSync(path.join(root,'dist',name));
            assert.ok(name.includes(hash(data).slice(0,12)));
            return route.fulfill({contentType:'image/webp',body:data});
          }
        }
      }
      external++;
      return route.abort();
    });
    page=await context.newPage();
    page.on('pageerror',e=>state.errors.push(e.message.slice(0,140)));
    await page.exposeFunction('storeCall',async (req,elevated)=>{
      const {type,url_path}=req;
      if(type==='lovelace/resources')return [{id:'tap',url:state.url,type:'module'}];
      if(type==='lovelace/dashboards/list')return state.row?[state.row]:[];
      if(url_path!=='taplin-settings')state.errors.push('wrong target');
      if(type==='lovelace/config'){
        assert.equal(req.force,true);
        state.reads++;
        const captured=structuredClone(state.doc);
        if(state.delay)await new Promise(resolve=>{state.unlock=resolve;});
        if(state.deny)return {code:'unauthorized'};
        return captured||{code:'config_not_found'};
      }
      attempts++;
      if(!elevated || !['lovelace/config/save','lovelace/dashboards/create'].includes(type)){
        state.errors.push('forbidden call');return {code:'denied'};
      }
      state.writes.push(type);
      if(type==='lovelace/dashboards/create'){
        assert.equal(state.row,undefined);
        assert.deepEqual(req,{type,url_path:record.url_path,title:record.title,icon:'taplin:home',
          show_in_sidebar:false,require_admin:false});
        state.row={...record,icon:req.icon};
        if(state.conflict)state.doc={views:[{title:'Other'}]};
        return state.row;
      }
      assert.deepEqual(state.row,state.row.icon ? {...record,icon:'taplin:home'} : record);
      state.doc=req.config;
      if(state.lost)return {code:'timeout'};
      return {};
    });
  }
  async function go(route,id,compact=false){
    await clean();
    served=undefined;
    await page.goto(origin+route);
    assert.equal(served,hash(previous?Buffer.concat([old,bytes()]):bytes()));
    assert.equal(await page.evaluate(()=>window.customCards?.filter(c=>c.type==='taplin-card').length),1);
    if(!id){
      await page.evaluate(setup,'floating');
      await page.evaluate(()=>{
        const f=hostTest;
        Object.assign(f.config.taplin,{pet_catalogue:true,conversation:'full',assistant_picker:'built_in'});
        f.view.setConfig(f.config);
      });
      await page.evaluate(registry,state.url);
    } else await page.evaluate(nativeDashboard,embedded?'hui-masonry-view':'hui-sections-view');
    await page.evaluate(({id,admin,owner,route,compact})=>{
      const f=window.hostTest;
      const hass=id?lab.root.hass:f.hass;
      if(id){
        hass.user={id,is_admin:id===admin||id===owner,is_owner:id===owner};
        lab.view.index=0;
        if(compact){
          // One short card ends above both normal hit tests. The view
          // still fills the dashboard and the card starts under a cover.
          lab.view.style.height='calc(100vh - 56px)';
          lab.grid.replaceChildren(lab.grid.firstElementChild);
          lab.grid.firstElementChild.style.height='72px';
          lab.original=lab.rects();
          lab.cover=document.createElement('div');
          lab.cover.style.cssText='position:fixed;inset:56px 0 auto;height:72px;z-index:99';
          document.body.append(lab.cover);
        }
        lab.root.lovelace={urlPath:'rooms',editMode:false,current_view:0,
          config:{views:[{path:route.split('/')[2].split('?')[0]}]}};
      }
      const orig=hass.callWS;
      hass.callWS=async req=>{
        if(req.type==='assist_pipeline/pipeline/list')return id?
          {pipelines:[{id:'other',name:'Other',conversation_engine:'conversation.other'},
            {id:'local',name:'Built-in',conversation_engine:'conversation.home_assistant'}]}:orig(req);
        if(req.type==='config/auth/list'||(req.type==='lovelace/config'&&req.url_path!=='taplin-settings')){
          if(!f)throw Error('Forbidden read');
          return structuredClone(await orig(req));
        }
        const result=await storeCall(req,!id);
        if(result?.code)throw result;
        if(req.type==='lovelace/config'){
          window.receivedRevision=result.revision;
          window.watchedRevisions?.push(result.revision);
        }
        if(req.type==='lovelace/resources'){
          window.checkedRevision=window.receivedRevision;
          window.resourceReads=(window.resourceReads||0)+1;
        }
        if(req.type==='lovelace/dashboards/list'&&f)return [...f.dashboards,...result];
        return result;
      };
      const app=document.createElement('home-assistant');
      app.hass=hass;
      document.body.append(app);
      if(id){
        window.dispatchEvent(new Event('connection-status'));
      }else f.view.hass=hass;
    },{id,admin,owner,route,compact});
  }
  async function wizard(){
    await go('/setup/test');
    await paw();
    await tap('Set up Taplin');
  }
  async function health(count){
    // Back leaves the parent settings panel open. A delayed registration
    // read must not initiate another settings lookup after cancellation.
    await go('/setup/test');
    // The background launcher also reads the registration before and after
    // its initial policy lookup. Let it finish before isolating the guide.
    await page.waitForFunction(()=>window.resourceReads>=2);
    await paw();
    await tap('Quick start');
    await page.evaluate(()=>{
      const h=hostTest.hass, original=h.callWS;
      let reads=0;
      window.late=[];
      h.callWS=async req=>{
        if (req.type==='lovelace/resources' && ++reads===2)
          await new Promise(resolve=>{window.resumeCheck=resolve;});
        if (window.cancelled) late.push(req.type);
        return original(req);
      };
    });
    await tap('Check installation');
    await page.waitForFunction(()=>window.resumeCheck);
    await page.locator('#back').tap();
    await page.evaluate(()=>{window.cancelled=true;resumeCheck();});
    await page.waitForFunction(()=>late.length>0);
    await page.waitForTimeout(150);
    assert.deepEqual(await page.evaluate(()=>late),['lovelace/resources']);
    await go('/setup/test');
    await paw();
    await tap('Quick start');
    await tap('Check installation');
    const guide=page.getByRole('dialog',{name:'Installation check'});
    await guide.getByText(new RegExp(count+' of 6 checks passed')).waitFor();
    if(count===5)assert.match(await guide.locator('[data-result=issue]').innerText(),/Floating assignments/);
  }
  async function show(name){
    await button('Open text Assist with '+name).tap({trial:true});
    await page.locator('.beacon').tap({trial:true});
    assert.equal(await page.locator('button.pet').count(),1);
    assert.ok(await page.locator('button.pet canvas').evaluate(c=>
      c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>32)));
    assert.ok(await page.evaluate(()=>JSON.stringify(lab.original)===JSON.stringify(lab.rects())));
  }
  async function visit(id,name,size,motion){
    await go('/rooms/hall',id);
    await show(name);
    await paw();
    assert.equal(await page.locator('#pet-size').inputValue(),size);
    await tap('Pet and movement');
    assert.equal(await page.locator('input[value='+motion+']').isChecked(),true);
    await tap('Cancel');
    if(id===resident){
      await page.locator('button.pet').tap();
      await page.locator('select#assistant:enabled').waitFor();
      assert.deepEqual(await page.locator('select#assistant option').evaluateAll(els=>
        els.map(e=>e.textContent).filter(t=>/Other|Built-in/.test(t))),['Other']);
    }
    await clean();
  }
  async function absent(id){
    const n=state.reads;
    await go('/rooms/hall',id);
    await page.waitForTimeout(550);
    if(state.row && !state.conflict)assert.ok(state.reads>n);
    assert.equal(await page.locator('.beacon,button.pet').count(),0);
    await button('Original card 0').tap();
    assert.equal(await page.evaluate(()=>lab.clicks),1);
  }
  async function edit(remove=false){
    await wizard();
    await select('dashboard','rooms');
    await select('view','hall');
    await tap('Continue');
    await tap('Choose an account');
    await dialog().getByRole('button',{name:/^Alex .*Resident/}).tap();
    if(remove)return tap('Remove from this view');
    await dialog().locator('[value=ember]').check();
    await select('movement','stay');
    await select('size','110');
    await select('policy','only');
    await dialog().getByRole('checkbox',{name:/^Other ·/}).check();
    await tap('Review');
  }
  async function upload(data,extra){
    await wizard();
    if(extra)await page.evaluate(agents=>hostTest.agents.pipelines.push(...agents),extra);
    const chooser=page.waitForEvent('filechooser');
    await tap('Restore from backup');
    await (await chooser).setFiles({name:'taplin-settings.json',mimeType:'application/json',buffer:Buffer.from(data)});
  }
  async function review(){
    await page.getByText('Review floating assignments').waitFor();
    assert.match(await dialog().innerText(),/Alex · Resident[\s\S]*Ember · Stay · 110%[\s\S]*Other \(other agent\)/);
    assert.ok(await button('Restore settings').isDisabled());
    await dialog().getByRole('checkbox').check();
    await tap('Restore settings');
  }
  try{
    await fresh();
    await health(5);
    await edit();
    await tap('Apply');
    await button('Undo').waitFor();
    assert.equal(state.doc.taplin.rules,first);
    assert.deepEqual(state.writes,['lovelace/dashboards/create','lovelace/config/save']);
    assert.equal(state.row.icon,'taplin:home');
    // Previous releases omitted the settings icon. Loading one must neither
    // disable the assignment nor silently update its dashboard metadata.
    delete state.row.icon;
    await visit(resident,'Ember','110','stay');
    assert.deepEqual(state.row,record);
    assert.deepEqual(state.writes,['lovelace/dashboards/create','lovelace/config/save']);
    log('created, verified defaults and assistant filter');
    await wizard();
    const download=page.waitForEvent('download');
    await tap('Download backup');
    const backup=await download;
    const content=fs.readFileSync(await backup.path(),'utf8');
    assert.equal(content,stamp(first));
    assert.equal(backup.suggestedFilename(),'taplin-settings.json');
    const before=structuredClone(state.doc);
    const prior=served;
    await go('/rooms/hall',resident);
    await show('Ember');
    await paw();
    await tap('Pet and movement');
    await tap('Bubble Preview');
    await tap('Use pet');
    await show('Bubble');
    previous=false;
    state.url=version(embedded,1);
    state.missing=true;
    await page.goto(origin+'/rooms/hall');
    assert.equal(state.failed,true);
    assert.equal(await page.evaluate(()=>!!customElements.get('taplin-view')),false);
    assert.deepEqual(state.doc,before);
    assert.equal(attempts,2);
    state.missing=false;
    previous=true;
    state.url=version(embedded,0);
    await go('/rooms/hall',resident);
    assert.equal(served,prior);
    await show('Bubble');
    previous=false;
    state.url=version(embedded,1);
    await go('/rooms/hall',resident);
    await show('Bubble');
    log('failed module load, prior bytes restored, same-device personal adoption');
    await fresh();
    await health(6);
    assert.notEqual(served,prior);
    await visit(resident,'Ember','110','stay');
    await absent(other);
    const reads=state.reads;
    await go('/rooms/hall',resident,true);
    await page.waitForTimeout(650);
    assert.ok(state.reads>reads);
    assert.equal(await page.locator('.beacon,button.pet').count(),0);
    await page.evaluate(()=>{
      lab.cover.remove();
      lab.second=document.createElement(lab.grid.localName);
      lab.grid.after(lab.second);
    });
    await page.waitForTimeout(650);
    assert.equal(await page.locator('.beacon,button.pet').count(),0);
    await page.evaluate(()=>lab.second.remove());
    await show('Ember');
    await button('Original card 0').tap();
    assert.equal(await page.evaluate(()=>lab.clicks),1);
    log('short dashboard, covered renderer, ambiguous transition and original card');
    assert.deepEqual(state.doc,before);
    assert.equal(attempts,2);
    await edit(true);
    await tap('Remove');
    await button('Undo').waitFor();
    assert.equal(state.doc.taplin.rules,'');
    await tap('Undo');
    await button('Done').waitFor();
    assert.deepEqual(state.doc,{...before,revision:3});
    await edit(true);
    await tap('Remove');
    await button('Undo').waitFor();
    previous=true;
    state.url=version(embedded,0);
    await wizard();
    await button('Download backup').waitFor();
    assert.equal(await button('Restore from backup').count(),0);
    await health(5);
    await absent(resident);
    log('fresh-device upgrade, backup, undo and revocation surviving rollback');
    // The existing device keeps its personal choice when the common
    // manifest disappears. It confers no right to mount on its own.
    state.doc=structuredClone(before);
    await go('/rooms/hall',resident);
    await show('Ember');
    await paw();await tap('Pet and movement');await tap('Bubble Preview');await tap('Use pet');
    await show('Bubble');
    state.row=state.doc=undefined;
    await absent(resident);
    const beforeReview=attempts;
    // Duplicate names can be selected by ID in setup. Restore must show
    // the same identity, revalidate it and reject duplicate IDs.
    const extra={id:'third',name:'Other',conversation_engine:'conversation.third'};
    await upload(content,[extra]);
    await page.getByText('Review floating assignments').waitFor();
    assert.match(await dialog().innerText(),/Other · other \(other agent\)/);
    await page.evaluate(()=>hostTest.agents.pipelines.pop());
    await dialog().getByRole('checkbox').check();
    await tap('Restore settings');
    await page.getByText(/Nothing was written/).waitFor();
    await upload(content,[{...extra,id:'other'}]);
    await page.getByText(/Cannot use these settings/).waitFor();
    assert.equal(attempts,beforeReview);
    // A unique raw name can equal the label generated for a duplicate.
    // Neither choice may be restored under an ambiguous label.
    const mimic={id:'mimic',name:'Other · other',conversation_engine:'conversation.mimic'};
    const mimicTag=hash('tapling:assistant:v1:'+JSON.stringify([mimic.id,mimic.conversation_engine,mimic.name]));
    for(const backup of [content,stamp(first.replace(permit,mimicTag))]){
      await upload(backup,[extra,mimic]);
      await page.getByText(/Cannot use these settings/).waitFor();
      assert.equal(attempts,beforeReview);
    }
    log('same-name assistants, changed label, duplicate ID and colliding display names');
    await upload(content,[extra]);
    await page.getByText('Review floating assignments').waitFor();
    assert.match(await dialog().innerText(),/Other · other \(other agent\)/);
    await dialog().getByRole('checkbox').check();
    await tap('Restore settings');
    await page.getByText('Settings restored').waitFor();
    assert.deepEqual(state.doc,before);
    await go('/rooms/hall',resident);
    await show('Bubble');
    await fresh();
    await visit(resident,'Ember','110','stay');
    log('file recovery');
    // The existing registration is the only old input. Never let it grant
    // anything before the administrator reviews it.
    previous=false;
    state.row=state.doc=undefined;
    state.url=version(embedded,2)+'&'+full+'&extra=do-not-export';
    await absent(resident);
    await wizard();
    await tap('Review previous settings');
    await review();
    await page.getByText('Settings restored').waitFor();
    assert.equal(JSON.stringify(state.doc.taplin),stamp(full));
    state.url=version(embedded,3);
    await fresh();
    await visit(admin,'Bubble','95','wander');
    assert.ok(await page.evaluate(()=>!!customIcons.taplin?.getIcon('speech-paw').path));
    await visit(owner,'Sprout','120','playful');
    await visit(resident,'Ember','110','stay');
    await absent(other);
    await go('/rooms/guest?taplin=1',owner);
    await page.locator('button.pet').tap({trial:true});
    await page.evaluate(()=>{
      lab.root.lovelace.config.views[0].path='unexpected';
      window.dispatchEvent(new Event('location-changed'));
    });
    await page.locator('button.pet').waitFor({state:'detached'});
    const protectedDoc=structuredClone(state.doc);
    const priorWrites=attempts;
    // Re-read in an already running document after the installer updates its URL.
    await go('/rooms/hall',resident);
    await show('Ember');
    state.url=version(embedded,4);
    await page.evaluate(()=>window.dispatchEvent(new Event('connection-status')));
    await page.waitForTimeout(450);
    assert.equal(await page.locator('.beacon,button.pet').count(),0);
    await visit(resident,'Ember','110','stay');
    assert.deepEqual(state.doc,protectedDoc);
    assert.equal(attempts,priorWrites);
    log('migration, sidebar, admin group and override, trial link, old tab');
    if(embedded){
      // Switch installer path, cache key and delivery format in the same session.
      embedded=false;
      state.url=version(false,4);
      await visit(resident,'Ember','110','stay');
      assert.deepEqual(state.doc,protectedDoc);
      log('HACS to Marketplace');
      return;
    }
    // Visible settings must not be fooled by stale or invalid URL rules.
    state.url=version(false,4)+'&sidebar=0&resident=invalid';
    await visit(resident,'Ember','110','stay');
    await wizard();
    await button('Download backup').waitFor();
    state.url=version(false,5);
    await edit(true);
    state.doc.revision++;
    await tap('Remove');
    await page.getByText(/Nothing was overwritten/).waitFor();
    assert.equal(attempts,priorWrites);
    // Watch the host of both controls. Even mounting and removing it in one
    // turn leaves a mutation record, unlike a final count of visible controls.
    async function holdGrant(){
      state.delay=true;
      state.unlock=undefined;
      await go('/rooms/hall',resident);
      for(let i=0;i<30&&!state.unlock;i++)await page.waitForTimeout(50);
      assert.ok(state.unlock);
      state.delay=false;
      await watchMounts();
    }
    async function watchMounts(){
      await page.evaluate(()=>{
        window.watchedRevisions=[];
        window.mounts=document.querySelectorAll('body > taplin-view').length;
        new MutationObserver(records=>{
          for(const record of records)for(const node of record.addedNodes){
            if(node.localName==='taplin-view')window.mounts++;
          }
        }).observe(document.body,{childList:true});
      });
    }
    await holdGrant();
    state.unlock();
    await show('Ember');
    assert.equal(await page.evaluate(()=>window.mounts),1);
    // Revocation wins over a delayed grant to the same route and resident.
    await holdGrant();
    state.doc.taplin=JSON.parse(stamp(''));
    state.doc.revision++;
    await page.evaluate(()=>window.dispatchEvent(new Event('connection-status')));
    await page.waitForFunction(rev=>window.checkedRevision===rev,state.doc.revision);
    async function releaseStaleGrant(){
      state.unlock();
      await page.waitForFunction(rev=>window.watchedRevisions.includes(rev),state.doc.revision-1);
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      assert.equal(await page.locator('.beacon,button.pet').count(),0);
      assert.equal(await page.evaluate(()=>window.mounts),0);
    }
    await releaseStaleGrant();
    // Collision, unreadable storage or a future format cannot turn into
    // an empty editable record.
    for(const invalid of ['conflict','denied','future','extra']){
      state.row=structuredClone(record);
      state.doc=structuredClone(protectedDoc);
      if(invalid==='conflict')state.row.title='Other';
      if(invalid==='denied')state.deny=true;
      if(invalid==='future')state.doc.taplin.format='taplin-settings-v2';
      if(invalid==='extra')state.doc.views[0].cards.push({type:'button'});
      await wizard();
      await page.getByText('Setup paused').waitFor();
      state.deny=false;
      assert.equal(attempts,priorWrites);
    }
    log('conflicting edit, delayed grant after revocation, owner collision, denial and schema drift');
    // An empty record can lead to a first write. Reject a replaced or
    // unreadable registration before offering to create that record.
    for(const missing of ['dashboard','document','lookup']){
      state.row=missing==='dashboard'?undefined:structuredClone(record);
      state.doc=undefined;
      await go('/setup/test');
      await paw();
      await page.evaluate(missing=>{
        const h=hostTest.hass, original=h.callWS;
        let empty=false;
        h.callWS=async req=>{
          if(req.type==='lovelace/resources' && empty){
            window.checkedEmpty=true;
            if(missing==='lookup')throw Error('Synthetic lookup failure');
            return (await original(req)).map(row=>({...row,id:'replaced'}));
          }
          if(missing==='dashboard' && req.type==='lovelace/dashboards/list')empty=true;
          try{return await original(req);}
          catch(error){
            if(req.type==='lovelace/config' && error.code==='config_not_found')empty=true;
            throw error;
          }
        };
      },missing);
      await tap('Set up Taplin');
      await page.getByText('Setup paused').waitFor();
      assert.equal(await page.evaluate(()=>window.checkedEmpty),true);
      assert.equal(attempts,priorWrites);
    }
    log('empty dashboard and document, failed registration lookup, no writes');
    state.row=state.doc=undefined;
    // Keep a valid checksum for the last value so only the duplicate invalidates it.
    const duplicateRules='{"rules":"",'+content.slice(1);
    assert.deepEqual(JSON.parse(duplicateRules),JSON.parse(content));
    for(const bad of [content.slice(0,-1),content.replace('110','120'),duplicateRules,
      stamp(first+'&v=private'),stamp(first+'&resident=x'),stamp(first.replace(tag(resident),tag(other))),
      stamp(first.replace(permit,'1'.repeat(64))),stamp(first.replaceAll('/rooms/hall','/rooms/sub')),
      stamp(first.replace('stay:110','stay:109')),'x'.repeat(17000)]){
      await upload(bad);
      await page.getByText(/Cannot use these settings/).waitFor();
      assert.equal(attempts,priorWrites);
    }
    await upload(content);
    await page.getByText('Review floating assignments').waitFor();
    await page.evaluate(()=>{hostTest.users[0].is_active=false;});
    await review();
    await page.getByText('Setup paused').waitFor();
    await upload(content);
    await page.getByText('Review floating assignments').waitFor();
    await page.evaluate(()=>{hostTest.agents.pipelines.pop();});
    await review();
    await page.getByText('Setup paused').waitFor();
    await upload(content);
    await page.getByText('Review floating assignments').waitFor();
    // Demote the administrator in the same event as the confirmed save.
    // The stale review (including household names) must be removed.
    await button('Restore settings').evaluate(b=>b.addEventListener('click',()=>{
      const app=document.querySelector('home-assistant');
      app.hass={...app.hass,user:{...app.hass.user,is_admin:false}};
    },{capture:true}));
    await review();
    await dialog().waitFor({state:'detached'});
    assert.equal(await page.getByText('Review floating assignments').count(),0);
    assert.equal(attempts,priorWrites);
    log('invalid backups, changed account, assistant and administrator session');
    // Native file picker may hide the app before it returns a file.
    for(const changed of [true,false]){
      await wizard();
      const chooser=page.waitForEvent('filechooser');
      await tap('Restore from backup');
      const file=await chooser;
      await page.evaluate(()=>{
        Object.defineProperty(document,'hidden',{configurable:true,value:true});
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await file.setFiles({name:'taplin-settings.json',mimeType:'application/json',buffer:Buffer.from(content)});
      await page.evaluate(changed=>{
        if(changed)document.querySelector('home-assistant').hass.user.is_admin=false;
        Object.defineProperty(document,'hidden',{configurable:true,value:false});
        document.dispatchEvent(new Event('visibilitychange'));
      },changed);
      if (changed) {
        // A role change while Files is open invalidates the entire view.
        await page.getByText(/Taplin is paused/).waitFor();
        assert.equal(await page.locator('dialog[open], .beacon:visible, button.pet:visible').count(),0);
      } else await page.getByText('Review floating assignments').waitFor();
      assert.equal(attempts,priorWrites);
    }
    // Simulate content appearing between creation and initial save.
    state.conflict=true;
    await upload(content);
    await review();
    await page.getByText('Check the saved setup').waitFor();
    assert.deepEqual(state.doc,{views:[{title:'Other'}]});
    assert.equal(attempts,priorWrites+1);
    state.conflict=false;
    state.doc=undefined;
    // Recover the blank storage row only on explicit review. Lose the
    // acknowledgement after the server accepted the write. Never replay.
    await wizard();
    await tap('Review empty setup');
    assert.equal(await button('Start empty').isDisabled(),true);
    await tap('Cancel');
    await button('Restore from backup').waitFor();
    assert.equal(attempts,priorWrites+1);
    state.lost=true;
    await upload(content);
    await review();
    await page.getByText('Check the saved setup').waitFor();
    assert.equal(attempts,priorWrites+2);
    assert.deepEqual(state.doc,before);
    state.lost=false;
    await fresh();
    await health(6);
    await visit(resident,'Ember','110','stay');
    assert.equal(attempts,priorWrites+2);
    log('file picker resume, interrupted create, explicit repair and lost acknowledgement without replay');
    // No navigation, reload, storage hint or connection event after the change.
    await page.clock.install({time:new Date(2026,5,15,12)});
    await go('/rooms/hall',resident);
    await show('Ember');
    state.delay=true;
    state.unlock=undefined;
    await page.clock.fastForward(31000);
    for(let i=0;i<30&&!state.unlock;i++)await page.waitForTimeout(50);
    assert.ok(state.unlock);
    state.doc.taplin=JSON.parse(stamp(''));
    state.doc.revision++;
    state.delay=false;
    await page.clock.fastForward(11000);
    await page.locator('button.pet').waitFor({state:'detached'});
    await watchMounts();
    await releaseStaleGrant();
    assert.equal(attempts,priorWrites+2);
    log('no-event renewal timeout, expired response discarded');
    await clean();

  }catch(e){
    console.error(state.errors,page ? await page.locator('dialog[open]').allInnerTexts().catch(()=>[]) : []);
    throw e;
  }finally{await context?.close();}
}

(async()=>{
  const temp=fs.mkdtempSync(path.join(tmpdir(),'taplin-durable-'));
  try{
    const directory=path.join(temp,'build');
    const pins=JSON.parse(execFileSync('python3',['-IB',path.join(root,'scripts/managed_candidate.py'),directory]));
    const files={};
    for(const [file,pin] of Object.entries(pins)){
      files[file]=fs.readFileSync(path.join(directory,file));
      assert.equal(hash(files[file]),pin.sha256);
      console.log(file,pin.sha256);
    }
    for(const engine of [chromium,webkit]){
      const browser=await engine.launch({executablePath:process.env[engine.name().toUpperCase()+'_EXECUTABLE']});
      try{
        for(const embedded of [false,true])await exercise(browser,files,embedded);
      }finally{await browser.close();}
    }
  }finally{fs.rmSync(temp,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
