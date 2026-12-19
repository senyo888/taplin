// Disconnected HA-shaped host. No real Assist calls, user data or network.
const assert = require('node:assert/strict');
const { matrix } = require('./offline.cjs');
const { fixture } = require('./adoption.cjs');
const { setup } = require('./host.cjs');

async function keypad(page, input, action) {
  const runs = () => page.evaluate(()=>hostTest.runs.map(r=>r.message.input.text));
  const before = await runs();
  await input.fill('Dictated draft');
  await input.evaluate(el => {
    // Committing a word, accepting a correction and pasting must never send.
    const change = (inputType, data) => {
      const event = new InputEvent('beforeinput',{inputType,data,cancelable:true});
      if (!el.dispatchEvent(event)) throw Error('Ordinary edit was consumed');
      el.value=data;
      el.dispatchEvent(new InputEvent('input',{inputType,data}));
    };
    el.dispatchEvent(new CompositionEvent('compositionstart'));
    change('insertCompositionText','Draft');
    el.dispatchEvent(new CompositionEvent('compositionend'));
    el.dispatchEvent(new KeyboardEvent('keyup',{key:'Enter'}));
    el.dispatchEvent(new InputEvent('beforeinput',{inputType:'insertParagraph',cancelable:true}));
    change('insertFromPaste','Multiple\nlines\n');
    change('insertFromDictation','Is it worm?');
    change('insertReplacementText','Is it warm?');
    change('insertText','Is it warm?\nSecond line');
  });
  await page.waitForTimeout(200);
  assert.deepEqual(await runs(),before);
  // Some keyboards use 229 for the first actual Return after dictation.
  // Verify the ensuing editing action, including the non-cancellable path.
  const sent = [];
  for (const [type,cancelable] of [['insertLineBreak',true],['insertParagraph',false],['insertText',true]]) {
    const draft = await input.inputValue();
    await input.evaluate(el => el.setSelectionRange(2,5));
    const consumed = await input.evaluate((el,[inputType,cancelable])=>{
      const key = new KeyboardEvent('keydown',{key:'Enter',keyCode:229,cancelable:true});
      const fields = {inputType, data:inputType==='insertText' ? '\n' : null};
      if (el.dispatchEvent(key) && el.dispatchEvent(new InputEvent('beforeinput',{...fields,cancelable}))) {
        el.setRangeText('\n',el.selectionStart,el.selectionEnd,'end');
        el.dispatchEvent(new InputEvent('input',fields));
        return false;
      }
      return true;
    },[type,cancelable]);
    assert.equal(consumed,cancelable);
    await action('Stop waiting').waitFor();
    sent.push(draft);
    assert.deepEqual(await runs(),[...before,...sent]);
    await page.evaluate(()=>hostTest.reply('Done'));
    await input.waitFor();
    await input.fill('New draft');
  }
  await input.press('Shift+Enter');
  assert.equal(await input.inputValue(),'New draft\n');
  await input.evaluate(el=>{
    el.dispatchEvent(new InputEvent('beforeinput',{inputType:'insertLineBreak'}));
    el.value='Changed by another edit';
    el.dispatchEvent(new InputEvent('input',{inputType:'insertLineBreak'}));
  });
  assert.equal(await input.inputValue(),'Changed by another edit');
  assert.deepEqual(await runs(),[...before,...sent]);
}

