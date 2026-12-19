// Rehearse a managed module URL only. No store, real repository or HA host.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { matrix } = require('./offline.cjs');
const { setup } = require('./host.cjs');
const { registry } = require('./setup.cjs');
const { nativeDashboard } = require('./overlay.cjs');
const report=JSON.parse(execFileSync('python3',['-I','-B','scripts/custom_candidate.py']));
const data=fs.readFileSync(report.module);
assert.equal(createHash('sha256').update(data).digest('hex'),report.sha256);
console.log('Custom module SHA-256',report.sha256);
const origin='http://127.0.0.1';
async function exercise(browser,width,height,colorScheme,reduced) {
  const context=await browser.newContext({offline:true,serviceWorkers:'block',hasTouch:true,
    viewport:{width,height},colorScheme,reducedMotion:reduced?'reduce':'no-preference'});
  try {
    context.setDefaultTimeout(7000);
    const issues=[];
    const path=width<700?'/local/community/taplin/taplin.js':'/hacsfiles/taplin/taplin.js';
    const managed=path+'?v=build%2B1&cache=beta';
    let current=managed,asset=data;
    await context.route('**/*',route=>{
      const req=route.request();
      if (req.method()==='GET') {
        if(req.url()===origin+current)return route.fulfill({contentType:'text/javascript',body:asset});
        if([origin+'/setup/test',origin+'/rooms/hall'].includes(req.url())) {
          const tag=current?'<script type="module" src="'+current+'"></script>':'';
          return route.fulfill({contentType:'text/html',body:'<!doctype html><body>'+tag});
        }
      }
      issues.push('unexpected request');
      return route.abort();
    });
    if(width===390||width===736) await context.addInitScript(()=>{
      Object.defineProperty(crypto,'subtle',{value:undefined});
      Object.defineProperty(Uint8Array,'fromBase64',{value:undefined});
    });
    const page=await context.newPage();
    page.on('pageerror',e=>issues.push(e.message));
    const button=name=>page.getByRole('button',{name,exact:true});
    const tap=name=>button(name).tap();
    const paw=()=>page.locator('.beacon').tap();
    const select=(name,value)=>page.locator('select[name='+name+']').selectOption(value);
    const ready=async()=>{
      await page.goto(origin+'/setup/test');
      assert.equal(await page.locator('button.pet').count(),0);
      assert.equal(await page.evaluate(()=>customCards.filter(c=>c.type==='taplin-card').length),1);
      await page.evaluate(setup,'floating');
      await page.evaluate(()=>{
        const f=hostTest;
        Object.assign(f.config.taplin,{pet_catalogue:true,conversation:'full',assistant_picker:'built_in'});
        f.view.setConfig(f.config);
      });
      await page.evaluate(registry,current);
    };
    const check=async()=>{
      await paw();
      await tap('Quick start');
      await tap('Check installation');
      const guide=page.getByRole('dialog',{name:'Installation check'});
      await guide.getByText(/checks passed/).waitFor();
      return guide;
    };
    await ready();
    assert.match(await (await check()).innerText(),/5 of 5 checks passed/);
    await tap('Back');
    await tap('Choose a pet');
    const picker=page.getByRole('dialog',{name:'Choose a pet'});
    for (const name of ['Bubble','Sprout','Ember']) {
      await tap(name+' Preview');
      await picker.locator('#pet-name').filter({hasText:name}).waitFor();
      await picker.getByText('Preview · 74 poses',{exact:true}).waitFor();
    }
    await tap('Use pet');
    await button('Open text Assist with Ember').waitFor();
    assert.equal(await page.evaluate(()=>hostTest.runs.length),0);
    await paw();
    await tap('Set up Taplin');
    await select('dashboard','rooms');
    await select('view','hall');
    await tap('Continue');
    await tap('All administrators');
    await page.locator('[value=bubble]').check();
    await select('movement','stay');
    await tap('Review');
    await tap('Apply');
    await button('Undo').waitFor();
    const rule=await page.evaluate(()=>hostTest.items[1].url);
    assert.ok(rule.startsWith(managed+'&float=/rooms/hall:bubble'));
    await tap('Undo');
    await page.getByText('Previous setup restored').waitFor();
    assert.equal(await page.evaluate(()=>hostTest.items[1].url),managed);
    const native=async()=>{
      await page.goto(origin+'/rooms/hall');
      await page.evaluate(nativeDashboard,width<700?'hui-sections-view':'hui-masonry-view');
      await page.evaluate(()=>{
        lab.view.index=0;
        lab.root.hass.user={id:'tester',is_admin:true,is_owner:false};
        lab.root.lovelace={urlPath:'rooms',editMode:false,current_view:0,config:{views:[{path:'hall'}]}};
      });
    };
    // A custom repository install starts with just a module and a card.
    await native();
    await page.evaluate(url=>{
      const hass=lab.root.hass, list=hass.callWS;
      hass.callWS=req=>req.type==='lovelace/resources'
        ? Promise.resolve([{id:'entry',type:'module',url}]) : list(req);
      lab.card=document.createElement('taplin-card');
      lab.card.setConfig({type:'custom:taplin-card', ...lab.card.constructor.getStubConfig()});
      lab.card.hass=hass;
      lab.grid.replaceChildren(lab.card);
    },managed);
    await button('Open text Assist with Sprout').waitFor();
    assert.match(await (await check()).innerText(),/5 of 5 checks passed/);
    await tap('Back');
    await tap('Back');
    await tap('Close settings');
    await page.evaluate(()=>{lab.root.lovelace.editMode=true;});
    await page.locator('button.pet').waitFor({state:'detached'});
    await page.evaluate(()=>{lab.root.lovelace.editMode=false;});
    await button('Open text Assist with Sprout').waitFor();
    assert.equal(await page.evaluate(()=>lab.runs.length),0);
    console.log('PASS standalone card, installation check and return from editing',width);
    current=rule.replace('build%2B1','build%2B2');
    await native();
    await button('Open text Assist with Bubble').waitFor();
    assert.equal(await page.locator('button.pet').count(),1);
    assert.ok(await page.evaluate(()=>JSON.stringify(lab.original)===JSON.stringify(lab.rects())&&!lab.runs.length));
    current='';
    await native();
    assert.equal(await page.evaluate(()=>!!customElements.get('taplin-card')),false);
    await button('Original card 0').click();
    assert.equal(await page.evaluate(()=>lab.clicks),1);
    current=managed;
    await ready();
    await button('Open text Assist with Ember').waitFor();
    if(width===390||width===320) {
      const bad=Buffer.from(data);
      const marker=Buffer.from('"sprout-1afe0cd9d765.webp":["');
      const pos=bad.indexOf(marker);
      assert.ok(pos>0);
      bad[pos+marker.length+50]=bad[pos+marker.length+50]===65?66:65;
      asset=bad;
      await ready();
      const result=await check();
      assert.match(await result.innerText(),/4 of 5 checks passed/);
      assert.match(await result.locator('[data-result=issue]').innerText(),/Sprout artwork.*installed Taplin module/s);
      assert.equal(await page.evaluate(()=>hostTest.runs.length),0);
      asset=data;
      await ready();
      await button('Open text Assist with Ember').waitFor();
      assert.match(await (await check()).innerText(),/5 of 5 checks passed/);
      console.log('PASS damaged sheet, retained pet and recovery');
    }
    assert.deepEqual(issues,[]);
    console.log('PASS one file, all pets, checks, rule preservation, undo, version change, removal and restore',width);
  } finally { await context.close(); }
}
matrix(exercise).catch(e=>{console.error(e);process.exitCode=1;});
