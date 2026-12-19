// Test the delivered module in isolated offline browsers. No HA or Codex sign-in.
const { matrix, moduleBytes } = require('./offline.cjs');
const { setup } = require('./host.cjs');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const origin = 'http://127.0.0.1';
const bundled = process.argv.includes('--custom');
const moduleSource = bundled ? fs.readFileSync(JSON.parse(require('node:child_process')
  .execFileSync('python3',['-I','-B','scripts/custom_candidate.py'])).module) : moduleBytes;
const friends = ['Bella','AetherWing','AetherCore','AetherMite','Aetherbite','Calian','Scarlet'];

async function exercise(browser, width, height, colorScheme, reduced, scenario, source = moduleSource) {
  const context = await browser.newContext({offline:true,serviceWorkers:'block',hasTouch:true,
    viewport:{width,height},colorScheme,reducedMotion:reduced?'reduce':'no-preference'});
  context.setDefaultTimeout(6500);
  const errors = [], sheets = [], thumbnails = [];
  let fail = '', release;
  await context.route('**/*',async route => {
    const req = route.request(), url = new URL(req.url());
    if (url.origin===origin && req.method()==='GET') {
      if (/^\/taplin\/(test|other)$/.test(url.pathname)) return route.fulfill({contentType:'text/html',
        body:'<!doctype html><meta name="viewport" content="width=device-width"><body><script type="module" src="/assets/taplin.js"></script></body>'});
      if (url.pathname==='/assets/taplin.js') return route.fulfill({contentType:'text/javascript',body:source});
      if (!bundled && /^\/assets\/[a-z-]+-[a-f0-9]{12}\.(webp|png)$/.test(url.pathname)) {
        const headers=await req.allHeaders();
        if (headers.referer || headers.cookie || headers.authorization) errors.push('metadata');
        const file=path.basename(url.pathname);
        const body=fs.readFileSync('dist/'+file);
        if (file.endsWith('.png')) { thumbnails.push(file); return route.fulfill({contentType:'image/png',body}); }
        sheets.push(file);
        if (fail==='missing') return route.fulfill({status:404});
        if (fail==='corrupt') body[120] ^= 1;
        if (fail==='hold' || (fail==='default' && file.startsWith('ember-')))
          await new Promise(resolve=>{ release=resolve; });
        return route.fulfill({contentType:'image/webp',body});
      }
    }
    errors.push('unexpected request');return route.abort();
  });
  await context.addCookies([{url:origin,name:'synthetic',value:'omit'}]);
  async function open(view='test', user='one', catalogue=true) {
    const page=await context.newPage();
    page.on('pageerror',e=>{
      if (fail && e.message.includes('access control checks')) return;
      errors.push(e.name);
    });
    const mount=async beforeSetup=>{
      await page.goto(origin+'/taplin/'+view);
      if (beforeSetup) await page.evaluate(beforeSetup);
      await page.evaluate(setup,view==='other'?'card':'floating');
      await page.evaluate(({view,user,catalogue})=>{
        const h=hostTest;
        if (view==='other') {
          h.view.remove();
          h.view.bindCard(()=>true,{pet:'ember',size:100,movement:'stay'});
          document.body.append(h.view);
        }
        h.config.path=view;
        h.config.taplin.pet_catalogue=catalogue;
        h.view.setConfig(h.config);
        h.identity(user);
        h.view.lovelace=h.dashboard;
      },{view,user,catalogue});
      await page.locator('.beacon').waitFor();
    };
    const button=name=>page.getByRole('button',{name,exact:true});
    const tap=async name=>button(name).tap();
    const picker=async()=>{
      await page.locator('.beacon').tap();await tap('Pet and movement');
      await page.locator(catalogue?'dialog.visiting':'dialog.host').waitFor();
    };
    const gallery=async()=>{await picker();await page.locator('.browse').tap();};
    const loaded=name=>button('Open text Assist with '+name).waitFor();
    const close=()=>page.locator('dialog.visiting').waitFor({state:'detached'});
    await mount();
    return {page,mount,tap,picker,gallery,button,loaded,close};
  }
  try {
    if (scenario) {
      await scenario({open,context,bundled,sheets,thumbnails,failWith:value=>{fail=value;},held:()=>release});
      assert.deepEqual(errors,[]);
      return;
    }
    const a=await open();
    const {page,tap,button,gallery,picker,mount,loaded}=a;
    const capture=async label=>{
      if(!process.argv.includes('--capture'))return;
      fs.mkdirSync('test-results/catalogue',{recursive:true,mode:0o700});
      await page.screenshot({path:'test-results/catalogue/'+browser.browserType().name()+'-'+width+'-'+label+'.png'});
    };
    await gallery();
    assert.equal(sheets.length,0);
    const images=page.locator('.visitor-grid canvas');
    assert.equal(await images.count(),friends.length);
    assert.equal(await page.locator('.visitor-grid button').count(),friends.length);
    for (const name of friends) assert.equal(await button(name).count(),1);
    for (let i=0;i<35&&!await images.evaluateAll(xs=>xs.every(x=>x.width>0));i++) await page.waitForTimeout(60);
    assert.ok(await images.evaluateAll(xs=>xs.every(x=>x.width>0)));
    const fit=async()=>assert.deepEqual(await page.locator('dialog.visitor-open').evaluate(d=>
      [d.scrollWidth-d.clientWidth,d.scrollHeight-d.clientHeight]),[0,0]);
    assert.ok(await images.evaluateAll(xs=>xs.every(x=>x.getContext('2d').getImageData(0,0,x.width,x.height).data.some(n=>n>32))));
    await capture('gallery');await fit();
    if (width===390) for(const pet of friends){
      await tap(pet);
      await button('Invite to stay').waitFor();
      await tap('Say hello');await tap('Back');
    }
    await tap('Bella');await button('Invite to stay').waitFor();await capture('friend-preview');await fit();
    await tap('Maybe later');
    await page.locator('.browse').press('Enter');
    await page.keyboard.down('Escape');await page.keyboard.down('Escape');await page.keyboard.up('Escape');
    assert.ok(await page.locator('.browse').evaluate(x=>x.getRootNode().activeElement===x));
    await tap('Cancel');
    assert.deepEqual(await page.evaluate(()=>indexedDB.databases()),[]);
    await picker();await tap('Ember Preview');await button('Use pet').waitFor();
    assert.equal(await page.locator('.browse').getAttribute('aria-pressed'),null);
    await tap('Use pet');
    await loaded('Ember');
    const stale=await open();
    await stale.loaded('Ember');await stale.picker();await stale.tap('Sprout Preview');
    await gallery();await tap('Bella');await tap('Invite to stay');await loaded('Bella');
    await stale.tap('Use pet');
    await stale.page.locator('.status.error').waitFor();
    await stale.tap('Cancel');await stale.loaded('Bella');await stale.page.close();
    if (width===320) {
      // Exercise the storage boundary independently of HA's path restrictions.
      const source=['pet-files','preferences','setup-rules','friends'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n');
      await page.addScriptTag({type:'module',content:'(()=>{'+source+`
        window.longKey = async () => {
          const key=JSON.stringify(['ha','one','/dashboard','x'.repeat(513)]);
          const slot=new VisitingFriend(key,()=>{});
          const signal=new AbortController().signal;
          await slot.restore(signal,true);
          if(slot.name!=='Bella')return false;
          try { await slot.change('host',null,signal); } catch { return true; }
          return false;
        };
      })()`});
      await page.waitForFunction(()=>typeof window.longKey==='function');
      assert.equal(await page.evaluate(()=>longKey()),true);
    }
    await mount();await loaded('Bella');
    await picker();await capture('slot');
    await tap('Sprout Preview');await tap('Use pet');await loaded('Sprout');
    await picker();await tap('Bella Manage visit');await tap('Use on this view');await loaded('Bella');
    const other=await open('other');
    await other.picker();await other.tap('Bella Manage visit');await other.tap('Use on this view');await other.loaded('Bella');
    const separate=await open('test','two');
    await separate.picker();assert.equal(await separate.page.locator('.manage-visit').count(),0);await separate.tap('Cancel');
    await separate.page.close();
    await gallery();await tap('Scarlet');await button('Replace friend').waitFor();await capture('friend-replace');await fit();
    await tap('Maybe later');await tap('Cancel');await loaded('Bella');
    if (!bundled && width===390) {
      for (fail of ['corrupt','missing','hold']) {
        await gallery();await tap('Scarlet');
        if(fail==='hold') {
          for(let i=0;i<60&&!release;i++) await page.waitForTimeout(40);
          assert.ok(release);await tap('Back');release();
        }else{
          await page.locator('.visit-status.error').waitFor();
          await tap('Back');
        }
        await tap('Back to picker');await tap('Cancel');
        await mount();await loaded('Bella');
      }
      fail='';
    }
    const live=await open('other');
    await live.loaded('Bella');
    await other.gallery();await other.tap('Calian');await other.button('Replace friend').waitFor();
    if(!bundled && width===320) fail='default';
    await gallery();await tap('Scarlet');await tap('Replace friend');await loaded('Scarlet');
    if(fail==='default'){
      for(let i=0;i<60&&!release;i++)await page.waitForTimeout(40);
      assert.ok(release);
      await live.button('Open text Assist with Bella').tap({trial:true});
      assert.ok(await live.page.locator('button.pet canvas').first().evaluate(c=>c.width>0&&c.getBoundingClientRect().width>0));
      fail='';release();
    }
    await live.loaded('Ember');await live.page.close();
    await other.tap('Replace friend');await other.page.locator('.visit-status.error').waitFor();
    await other.mount();await other.loaded('Ember');
    await other.picker();await other.button('Scarlet Manage visit').waitFor();await other.page.close();
    await picker();await tap('Scarlet Manage visit');await tap('Return to regular pet');await loaded('Sprout');
    await picker();
    const chooser=page.waitForEvent('filechooser');
    await tap('Local files');
    const pair=await chooser;
    await pair.setFiles(['fixtures/ember/pet.json','fixtures/ember/spritesheet.webp']);
    await button('Invite friend').waitFor();
    await page.locator('.custom summary').tap();
    assert.ok(await button('Invite friend').isHidden());
    await page.locator('.custom summary').tap();
    await tap('Invite friend');await tap('Replace friend');await loaded('Ember');
    await mount();await loaded('Ember');await picker();
    await page.locator('.pace').selectOption('calm');await tap('Use for now');
    await picker();await tap('Ember Manage visit');
    await tap('End visit');await tap('Keep friend');await tap('End visit');await tap('End visit');
    await loaded('Sprout');await mount();await loaded('Sprout');
    if(width===320) {
      for(const broken of ['image','header','edition','duplicate','foreign','invalid-card']) {
        await gallery();await tap('Calian');await tap('Invite to stay');await loaded('Calian');
        await page.evaluate(broken=>new Promise((resolve,reject)=>{
          const req=indexedDB.open('tapling-preferences',1);
          req.onsuccess=()=>{
            const db=req.result;
            const tx=db.transaction('choices','readwrite'), store=tx.objectStore('choices');
            if (broken==='header') store.put({broken:true},JSON.stringify(['taplin:friend:1','one']));
            else if (broken!=='image') {
              const key=JSON.stringify(['taplin:friend:1','one']);
              const get=store.get(key);
              get.onsuccess=()=>{
                const header=get.result;
                if(broken==='edition')header.edition='unmatched';
                if(broken==='duplicate')header.views.push(header.views[0]);
                if(broken==='foreign')header.views=[JSON.stringify(['ha','two','/taplin/','test'])];
                if(broken==='invalid-card')header.views=[JSON.stringify(['ha','one','/taplin/','test','unrecognised'])];
                store.put(header,key);
              };
            } else store.delete(JSON.stringify(['taplin:friend-art:1','one']));
            tx.oncomplete=()=>{db.close();resolve()};tx.onabort=()=>reject(Error());
          };
        }),broken);
        await mount();await loaded('Sprout');await picker();
        await tap(broken==='image'?'Calian Manage visit':'Visiting friend Repair visit');
        if (broken==='image') await page.locator('.visit-status.error').waitFor();
        await tap('End visit');await tap('End visit');await a.close();await loaded('Sprout');
        assert.equal(await page.evaluate(()=>new Promise(resolve=>{
          const req=indexedDB.open('tapling-preferences',1);
          req.onsuccess=()=>{
            const db=req.result;
            const get=db.transaction('choices').objectStore('choices').getAllKeys();
            get.onsuccess=()=>{db.close();resolve(get.result.filter(k=>k.includes('taplin:friend')).length)};
          };
        })),0);
      }
    }
    await picker();await page.locator('.custom summary').tap();await page.locator('.address').waitFor();
    assert.deepEqual(await page.evaluate(()=>[hostTest.calls.length,hostTest.runs.length]),[0,0]);
    assert.deepEqual(errors,[]);
    console.log('PASS gallery, choice, restoration, local friend, stale replacement, isolation and access',width);
  } finally {await context.close()}
}
module.exports = {exercise};
if (require.main===module) matrix(exercise).catch(err=>{console.error(err);process.exitCode=1});
