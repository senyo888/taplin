// The message belongs to an accepted pet activation. No synthetic click on
// the speech bubble itself, no chat lookup, recording or prompt on this path.
const {matrix} = require('./offline.cjs');
const {exercise} = require('./friends.cjs');
const assert = require('node:assert/strict');

async function firstKnock({open,sheets},card) {
  const {page,mount,tap,button}=await open(card?'other':'test','visitor');
  const pet=page.locator('button.pet:not([data-restoring])');
  const hint=page.locator('button.pet[data-knock]');
  // Freeze the clock before mounting so the artwork load doesn't count
  // against the time the invitation is actually visible.
  await page.clock.install({time:new Date(2026,11,18,11,59)});
  await page.clock.pauseAt(new Date(2026,11,18,12));
  const launch=async()=>{
    await mount();
    await pet.waitFor();
    await page.clock.runFor(1200);
  };
  await launch();
  const initial=sheets.length;
  assert.ok(await hint.isVisible());
  await page.clock.fastForward(59_999);
  assert.ok(await hint.isVisible(),'the full minute starts when the hint appears');
  const copy=await hint.evaluate(b=>getComputedStyle(b.querySelector('.portrait')||b,'::before').content);
  assert.match(copy,/Knock knock.*Tap to open/);
  assert.match(await hint.getAttribute('aria-label'),/Knock knock.*Tap to open/);
  await page.clock.fastForward(1);
  assert.ok(await hint.isHidden());
  assert.match(await pet.getAttribute('aria-label'),/Open text Assist/);
  // Returning to the same document does not count as opening the browser.
  await page.evaluate(()=>{
    window.dispatchEvent(new Event('pagehide'));
    window.dispatchEvent(new Event('pageshow'));
  });
  await pet.waitFor();
  await page.clock.runFor(2000);
  assert.ok(await hint.isHidden());
  await page.clock.fastForward(6*60*60*1000);
  assert.ok(await hint.isHidden());
  assert.equal(sheets.length,initial);
  assert.deepEqual(await page.evaluate(()=>[hostTest.calls,hostTest.runs]),[[],[]]);

  // A new document can offer an unopened invitation. Merely previewing the
  // guest must then silence it even if the visitor is never invited to stay.
  await launch();
  await hint.tap();
  await tap('Open paw');await tap('Open the door');
  await button('Invite Pocket Santa').waitFor();
  await tap('Maybe later');await tap('Cancel');
  await launch();
  await page.clock.runFor(3000);
  assert.ok(await hint.isHidden());
  await page.locator('.beacon').tap();
  assert.ok(await button('Open the door').isHidden());
  await page.close();
  console.log('PASS first knock, full minute, no repeat, door stays answered',card?'card':'floating');
}

matrix(async (browser,width,height,scheme,reduced)=>{
  if (width!==390 && width!==736) return;
  await exercise(browser,width,height,scheme,true,args=>firstKnock(args,width===736));
  await exercise(browser,width,height,scheme,reduced,async ({open,sheets})=>{
    const {page,button,tap}=await open();
    await page.clock.install({time:new Date(2026,11,18,12)});
    await page.evaluate(()=>{
      const f=hostTest;
      f.config.taplin.conversation='full';
      f.view.setConfig(f.config);
      f.identity('one',true);
      f.view.lovelace=f.dashboard;
    });
    const pet=page.locator('button.pet');
    const notice=page.getByRole('dialog',{name:'Knock, knock!'});
    const hint=page.locator('button.pet[data-knock]');
    const dialogs=page.locator('dialog[open]');
    const menu=()=>page.locator('.beacon').tap();
    const replay=async()=>{
      await menu();await tap('Replay knock');await hint.waitFor();
    };
    const noChat=async()=>{
      assert.equal(await page.locator('textarea').count(),0);
      assert.deepEqual(await page.evaluate(()=>[hostTest.calls.length,hostTest.runs.length]),[0,0]);
      assert.equal(sheets.length,0);
    };
    const press=async()=>{
      const r=await hint.boundingBox();
      assert.ok(r);
      await page.mouse.move(r.x+r.width/2,r.y+r.height/2);
      await page.mouse.down();
      return r;
    };
    await hint.waitFor();
    assert.match(await pet.getAttribute('aria-label'),/Knock/);
    const r=await press();
    await page.mouse.move(r.x-30,r.y-18,{steps:5});await page.mouse.up();
    assert.equal(await dialogs.count(),0);await noChat();
    await replay();
    await press();await page.waitForTimeout(610);await page.mouse.up();
    assert.equal(await dialogs.count(),0);await noChat();
    await replay();
    await hint.focus();await page.keyboard.down('Space');
    await page.keyboard.press('ArrowLeft');await page.keyboard.up('Space');
    assert.equal(await dialogs.count(),0);await noChat();
    await replay();
    await page.keyboard.press('Tab');
    await hint.tap();await notice.waitFor();
    assert.equal(await dialogs.count(),1);await noChat();
    await tap('Close');
    assert.equal(await dialogs.count(),0);
    assert.ok(await pet.evaluate(b=>b.getRootNode().activeElement===b));
    await replay();
    await page.clock.fastForward(60_000);
    await hint.waitFor({state:'hidden'});
    assert.match(await pet.getAttribute('aria-label'),/Open text Assist/);
    await noChat();

    const input=page.locator('textarea:enabled');
    // Advancing a minute can start a Wander trip. Focus parks it before
    // the ordinary tap, independently of frame rate or random rest length.
    await pet.focus();
    await pet.tap();await input.waitFor();
    const draft='Unsent note for this test';
    await input.fill(draft);await tap('Dismiss text Assist');
    await input.waitFor({state:'detached'});
    const calls=await page.evaluate(()=>hostTest.calls.length);
    // A second activation during a held pointer must not steal the clue
    // and turn the pointer release into a paused-chat resume.
    await replay();await hint.focus();await press();
    await page.keyboard.press('Enter');await page.mouse.up();
    await notice.waitFor();assert.equal(await input.count(),0);
    assert.equal(await dialogs.count(),1);
    assert.doesNotMatch(await notice.innerText(),/Unsent/);
    await tap('Open paw');await button('Open the door').waitFor();
    assert.equal(await notice.count(),0);assert.equal(await dialogs.count(),1);
    assert.equal(await page.evaluate(()=>hostTest.calls.length),calls);
    await tap('Close settings');
    await pet.tap();await input.waitFor();assert.equal(await input.inputValue(),draft);
    await tap('Close');await input.waitFor({state:'detached'});
    await replay();await hint.tap();await notice.waitFor();
    await notice.evaluate(d=>d.close());
    await notice.waitFor({state:'detached'});
    await replay();await hint.tap();await notice.waitFor();
    await page.evaluate(()=>hostTest.identity('two',false));
    await notice.waitFor({state:'detached'});
    assert.equal(await dialogs.count(),0);
    assert.equal(await page.evaluate(()=>hostTest.runs.length),0);
    if (width===390) {
      const sibling=await open('test','two');
      await sibling.page.clock.setFixedTime(new Date(2026,11,18,12));
      await sibling.page.locator('.beacon').tap();
      await hint.waitFor();
      await sibling.tap('Dismiss seasonal invitation');
      await hint.waitFor({state:'hidden',timeout:2000});
      assert.equal(await dialogs.count(),0);
      await sibling.page.close();
    }
    console.log('PASS knock drag, hold, movement, expiry, focus, paused draft, role change',width);
  });
}).catch(e=>{console.error(e);process.exitCode=1});
