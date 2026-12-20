// Empty custom view, synthetic registry, isolated native tabs. No HA host.
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {matrix, moduleBytes} = require('./offline.cjs');
const {fixture} = require('./adoption.cjs');
const {setup} = require('./host.cjs');
const {registry} = require('./setup.cjs');
const {nativeDashboard} = require('./overlay.cjs');
const origin = 'http://127.0.0.1';
const previous = '/assets/taplin.js?sidebar=1&float=/rooms/hall:sprout&v=a%2Bb';
const hash = id => createHash('sha256').update('tapling:v1:/rooms/hall:'+id.repeat(32)).digest('hex');
const actual = process.argv.includes('--companions');

async function exercise(browser,width,height,theme,reduced) {
  const {context,issues} = await fixture(browser,width,height,theme,reduced);
  let address = previous;
  try {
    await context.route(origin+'/assets/taplin.js?**', r=>r.fulfill({contentType:'text/javascript',body:moduleBytes}));
    for (const path of ['/start/test','/rooms/hall','/rooms/hall?taplin=1']) await context.route(origin+path,r=>r.fulfill({
      contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width"><body><script type="module" src="'+address+'"></script>'
    }));
    const page=await context.newPage();
    const button = name=>page.getByRole('button',{name});
    const click = name=>page.getByRole('button',{name,exact:true}).tap();
    const shot = async name=>{
      if (process.argv.includes('--capture') && browser.browserType().name()==='webkit') {
        const path='test-results/welcome';
        require('node:fs').mkdirSync(path,{recursive:true});
        await page.screenshot({path:path+'/'+name+'-'+width+'.png'});
      }
    };
    const landing=page.locator('.welcome');
    const wizard=page.getByRole('dialog',{name:'Set up Taplin'});
    const writes=()=>page.evaluate(()=>hostTest.calls.filter(c=>c.type.endsWith('/update')));
    const enter = async()=>{
      await page.goto(origin+'/start/test');
      await page.evaluate(setup,'floating');
      await page.evaluate(registry,address);
      await page.evaluate(dark=>{
        const f=hostTest;
        f.hass.themes={darkMode:dark};
        document.body.style.background = dark ? '#101720' : '#f1f4f8';
        document.body.style.color=dark?'#f5f7ff':'#152b49';
        document.body.style.padding='0 8px 8px';
        document.body.style.margin='0';
        const bar = document.createElement('div');
        bar.innerHTML='<span>☰</span><strong>Floating</strong><span>Card</span><span style="margin-left:auto">⋮</span>';
        bar.style.cssText='display:flex;align-items:center;gap:24px;height:56px;padding:0 14px;color:inherit';
        bar.querySelector('strong').style.cssText='line-height:52px;border-bottom:2px solid';
        document.body.prepend(bar);
        f.view.hass=f.hass;
        f.view.cards=[];
        f.view.badges=[];
        f.config.taplin={placement:'floating',conversation:'full',assistant_picker:'all',pet_catalogue:true};
        f.view.setConfig(f.config);
        const [a,owner,admin]=f.users;
        owner.group_ids=[];owner.is_admin=true;
        admin.name='Wall tablet';
        f.users.push({...a,id:'e'.repeat(32),name:'Robin'}, {...a,id:'f'.repeat(32),name:'Service',system_generated:true});
        f.tabs.views[0].visible=[a,owner,admin].map(u=>({user:u.id}));
        f.view.lovelace=f.dashboard;
      },theme==='dark');
      await landing.waitFor();
      await page.locator('button.pet:not([data-restoring])').waitFor();
    };
    const accounts = async()=>{
      await button(/^Start setup/).tap();
      await wizard.locator('[name=dashboard]').selectOption('rooms');
      await click('Continue');await click('Choose an account');
      await button(/^Wall tablet/).waitFor();
    };
    await enter();
    await page.waitForTimeout(350);
    await shot('welcome');
    assert.equal(await page.evaluate(()=>hostTest.calls.length),0);
    assert.match(await page.locator('button.pet').evaluate(b=>getComputedStyle(b,'::before').content), /Tap to chat/);
    const chat=page.getByRole('dialog',{name:'Text Assist'});
    await page.locator('button.pet').tap();
    await chat.waitFor();
    await page.keyboard.press('Escape');await chat.waitFor({state:'detached'});
    await page.locator('button.pet').press('Enter');
    await chat.waitFor();
    await chat.getByRole('button',{name:'Close',exact:true}).click();
    await chat.waitFor({state:'detached'});
    assert.equal(await page.evaluate(()=>hostTest.runs.length),0);
    assert.equal(await landing.evaluate(el=>el.scrollWidth<=el.clientWidth && el.scrollHeight<=el.clientHeight+1),true);
    const launcher=page.locator('taplin-launcher');
    const stage=await launcher.boundingBox();
    const actions=await landing.locator('.actions').boundingBox();
    assert.ok(actions.y+actions.height <= stage.y);
    await button(/^Start setup/).tap({trial:true});await button('Hide guide').tap({trial:true});
    if (width===320) {
      await page.setViewportSize({width,height:568});
      await page.waitForTimeout(250);
      assert.ok(await landing.evaluate(el=>el.scrollHeight<=el.clientHeight+1));
      await button(/^Start setup/).tap({trial:true});
      await button('Hide guide').tap({trial:true});
      await page.setViewportSize({width,height});
      await page.waitForTimeout(250);
    }
    if (width===390) {
      await page.setViewportSize({width:844,height:390});
      await page.waitForTimeout(250);
      assert.ok(await landing.evaluate(el=>el.scrollWidth<=el.clientWidth && el.scrollHeight<=el.clientHeight+1));
      await button(/^Start setup/).tap({trial:true});
      await page.locator('button.pet').tap({trial:true});
      await page.setViewportSize({width,height});
      await page.waitForTimeout(250);
    }
    assert.equal(await page.locator('.beacon .guide-tip').isVisible(),true);
    assert.equal(await page.locator('.guide-tip svg').evaluate(el=>getComputedStyle(el).animationName),
      reduced?'none':'point-to-paw');
    await page.locator('.beacon').tap();
    await click('Close settings');
    await click('Hide guide');
    assert.equal(await landing.count(),0);
    assert.ok((await launcher.boundingBox()).height>stage.height);
    await page.locator('.beacon').tap();await click('Hide pet');
    await page.locator('.beacon').tap();
    assert.equal(await button('Show guide').count(),0);
    await click('Show pet');
    await page.locator('.beacon').tap();
    await page.getByRole('dialog').getByRole('button',{name:'Show guide'}).tap();
    await landing.waitFor();
    await page.evaluate(()=>{hostTest.view.editMode=true;});
    assert.equal(await landing.count(),0);
    await page.evaluate(()=>{hostTest.view.editMode=false;hostTest.view.cards=[document.createElement('button')];});
    assert.equal(await landing.count(),0);
    await page.evaluate(()=>{hostTest.view.cards=[];hostTest.enter(false);});
    await landing.waitFor();
    assert.equal(await button(/^Start setup/).count(),0);
    await page.evaluate(()=>hostTest.enter(true));
    await enter();
    await accounts();
    assert.ok(await button(/^Robin .*Hidden on this tab/).isDisabled());
    assert.ok(await button(/^Off .*Account disabled/).isDisabled());
    assert.ok(await button(/^Owner .*Owner/).isEnabled());
    assert.equal(await button(/^Service/).count(),0);
    await shot('accounts');
    await button(/^Wall tablet/).tap();
    assert.equal(await wizard.locator('[name=policy]').count(),0);
    await wizard.locator('[value=ember]').check();
    await wizard.locator('[name=size]').selectOption('120');
    await click('Review');await shot('review');
    assert.equal((await writes()).length,0);
    await click('Apply');await button('Undo').waitFor();
    const saved=(await writes())[0].url;
    assert.equal(saved,previous+'&admin_pet=/rooms/hall:'+hash('c')+':ember&look=/rooms/hall:admin-'+hash('c')+':wander:120');
    assert.equal(await page.evaluate(()=>hostTest.calls.some(x=>x.type==='assist_pipeline/pipeline/list')),false);
    await click('Undo');await click('Done');
    assert.equal((await writes())[1].url,previous);
    await accounts();await button(/^Wall tablet/).tap();await click('Review');
    await page.evaluate(()=>{hostTest.users[2].group_ids=['system-users'];});
    await click('Apply');await wizard.getByText(/Nothing was overwritten/).waitFor();
    assert.equal((await writes()).length,2);
    assert.equal(await page.evaluate(()=>hostTest.runs.length),0);
    console.log('PASS landing, account availability, role change, review and undo',width);

    // Position the saved paw at the normal lower-right arrival point.
    await enter();
    const pawKey='tapling:paw:v1:'+JSON.stringify(['ha','f'.repeat(32),'/start/','test']);
    const savedPaw=JSON.stringify({x:1-50/(width-88),y:1-40/(height-130)});
    await page.evaluate(([key,value])=>localStorage.setItem(key,value),[pawKey,savedPaw]);
    await enter();
    const separate = async()=>{
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
      const a=await page.locator('.beacon').boundingBox(),b=await page.locator('button.pet').boundingBox();
      assert.ok(a.x>b.x+b.width || b.x>a.x+a.width || a.y>b.y+b.height || b.y>a.y+a.height);
      assert.equal(await page.evaluate(key=>localStorage.getItem(key),pawKey),savedPaw);
    };
    await separate();await click('Hide guide');await separate();
    await click('Show guide');await separate();
    if(width===320) for (const dir of ['rtl','ltr']) for (const x of [0,1]) {
      await page.evaluate(([key,x])=>localStorage.setItem(key,JSON.stringify({x,y:0})),[pawKey,x]);
      await enter();
      await page.evaluate(dir=>document.documentElement.dir=dir,dir);
      await click('Hide guide');
      const back=await button('Show guide').boundingBox(),paw=await page.locator('.beacon').boundingBox();
      assert.ok(back.x>=paw.x+paw.width || paw.x>=back.x+back.width);
      await click('Show guide');
    }
    await page.evaluate(key=>localStorage.removeItem(key),pawKey);
    console.log('PASS saved paw and pet remain separate on both transitions',width);

    address=saved;
    await enter();await accounts();await button(/^Wall tablet/).tap();
    await click('Remove from this view');
    await wizard.getByText(/restores the administrator group pet/).waitFor();
    await click('Remove');await button('Undo').waitFor();
    const removed=(await writes())[0].url;
    assert.equal(removed,previous);
    const pet=page.locator('taplin-view[data-overlay] button.pet');
    const native = async (url, name, suffix='')=>{
      address=url;
      await page.goto(origin+'/rooms/hall'+suffix);
      await page.evaluate(nativeDashboard,'hui-sections-view');
      await page.evaluate(()=>{
        lab.view.index=0;
        lab.root.lovelace={urlPath:'rooms',editMode:false,current_view:0,config:{views:[{path:'hall'}]}};
        lab.sign=(id,admin)=>{lab.root.hass.user={id:id.repeat(32),is_admin:admin,is_owner:false};
          window.dispatchEvent(new Event('resize'));};
        lab.sign('c',true);
      });
      await pet.waitFor();
      if (actual) await button('Open text Assist with '+name).waitFor();
    };
    await native(removed,'Sprout');
    await native(saved,'Ember','?taplin=1');
    await native(saved,'Ember');
    assert.equal(await landing.count(),0);
    await page.locator('.beacon').tap();
    assert.equal(await page.locator('#pet-size').inputValue(),'120');
    await click('Close settings');
    await page.evaluate(()=>lab.sign('c',false));
    await pet.waitFor({state:'detached'});
    await page.evaluate(()=>lab.sign('b',true));
    await pet.waitFor();
    if (actual) await button('Open text Assist with Sprout').waitFor();
    assert.equal(await page.evaluate(()=>lab.runs.length),0);
    // The account rule alone must not opt in any other admin or a demoted account.
    const personal=saved.replace('&float=/rooms/hall:sprout','');
    await native(personal,'Ember');
    await page.evaluate(()=>lab.sign('b',true));
    await pet.waitFor({state:'detached'});
    await page.evaluate(()=>lab.sign('c',false));
    await page.waitForTimeout(600);
    assert.equal(await pet.count(),0);
    // Role-specific settings cannot leak across account transitions.
    await native(personal+'&resident=/rooms/hall:'+hash('c')+':bubble','Ember');
    const choices = async expected=>{
      await pet.tap();await page.locator('select#assistant:enabled').waitFor();
      assert.equal(await page.locator('select#assistant option').count(),expected+1);
      await chat.getByRole('button',{name:'Close',exact:true}).tap();
    };
    await choices(2);
    await page.evaluate(()=>lab.sign('c',false));
    if (actual) await button('Open text Assist with Bubble').waitFor();
    else await page.waitForTimeout(600);
    await choices(1);
    assert.equal(await page.evaluate(()=>lab.runs.length),0);
    assert.deepEqual(issues,[]);
    console.log('PASS personal administrator priority, removal, group fallback and demotion',width);
  } finally { await context.close(); }
}
matrix(exercise).catch(e=>{ console.error(e); process.exitCode=1; });
