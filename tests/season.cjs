// Same offline, isolated delivery and user interaction harness as the visiting friend tests.
const {exercise} = require('./friends.cjs');
const {matrix} = require('./offline.cjs');
const assert = require('node:assert/strict');
const fs = require('node:fs');

matrix((browser,width,height,scheme,reduced) =>
  exercise(browser,width,height,scheme,reduced, async ({open,bundled,sheets,thumbnails,failWith,held}) => {
    const month = async (page,y,m,d) => page.clock.setFixedTime(new Date(y,m-1,d,12));
    const a = await open();
    const {page,tap,button,picker,gallery,mount,loaded} = a;
    const photo=async name=>{
      if (!process.argv.includes('--capture')) return;
      const folder='test-results/catalogue';
      fs.mkdirSync(folder,{recursive:true,mode:0o700});
      await page.screenshot({path:folder+'/'+browser.browserType().name()+'-'+width+'-'+name+'.png'});
    };
    const show=()=>page.locator('.beacon').tap();
    const door=button('Open the door');
    const seasonal='Special guest';
    const santa='Pocket Santa';
    const fit=async()=>{
      assert.deepEqual(await page.locator('dialog.visitor-open').evaluate(d=>
        [d.scrollWidth-d.clientWidth,d.scrollHeight-d.clientHeight]),[0,0]);
    };
    await month(page,2026,11,30);
    await show();assert.ok(await door.isHidden());await tap('Close settings');
    await month(page,2026,12,1);
    await mount();
    if (width===390) {
      await page.locator('button.pet[data-knock]').waitFor();
      await photo('knock');
      assert.equal(await page.locator('button.pet').evaluate(b=>getComputedStyle(b,'::before').pointerEvents),'none');
    }
    if (width===390) {
      await page.evaluate(()=>hostTest.view.shadowRoot.querySelector('taplin-launcher').choosePet(undefined,true));
      await button('Cancel').waitFor();assert.ok(await button('Invite Pocket Santa').isHidden());await tap('Cancel');
    }
    await show();await door.waitFor();await photo('door');
    if(reduced)assert.equal(await page.locator('.wreath').evaluate(w=>w.getAnimations().length),0);
    assert.equal(sheets.length,0);
    await tap('Dismiss seasonal invitation');await tap('Close settings');
    await mount();await show();assert.ok(await door.isHidden());await tap('Close settings');
    const b=await open('other','two');
    await month(b.page,2026,12,20);await b.page.locator('.beacon').tap();
    if (process.argv.includes('--capture')) await b.page.screenshot({path:'test-results/catalogue/'+browser.browserType().name()+'-'+width+'-card.png'});
    if (width===320) {
      const state=b.page.locator('.scene span');
      assert.ok(await state.evaluate(s=>s.clientHeight<parseFloat(getComputedStyle(s).lineHeight)*1.5));
    }
    await b.button('Open the door').press('Enter');
    await b.button('Invite Pocket Santa').waitFor();
    await b.tap('Maybe later');await b.tap('Cancel');await b.loaded('Ember');
    await b.page.close();
    if (width===320 && !bundled) {
      const delayed=await open('test','slow');
      await month(delayed.page,2026,12,1);
      await delayed.page.addInitScript(()=>{
        const list=indexedDB.databases.bind(indexedDB);
        indexedDB.databases=()=>new Promise(resolve=>{window.resume=()=>resolve(list())});
      });
      await delayed.mount();await delayed.page.locator('.beacon').tap();
      assert.ok(await delayed.button('Open the door').isHidden());
      await delayed.page.evaluate(()=>window.resume());await delayed.button('Open the door').waitFor();
      await delayed.page.close();
    }

    await picker();await tap('Sprout Preview');await tap('Use pet');await loaded('Sprout');
    await picker();await photo('picker');
    assert.ok(await button(seasonal).evaluate(b=>b.clientWidth>=44 && b.clientHeight>=44 &&
      b.firstChild.scrollWidth<=b.firstChild.clientWidth && b.offsetHeight<=55));
    await button(seasonal).press('Enter');await button('Invite Pocket Santa').waitFor();
    assert.equal(thumbnails.length,0);
    assert.equal(await page.locator('.visitor-grid').count(),0);
    await tap('Back to picker');
    assert.ok(await button(seasonal).evaluate(b=>b.getRootNode().activeElement===b));
    await tap(seasonal);await button('Invite Pocket Santa').waitFor();
    await fit();await photo('preview');
    const pose=page.locator('.winter-scene .pet-visual');
    await tap('See the gift');
    assert.match(await page.locator('.winter-scene [aria-live]').innerText(),/offers you/);
    await page.locator('.winter-scene [data-pose=jump]').waitFor();
    assert.equal(await pose.locator('canvas').evaluate(c=>c.width),5*192);
    if(reduced)assert.equal(await pose.locator('canvas').evaluate(c=>c.getAnimations().length),0);
    await tap('Invite Pocket Santa');
    await loaded(santa);
    if(!reduced)await page.locator('button.pet [data-pose=jump]').waitFor();
    await page.locator('button.pet [data-pose=idle]').waitFor();
    await mount();await loaded(santa);await picker();
    if (width===320) await page.setViewportSize({width,height:568});
    await photo('hosted');
    assert.deepEqual(await page.locator('dialog.visiting').evaluate(d=>
      [d.scrollWidth-d.clientWidth,d.scrollHeight-d.clientHeight]),[0,0]);
    if (width===320) await page.setViewportSize({width,height});
    assert.match(await page.locator('#pet-state').textContent(),/74 poses/);await tap('Cancel');
    await month(page,2027,1,5);
    const second=await open('other');
    await month(second.page,2027,1,5);
    await second.picker();await second.tap(seasonal);await second.tap('Use on this view');await second.loaded(santa);
    await picker();await tap(seasonal);await button('Return to regular pet').waitFor();
    assert.ok(await button('Replace friend').isHidden());
    await second.mount();await second.loaded(santa);await second.page.close();
    await tap('Back to picker');await tap('Cancel');
    await month(page,2027,1,6);await mount();await loaded(santa);
    await picker();assert.ok(await button(seasonal).isHidden());
    await tap('Pocket Santa Manage visit');await tap('End visit');await tap('End visit');
    await loaded('Sprout');
    await month(page,2027,12,3);await show();await door.waitFor();await tap('Close settings');
    await gallery();await tap('Bella');await tap('Invite to stay');await loaded('Bella');
    if(!bundled && width===390) {
      failWith('corrupt');await show();await tap('Open the door');
      await page.locator('.visit-status.error').waitFor();assert.ok(await button('Replace friend').isHidden());
      failWith('');await tap('Try again');
    } else {await show();await tap('Open the door');}
    await button('Replace friend').waitFor();await fit();
    assert.match(await page.locator('#visit-warning').textContent(),/ends Bella/);
    await photo('replace');
    await tap('Maybe later');await tap('Cancel');await loaded('Bella');await mount();await loaded('Bella');
    await picker();await tap(seasonal);await tap('Replace friend');await loaded(santa);
    await picker();await tap('Pocket Santa Manage visit');await tap('End visit');await tap('End visit');
    await loaded('Sprout');
    if (width===390 && !bundled) {
      await picker();
      const chooser=page.waitForEvent('filechooser');await tap('Local files');
      await (await chooser).setFiles([
        {name:'pet.json',mimeType:'application/json',buffer:Buffer.from(fs.readFileSync('fixtures/ember/pet.json','utf8').replace('Ember',santa))},
        {name:'spritesheet.webp',mimeType:'image/webp',buffer:fs.readFileSync('fixtures/ember/spritesheet.webp')}
      ]);
      await tap('Invite friend');await tap('Invite to stay');await loaded(santa);await picker();await tap(seasonal);
      await button('Replace friend').waitFor();await tap('Maybe later');await tap('Cancel');
      failWith('hold');await picker();await tap(seasonal);
      for(let i=0;i<60&&!held();i++)await page.waitForTimeout(40);
      assert.ok(held());await page.evaluate(()=>hostTest.identity('another'));await a.close();
      held()();failWith('');await picker();assert.equal(await page.locator('.manage-visit').count(),0);await tap('Cancel');
      await mount();await loaded(santa);await picker();await tap(seasonal);
      await button('Replace friend').waitFor();
    }
    assert.deepEqual(await page.evaluate(()=>[hostTest.calls.length,hostTest.runs.length]),[0,0]);
    console.log('PASS seasonal dates, dismissal, isolation, preview, gift, 74 poses, explicit replacement and exit',width);
  })
).catch(e=>{console.error(e);process.exitCode=1;});
