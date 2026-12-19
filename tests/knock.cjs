// Isolated settings, using the same verified artwork and synthetic HA fixture.
const assert = require('node:assert/strict');
const {exercise} = require('./friends.cjs');
const {matrix} = require('./offline.cjs');
const fs = require('node:fs');

matrix(async (browser,width,height,scheme,reduced) => {
  await exercise(browser,width,height,scheme,reduced,async ({open,sheets,bundled,held,failWith})=>{
    const a = await open();
    const {page,button,tap,loaded,mount,picker} = a;
    const season = async month => page.clock.setFixedTime(new Date(2026,month-1,15,12));
    const role = admin => page.evaluate(admin=>hostTest.identity('one',admin),admin);
    const menu = () => page.locator('.beacon').tap();
    const replay = button('Replay knock');
    const door = button('Open the door');
    const hint = page.locator('button.pet[data-knock]');
    const explanation = page.getByRole('dialog',{name:'Knock, knock!',exact:true});
    const focused = element => element.evaluate(b=>b.getRootNode().activeElement===b);
    const fits = async () => assert.ok(await explanation.evaluate(d => {
      const r = d.getBoundingClientRect();
      return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth &&
        d.scrollHeight <= d.clientHeight + 1 && d.scrollWidth <= d.clientWidth + 1;
    }));
    const choices = () => page.evaluate(()=>JSON.stringify(localStorage));
    const photo=async label=>{
      if (!process.argv.includes('--capture')) return;
      const dir='test-results/knock';
      fs.mkdirSync(dir,{recursive:true,mode:0o700});
      await page.screenshot({path:dir+'/'+browser.browserType().name()+'-'+width+'-'+label+'.png'});
    };
    await season(12);
    if (width===320 && !bundled && !process.argv.includes('--baseline')) {
      failWith('default');
      const card = await open('other','admin');
      const c = card.page;
      await c.clock.setFixedTime(new Date(2026,11,20,12));
      await c.evaluate(()=>{
        hostTest.view.style.cssText='display:block;width:180px;height:240px';
        hostTest.identity('admin',true);
      });
      for(let n=0;n<80&&!held();n++) await c.waitForTimeout(40);
      assert.ok(held());
      await c.locator('.beacon').tap();
      assert.ok(await card.button('Replay knock').isHidden());
      failWith('');held()();
      await card.button('Replay knock').waitFor();
      await card.tap('Dismiss seasonal invitation');
      await card.tap('Replay knock');
      const reveal=card.button('Open the door');
      await reveal.waitFor();
      assert.ok(await reveal.evaluate(el=>el.getRootNode().activeElement===el));
      await card.tap('Open the door');
      await card.button('Invite Pocket Santa').waitFor();
      await card.tap('Maybe later');await card.tap('Cancel');await card.loaded('Ember');
      await c.close();
    }
    const initialSheets=sheets.length;
    await menu();assert.ok(await replay.isHidden());
    await tap('Dismiss seasonal invitation');await tap('Close settings');
    await mount();await role(true);await menu();assert.ok(await door.isHidden());
    const saved = await choices();
    if (process.argv.includes('--baseline')) {
      assert.ok(await replay.isHidden());
      console.log('Previous build retains dismissal and has no replay',width);
      return;
    }
    await replay.waitFor();await photo('menu');
    await replay.evaluate(b=>b.click());
    assert.ok(await replay.isVisible());
    await replay.press('Enter');await hint.waitFor();
    assert.equal(await choices(),saved);
    await photo('knock');
    assert.equal(sheets.length,initialSheets);
    await hint.tap();await explanation.waitFor();
    await fits();
    assert.doesNotMatch(await explanation.innerText(),/Pocket Santa/);
    assert.equal(await page.locator('dialog[open]').count(),1);
    assert.ok(await page.locator('textarea').isHidden());
    assert.equal(sheets.length,initialSheets);
    await photo('explanation');
    if (width===390) {
      await page.setViewportSize({width:height,height:width});
      await fits();await photo('landscape');
      await page.setViewportSize({width,height});
    }
    await tap('Open paw');await explanation.waitFor({state:'detached'});await door.waitFor();
    assert.equal(await page.locator('dialog[open]').count(),1);
    assert.ok(await focused(door));
    assert.equal(sheets.length,initialSheets);
    await photo('door');await tap('Open the door');
    await button('Invite Pocket Santa').waitFor();
    await tap('Maybe later');await tap('Cancel');
    await menu();assert.ok(await door.isHidden());assert.equal(await choices(),saved);
    await tap('Replay knock');await hint.press('Space');
    await explanation.waitFor();await page.keyboard.press('Escape');
    await explanation.waitFor({state:'detached'});
    assert.ok(await focused(page.locator('button.pet')));
    await menu();await tap('Dismiss seasonal invitation');await tap('Close settings');
    await mount();await role(true);await menu();assert.ok(await door.isHidden());
    await tap('Close settings');await picker();await tap('Special guest');await tap('Invite Pocket Santa');
    await loaded('Pocket Santa');
    await menu();assert.ok(await door.isHidden());
    const hosted = await choices(), count = sheets.length;
    await tap('Replay knock');await hint.press('Enter');
    await explanation.getByText(/Pocket Santa is visiting/).waitFor();
    await fits();
    await photo('hosting');
    await button('Open paw').press('Enter');await tap('Open the door');
    await button('Return to regular pet').waitFor();
    assert.ok(await button('Replace friend').isHidden());
    assert.equal(sheets.length,count);
    await tap('Back to picker');await tap('Cancel');await loaded('Pocket Santa');
    assert.equal(await choices(),hosted);
    await menu();await tap('Replay knock');await role(false);
    await menu();assert.ok(await replay.isHidden());assert.ok(await door.isHidden());await tap('Close settings');
    await page.waitForTimeout(1350);assert.ok(await hint.isHidden());
    await role(true);await season(11);await menu();assert.ok(await replay.isHidden());
    await tap('Close settings');await loaded('Pocket Santa');
    assert.deepEqual(await page.evaluate(()=>[hostTest.calls.length,hostTest.runs.length]),[0,0]);
    // A regular user can follow the original knock, without admin controls.
    const other=await open('other','regular');
    const c=other.page;
    await c.clock.setFixedTime(new Date(2026,11,18,12));
    await other.mount();
    const cardPet = c.locator('button.pet');
    const cardHint=c.locator('button.pet[data-knock]');
    await cardHint.tap();
    await other.button('Open paw').waitFor();
    assert.equal(await c.locator('dialog[open]').count(),1);
    await other.tap('Open paw');await other.button('Open the door').waitFor();
    assert.ok(await other.button('Replay knock').isHidden());
    await other.tap('Close settings');
    await cardPet.tap();await c.locator('textarea').waitFor();
    assert.equal(await c.locator('dialog[open]').count(),1);
    assert.equal(await c.evaluate(()=>hostTest.runs.length),0);
    await c.close();
    console.log('PASS replay after dismissal, keyboard, tap, hosting, role loss and off-season',width,bundled);
  });
}).catch(e=>{console.error(e);process.exitCode=1});
