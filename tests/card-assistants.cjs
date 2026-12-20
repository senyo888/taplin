// Exercise the native editor, saved configuration and both live pickers with synthetic HA data.
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { moduleBytes, matrix } = require('./offline.cjs');
const { fixture } = require('./adoption.cjs');
const { nativeDashboard } = require('./overlay.cjs');
const managed = execFileSync('python3',['-IB','-c',
  'import runpy,sys; sys.stdout.buffer.write(runpy.run_path("scripts/marketplace_zip.py")["candidate"]()[1]["taplin.js"])']);
const origin = 'http://127.0.0.1';
const route = '/rooms/hall';
const hash = text => createHash('sha256').update(text).digest('hex');
const resident = hash('tapling:v1:' + route + ':' + 'a'.repeat(32));
const ai = hash('tapling:assistant:v1:' + JSON.stringify(['ai','conversation.remote','Other agent']));
const config = {type:'custom:taplin-card',pet:'sprout',movement:'stay',height:182,grid_options:{rows:4}};

async function exercise(browser,width,height,theme,reduced) {
  const {context,issues} = await fixture(browser,width,height,theme,true);
  const zip = !reduced;
  const page = await context.newPage();
  const button = name => page.getByRole('button',{ name, exact:true });
  const menu = page.getByRole('combobox',{name:'Choose an assistant'});
  const options = async names => {
    await menu.locator('option').nth(1).waitFor({state:'attached'});
    assert.deepEqual((await menu.locator('option').allTextContents()).slice(1),names);
  };
  const pet = page.locator('button.pet');
  const input = page.getByRole('textbox');
  const open = () => pet.tap();
  const idle = async () => {
    assert.deepEqual(await page.evaluate(()=>[lab.runs,lab.unexpected]),[[],[]]);
    assert.deepEqual(issues,[]);
  };
  let overlay = '';
  const load = async (role,card,tab='hall') => {
    await page.goto(origin+'/rooms/'+tab);
    await page.evaluate(nativeDashboard,width<700?'hui-masonry-view':'hui-sections-view');
    await page.evaluate(({role,card,tab,zip})=>{
      const h = lab.root.hass;
      const original = h.callWS;
      const app = document.createElement('home-assistant');
      app.hass = h;
      document.body.append(app);
      lab.view.index = 0;
      lab.root.lovelace = {urlPath:'rooms',editMode:false,current_view:0,config:{views:[{path:tab}]}};
      lab.unexpected = [];
      lab.as = code => {
        h.user={id:code.repeat(32),is_admin:code==='f',is_owner:false};
        if(lab.editor)lab.editor.hass=h;
        if(lab.card)lab.card.hass=h;
      };
      lab.as(role);
      h.callWS = async req => {
        if(req.type==='assist_pipeline/pipeline/list') {
          const value=await original(req);
          if(lab.rename)value.pipelines[1].name='Replaced agent';
          if(lab.collision)value.pipelines.push(
            {id:'third',name:'Other agent',conversation_engine:'conversation.third'},
            {id:'mimic',name:'Other agent · ai',conversation_engine:'conversation.mimic'});
          return value;
        }
        // A managed module checks registration while the card is paused.
        if(zip && req.type==='lovelace/resources')return [{id:'entry',type:'module',url:'/assets/taplin.js'}];
        if(req.type==='lovelace/dashboards/list')return [{url_path:'rooms',mode:'storage',require_admin:false}];
        if(h.user.is_admin && req.type==='lovelace/config' && req.url_path==='rooms')return lab.root.lovelace.config;
        if(h.user.is_admin && req.type==='config/auth/list') {
          if(lab.hold)await new Promise(resolve=>{lab.finish=resolve;});
          return ['Alex','Robin','Admin'].map((name,i)=>({name,id:'abf'[i].repeat(32),is_owner:false,
            system_generated:false,is_active:true,group_ids:[i===2?'system-admin':'system-users']}));
        }
        lab.unexpected.push(req.type);
        throw Error('Unexpected request');
      };
      if(!card)return;
      const element=document.createElement(card.edit?'taplin-card-editor':'taplin-card');
      if(card.edit){
        lab.editor=element;
        element.addEventListener('config-changed',e=>{lab.saved=e.detail.config;element.setConfig(lab.saved);});
      } else lab.card=element;
      element.setConfig(card.edit?card.config:card);
      element.hass=h;
      lab.grid.replaceChildren(element);
    },{role,card,tab,zip});
  };
  try {
    await page.clock.install({time:new Date(2026,5,15,12)});
    await context.route(origin+'/assets/taplin.js**',r=>r.fulfill({contentType:'text/javascript',body:zip?managed:moduleBytes}));
    await context.route(origin+'/rooms/*',r=>r.fulfill({contentType:'text/html',
      body:'<!doctype html><meta name="viewport" content="width=device-width"><body><script type="module" src="/assets/taplin.js'+overlay+'"></script>'}));
    const loadRules=button('Resident assistants');
    const person=page.locator('select[name=resident]');
    const policy=page.locator('select[name=policy]');
    const apply=button('Apply to card');
    // After Save → Done the native editor can detach and reconnect the same
    // hui-card without sending a fresh hass value to its child.
    await load('a',config);
    await pet.waitFor();
    await page.evaluate(()=>{
      lab.root.lovelace.editMode=true;
      lab.wrapper=document.createElement('hui-card');
      lab.wrapper.hass=lab.root.hass;
      lab.wrapper.append(lab.card);
      lab.grid.append(lab.wrapper);
    });
    await pet.waitFor({state:'detached'});
    await page.evaluate(()=>{
      lab.wrapper.remove();
      lab.root.lovelace.editMode=false;
      lab.grid.append(lab.wrapper);
    });
    await pet.waitFor({timeout:2200});
    assert.equal(await pet.count(),1);
    await open();
    await options(['Local · Preferred']);
    for(const changedRole of [false,true]){
      await page.evaluate(changedRole=>{
        lab.wrapper.remove();
        // Same user and connection can still belong to an old host snapshot.
        lab.wrapper.hass={...lab.root.hass};
        if(changedRole)lab.wrapper.hass.user={...lab.root.hass.user,is_admin:true};
        lab.grid.append(lab.wrapper);
      },changedRole);
      await pet.waitFor({state:'detached'});
      await menu.waitFor({state:'detached'});
      await page.waitForTimeout(600);
      assert.equal(await pet.count(),0);
      await page.evaluate(()=>{lab.card.hass=lab.wrapper.hass=lab.root.hass;});
      await pet.waitFor();
    }
    await idle();
    await load('f',{edit:true,config:{...config,resident_assistants:{[resident]:'only-'+ai}}});
    await page.evaluate(()=>{lab.collision=true;});
    await loadRules.tap();
    await person.selectOption({label:'Alex'});
    const ambiguous=page.getByRole('checkbox',{name:/^Other agent · ai ·/});
    assert.equal(await ambiguous.count(),2);
    assert.ok(await ambiguous.first().isDisabled() && await ambiguous.last().isDisabled());
    await page.getByRole('checkbox',{name:/Other agent · third/}).check();
    assert.ok(await apply.isDisabled());
    await button('Clear unavailable entries').tap();
    assert.ok(await apply.isEnabled());
    await apply.tap();
    const third=hash('tapling:assistant:v1:'+JSON.stringify(['third','conversation.third','Other agent']));
    assert.deepEqual(await page.evaluate(()=>lab.saved.resident_assistants),{[resident]:'only-'+third});
    await load('f',{edit:true,config});
    assert.equal(await page.evaluate(()=>lab.calls.length),0);
    await loadRules.tap();
    assert.deepEqual(await person.locator('option').allTextContents(),['Choose a resident','Alex','Robin']);
    await person.selectOption({label:'Alex'});
    await policy.selectOption('only');
    assert.ok(await apply.isDisabled());
    await page.getByRole('checkbox',{name:/Other agent/}).check();
    assert.equal(await page.evaluate(()=>lab.saved),undefined);
    assert.ok(await person.isDisabled() && await loadRules.isDisabled());
    await button('Discard changes').tap();
    assert.ok(await person.isEnabled() && await loadRules.isEnabled());
    await person.selectOption({label:'Alex'});
    await policy.selectOption('only');
    await page.getByRole('checkbox',{name:/Other agent/}).check();
    await apply.tap();
    const saved=await page.evaluate(()=>lab.saved);
    assert.deepEqual(saved,{...config,resident_assistants:{[resident]:'only-'+ai}});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await person.selectOption({label:'Alex'});
    await policy.selectOption('');
    await apply.tap();
    assert.deepEqual(await page.evaluate(()=>lab.saved),config);
    await page.evaluate(()=>{lab.hold=true;});
    await loadRules.tap();
    await page.waitForFunction(()=>lab.finish);
    await page.evaluate(()=>{lab.as('a');lab.finish();});
    assert.equal(await person.count()+await loadRules.count(),0);
    assert.equal(await page.evaluate(()=>lab.calls.length),1);
    await idle();
    if(!zip){
      // The editor can lag a root session change or be retained across reconnects.
      await load('f',{edit:true,config:saved});
      await loadRules.tap();
      await person.selectOption({label:'Alex'});
      await page.evaluate(()=>{
        document.querySelector('home-assistant').hass={...lab.root.hass,connected:false};
      });
      await person.waitFor({state:'detached'});
      await page.evaluate(()=>{document.querySelector('home-assistant').hass=lab.root.hass;});
      await loadRules.tap();
      await person.selectOption({label:'Alex'});
      await page.evaluate(()=>{
        document.querySelector('home-assistant').hass={...lab.root.hass,user:{id:'b'.repeat(32),is_admin:false}};
      });
      await person.waitFor({state:'detached'});
      assert.equal(await page.getByText('Other agent · Other agent').count(),0);
      for(const hold of [true,false]){
        await load('f',{edit:true,config:saved});
        await page.evaluate(hold=>{lab.hold=hold;},hold);
        await loadRules.tap();
        if(hold)await page.waitForFunction(()=>lab.finish);
        else await person.selectOption({label:'Alex'});
        assert.ok(await page.evaluate(()=>{
          try{lab.editor.setConfig({resident_assistants:{bad:'all'}});return false;}
          catch{lab.finish?.();return true;}
        }));
        assert.equal(await person.count()+await apply.count(),0);
        assert.equal(await page.evaluate(()=>lab.calls.length),hold?0:1);
      }
      await load('f',{edit:true,config:saved},'other');
      await loadRules.tap();
      await page.getByText(/do not match this tab/).waitFor();
      await page.evaluate(()=>{lab.root.hass.callWS=async()=>{throw Error('Failed lookup');};});
      await loadRules.tap();
      await page.getByText(/Could not check this tab/).waitFor();
      await button('Reset resident assistants').tap();
      await button('Cancel').tap();
      assert.equal(await page.evaluate(()=>lab.saved),undefined);
      await button('Reset resident assistants').tap();
      await button('Reset all').tap();
      const reset=await page.evaluate(()=>lab.saved);
      assert.deepEqual(reset,config);
      await load('a',reset);
      await open();
      await options(['Local · Preferred']);
      await idle();
    }
    await load('f',config);
    await open();
    const all=['Local · Preferred','Other agent'];
    await options(all);
    await page.evaluate(()=>lab.as('a'));
    await menu.waitFor({state:'detached'});
    await open();
    await options(all.slice(0,1));
    await idle();
    await load('a',saved);
    await open();
    await options(all.slice(1));
    await menu.selectOption({label:'Other agent'});
    const use=button('Use as default');
    assert.ok(await use.isDisabled());
    await page.getByRole('checkbox').check();
    await use.tap();
    await input.waitFor();
    await idle();
    await load('a',saved);
    await open();
    await input.waitFor();
    await input.fill('Synthetic draft');
    await page.evaluate(()=>{lab.rename=true;});
    await button('Send').tap();
    await page.waitForFunction(()=>lab.calls.length>=2);
    await input.waitFor({state:'hidden'});
    await idle();
    for(const [role,tab] of [['b','hall'],['a','other']]){
      await load(role,saved,tab);
      await open();
      await options(all.slice(0,1));
      await idle();
    }
    // A retained card must discard a late response, even on a same-user reconnect.
    for(const change of ['connection','account','policy']){
      await load('a',saved);
      await open();
      await input.waitFor();
      await input.fill('One pending turn');
      await button('Send').click();
      await page.waitForFunction(()=>lab.runs.length===1);
      await page.evaluate(({change,config})=>{
        if(change==='policy')lab.card.setConfig(config);
        if(change==='account')lab.as('b');
        if(change==='connection'){
          const h=lab.root.hass;
          h.connection={...h.connection};
          lab.card.hass=h;
        }
      },{change,config});
      await input.waitFor({state:'hidden'});
      assert.ok(await page.evaluate(()=>lab.unsubscribed));
      await page.evaluate(()=>{
        lab.reply({type:'run-start',data:{pipeline:'ai'}});
        lab.reply({type:'intent-end',data:{intent_output:{response:{speech:{plain:{speech:'Late answer'}}}}}});
        lab.reply({type:'run-end'});
      });
      await open();
      if(change==='connection'){
        await input.waitFor();
        assert.equal(await input.inputValue(),'');
      } else await options(all.slice(0,1));
      assert.equal(await page.getByText('One pending turn').count(),0);
      assert.equal(await page.getByText('Late answer').count(),0);
      assert.deepEqual(await page.evaluate(()=>[lab.runs.length,lab.unexpected]),[1,[]]);
      assert.deepEqual(issues,[]);
    }
    assert.ok(await page.evaluate(()=>{
      try{lab.card.setConfig({resident_assistants:{bad:'all'}});return false;}catch{return true;}
    }));
    assert.equal(await pet.count(),0);
    if(!zip){
      overlay='?float=/rooms/hall:sprout&resident=/rooms/hall:'+resident+':sprout:only-'+ai;
      for(const role of ['f','a']){
        await load(role);
        await open();
        await options(role==='f'?all:all.slice(1));
        await idle();
      }
    }
    console.log('PASS',width,zip?'managed card':'card and floating','resident editor, roles, consent, defaults, revocation, route isolation');
  } finally { await context.close(); }
}
matrix(exercise).catch(error=>{console.error(error);process.exitCode=1;});