async function exercise(browser, width, height, scheme, reduced) {
  const { context, openPage, issues } = await fixture(browser,width,height,scheme,reduced);
  try {
    const { page, action, open, choose, closed } = await openPage();
    const tablet = width >= 700;
    const placement = [320,736].includes(width) ? 'card' : 'floating';
    const mount = async () => {
      await page.evaluate(setup,placement);
      await page.evaluate(()=>{
        const f = hostTest;
        f.config.taplin.conversation = 'full';
        f.view.setConfig(f.config);
        f.view.lovelace = f.dashboard;
      });
      await page.locator('button.pet').waitFor();
    };
    await mount();
    const pet = page.locator('button.pet');
    const art = pet.locator('.pet-visual');
    const expected = tablet ? 83 : 72;
    const size = async n => {
      const [r,b] = await art.evaluate(el=>[el,el.closest('button')].map(n=>n.getBoundingClientRect().toJSON()));
      assert.equal(r.width,n);
      assert.equal(r.height,n);
      assert.ok(r.x >= b.x-1 && r.y >= b.y-1 && r.right <= b.right+1 && r.bottom <= b.bottom+1,
        JSON.stringify({r,b}));
    };
    const paw = page.locator('.beacon');
    const slider = page.getByRole('slider',{name:'Pet size'});
    const close = () => action('Close settings').tap();
    await size(expected);
    await paw.tap();
    assert.equal(await slider.inputValue(),tablet ? '115' : '100');
    assert.ok(await slider.evaluate(s => s.closest('dialog').lastElementChild.contains(s)));
    await slider.press('End');
    await size(108);
    await close();
    await page.reload();
    await mount();
    await size(108);
    await page.evaluate(()=>hostTest.identity('another'));
    await size(expected);
    await page.evaluate(()=>hostTest.identity());
    await size(108);
    await paw.tap();
    await action('Auto').click();
    await size(expected);
    await slider.press('Home');
    await size(54);
    await action('Auto').click();
    await close();
    // Use the real bundled test sheet. The same live canvas must still be
    // visible and hit-testable as the editor grows, pans and changes sides.
    await open();
    await choose();
    await action('Use for now').click();
    await closed();
    await art.locator('canvas').waitFor();
    await pet.tap();
    const chat = page.getByRole('dialog',{name:'Text Assist'});
    const dismiss = action('Dismiss text Assist');
    const input = chat.getByRole('textbox');
    const visible = async () => {
      await dismiss.locator('canvas').waitFor();
      assert.equal(await page.locator('.pet-visual').count(),1);
      assert.ok(await dismiss.evaluate(b=>{
        const r=b.getBoundingClientRect(),frame=b.querySelector('.frames').getBoundingClientRect();
        const hit=b.getRootNode().elementFromPoint(r.x+r.width/2,r.y+r.height/2);
        const canvas=b.querySelector('canvas');
        return frame.width>32 && frame.height>32 && r.top>=0 && r.left>=0 &&
          r.right<=innerWidth+1 && r.bottom<=innerHeight+1 && b.contains(hit) &&
          canvas.width>0 && canvas.height>0;
      }), 'One visible, reachable chat pet');
    };
    await visible();
    assert.equal(await input.getAttribute('enterkeyhint'),'send');
    await input.fill('Draft that wraps over several lines. '.repeat(7));
    await visible();
    await input.press('Enter');
    await action('Stop waiting').waitFor();
    await visible();
    await page.evaluate(()=>hostTest.reply('A long reply. '.repeat(120)));
    await input.waitFor();
    await visible();
    if (tablet) {
      const r = await chat.boundingBox();
      assert.ok(r.width>=500 && r.height>=490);
    }
    await input.fill('Keep this draft');
    await page.setViewportSize({width,height:350});
    await page.waitForTimeout(100);
    await chat.locator('header .companion').waitFor();
    await visible();
    assert.equal(await input.inputValue(),'Keep this draft');
    await page.setViewportSize({width:852,height:158});
    await page.waitForTimeout(150);
    await visible();
    const petBox = await dismiss.boundingBox(), fieldBox = await input.boundingBox();
    assert.ok(petBox.y + petBox.height <= fieldBox.y && fieldBox.y+fieldBox.height<=158);
    await page.setViewportSize({width,height});
    await page.waitForTimeout(100);
    await visible();
    // No keyup after accepting an IME candidate. The next keypad Send still works.
    await input.evaluate(el => {
      el.dispatchEvent(new CompositionEvent('compositionstart'));
      el.dispatchEvent(new CompositionEvent('compositionend'));
    });
    await page.waitForTimeout(240);
    await input.evaluate(el => el.dispatchEvent(new InputEvent('beforeinput',
      {inputType:'insertLineBreak',bubbles:true,cancelable:true})));
    await action('Stop waiting').waitFor();
    assert.deepEqual(await page.evaluate(()=>hostTest.runs.map(r=>r.message.input.text)),
      ['Draft that wraps over several lines. '.repeat(7).trim(),'Keep this draft']);
    await page.evaluate(()=>hostTest.reply('Done'));
    await input.waitFor();
    await keypad(page,input,action);
    await dismiss.tap();
    await chat.waitFor({state:'detached'});
    await art.locator('canvas').waitFor();
    await size(expected);
    assert.deepEqual(issues,[]);
    console.log('PASS size, account, reload, docked pet, draft and keypad',width,placement);
  } finally { await context.close(); }
}
matrix(exercise).catch(error => {console.error(error);process.exitCode=1;});
