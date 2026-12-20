// Installed module with a synthetic, read-only host. All routes are fulfilled locally.
const assert = require('node:assert/strict');
const { mkdirSync } = require('node:fs');
const { matrix } = require('./offline.cjs');
const { fixture } = require('./adoption.cjs');
const real = process.argv.includes('--companions');
const capture = process.argv.includes('--capture');
const shots = 'test-results/onboarding';
if (capture) mkdirSync(shots, {recursive:true,mode:0o700});

async function exercise(browser,width,height,theme,reduced) {
  const { context, openPage, issues, server, loads } = await fixture(browser,width,height,theme,reduced);
  try {
    const { page, action, mount, picker } = await openPage();
    const shot = async name => {
      if (capture && browser.browserType().name()==='webkit') {
        await page.screenshot({path:shots+'/'+name+'-'+width+'.png'});
      }
    };
    const layout = width===736 ? 'card' : 'floating';
    await mount(layout);
    await page.evaluate(()=>{
      const f=hostTest;
      f.config.taplin.conversation='full';
      f.config.taplin.assistant_picker='built_in';
      f.view.setConfig(f.config);
      f.reg=[{id:'one',type:'module',url:'/assets/taplin.js'}];
      f.pipelines=[{id:'local',conversation_engine:'homeassistant',name:'SECRET'}];
      f.login=admin=>{
        f.view.hass=f.hass={connected:true,connection:f.connection,user:{id:admin?'admin':'resident',is_admin:admin,is_owner:false},
          async callWS(req) {
            f.calls.push(req.type);
            if(f.fail)throw Error('SECRET');
            if (req.type==='lovelace/resources') {
              if(f.delay) await new Promise(resolve=>{f.release=resolve;});
              return f.reg;
            }
            if(req.type==='assist_pipeline/pipeline/list')return {pipelines:f.pipelines};
            throw Error('Unexpected command');
          }};
      };
      f.login(false);
    });
    const quick = action('Quick start');
    const check = action('Check installation');
    const guide = page.getByRole('dialog',{name:/Welcome to Taplin|Installation check/});
    const open = async () => { await page.locator('.beacon').tap(); await quick.tap(); };
    const read = () => page.evaluate(()=>[hostTest.calls,hostTest.runs.length,localStorage.length]);
    const ready = () => guide.getByText(/checks passed/).waitFor();
    assert.equal(await page.getByRole('dialog').count(),0);
    await open();
    assert.equal(await check.count(),0);
    await action('Choose a pet').tap();
    await picker.waitFor();
    await action('Cancel').tap();
    assert.deepEqual(await read(),[[],0,0]);
    assert.deepEqual(loads,[]);
    await page.evaluate(()=>hostTest.login(true));
    await open();
    assert.deepEqual(await read(),[[],0,0]);
    await shot('guide');
    assert.equal(await guide.evaluate(el=>el.scrollWidth<=el.clientWidth&&el.getBoundingClientRect().bottom<=innerHeight),true);
    await check.tap();
    await ready();
    assert.match(await guide.innerText(),real?/5 of 5 checks passed/:/2 of 5 checks passed/);
    assert.equal(await guide.locator('[data-result=issue]').count(),real?0:3);
    assert.equal(loads.length,3);
    assert.deepEqual(await read(),[['lovelace/resources','assist_pipeline/pipeline/list'],0,0]);
    assert.doesNotMatch(await guide.innerText(),/SECRET|\/assets|admin\b/i);
    await shot('checks');
    await page.evaluate(()=>{
      hostTest.reg.push({...hostTest.reg[0],id:'two'});
      hostTest.pipelines[0].conversation_engine='conversation.external';
    });
    server.fault='missing';
    await action('Check again').click();
    await ready();
    assert.match(await guide.innerText(),/0 of 5/);
    assert.match(await guide.innerText(),/single local/);
    assert.match(await guide.innerText(),/No built-in/);
    assert.doesNotMatch(await guide.innerText(),/SECRET/);
    if(width===736) {
      await page.setViewportSize({width,height:320});
      const scroll=guide.getByRole('main',{name:'Installation check'});
      await scroll.focus();
      assert.ok(await scroll.evaluate(el=>el.scrollHeight>el.clientHeight));
      await page.keyboard.press('End');
      await page.waitForFunction(el=>el.scrollHeight-el.clientHeight-el.scrollTop<2,await scroll.elementHandle());
      const last=await guide.locator('dd').last().boundingBox();
      const region=await scroll.boundingBox();
      assert.ok(last.y>=region.y && last.y+last.height<=region.y+region.height+1);
    }
    await page.keyboard.press('Escape');
    await check.waitFor();
    await page.keyboard.press('Escape');
    assert.equal(await quick.evaluate(el=>el.matches(':focus')),true);
    await page.keyboard.press('Escape');
    assert.equal(await page.getByRole('dialog').count(),0);
    console.log('PASS first visit, resident guide, picker, checks, retry and focus',width);
    if(width===390) {
      await page.evaluate(()=>{hostTest.delay=true;});
      await open();
      await check.tap();
      await page.waitForFunction(()=>!!hostTest.release);
      await page.evaluate(()=>{hostTest.login(false);hostTest.release();});
      assert.equal(await guide.count(),0);
      await open();
      assert.equal(await check.count(),0);
      await action('Back').click();
      await action('Close settings').click();
      await page.evaluate(()=>{
        const f=hostTest;
        f.config.taplin.pet_catalogue=false;
        f.view.setConfig(f.config);
        f.delay=false;f.fail=true;
        f.login(true);
      });
      const before=loads.length;
      await open();
      await check.tap();
      await ready();
      assert.match(await guide.innerText(),/0 of 2/);
      assert.doesNotMatch(await guide.innerText(),/SECRET/);
      assert.equal(loads.length,before);
      await page.evaluate(()=>{hostTest.fail=false;hostTest.reg.length=1;hostTest.reg[0].url+='?v=stale';});
      await action('Check again').tap();
      await ready();
      assert.match(await guide.innerText(),/Reload Home Assistant/);
      await page.evaluate(()=>{hostTest.reg[0].url='/local/new/taplin.js';});
      await action('Check again').tap();
      await ready();
      assert.match(await guide.innerText(),/Reload Home Assistant/);
      await page.clock.install();
      await page.evaluate(()=>{hostTest.delay=true;hostTest.release=null;});
      await action('Check again').tap();
      await page.waitForFunction(()=>!!hostTest.release);
      await action('Back').tap();
      await page.evaluate(()=>{hostTest.release();hostTest.release=null;});
      await check.tap();
      await page.waitForFunction(()=>!!hostTest.release);
      await page.clock.fastForward(19000);
      await ready();
      assert.match(await guide.innerText(),/Timed out/);
      await page.evaluate(()=>{
        hostTest.delay=false;
        hostTest.reg[0].url='/assets/taplin.js';
        hostTest.pipelines[0].conversation_engine='homeassistant';
      });
      await action('Check again').tap();
      await ready();
      await page.evaluate(()=>hostTest.release());
      assert.match(await guide.innerText(),/2 of 2/);
      await page.evaluate(()=>{hostTest.view.remove();});
      assert.equal(await page.getByRole('dialog').count(),0);
      console.log('PASS interrupted check, role loss, catalogue off, denied and stale resource');
    }
    const [calls,runs,writes]=await read();
    assert.ok(calls.every(type=>['lovelace/resources','assist_pipeline/pipeline/list'].includes(type)));
    assert.deepEqual([runs,writes],[0,0]);
    assert.deepEqual(issues,[]);
  } finally { await context.close(); }
}
matrix(exercise).catch(error=>{console.error(error);process.exitCode=1;});
