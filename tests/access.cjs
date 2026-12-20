// Offline keyboard, viewport and permission boundaries for full text Assist.
const assert = require('node:assert/strict');
const { matrix, offlinePage, webkit } = require('./offline.cjs');
const { setup } = require('./host.cjs');

// Companion can shrink innerHeight and report a keyboard pan at the same
// time. The visible bottom is then beyond innerHeight in layout coordinates.
async function keyboardPan(page, dialog, input, send, draft, first) {
  const originalWidth = (await dialog.boundingBox()).width;
  const original = await page.evaluate(() => {
    hostTest.innerHeight = Object.getOwnPropertyDescriptor(window, 'innerHeight');
    return innerHeight;
  });
  const update = (height, top, event) => page.evaluate(([height, top, event]) => {
    document.documentElement.style.setProperty('--safe-area-inset-top', '59px');
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: height });
    Object.assign(hostTest.viewport, {height, offsetTop: top});
    if (event) hostTest.viewport.dispatchEvent(new Event(event));
  }, [height, top, event]);
  const check = async (height, top) => {
    const r = await dialog.boundingBox();
    assert.equal(r.width, originalWidth, 'Keyboard alone must not switch to phone sizing');
    // A short editor can fit above the keyboard without following its edge.
    // A deep pan must still allow it to extend beyond the reduced innerHeight.
    assert.ok(r.y >= top + 59 && r.y+r.height <= top+height-12+1,
      JSON.stringify({height, top, r}));
    if (top >= height - 120) assert.ok(r.y+r.height > height, 'Pan was subtracted twice');
    const pet = dialog.locator('header .companion');
    const close = dialog.getByRole('button',{name:'Close',exact:true});
    for (const target of [pet, close, input, send]) {
      const b = await target.boundingBox();
      assert.ok(b && b.y >= r.y && b.y+b.height <= r.y+r.height && b.height >= 43,
        JSON.stringify({r, b}));
      assert.ok(await target.evaluate(el => {
        const rect = el.getBoundingClientRect();
        return el.contains(el.getRootNode().elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2));
      }), 'Control actually receives the tap');
    }
    assert.equal(await input.inputValue(), draft);
  };
  const height = Math.min(452, original - 130), pan = original - height - 49;
  await input.tap();
  if (first && original === 844) {
    // The pet starts high. A one-pixel pan in an already resized WebView
    // must not snap a composer that fits to the bottom edge.
    let last;
    for (const offset of [0,1,2,1,0]) {
      await update(height,offset,'scroll');
      await check(height,offset);
      const box=await input.boundingBox();
      if (last) assert.ok(Math.abs(last.y-box.y)<=1, JSON.stringify({last,box}));
      last=box;
    }
  }
  await update(height, pan, 'scroll');
  await check(height, pan);
  await update(height-44, pan+44, 'resize');
  await check(height-44, pan+44);
  if (first) {
    // Already focused. The accessory row changes after the last event.
    await input.tap();
    await page.waitForTimeout(65);
    await update(height, pan, null);
    await page.waitForTimeout(455);
    await check(height, pan);
  }
  await update(original, pan, 'resize');
  const restored = await dialog.boundingBox();
  assert.ok(restored.y >= 59 && restored.y + restored.height <= original,
    'Height can return before the pan clears');
  await page.evaluate(() => {
    if (hostTest.innerHeight) Object.defineProperty(window,'innerHeight',hostTest.innerHeight);
    else delete window.innerHeight;
    document.documentElement.style.removeProperty('--safe-area-inset-top');
    Object.assign(hostTest.viewport,{height:innerHeight,offsetTop:0});
    hostTest.viewport.dispatchEvent(new Event('resize'));
  });
  assert.equal(await page.evaluate(()=>innerHeight), original);
  assert.equal(await input.inputValue(), draft);
}

