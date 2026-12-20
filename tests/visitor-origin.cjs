// Both addresses are synthetic. Reuse only the temporary profile created by
// this test, so a browser restart cannot inherit a real account or pet.
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {readFileSync,mkdtempSync,rmSync} = require('node:fs');
const {tmpdir} = require('node:os');
const {join} = require('node:path');
const {execFileSync} = require('node:child_process');
const {chromium,webkit} = require('./offline.cjs');
const {nativeDashboard} = require('./overlay.cjs');
const bytes = execFileSync('python3',['-IB','scripts/panel_candidate.py']);
const first = 'http://127.0.0.1:8123', second = 'http://127.0.0.1:8124';
console.log('Visitor candidate',createHash('sha256').update(bytes).digest('hex'));

async function exercise(engine) {
  const directory = mkdtempSync(join(tmpdir(),'taplin-visit-'));
  const errors = [], downloads = [];
  let context, page;
  async function start() {
    context = await engine.launchPersistentContext(directory,{
      executablePath:process.env[engine.name().toUpperCase()+'_EXECUTABLE'],
      args:engine===chromium?['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']:[],
      offline:true,serviceWorkers:'block',hasTouch:true,
      viewport:{width:390,height:844},reducedMotion:'reduce'});
    await context.route('**/*',route=>{
      const url = new URL(route.request().url());
      if ([first,second].includes(url.origin) && route.request().method()==='GET') {
        if (/^\/rooms\/(one|two|0)$/.test(url.pathname)) return route.fulfill({contentType:'text/html',
          body:'<!doctype html><body><script type=module src="/assets/taplin.js?float=/rooms/one:ember,/rooms/two:bubble"></script>'});
        if (url.pathname==='/assets/taplin.js') return route.fulfill({contentType:'text/javascript',body:bytes});
        const file = /^\/assets\/([a-z-]+-[a-f0-9]{12}\.(webp|png))$/.exec(url.pathname);
        if (file) {
          downloads.push(file[1]);
          return route.fulfill({contentType:'image/'+file[2],body:readFileSync('dist/'+file[1])});
        }
      }
      errors.push('unexpected request');
      return route.abort();
    });
    page = await context.newPage();
    page.setDefaultTimeout(6000);
    page.on('pageerror',e=>errors.push(e.name));
    await page.addInitScript(()=>{
      window.resizeWarnings = 0;
      window.addEventListener('error',e=>{
        if (/ResizeObserver/i.test(e.message)) resizeWarnings++;
      });
    });
    page.on('console',message=>{
      if (/ResizeObserver/i.test(message.text())) errors.push('resize warning');
    });
    await page.clock.setFixedTime(new Date(2026,11,17,12));
  }
  try {
    await start();
    const button = name=>page.getByRole('button',{name,exact:true});
    const tap = name=>button(name).tap();
    const loaded = name=>button('Open text Assist with '+name).waitFor();
    const mount = async (origin,tab,name,user='a')=>{
      await page.goto(origin+'/rooms/'+tab);
      await page.evaluate(nativeDashboard,'hui-panel-view');
      await page.evaluate(([tab,user])=>{
        lab.root.hass.user={id:user.repeat(32),is_admin:true,is_owner:false,is_active:true};
        lab.view.index=tab==='two'?1:0;
        lab.root.lovelace={urlPath:'rooms',current_view:lab.view.index,editMode:false,
          config:{views:['one','two'].map(path=>({path,type:'panel',cards:[{type:'glance'}]}))}};
        lab.app=document.body.appendChild(document.createElement('home-assistant'));
        lab.app.hass=lab.root.hass;
      },[tab,user]);
      await loaded(name);
      await page.locator('button.pet canvas').first().waitFor();
      assert.equal(await page.locator('taplin-view[data-overlay]').count(),1);
      await page.locator('.beacon').tap({trial:true});
      assert.deepEqual(await page.evaluate(()=>lab.runs),[]);
    };
    const resized = async (width,height)=>{
      await page.setViewportSize({width,height});
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
      assert.equal(await page.evaluate(()=>window.resizeWarnings),0);
      await page.locator('.beacon').tap({trial:true});
      await page.locator('button.pet').tap({trial:true});
    };
    const picker = async hasSanta=>{
      await page.locator('.beacon').tap();
      await tap('Pet and movement');
      await button('Special guest').waitFor();
      assert.equal(await button('Pocket Santa Manage visit').isVisible(),hasSanta);
      await tap('Special guest');
    };
    await mount(first,'one','Ember');
    await picker(false);
    await tap('Invite Pocket Santa');
    await loaded('Pocket Santa');
    await mount(first,'one','Pocket Santa');
    await mount(first,'0','Pocket Santa');
    await mount(first,'two','Bubble');
    await picker(true);
    await button('Use on this view').waitFor();
    await mount(second,'one','Ember');
    await picker(false);
    await button('Invite Pocket Santa').waitFor();
    await mount(first,'one','Pocket Santa');
    await picker(true);
    await button('Return to regular pet').waitFor();
    await mount(first,'one','Ember','c');
    await picker(false);
    await button('Invite Pocket Santa').waitFor();
    await mount(first,'one','Pocket Santa');
    // A different visitor at the other address must never replace the
    // original invitation. Close the browser away and reopen it at home.
    await mount(second,'one','Ember');
    await page.locator('.beacon').tap();
    await tap('Pet and movement');
    await page.locator('.browse').tap();
    await tap('Bella');
    await tap('Invite to stay');
    await loaded('Bella');
    await context.close();
    await start();
    downloads.length=0;
    for (let round=0; round<6; round++) {
      await mount(first,'one','Pocket Santa');
      await resized(1180,820);
      await mount(second,'one','Bella');
      await resized(820,1180);
      await mount(first,'0','Pocket Santa');
      await resized(390,844);
    }
    assert.deepEqual(downloads,[]);
    // Ending the visit is different from leaving the network.
    await page.locator('.beacon').tap();
    await tap('Pet and movement');
    await tap('Pocket Santa Manage visit');
    await tap('End visit');
    await tap('End visit');
    await loaded('Ember');
    await mount(second,'one','Bella');
    await mount(first,'one','Ember');
    assert.deepEqual(errors,[]);
    console.log('PASS',engine.name(),'visitor reload, alias, account, return, browser restart, six round trips, independent guests and explicit end');
  } finally {
    try { await context?.close(); }
    finally { rmSync(directory,{recursive:true,force:true}); }
  }
}

(async()=>{for (const engine of [webkit,chromium]) await exercise(engine);})()
  .catch(error=>{console.error(error);process.exitCode=1;});
