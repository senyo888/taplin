// Synthetic registry and dashboard. All HTTP requests are fulfilled locally.
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { mkdirSync } = require('node:fs');
const { matrix, moduleBytes } = require('./offline.cjs');
const { fixture } = require('./adoption.cjs');
const { setup } = require('./host.cjs');
const { nativeDashboard } = require('./overlay.cjs');
const origin = 'http://127.0.0.1';
const capture = process.argv.includes('--capture');
const actual = process.argv.includes('--companions');
const hash = s => createHash('sha256').update(s).digest('hex');
const previous = '/assets/taplin.js?v=a%2Bb&?float=/rooms/unexpected:ember&overlay=/rooms/guest&float=/rooms/guest:floaty&sidebar=1';
if (capture) mkdirSync('test-results/setup',{recursive:true,mode:0o700});

function registry(url) {
  const f = window.hostTest;
  f.items = [{ id:'other', type:'module', url:'/local/other.js' }, { id:'tap', type:'module', url }];
  f.dashboards = [
    { mode:'storage', url_path:'rooms', title:'My home', require_admin:false },
    { mode:'storage', url_path:'admin', title:'Private', require_admin:true },
    { mode:'yaml', url_path:'yaml', title:'File' }
  ];
  f.tabs = { views:[
    { title:'Living room', path:'hall', type:'sections' }, {path:'guest'}, {path:'skip', type:'panel'},
    {path:'room', type:'panel', cards:[{type:'vertical-stack', cards:[{type:'glance'}]}]},
    {path:'two', type:'panel', cards:[{type:'glance'},{type:'glance'}]},
    {path:'sub', type:'panel', subview:true, cards:[{type:'glance'}]},
    { type:'custom:taplin-view',path:'excluded' }, {path:'a',subview:true}, {path:'b'}, {path:'b'},
    { path:'card', sections:[{cards:[{type:'conditional',card:{type:'custom:taplin-card'}}]}] }
  ] };
  const standard = { id:'a'.repeat(32), name:'Alex', is_active:true, system_generated:false,
    is_owner:false, group_ids:['system-users'] };
  f.users = [standard, { ...standard,id:'b'.repeat(32), name:'Owner',is_owner:true },
    { ...standard,id:'c'.repeat(32), name:'Admin',group_ids:['system-admin','system-users'] },
    { ...standard,id:'d'.repeat(32), name:'Off',is_active:false }];
  f.agents = { pipelines:[
    { id:'local',name:'Built-in',conversation_engine:'conversation.home_assistant' },
    { id:'other',name:'Other',conversation_engine:'conversation.other' }
  ] };
  f.enter = is_admin => {
    f.hass = { user:{id:'f'.repeat(32),is_admin,is_owner:false}, connected:true,connection:f.connection,
      async callWS(req) {
        f.calls.push(req);
        switch(req.type) {
          case 'lovelace/resources': return structuredClone(f.items);
          case 'lovelace/dashboards/list':
            if (f.delay) await new Promise(resolve=>{f.finish=resolve;});
            return f.dashboards;
          case 'lovelace/config': return f.tabs;
          case 'config/auth/list': return f.users;
          case 'assist_pipeline/pipeline/list': return f.agents;
          case 'lovelace/resources/update':
            if (f.hold) await new Promise(resolve=>{f.unlock=resolve;});
            if (f.deny) throw Error('PRIVATE DETAIL');
            f.items[1].url = req.url;
            if (f.lost) throw Error('PRIVATE DETAIL');
            return f.items[1];
          default: throw Error('unexpected');
        }
      }
    };
    f.view.hass = f.hass;
  };
  f.view.lovelace = f.dashboard;
  f.enter(true);
}
async function exercise(browser,width,height,theme,reduced) {
  const { context, issues } = await fixture(browser,width,height,theme,reduced);
  let address = previous;
  try {
    await context.route(origin+'/assets/taplin.js?**', r => r.fulfill({ contentType:'text/javascript',body:moduleBytes }));
    for (const path of ['/setup/test','/rooms/hall']) await context.route(origin+path, r => r.fulfill({
      contentType:'text/html', body:'<!doctype html><body><script type="module" src="'+address+'"></script></body>'
    }));
    const page = await context.newPage();
    const button = name => page.getByRole('button',{ name, exact:true });
    const click = name => button(name).click();
    const select = (name,value) => page.locator('select[name='+name+']').selectOption(value);
    const root = page.getByRole('dialog',{ name:'Set up Taplin' });
    const shot = async name => {
      if (capture && browser.browserType().name() === 'webkit') {
        await page.screenshot({ path:'test-results/setup/'+name+'-'+width+'.png' });
      }
    };
    const init = async () => {
      await page.goto(origin+'/setup/test');
      await page.evaluate(setup,'floating');
      await page.evaluate(registry,address);
    };
    const start = async () => {
      await page.locator('.beacon').click();
      await click('Set up Taplin');
    };
    const writes = () => page.evaluate(() => hostTest.calls.filter(c => c.type.endsWith('/update')));
    const choose = async (resident = false) => {
      await start();
      await select('dashboard','rooms');
      await select('view','hall');
      await click('Continue');
      if (resident) {
        await click('Choose an account');
        await root.getByRole('button',{name:/^Alex .*Resident/}).click();
      } else await click('All administrators');
    };
    await init();
    await start();
    await select('dashboard','admin');
    await select('view','card');
    assert.equal(await button('Continue').isDisabled(),true);
    await select('view','hall');
    assert.deepEqual(await root.locator('[name=view] option').evaluateAll(els => els.map(e=>e.value)),['hall','guest','room','card']);
    await click('Continue');
    await click('Choose an account');
    await root.getByText('Alex',{exact:true}).waitFor();
    assert.ok(await root.getByRole('button',{name:/^Alex .*Administrators only/}).isDisabled());
    assert.ok(await root.getByRole('button',{name:/^Admin .*Administrator/}).isEnabled());
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.beacon').evaluate(el=>el.matches(':focus')),true);
    assert.equal((await writes()).length,0);
    await init();
    await choose();
    assert.ok(await root.locator('[value=sprout]').isChecked());
    await root.locator('[value=ember]').check();
    await select('movement','playful');
    await select('size','120');
    assert.equal(await root.evaluate(e=>e.scrollWidth<=e.clientWidth && e.getBoundingClientRect().bottom<=innerHeight),true);
    await shot('defaults');
    await click('Review');
    await click('Back');
    assert.equal(await root.locator('[value=ember]').isChecked(),true);
    await click('Review');
    assert.equal((await writes()).length,0);
    await page.evaluate(()=>{hostTest.hold=true;});
    await click('Apply');
    await page.getByText('Saving and checking…').waitFor();
    await page.keyboard.press('Escape');
    assert.equal(await root.isVisible(),true);
    await page.evaluate(()=>{hostTest.hold=false;hostTest.unlock();});
    await button('Undo').waitFor();
    const [write] = await writes();
    assert.deepEqual(write,{type:'lovelace/resources/update',resource_id:'tap',res_type:'module',
      url:previous.replace('guest:floaty','guest:floaty,/rooms/hall:ember')+'&look=/rooms/hall:admin:playful:120'});
    assert.equal(await page.evaluate(()=>hostTest.calls.some(c=>c.type==='config/auth/list')),false);
    await click('Undo');
    await page.getByText('Previous setup restored').waitFor();
    assert.equal((await writes())[1].url,previous);
    await click('Done');
    // The fixed footer used to hide every choice below the built-in one.
    // Check before clicking a box, since automation can scroll it into view.
    await page.evaluate(()=>hostTest.agents.pipelines.push(
      {id:'second',name:'Second',conversation_engine:'conversation.second'},
      {id:'third',name:'Third',conversation_engine:'conversation.third'}));
    await page.setViewportSize({width,height:Math.min(height,695)});
    await choose(true);
    await root.locator('[value=ember]').check();
    await select('movement','stay');
    await select('size','110');
    assert.equal(await root.locator('[name=policy]').inputValue(),'');
    await select('policy','only');
    const choices = root.getByRole('checkbox');
    assert.equal(await choices.count(),4);
    const visibleChoices = () => choices.evaluateAll(inputs=>inputs.map(input=>{
      const r=input.getBoundingClientRect();
      const main=input.closest('main').getBoundingClientRect();
      return r.top>=main.top && r.bottom<=main.bottom;
    }));
    assert.deepEqual(await visibleChoices(),[true,true,true,true]);
    assert.equal(await root.getByRole('checkbox',{checked:true}).count(),0);
    assert.equal((await writes()).length,2);
    assert.equal(await button('Review').isDisabled(),true);
    await root.getByRole('checkbox',{name:/^Other ·/}).check();
    await click('Review');
    await click('Back');
    assert.deepEqual(await visibleChoices(),[true,true,true,true]);
    assert.ok(await root.getByRole('checkbox',{name:/^Other ·/}).isChecked());
    await page.setViewportSize({width,height});
    await click('Review');
    await shot('review');
    await click('Apply');
    await button('Undo').waitFor();
    address = (await writes())[2].url;
    const user = 'a'.repeat(32);
    const tag = hash('tapling:v1:/rooms/hall:'+user);
    const permission = hash('tapling:assistant:v1:'+JSON.stringify(['other','conversation.other','Other']));
    assert.equal(address,previous+'&resident=/rooms/hall:'+tag+':ember:only-'+permission+'&look=/rooms/hall:'+tag+':stay:110');
    assert.equal(await page.evaluate(()=>hostTest.runs.length),0);
    await page.goto(origin+'/rooms/hall');
    await page.evaluate(nativeDashboard,'hui-sections-view');
    await page.evaluate(id => {
      lab.root.hass.user={ id,is_admin:false,is_owner:false };
      lab.view.index=0;
      lab.root.lovelace={urlPath:'rooms',editMode:false,current_view:0,config:{views:[{path:'hall'}]}};
      lab.root.hass.callWS=async r=>{lab.calls.push(r.type);return {pipelines:[
        {id:'other',conversation_engine:'conversation.other',name:'Other'},
        {id:'local',conversation_engine:'homeassistant',name:'Local'}]};};
    },user);
    const overlay = page.locator('taplin-view[data-overlay]');
    await overlay.locator('button.pet:not([data-restoring])').waitFor();
    if (actual) await button('Open text Assist with Ember').waitFor();
    await overlay.locator('.beacon').click();
    assert.equal(await button('Set up Taplin').count(),0);
    assert.equal(await page.locator('#pet-size').inputValue(),'110');
    await click('Pet and movement');
    assert.equal(await page.locator('input[value=stay]').isChecked(),true);
    await click('Cancel');
    await overlay.locator('button.pet').click();
    await page.locator('select#assistant:enabled').waitFor();
    assert.deepEqual(await page.locator('select#assistant option').evaluateAll(els=>els.map(e=>e.textContent).filter(t=>/Other|Local/.test(t))),['Other']);
    assert.equal(await page.evaluate(()=>lab.runs.length),0);
    console.log('PASS setup, review, undo and resident reload',width);
    address=previous;
    await init();
    await page.evaluate(()=>hostTest.enter(false));
    await page.locator('.beacon').click();
    assert.equal(await button('Set up Taplin').count(),0);
    await page.keyboard.press('Escape');
    await page.evaluate(()=>hostTest.enter(true));
    await choose();
    await click('Review');
    await page.evaluate(()=>{hostTest.items[1].url+='&v=changed';});
    await click('Apply');
    await page.getByText(/Nothing was overwritten/).waitFor();
    assert.equal((await writes()).length,0);
    await click('Close');
    await start();
    await page.getByText('Setup paused').waitFor();
    await click('Close');
    await init();
    await choose(true);
    await click('Review');
    await page.evaluate(()=>hostTest.enter(false));
    assert.equal(await root.count(),0);
    assert.equal((await writes()).length,0);
    if (width === 390) {
      await init();
      await page.evaluate(()=>hostTest.agents.pipelines.push(
        {id:'third',name:'Other',conversation_engine:'conversation.third'},
        {id:'mimic',name:'Other · other',conversation_engine:'conversation.mimic'},
        {id:'spaces',name:'Other  · other',conversation_engine:'conversation.spaces'},
        {id:'tab',name:'Other\t· other',conversation_engine:'conversation.tab'},
        {id:'newline',name:'Other\n· other',conversation_engine:'conversation.newline'}));
      await choose(true);
      await select('policy','only');
      const ambiguous = root.getByRole('checkbox',{name:/^Other · other ·/});
      // Control characters never reach the editor. Three eligible labels
      // collapse to the same visible text, while the third pipeline is safe.
      assert.equal(await root.getByRole('checkbox').count(),5);
      assert.deepEqual(await ambiguous.evaluateAll(boxes=>boxes.map(box=>box.disabled)),[true,true,true]);
      assert.ok(await button('Review').isDisabled());
      await root.getByRole('checkbox',{name:/Other · third/}).check();
      assert.ok(await button('Review').isEnabled());
      assert.equal((await writes()).length,0);
      await init();
      await page.evaluate(()=>hostTest.agents.pipelines.push({id:'third',name:'Other',conversation_engine:'conversation.third'}));
      await choose(true);
      await select('policy','only');
      await root.getByRole('checkbox',{name:/Other · third/}).check();
      await click('Review');
      assert.match(await root.innerText(), /Other · third/);
      await page.clock.install();
      await page.evaluate(()=>{hostTest.delay=true;});
      await click('Apply');
      await page.waitForFunction(()=>!!hostTest.finish);
      await page.clock.fastForward(16000);
      await page.getByText('Setup paused').waitFor();
      await page.evaluate(()=>hostTest.finish());
      assert.equal(await page.evaluate(()=>hostTest.calls.at(-1).type),'lovelace/dashboards/list');
      assert.equal((await writes()).length,0);
      await click('Close');
      await init();
      await page.evaluate(()=>{hostTest.items.push({...hostTest.items[1],id:'duplicate'});});
      await start();
      await page.getByText('Setup paused').waitFor();
      assert.equal((await writes()).length,0);
      console.log('PASS duplicate agents, delayed preflight, duplicate module');
    }
    await init();
    await choose();
    await click('Review');
    await page.evaluate(()=>{hostTest.lost=true;});
    await click('Apply');
    await page.getByText('Check the saved setup').waitFor();
    assert.equal(await root.getByText(/PRIVATE DETAIL/).count(),0);
    assert.equal((await writes()).length,1);
    console.log('PASS changed resource, role loss, ambiguous write, no replay',width);
    await page.goto(origin+'/rooms/hall');
    await page.evaluate(nativeDashboard,'hui-masonry-view');
    await page.evaluate(() => {
      const C=customElements.get('taplin-card');
      const editor=C.getConfigElement();
      lab.editor=editor;
      const config={type:'custom:taplin-card',...C.getStubConfig(), grid_options:{columns:8,rows:4}};
      editor.setConfig(config);
      editor.addEventListener('config-changed',e=>{lab.edited=e.detail.config;editor.setConfig(lab.edited);});
      lab.grid.replaceChildren(editor);
      lab.view.index=0;
      lab.root.hass.user={id:'user',is_admin:false,is_owner:false};
      lab.root.lovelace={urlPath:'rooms',editMode:false,current_view:0,config:{views:[{path:'hall'}]}};
    });
    assert.ok(await page.locator('[value=sprout]').isChecked());
    await page.locator('[value=bubble]').check();
    await select('size','120');
    await select('movement','stay');
    await page.getByRole('slider').press('ArrowRight');
    await shot('editor');
    assert.deepEqual(await page.evaluate(()=>lab.edited),{type:'custom:taplin-card',pet:'bubble',movement:'stay',size:120,height:181,grid_options:{columns:8,rows:4}});
    await page.evaluate(()=>{
      const card=lab.card=document.createElement('taplin-card');
      card.setConfig(lab.edited);
      card.hass=lab.root.hass;
      lab.grid.replaceChildren(card);
    });
    const pet=page.locator('taplin-card button.pet');
    await pet.waitFor();
    if (actual) await button('Open text Assist with Bubble').waitFor();
    assert.equal(Math.round((await pet.boundingBox()).height),181);
    await page.evaluate(()=>{lab.root.lovelace.editMode=true;});
    await pet.waitFor({state:'detached'});
    await page.evaluate(()=>{lab.root.lovelace.editMode=false;});
    await pet.waitFor();
    await page.evaluate(()=>{lab.grid.style.display='none';});
    await pet.waitFor({state:'detached'});
    assert.equal(await page.evaluate(()=>lab.listeners.size),0);
    await page.evaluate(()=>{lab.grid.style.display='grid';});
    await pet.waitFor();
    await page.evaluate(()=>{
      lab.root.lovelace.config.views[0].path='guest';
      history.replaceState({},'', '/rooms/guest');
      lab.card.hass=lab.root.hass;
    });
    await pet.waitFor();
    // The foreground watchdog can replace the old button before the next poll.
    assert.ok(await pet.evaluate(button => {
      window.dispatchEvent(new Event('pagehide'));
      return !button.isConnected;
    }));
    await pet.waitFor();
    await page.evaluate(()=>{lab.card.preview=true;});
    assert.equal(await pet.count(),0);
    await page.evaluate(()=>{lab.card.preview=false;lab.card.remove();});
    assert.deepEqual(await page.evaluate(()=>[lab.listeners.size,lab.runs.length]),[0,0]);
    await page.evaluate(()=>{
      const host=document.createElement('hui-card-element-editor');
      host.sectionConfig={type:'grid'};
      host.attachShadow({mode:'open'});
      const editor=customElements.get('taplin-card').getConfigElement();
      editor.setConfig({type:'custom:taplin-card',grid_options:{columns:8,rows:4}});
      editor.addEventListener('config-changed',e=>{lab.edited=e.detail.config;});
      host.shadowRoot.append(editor);
      lab.grid.append(host);
    });
    await page.getByText(/8 columns · 4 rows/).waitFor();
    assert.equal(await page.getByRole('slider').count(),0);
    await page.locator('[value=ember]').check();
    assert.deepEqual(await page.evaluate(()=>lab.edited),{type:'custom:taplin-card',pet:'ember',movement:'wander',grid_options:{columns:8,rows:4}});
    await shot('grid');
    await page.evaluate(()=>{
      const section=document.createElement('hui-sections-view');
      section.style.cssText='display:block;height:184px';
      lab.grid.replaceWith(section);
      lab.card.setConfig({type:'custom:taplin-card',height:480});
      lab.card.editMode=true;
      section.append(lab.card);
    });
    assert.equal((await page.locator('taplin-card .stage').boundingBox()).height,184);
    assert.deepEqual(issues,[]);
    console.log('PASS editor, grid, resizing, edit, preview, detach',width);
  } finally { await context.close(); }
}
module.exports = { registry, runSetup: () => matrix(exercise) };
if (require.main === module) matrix(exercise).catch(e=>{console.error(e);process.exitCode=1;});