async function exercise(browser, width, height, theme, reduced) {
  const {page, errors} = await offlinePage(browser, width, height, theme, reduced, true, undefined, true);
  const placement = [320,736].includes(width) ? 'card' : 'floating';
  await page.evaluate(setup, placement);
  await page.evaluate(() => {
    const f = hostTest;
    f.viewport = Object.assign(new EventTarget(), { width:innerWidth, height:innerHeight, offsetLeft:0, offsetTop:0 });
    Object.defineProperty(window, 'visualViewport', {value:f.viewport});
    f.listing = { preferred_pipeline:'local', pipelines:[
      { id:'local', name:'House', conversation_engine:'conversation.home_assistant' }
    ] };
    f.view.setConfig({...f.config, taplin:{...f.config.taplin,conversation:'full',assistant_picker:'built_in'}});
    f.view.lovelace = f.dashboard;
    f.denial = {code:'unauthorized',message:'PRIVATE cause'};
    f.restore = () => f.identity();
    f.rejectList = () => {
      f.view.hass = { connected:true,user:{id:'one',is_admin:false},connection:f.connection,
        async callWS() { throw f.denial; } };
    };
    f.rejectList();
  });
  const pet = page.locator('button.pet');
  const button = name => page.getByRole('button',{name,exact:true});
  const dialog = page.getByRole('dialog',{name:'Text Assist'});
  const input = dialog.getByRole('textbox',{name:'Message'});
  const send = button('Send');
  const runs = () => page.evaluate(() => hostTest.runs.map(r => r.message));
  const denial = async () => {
    await dialog.getByText(/Access denied/).waitFor();
    assert.doesNotMatch(await dialog.innerText(), /PRIVATE/);
  };
  if (width === 390) {
    await pet.focus();
    for (let step = 0; step < 35; step++) await page.keyboard.press('ArrowUp');
    assert.ok((await pet.boundingBox()).y < 90);
  }
  await pet.press('Enter');
  await denial();
  assert.equal(await input.count(),0);
  await page.evaluate(() => hostTest.restore());
  await button('Try again').click();
  await button('Use as default').press('Enter');
  await input.waitFor();
  assert.equal(await input.getAttribute('aria-describedby'),'privacy');
  assert.equal(await input.getAttribute('autocorrect'),'on');
  assert.equal(await input.getAttribute('autocapitalize'),'sentences');
  assert.equal(await input.getAttribute('writingsuggestions'),'true');
  assert.equal(await input.getAttribute('autocomplete'),'off');
  assert.ok(await input.evaluate(el => el.spellcheck));
  assert.equal(await dialog.getByRole('log', {name:'Messages'}).getAttribute('aria-live'),'polite');
  const draft = 'A long draft on a small screen\nSecond line\nThird line';
  await keyboardPan(page, dialog, input, send, '', true);
  await input.fill(draft);
  await keyboardPan(page, dialog, input, send, draft, false);
  if (width <= 390) {
    // Simulate a phone with a top cutout. The keyboard can pan the visual
    // viewport independently of the layout, including a transient overscroll.
    const checkBounds = async (height, offsetTop, event) => {
      await page.evaluate(([height,offsetTop,event]) => {
        document.documentElement.style.setProperty('--safe-area-inset-top','59px');
        Object.assign(hostTest.viewport,{height,offsetTop});
        hostTest.viewport.dispatchEvent(new Event(event));
      },[height,offsetTop,event]);
      const top = Math.max(0,offsetTop) + 59;
      const bottom = Math.min(await page.evaluate(()=>innerHeight),height + offsetTop);
      for (const control of [dialog,button('Close'),input,send]) {
        const rect = await control.boundingBox();
        assert.ok(rect && rect.y >= top && rect.y+rect.height <= bottom,
          JSON.stringify({top,bottom,rect}));
      }
      assert.equal(await input.inputValue(),draft);
    };
    await checkBounds(300,0,'resize');
    await checkBounds(300,-34,'scroll');
    await checkBounds(300,87,'scroll');
    await checkBounds(height,0,'resize');
    await page.evaluate(()=>document.documentElement.style.removeProperty('--safe-area-inset-top'));
  }
  const resize = async (w,h,top) => {
    await page.evaluate(([width,height,offsetTop]) => {
      document.documentElement.style.fontSize = '150%';
      Object.assign(hostTest.viewport,{width,height,offsetTop});
      hostTest.viewport.dispatchEvent(new Event('resize'));
    }, [w,h,top]);
    const box = await send.boundingBox();
    assert.ok(box.width>=44 && box.height>=44 && box.x+box.width<=w && box.y>=top &&
      box.y+box.height<=top+h, JSON.stringify(box));
    assert.ok(await dialog.locator('.panel').evaluate(p => p.scrollWidth<=p.clientWidth+1));
    assert.equal(await input.inputValue(),draft);
    assert.deepEqual(await runs(),[]);
  };
  await resize(width,285,22);
  await page.setViewportSize({width:height,height:width});
  await resize(height,216,12);
  const tab = browser.browserType() === webkit && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
  await page.keyboard.press(tab);
  assert.ok(await send.evaluate(b => b.getRootNode().activeElement===b));
  await page.keyboard.press('Shift+' + tab);
  const focused = async control => {
    assert.ok(await control.evaluate(b => {
      const root = b.getRootNode(), rect = b.getBoundingClientRect();
      const parent = b.closest('.picker') || b.closest('.panel');
      const outside = root.querySelector('dialog').getBoundingClientRect(), inside = parent.getBoundingClientRect();
      return root.activeElement === b && rect.top >= Math.max(inside.top,outside.top)-1 &&
        rect.bottom <= Math.min(inside.bottom,outside.bottom)+1;
    }));
  };
  // The same verified assistant permits returning to an unsent draft.
  await button('Change assistant').click();
  await focused(dialog.getByRole('combobox'));
  await button('Back to chat').click();
  assert.equal(await input.inputValue(),draft);
  await page.evaluate(() => hostTest.rejectList());
  await button('Change assistant').click();
  await denial();
  assert.equal(await button('Back to chat').count(),0);
  assert.equal(await dialog.locator('textarea').inputValue(),'');
  await focused(button('Try again'));
  await page.evaluate(() => hostTest.restore());
  await button('Try again').click();
  await input.waitFor();
  assert.equal(await input.inputValue(),'');
  // A successful refresh can also revoke just the selected pipeline.
  await input.fill(draft);
  await page.evaluate(() => { hostTest.listing.pipelines[0].id='replacement'; });
  await button('Change assistant').click();
  await dialog.getByRole('combobox').waitFor();
  assert.equal(await button('Back to chat').count(),0);
  assert.equal(await dialog.locator('textarea').inputValue(),'');
  await page.evaluate(() => { hostTest.listing.pipelines[0].id='local'; });
  await button('Close').click();
  await pet.press('Enter');
  await input.waitFor();
  await focused(input);
  await input.fill('What day is it?');
  await send.click();
  await focused(button('Stop waiting'));
  await page.evaluate(() => hostTest.reply('Which month?', 'local', undefined, 'previous-topic', true));
  await dialog.getByText('Which month?',{exact:true}).waitFor();
  await focused(input);
  await page.setViewportSize({width,height});
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '';
    Object.assign(hostTest.viewport, {width:innerWidth, height:innerHeight, offsetTop:0});
    hostTest.viewport.dispatchEvent(new Event('resize'));
  });
  const ask = async text => { await input.fill(text); await send.click(); };
  await page.evaluate(() => {
    const f = hostTest;
    f.original = f.connection.subscribeMessage;
    f.connection.subscribeMessage = () => Promise.reject(f.denial);
  });
  await ask('This month');
  await denial();
  assert.equal((await runs()).length,1);
  assert.equal(await dialog.locator('[role=log] > *').count(),0);
  assert.equal(await button('Back to chat').count(),0);
  await page.evaluate(() => { hostTest.connection.subscribeMessage = hostTest.original; });
  await button('Use as default').click();
  if (width <= 390) {
    await page.evaluate(()=>{
      document.documentElement.style.setProperty('--safe-area-inset-top','59px');
      Object.assign(hostTest.viewport,{height:460,offsetTop:0});
      hostTest.viewport.dispatchEvent(new Event('resize'));
    });
    await ask('Long reply');
    await page.evaluate(()=>hostTest.reply('A long test reply. '.repeat(140)));
    await dialog.getByText(/^A long test reply/).waitFor();
    await input.fill(draft);
    await keyboardPan(page, dialog, input, send, draft, false);
    await page.evaluate(()=>{
      document.documentElement.style.setProperty('--safe-area-inset-top','59px');
      hostTest.viewport.height=460;
      hostTest.viewport.dispatchEvent(new Event('resize'));
    });
    await dialog.locator('.feed').evaluate(feed=>{feed.scrollTop=feed.scrollHeight;});
    assert.ok((await dialog.boundingBox()).y >= 59);
    assert.ok((await button('Close').boundingBox()).y >= 59);
    const box=await send.boundingBox();
    assert.ok(box.y+box.height <= 460);
    assert.equal(await input.inputValue(),draft);
    await page.evaluate(()=>{
      document.documentElement.style.removeProperty('--safe-area-inset-top');
      hostTest.viewport.height=innerHeight;
      hostTest.viewport.dispatchEvent(new Event('resize'));
    });
    await button('New chat').click();
  }
  for (const stage of ['error','intent-end']) {
    await ask('Try once');
    const last = (await runs()).at(-1);
    assert.equal(last.pipeline,'local');
    assert.ok(!('conversation_id' in last));
    await page.evaluate(stage => {
      const f = hostTest, emit = f.events.at(-1);
      emit({type:'run-start',data:{pipeline:'local'}});
      emit({type:stage,data:stage==='error' ? f.denial : {intent_output:{
        response:{response_type:'error',data:f.denial},conversation_id:'refused'}}});
      f.reply('PRIVATE late reply');
    }, stage);
    await denial();
    assert.equal(await dialog.locator('[role=log] > *').count(),0);
    await button('Use as default').click();
    if (width <= 390) {
      await page.evaluate(()=>{
        document.documentElement.style.setProperty('--safe-area-inset-top','59px');
        Object.assign(hostTest.viewport,{height:300,offsetTop:-34});
        hostTest.viewport.dispatchEvent(new Event('scroll'));
      });
      await input.focus();
      await input.fill(draft);
      const closeBox=await button('Close').boundingBox();
      const composer=await input.boundingBox();
      const action=await send.boundingBox();
      assert.ok(closeBox.y>=59 && closeBox.y+closeBox.height<=composer.y &&
        composer.y+composer.height<=266 && action.y+action.height<=266,
        JSON.stringify({closeBox,composer,action}));
      await page.evaluate(()=>{
        document.documentElement.style.removeProperty('--safe-area-inset-top');
        Object.assign(hostTest.viewport,{height:innerHeight,offsetTop:0});
        hostTest.viewport.dispatchEvent(new Event('resize'));
      });
    }
  }
  const expectedTurns = width <= 390 ? 4 : 3;
  assert.equal((await runs()).length,expectedTurns);
  assert.equal(await page.evaluate(() => hostTest.released),expectedTurns);
  await input.press('Escape');
  await dialog.waitFor({state:'detached'});
  assert.ok(await pet.evaluate(b => b.getRootNode().activeElement===b));
  assert.doesNotMatch(await page.evaluate(() => JSON.stringify(localStorage)),/PRIVATE|topic|month|draft/);
  if (width<=390) {
    await page.setViewportSize({width:height,height:width});
    await page.locator('.beacon').tap();
    const settings = page.getByRole('dialog',{name:'Taplin settings'});
    assert.ok(await settings.evaluate(d => d.scrollWidth <= d.clientWidth+1 && d.scrollHeight <= d.clientHeight+1));
  }
  assert.deepEqual(errors,[]);
  await page.context().close();
  console.log('PASS visual keyboard, larger text and refusal recovery',width,placement);
}
matrix(exercise).catch(error => { console.error(error); process.exitCode=1; });
