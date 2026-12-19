// Real administrator UI, synthetic household and storage. No HA or network.
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { readFileSync, mkdirSync } = require('node:fs');
const { chromium, webkit, moduleBytes } = require('./offline.cjs');
const { fixture } = require('./adoption.cjs');
const { setup } = require('./host.cjs');
const { registry } = require('./setup.cjs');
const origin='http://127.0.0.1';
const hash = s=>createHash('sha256').update(s).digest('hex');
const user = (path,id='a')=>hash('tapling:v1:'+path+':'+id.repeat(32));
const allow = hash('tapling:assistant:v1:'+JSON.stringify(['other','conversation.other','Other']));
const path='/rooms/hall', to='/loft/studio';
const rules = 'float=/loft/studio:bubble,/rooms/room:sprout&admin_pet='+path+':'+user(path,'c')+':bubble'+
  '&resident='+path+':'+user(path)+':ember:only-'+allow+
  '&look='+path+':'+user(path)+':playful:110,/loft/studio:admin:stay:95&overlay=/rooms/guest&sidebar=1';
const odd = 'float=/lost/missing:ember,/rooms/card:bubble,/rooms/skip:sprout,/closed/hall:ember'+
  '&resident='+path+':'+user(path,'d')+':sprout,/rooms/room:'+user('/rooms/room')+':ember:only-'+hash('missing');
const managed = execFileSync('python3',['-IB','-c',
  'import runpy,sys; sys.stdout.buffer.write(runpy.run_path("scripts/marketplace_zip.py")["candidate"]()[1]["taplin.js"])']);
const version = managed.toString().match(/const marketplaceVersion = '(.+)'/)[1];
const capture = process.argv.includes('--screens');
if(capture) mkdirSync('test-results/manage',{recursive:true,mode:0o700});

