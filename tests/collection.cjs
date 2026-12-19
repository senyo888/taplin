// Grow only the name index inside this fixture. The last seven are the real
// verified friends, so previewing the last item exercises the shipped decoder.
const {matrix,moduleBytes} = require('./offline.cjs');
const {exercise} = require('./friends.cjs');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const expanded = moduleBytes.toString().replace('// Only a catalogued choice',`
visitingPets.unshift(...Array.from({length:80}, (_,i)=>({
  ...visitingPets[i%7], name:'Guest ' + (i+1)
})));
// Only a catalogued choice`);

matrix(async (browser,width,height,scheme,reduced)=>{
  if(width===736) return;
  if(width===320) height=568;
  await exercise(browser,width,height,scheme,reduced,async ({open,thumbnails,sheets})=>{
    const {page,tap,button,gallery,picker,loaded,mount}=await open();
    const capture=async label=>{
      if (!process.argv.includes('--capture')) return;
      const dir='test-results/catalogue';
      fs.mkdirSync(dir,{recursive:true,mode:0o700});
      await page.screenshot({path:dir+'/'+browser.browserType().name()+'-'+width+'-'+label+'.png'});
    };
    const fit=async label=>{
      await capture(label);
      assert.deepEqual(await page.locator('dialog.visiting').evaluate(d=>
        [d.scrollHeight-d.clientHeight,d.scrollWidth-d.clientWidth]),[0,0],label);
    };
    // The winter knock temporarily owns the launcher's accessible name.
    // Test gallery cancellation with the ordinary pet action from first paint.
    await page.clock.setFixedTime(new Date(2026,5,20,12));
    await mount();
    // Exercise the fallback independently of whether the host needs an observer.
    if (width===390) await page.evaluate(()=>{window.IntersectionObserver=undefined});
    await gallery();
    const grid=page.getByRole('region',{name:'Pet catalogue'});
    const filter=page.getByRole('searchbox',{name:'Find a pet'});
    assert.equal(await grid.locator('button').count(),87);
    await grid.locator('canvas:not([width="0"])').first().waitFor();
    await fit('large');
    assert.ok(thumbnails.length>0 && thumbnails.length<40);
    assert.equal(sheets.length,0);
    const offset = await grid.evaluate(g=>{g.scrollTop=g.scrollHeight;return g.scrollTop});
    assert.ok(offset>100);
    const last=button('Scarlet');
    await last.tap();await button('Invite to stay').waitFor();
    await tap('Back');
    assert.ok(await last.evaluate(b=>b.getRootNode().activeElement===b));
    assert.ok(Math.abs(offset-await grid.evaluate(g=>g.scrollTop))<2);
    const count=page.locator('.visit-body [role=status]');
    await filter.fill('nobody');assert.match(await count.textContent(),/No friends found/);
    await filter.fill('aureo');assert.equal(await grid.locator('button').count(),0);
    await filter.fill('scarlet');assert.equal(await grid.locator('button').count(),1);
    assert.match(await count.textContent(),/^1 friend/);
    await last.tap();await button('Invite to stay').waitFor();await page.keyboard.press('Escape');
    assert.equal(await filter.inputValue(),'scarlet');
    await filter.fill('');assert.equal(await grid.locator('button').count(),87);
    await filter.fill('Bella');await tap('Bella');await tap('Invite to stay');await loaded('Bella');
    await picker();await fit('managing');
    assert.equal(await page.locator('#pet-name').textContent(),'Bella');
    await tap('Ember Preview');await page.locator('.catalogue [aria-pressed=true]').waitFor();
    assert.equal(await page.locator('#pet-name').textContent(),'Ember');
    await fit('preview-resident');
    await tap('Bella Manage visit');await tap('End visit');await tap('Keep friend');
    await tap('Back to picker');await tap('Cancel');await loaded('Bella');
    await gallery();assert.equal(await filter.inputValue(),'');
    if (width===320) {
      await page.evaluate(()=>{document.documentElement.style.fontSize='150%'});
      assert.ok(await grid.evaluate(g=>g.scrollWidth<=g.clientWidth));
      await last.tap();await button('Replace friend').waitFor();await tap('Back');
      await page.evaluate(()=>{document.documentElement.style.fontSize=''});
    }
    await tap('Back to picker');await tap('Bella Manage visit');await tap('End visit');await tap('End visit');
    await picker();assert.equal(await page.locator('.manage-visit').count(),0);
    await tap('Cancel');
    assert.deepEqual(await page.evaluate(()=>[hostTest.calls.length,hostTest.runs.length]),[0,0]);
    console.log('PASS 87 entries, scrolling, search, Back, end and cancel',width);
  },expanded);
}).catch(e=>{console.error(e);process.exitCode=1;});