async function exercise(browser,zip,width,height,theme) {
  const {context,issues} = await fixture(browser,width,height,theme,true);
  const engine = browser.browserType().name();
  const prefix=zip?'/local/community/taplin/':'/assets/';
  const launcher=zip?managed:moduleBytes;
  const title=zip?'marketplace':'manual';
  const shot = async name=>{
    if(capture)await page.screenshot({path:'test-results/manage/'+[engine,title,width,name].join('-')+'.png'});
  };
  const page=await context.newPage();
  const dialog=page.getByRole('dialog');
  const btn=(name,root=dialog)=>root.getByRole('button',{name,exact:true});
  const tap=(name,root)=>btn(name,root).tap();
  const person=(name)=>dialog.locator('.assignment').filter({hasText:name});
  const select=(name,value)=>dialog.locator('select[name='+name+']').selectOption(value);
  const manage=async()=>{
    await tap('Manage Taplins',page.locator('.welcome'));
    await btn('Add Taplin').waitFor();
  };
  let address;
  await context.route(origin+'/start/test',r=>r.fulfill({contentType:'text/html',
    body:'<!doctype html><meta name="viewport" content="width=device-width"><body><script type=module src="'+address+'"></script>'}));
  await context.route(origin+prefix+'taplin.js?**',r=>r.fulfill({contentType:'text/javascript',body:launcher}));
  if(zip)await context.route(origin+prefix+'*.webp',r=>{
    const file=new URL(r.request().url()).pathname.split('/').pop();
    assert.match(file,/^(ember|floaty|sprout)-[a-f0-9]{12}\.webp$/);
    return r.fulfill({contentType:'image/webp',body:readFileSync('dist/'+file)});
  });
  const enter=async(text=rules,admin=true)=>{
    address=prefix+'taplin.js?v='+(zip?'123-'+version:'demo'+(text?'&'+text:''));
    await page.goto(origin+'/start/test');
    await page.evaluate(setup,'floating');
    await page.evaluate(registry,address);
    const format='taplin-settings-v1';
    const doc={views:[{title:'Taplin settings',path:'settings',cards:[{type:'markdown',
      content:'Manage floating pets in **Taplin → Set up Taplin**. Leave this dashboard unchanged.'}]}],
      taplin:{format,rules:text,sha256:hash(format+'\n'+text)},revision:4};
    await page.evaluate(({theme,admin,zip,doc})=>{
      const f=hostTest;
      f.enter(admin);
      f.users[0].name='Maya';
      f.users[2].name='Jordan';
      f.users.push({...f.users[0],system_generated:true,name:'Hidden service',id:'e'.repeat(32)});
      f.tabs.views[3].title='Playroom';
      f.loft={views:[{path:'studio',title:'Studio',type:'masonry'}]};
      f.dashboards.push({mode:'storage',url_path:'loft',title:'Upstairs',require_admin:false},
        {mode:'storage',url_path:'closed',title:'Closed',require_admin:false});
      if(zip)f.dashboards.push({mode:'storage',url_path:'taplin-settings',title:'Taplin settings',
        id:'taplin_settings',show_in_sidebar:false,require_admin:false});
      f.doc=doc;f.writes=[];f.unexpected=[];
      const call=f.hass.callWS;
      f.hass.callWS=async (req,policy=false)=>{
        if(f.afterTimeout) (policy?f.policyReads:f.afterTimeout).push(req.type);
        if(f.fail===req.type)throw Error('Private detail');
        if(req.type==='lovelace/config'){
          f.calls.push(req);
          if(['rooms','admin'].includes(req.url_path))return structuredClone(f.tabs);
          if(req.url_path==='loft')return structuredClone(f.loft);
          if(req.url_path==='closed')throw Error('Private detail');
          if(zip&&req.url_path==='taplin-settings')return structuredClone(f.doc);
        }
        if(zip&&req.type==='lovelace/config/save'&&req.url_path==='taplin-settings'){
          f.writes.push(req.config.taplin.rules);
          f.doc=structuredClone(req.config);
          if(f.late)await new Promise(resolve=>{f.replySave=resolve;});
          return {};
        }
        if(!zip&&req.type==='lovelace/resources/update')f.writes.push(req.url.split('demo&')[1]||'');
        else if(!['lovelace/resources','lovelace/dashboards/list','config/auth/list','assist_pipeline/pipeline/list'].includes(req.type)){
          f.unexpected.push(req.type);throw Error('Unexpected call');
        }
        return structuredClone(await call(req));
      };
      const app=document.createElement('home-assistant');
      f.hass.themes={darkMode:theme==='dark'};
      app.hass=f.hass;document.body.append(app);
      document.body.style.background=theme==='dark'?'#101720':'#f1f4f8';
      document.body.style.padding='0 8px 8px';
      const bar=document.createElement('div');
      bar.innerHTML='<span>☰</span><strong>Floating</strong><span>Card</span><span style="margin-left:auto">⋮</span>';
      bar.style.cssText='display:flex;align-items:center;gap:20px;height:56px;padding:0 14px;color:'+(theme==='dark'?'white':'#14243d');
      document.body.prepend(bar);
      f.view.hass=f.hass;f.view.cards=[];f.view.badges=[];
      f.config.taplin={placement:'floating',conversation:'full',assistant_picker:'all',pet_catalogue:true};
      f.view.setConfig(f.config);
      f.view.lovelace=f.dashboard;
    },{theme,admin,zip,doc});
    await page.locator('.welcome').waitFor();
  };
  const writes=()=>page.evaluate(()=>hostTest.writes);
  const clean=async()=>{
    assert.deepEqual(issues,[]);
    assert.deepEqual(await page.evaluate(()=>[...hostTest.unexpected,...hostTest.runs]),[]);
  };
  try {
    await enter();
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(()=>hostTest.calls.some(r=>r.type==='config/auth/list')),false);
    await shot('welcome');
    await manage();
    assert.equal(await dialog.locator('.assignment').count(),4);
    assert.equal(await dialog.locator('section').count(),3);
    assert.match(await person('Maya').innerText(),/Ember · Play · 110%/);
    assert.match(await person('Maya').innerText(),/Assistants · Other/);
    assert.doesNotMatch(await dialog.innerText(),/Hidden service|[a-f0-9]{32}|PRIVATE/);
    assert.equal(await page.evaluate(()=>hostTest.calls.filter(c=>c.type==='config/auth/list').length),1);
    assert.equal(await page.evaluate(()=>hostTest.calls.filter(c=>c.type==='lovelace/config'&&c.url_path==='rooms').length),1);
    assert.equal(await page.evaluate(()=>hostTest.calls.some(c=>c.url_path==='closed')),false);
    assert.equal(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth),true);
    if(process.argv.includes('--companions'))await dialog.locator('canvas').nth(3).waitFor();
    await shot('list');
    for(const size of [{width:320,height:568},{width:844,height:390},{width,height}]){
      await page.setViewportSize(size);
      assert.ok(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth &&
        d.querySelector('main').scrollWidth<=d.querySelector('main').clientWidth &&
        d.getBoundingClientRect().bottom<=innerHeight));
      await btn('Add Taplin').tap({trial:true});
      await btn('Edit',person('Maya')).tap({trial:true});
    }
    assert.equal(await dialog.getByRole('heading',{level:4}).count(),3);
    await dialog.getByRole('searchbox').fill('maya resident');
    assert.equal(await dialog.locator('.assignment:visible').count(),1);
    assert.equal(await dialog.getByRole('status').textContent(),'1 matching assignment');
    await dialog.getByRole('searchbox').fill('maya');
    assert.equal(await dialog.locator('.assignment:visible').count(),1);
    await tap('Copy',person('Maya'));
    await select('dashboard','rooms');
    await dialog.locator('select[name=view]').waitFor();
    assert.ok(await btn('Continue').isDisabled());
    await select('dashboard','admin');
    await dialog.getByText('This dashboard is for administrators only.').waitFor();
    await select('dashboard','loft');
    await btn('Continue').tap();
    await dialog.getByText('Choose starting settings').waitFor();
    assert.ok(await dialog.locator('[value=ember]').isChecked());
    assert.equal(await dialog.locator('[name=size]').inputValue(),'110');
    assert.ok(await dialog.locator('input[type=checkbox]').last().isChecked());
    await tap('Review');
    assert.deepEqual(await writes(),[]);
    await shot('copy');
    await tap('Apply');
    await btn('Undo').waitFor();
    const expected=rules.replace('&look=',','+to+':'+user(to)+':ember:only-'+allow+'&look=')
      .replace('&overlay=',','+to+':'+user(to)+':playful:110&overlay=');
    assert.deepEqual(await writes(),[expected]);
    await tap('Undo');
    await dialog.getByText('Previous setup restored').waitFor();
    assert.deepEqual(await writes(),[expected,rules]);
    await tap('Done');
    await clean();
    console.log('PASS',engine,title,width,'inventory, search, same-account copy with rebinding, review and undo');

    // Edit an existing resident policy. This must replace only this
    // assignment and leave the separate administrator rule intact.
    await manage();
    await tap('Edit',person('Maya'));
    await select('policy','');
    await tap('Review');
    await dialog.getByText('Assistants · Built-in only').waitFor();
    await tap('Apply');
    await btn('Undo').waitFor();
    assert.equal((await writes()).at(-1),rules.replace(':only-'+allow,''));
    await tap('Undo');
    await tap('Done');
    assert.equal((await writes()).at(-1),rules);
    await manage();
    await tap('Edit',person('Maya'));
    await tap('Remove from this view');
    await dialog.getByText('After · Off').waitFor();
    await tap('Remove');
    await btn('Undo').waitFor();
    assert.equal((await writes()).at(-1),rules.replace(/&resident=[^&]+/,'').replace(/look=[^,]+,/,'look='));
    await tap('Undo');
    await tap('Done');
    assert.equal((await writes()).at(-1),rules);
    await clean();

    // Empty and first-use state, with no account list read for group setup.
    await enter('');
    await manage();
    await dialog.getByText('No floating pets assigned').waitFor();
    await tap('Add Taplin');
    await select('dashboard','loft');
    await tap('Continue');
    await tap('All administrators');
    await tap('Review');
    await tap('Apply');
    await btn('Undo').waitFor();
    assert.deepEqual(await writes(),['float=/loft/studio:sprout']);
    assert.equal(await page.evaluate(()=>hostTest.calls.some(c=>c.type==='config/auth/list')),false);
    await tap('Undo');
    await tap('Done');
    assert.equal((await writes()).at(-1),'');
    await clean();
    console.log('PASS',engine,title,'policy edit, removal, add, undo, no group account lookup');

    await enter(odd);
    await manage();
    assert.equal(await dialog.locator('.assignment').count(),6);
    const warnings=await dialog.innerText();
    for(const msg of ['Dashboard missing','already contains','Tab missing','Could not read dashboard',
      'Account disabled','Check unavailable assistants'])assert.ok(warnings.includes(msg),msg);
    assert.doesNotMatch(warnings,/Private detail|[a-f0-9]{32}/);
    assert.equal(await btn('Copy').count(),0);
    assert.equal(await btn('Edit').count(),1);
    await tap('Edit',person('Maya'));
    assert.ok(await btn('Review').isDisabled());
    await tap('Back');
    await btn('Refresh').waitFor();
    await page.evaluate(()=>{
      hostTest.tabs.views[0].title='<img src=invalid> ' + 'extra'.repeat(35);
      hostTest.users[3].is_active=true;
    });
    await tap('Refresh');
    await dialog.getByText(/<img src=invalid>/).waitFor();
    assert.equal(await dialog.locator('img').count(),0);
    assert.ok(await dialog.locator('main').evaluate(m=>m.scrollWidth<=m.clientWidth));
    await tap('Needs attention (5)');
    assert.equal(await dialog.locator('.assignment:visible').count(),5);
    await dialog.getByRole('searchbox').fill('no match');
    await dialog.getByText('No matching assignments.').waitFor();
    await page.keyboard.press('Escape');
    if(await dialog.isVisible())await page.keyboard.press('Escape');
    await dialog.waitFor({state:'hidden'});
    assert.deepEqual(await writes(),[]);
    await clean();

    // A source loses visibility during review. Recheck both ends of a copy.
    await enter();
    await manage();
    await tap('Copy',person('Maya'));
    await select('dashboard','loft');
    await tap('Continue');
    await tap('Review');
    await page.evaluate(()=>{hostTest.tabs.views[0].visible=false;});
    await tap('Apply');
    await dialog.getByText('Setup paused').waitFor();
    assert.deepEqual(await writes(),[]);
    await tap('Close');
    await clean();

    // Do not let a stale editor overwrite a concurrent change.
    await enter();
    await manage();
    await tap('Edit',person('Jordan'));
    await select('movement','playful');
    await tap('Review');
    await page.evaluate(zip=>{
      if(zip) hostTest.doc.revision++;
      else hostTest.items[1].url+='&x=1';
    },zip);
    await tap('Apply');
    await dialog.getByText('Setup paused').waitFor();
    assert.deepEqual(await writes(),[]);
    await clean();
    console.log('PASS',engine,title,'missing views, filtered issues, unavailable assistant, hidden source and concurrent edit');

    await enter();
    await page.locator('.beacon').tap();
    await tap('Set up Taplin');
    await tap('Manage Taplins');
    await btn('Refresh').waitFor();
    await page.evaluate(()=>{hostTest.delay=true;});
    await tap('Refresh');
    await page.waitForFunction(()=>!!hostTest.finish);
    const before=await page.evaluate(()=>hostTest.calls.filter(c=>c.type==='config/auth/list').length);
    await page.keyboard.press('Escape');
    await page.evaluate(()=>{hostTest.finish();});
    await page.waitForTimeout(150);
    assert.equal(await page.evaluate(()=>hostTest.calls.filter(c=>c.type==='config/auth/list').length),before);
    assert.equal(await dialog.count(),0);
    await clean();
    await enter();
    await manage();
    await page.evaluate(()=>hostTest.enter(false));
    await dialog.waitFor({state:'hidden'});
    assert.equal(await page.getByText('Maya',{exact:true}).count(),0);
    await enter(rules,false);
    assert.equal(await btn('Manage Taplins',page).count(),0);
    await page.locator('.beacon').tap();
    assert.equal(await btn('Set up Taplin').count(),0);
    assert.equal(await page.evaluate(()=>hostTest.calls.some(c=>c.type==='config/auth/list')),false);
    assert.deepEqual(await writes(),[]);
    await clean();
    console.log('PASS',engine,title,'late reads, session revocation, resident boundary');

    for(const failure of ['config/auth/list','assist_pipeline/pipeline/list']){
      await enter();
      await page.evaluate(type=>{hostTest.fail=type;},failure);
      await manage();
      assert.equal(await dialog.locator('.assignment').count(),4);
      assert.equal(await btn('Edit').count(),failure==='config/auth/list'?2:3);
      assert.equal(await btn('Copy').count(),failure==='config/auth/list'?2:3);
      assert.ok((await dialog.innerText()).includes(failure==='config/auth/list'?'Could not read accounts':'1 selected · Names unavailable'));
      assert.doesNotMatch(await dialog.innerText(),/Private detail|Hidden service|[a-f0-9]{32}/);
      await page.evaluate(()=>{hostTest.fail=null;});
      await tap('Refresh');
      await btn('Edit',person('Maya')).waitFor();
      assert.deepEqual(await writes(),[]);
      await clean();
    }
    // Even a built-in-only resident needs a pipeline list in the editor.
    // Include it before the restricted row so the result is order-independent.
    await enter(rules.replace('&resident=','&resident=/rooms/room:'+user('/rooms/room')+':sprout,'));
    await page.evaluate(()=>{hostTest.fail='assist_pipeline/pipeline/list';});
    await manage();
    assert.equal(await dialog.locator('.assignment').count(),5);
    assert.equal(await btn('Edit').count(),3);
    assert.equal(await btn('Copy').count(),3);
    assert.equal(await dialog.getByText('Could not read assistants',{exact:true}).count(),2);
    await page.evaluate(()=>{hostTest.fail=null;});
    await tap('Refresh');
    await btn('Refresh').waitFor();
    assert.equal(await btn('Edit').count(),5);
    await clean();
    await enter();
    await page.evaluate(()=>hostTest.agents.pipelines.push({id:'third',name:'Other',conversation_engine:'conversation.third'}));
    await manage();
    await person('Maya').getByText(/Duplicate assistant name/).waitFor();
    assert.equal(await btn('Copy',person('Maya')).count(),0);
    await clean();

    await enter();
    await page.evaluate(()=>{hostTest.loft.views[0].visible=[{user:'b'.repeat(32)}];});
    await manage();
    await tap('Copy',person('Maya'));
    await select('dashboard','loft');
    await dialog.getByText(/hidden from the selected account/).waitFor();
    assert.ok(await btn('Continue').isDisabled());
    assert.deepEqual(await writes(),[]);
    await clean();

    await enter(rules.replace('&resident=',','+to+':'+user(to)+':sprout&resident='));
    await manage();
    await dialog.getByText('Account role changed').waitFor();
    await tap('Copy',person('Ember'));
    await select('dashboard','loft');
    await dialog.getByText(/previous account role/).waitFor();
    assert.ok(await btn('Continue').isDisabled());
    assert.deepEqual(await writes(),[]);
    await clean();

    // Use distinct tabs and independent digests for both admin audiences.
    for(const personal of [false,true]){
      await enter();
      await manage();
      await tap('Copy',personal?person('Jordan'):person('Stay'));
      await select('dashboard','rooms');
      await select('view','guest');
      await tap('Continue');await tap('Review');await tap('Apply');
      await btn('Undo').waitFor();
      const saved = new URLSearchParams((await writes())[0]);
      const dest='/rooms/guest';
      if(personal)assert.ok(saved.get('admin_pet').endsWith(dest+':'+user(dest,'c')+':bubble'));
      else {
        assert.ok(saved.get('float').endsWith(dest+':bubble'));
        assert.ok(saved.get('look').endsWith(dest+':admin:stay:95'));
      }
      assert.equal(saved.get('overlay'),'/rooms/guest');
      assert.equal(saved.get('resident'),new URLSearchParams(rules).get('resident'));
      await tap('Undo');await tap('Done');
      assert.equal((await writes()).at(-1),rules);
      await clean();
    }
    console.log('PASS',engine,title,'failed lookups, ambiguous assistants, hidden tab, dormant role, both admin audiences');

    // A live root switch must win even when the custom view retains old hass.
    const replaceRoot=()=>page.evaluate(()=>{
      const app=document.querySelector('home-assistant');
      app.hass={...hostTest.hass,user:{...hostTest.hass.user,is_admin:false}};
    });
    await enter();
    await manage();
    await replaceRoot();
    await dialog.waitFor({state:'hidden'});
    assert.equal(await page.getByText('Maya',{exact:true}).count(),0);
    await enter();
    await page.evaluate(()=>{hostTest.delay=true;});
    await tap('Manage Taplins',page.locator('.welcome'));
    await page.waitForFunction(()=>!!hostTest.finish);
    await replaceRoot();
    await page.evaluate(()=>hostTest.finish());
    await dialog.waitFor({state:'hidden'});
    assert.equal(await page.evaluate(()=>hostTest.calls.some(c=>c.type==='config/auth/list')),false);
    await clean();

    await enter();
    await manage();
    await tap('Edit',person('Maya'));
    await select('movement','stay');
    await tap('Review');
    await btn('Apply').evaluate(b=>b.addEventListener('click',()=>{
      document.querySelector('home-assistant').hass={...hostTest.hass,user:{id:'x',is_admin:false}};
    },{capture:true}));
    await tap('Apply');
    await dialog.waitFor({state:'hidden'});
    assert.deepEqual(await writes(),[]);
    await clean();
    if(zip){
      await enter();
      await manage();
      await tap('Edit',person('Maya'));
      await select('movement','stay');
      await tap('Review');
      await page.evaluate(()=>{
        // During the timeout the app can renew its policy on the same
        // connection. Keep those reads distinct from the editor under test.
        const f=hostTest;
        f.late=true;
        const app=document.querySelector('home-assistant');
        app.hass={...f.hass,callWS:req=>f.hass.callWS(req,true)};
      });
      await page.clock.install();
      await tap('Apply');
      await page.waitForFunction(()=>!!hostTest.replySave);
      await page.clock.fastForward(16000);
      await dialog.getByText('Check the saved setup').waitFor();
      await page.evaluate(async()=>{
        hostTest.afterTimeout=[];
        hostTest.policyReads=[];
        window.dispatchEvent(new Event('connection-status'));
        hostTest.replySave();
        await new Promise(resolve=>setTimeout(resolve,20));
      });
      const reads=await page.evaluate(()=>hostTest.policyReads);
      assert.ok(reads.includes('lovelace/config'));
      assert.ok(reads.every(type=>['lovelace/resources','lovelace/dashboards/list','lovelace/config'].includes(type)));
      assert.deepEqual(await page.evaluate(()=>hostTest.afterTimeout),[]);
      assert.equal((await writes()).length,1);
      await clean();
    }
    console.log('PASS',engine,title,'live root change on screen, during read, at Apply'+(zip?' and late save response guard':''));

    // A real saved invitation on this browser is independent of shared rules.
    if(process.argv.includes('--companions')){
      let sheets=0;
      await context.route(origin+prefix+'pocket-santa-*.webp',r=>{
        sheets++;
        const file=new URL(r.request().url()).pathname.split('/').pop();
        assert.match(file,/^pocket-santa-[a-f0-9]{12}\.webp$/);
        return r.fulfill({contentType:'image/webp',body:readFileSync('dist/'+file)});
      });
      await page.clock.setFixedTime(new Date(2026,11,17,12));
      await enter('');
      await page.locator('.beacon').tap();
      await tap('Pet and movement');
      await tap('Special guest');
      await tap('Invite Pocket Santa');
      await btn('Open text Assist with Pocket Santa',page).waitFor();
      const downloads=sheets;
      const guest=dialog.locator('aside.guest');
      await manage();
      await guest.getByText('Pocket Santa',{exact:true}).waitFor();
      assert.equal(await dialog.locator('.assignment').count(),0);
      await tap('Close setup');
      // Model multiple hosted views, including an explicit admin override
      // and a different account with a saved visitor in the same profile.
      const assigned='float=/rooms/room:ember,'+path+':sprout&admin_pet='+path+':'+user(path,'f')+
        ':bubble&resident='+path+':'+user(path)+':ember';
      await enter(assigned);
      await page.evaluate(()=>{
        const f=hostTest;
        f.users.push({...f.users[2],name:'Current admin',id:'f'.repeat(32)});
        f.visit=(name,who='f')=>new Promise((resolve,reject)=>{
          const req=indexedDB.open('tapling-preferences');
          req.onerror=reject;
          req.onsuccess=()=>{
            const db=req.result,tx=db.transaction('choices','readwrite');
            const store=tx.objectStore('choices'),id=who.repeat(32);
            const key=JSON.stringify(['taplin:friend:1',id]);
            if(name===null)store.delete(key);
            else {
              const old=store.get(JSON.stringify(['taplin:friend:1','f'.repeat(32)]));
              old.onsuccess=()=>store.put({...old.result,name,
                views:['room','hall'].map(v=>JSON.stringify(['ha',id,'/rooms/',v]))},key);
            }
            tx.oncomplete=()=>{db.close();resolve();};
            tx.onabort=reject;
          };
        });
      });
      await page.evaluate(async()=>{
        await hostTest.visit('Private visitor','a');
        await hostTest.visit('Pocket Santa');
        const get=IDBObjectStore.prototype.get;
        hostTest.reads=[];
        IDBObjectStore.prototype.get=function(key){
          hostTest.reads.push(key);
          const request=get.call(this,key);
          if(this.transaction.mode==='readonly' && key.includes('taplin:friend:1')){
            this.transaction.addEventListener('complete',()=>{
              hostTest.guestAbsent=request.result===undefined;
            },{once:true});
          }
          return request;
        };
      });
      await manage();
      await guest.getByText('Pocket Santa',{exact:true}).waitFor();
      assert.deepEqual(await page.evaluate(()=>hostTest.reads),[JSON.stringify(['taplin:friend:1','f'.repeat(32)])]);
      assert.equal(sheets,downloads);
      assert.equal(await dialog.locator('.visit').count(),2);
      assert.equal(await person('Maya').locator('.visit').count(),0);
      assert.equal(await person('Sprout').locator('.visit').count(),0);
      assert.equal(await person('Current admin').locator('.visit').count(),1);
      assert.doesNotMatch(await dialog.innerText(),/Private visitor/);
      await dialog.getByRole('searchbox').fill('Santa');
      assert.equal(await dialog.locator('.assignment:visible').count(),2);
      assert.match(await person('Current admin').innerText(),/Bubble/);
      assert.ok(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth && d.querySelector('main').scrollWidth<=d.querySelector('main').clientWidth));
      await shot('guest');
      await tap('Copy',person('Current admin'));
      await select('dashboard','loft');
      await tap('Continue');await tap('Review');
      assert.doesNotMatch(await dialog.innerText(),/Santa/);
      assert.match(await dialog.innerText(),/Bubble/);
      await tap('Close setup');
      await manage();
      await guest.waitFor();
      await page.evaluate(()=>hostTest.visit('<b>Fern</b>'));
      await tap('Refresh');
      await guest.getByText('<b>Fern</b>',{exact:true}).waitFor();
      assert.equal(await guest.locator('b').count(),0);
      await page.evaluate(()=>hostTest.visit(null));
      await tap('Refresh');await btn('Add Taplin').waitFor();
      // The fixture itself reads the header while writing Fern. Counting
      // get calls could pass before the empty refresh transaction finished.
      await page.waitForFunction(()=>hostTest.guestAbsent===true);
      assert.equal(await guest.isVisible(),false);
      // WebKit can collect the IDBFactory wrapper between actions. Keep the
      // fixture on this document's prototype until enter() navigates away.
      await page.evaluate(()=>{IDBFactory.prototype.databases=()=>Promise.reject(Error('unavailable'));});
      await tap('Refresh');
      await guest.getByText(/Could not check/).waitFor();
      assert.ok(await btn('Add Taplin').isEnabled());
      assert.doesNotMatch(await dialog.innerText(),/Santa|Fern|Private visitor/);
      // A delayed check must not block the list or paint after administrator loss.
      await page.evaluate(()=>{
        IDBFactory.prototype.databases=()=>new Promise(resolve=>{hostTest.releaseGuest=resolve;});
      });
      await tap('Refresh');
      await page.waitForFunction(()=>!!hostTest.releaseGuest);
      assert.ok(await btn('Add Taplin').isEnabled());
      const reads=await page.evaluate(()=>hostTest.reads.length);
      await replaceRoot();
      await page.evaluate(()=>hostTest.releaseGuest([{name:'tapling-preferences'}]));
      await dialog.waitFor({state:'hidden'});
      assert.equal(await page.evaluate(()=>hostTest.reads.length),reads);
      assert.deepEqual(await writes(),[]);
      await clean();
      // Account replacement after IndexedDB opens, before its first read.
      await enter(assigned);
      await page.evaluate(()=>{
        const open=indexedDB.open.bind(indexedDB);
        const get=IDBObjectStore.prototype.get;
        hostTest.lateReads=0;
        IDBObjectStore.prototype.get=function(key){
          if(hostTest.changed && key.includes('taplin:friend:1'))hostTest.lateReads++;
          return get.call(this,key);
        };
        indexedDB.open=(...args)=>{
          const req=open(...args);
          req.addEventListener('success',()=>{
            const app=document.querySelector('home-assistant');
            app.hass={...app.hass,user:{...app.hass.user,id:'c'.repeat(32)}};
            hostTest.changed=true;
          },{once:true});
          return req;
        };
      });
      await tap('Manage Taplins',page.locator('.welcome'));
      await page.waitForFunction(()=>hostTest.changed);
      await dialog.waitFor({state:'hidden'});
      assert.equal(await page.evaluate(()=>hostTest.lateReads),0);
      assert.deepEqual(await writes(),[]);
      await clean();
      console.log('PASS',engine,title,'local guest, assignment search, account isolation, refresh, storage failure and copy');
    }
  } finally {await context.close();}
}

(async()=>{
  for(const engine of [webkit,chromium]){
    const browser=await engine.launch({executablePath:process.env[engine.name().toUpperCase()+'_EXECUTABLE'],
      args:engine===chromium?['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']:[]});
    try{
      await exercise(browser,false,390,844,'dark');
      await exercise(browser,true,1024,768,'light');
    }finally{await browser.close();}
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
