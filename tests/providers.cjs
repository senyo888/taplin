// Disconnected browser with a synthetic HA connection. No provider, token or account.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium, webkit, matrix, offlinePage, captures } = require('./offline.cjs');
const { setup } = require('./host.cjs');

const local = { id: 'local', name: 'House', conversation_engine: 'conversation.home_assistant' };
const ai = { id: 'night', name: 'Evening AI', conversation_engine: 'conversation.sample_ai' };
const rows = [local, ai, { ...ai, id: 'last_used' }, { ...ai, id: 'preferred' },
  { ...ai, id: 'broken', conversation_engine: 'sensor.weather' }, null, null,
  { ...ai, id: 'invalid', name: 'Spoof\u202e' }, { ...ai, id: 'bad', name: '' },
  { ...local, id: 'duplicate' }, { ...ai, id: 'duplicate' }];

function controls(page) {
  const dialog = page.getByRole('dialog', { name: 'Text Assist' });
  const button = name => dialog.getByRole('button', { name, exact: true });
  const menu = dialog.getByRole('combobox', { name: 'Choose an assistant' });
  const accept = dialog.getByRole('checkbox');
  const use = button('Use as default');
  const input = dialog.getByRole('textbox');
  const send = button('Send');
  const open = async () => { await page.locator('button.pet').tap(); await dialog.waitFor(); };
  const close = async () => { await button('Close').click(); await dialog.waitFor({ state: 'detached' }); };
  const ask = async text => { await input.fill(text); await send.click(); };
  const change = button('Change assistant');
  const log = dialog.getByRole('log');
  return { dialog, button, menu, accept, use, input, send, open, close, ask, change, log };
}

async function exercise(browser, width, height, theme, reduced) {
  const { page, errors } = await offlinePage(browser, width, height, theme, reduced, true, undefined, true);
  const { dialog, button, menu, accept, use, input, send, open, close, ask, change, log } = controls(page);
  const placement = [320, 736].includes(width) ? 'card' : 'floating';
  const mount = async () => {
    await page.evaluate(setup, placement);
    await page.evaluate(pipelines => {
      const f = hostTest;
      f.listing = { preferred_pipeline: 'local', pipelines };
      f.configure = (picker = 'all', extra = {}) => {
        f.view.setConfig({ ...f.config, taplin: { ...f.config.taplin, conversation: 'full',
          assistant_picker: picker, ...extra } });
      };
      f.configure();
      f.view.lovelace = f.dashboard;
    }, rows);
  };
  const runs = () => page.evaluate(() => hostTest.runs.map(r => r.message));
  const stored = () => page.evaluate(() => Object.entries(localStorage));
  const chooseAI = async () => { await menu.selectOption({ label: 'Evening AI' }); await accept.check(); };
  const capture = async name => {
    if (captures && browser.browserType() === chromium) {
      await page.screenshot({ path: path.join(captures, width + '-provider-' + name + '.png') });
    }
  };
  await mount();
  assert.deepEqual(await page.evaluate(() => hostTest.calls), []);
  // The launcher key may still be held when the modal takes focus.
  // During lookup the message field is hidden and the pet can receive it.
  await page.evaluate(() => { hostTest.wait = true; });
  await page.locator('button.pet').focus();
  await page.keyboard.down('Enter');
  await dialog.waitFor();
  await button('Dismiss text Assist').focus();
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  assert.ok(await dialog.isVisible());
  await page.evaluate(() => { hostTest.release(); hostTest.wait = false; });
  await menu.waitFor();
  assert.deepEqual(await menu.locator('option').allTextContents(), ['Select an assistant', 'House · Preferred', 'Evening AI']);
  assert.deepEqual(await page.evaluate(() => hostTest.calls), [{ type: 'assist_pipeline/pipeline/list' }]);
  assert.equal(await input.count(), 0);
  await menu.selectOption({ label: 'Evening AI' });
  assert.ok(await dialog.getByText(ai.conversation_engine).isVisible());
  assert.match(await dialog.innerText(), /charge fees/);
  assert.match(await accept.getAttribute('aria-describedby'), /\bdetails\b/);
  assert.match(await dialog.locator('#details').innerText(), /personal notes/);
  assert.ok(await use.isDisabled());
  await use.evaluate(b => { b.disabled = false; b.click(); });
  assert.equal(await input.count(), 0);
  await accept.check();
  await menu.selectOption({ label: 'House · Preferred' });
  assert.ok(!await accept.count());
  await menu.selectOption({ label: 'Evening AI' });
  assert.ok(!await accept.isChecked());
  assert.ok(await use.isDisabled());
  await capture('choice');
  assert.deepEqual(await stored(), []);
  await accept.check();
  await use.press('Enter');
  assert.ok(await input.evaluate(e => e.getRootNode().activeElement === e));
  assert.ok(await send.isDisabled());
  assert.deepEqual(await runs(), []);
  assert.equal((await stored()).length, 1);
  const [[key, record]] = await stored();
  assert.match(key, /^tapling:assistant:v1:/);
  assert.deepEqual(JSON.parse(record), [ai.id, ai.conversation_engine, ai.name]);
  await ask('Which lights are on?');
  assert.ok(await change.isDisabled());
  assert.deepEqual(await runs(), [{ type: 'assist_pipeline/run', pipeline: ai.id, start_stage: 'intent',
    end_stage: 'intent', input: { text: 'Which lights are on?' } }]);
  await page.evaluate(() => hostTest.reply('The floor lamp is on.', 'night', undefined, 'private-topic'));
  await dialog.getByText('The floor lamp is on.').waitFor();
  await capture('reply');
  assert.ok(await dialog.evaluate(d => d.scrollWidth <= d.clientWidth + 1));
  const title = await dialog.getByRole('heading', { name: 'Text Assist' }).boundingBox();
  assert.ok(title.height < 38, 'The heading must stay readable on small cards');
  await input.fill('A private draft');
  await change.click();
  await menu.selectOption({ label: 'Evening AI' });
  assert.ok((await menu.boundingBox()).height >= 44);
  if (width >= 390) {
    assert.ok(await dialog.locator('.picker').evaluate(el => el.scrollHeight <= el.clientHeight + 1),
      'The consent and saved-choice controls should fit together');
  }
  await button('Back to chat').click();
  assert.equal(await input.inputValue(), 'A private draft');
  await ask('How bright is it?');
  assert.equal((await runs())[1].conversation_id, 'private-topic');
  await page.evaluate(() => hostTest.reply('70%', 'night'));
  await dialog.getByText('70%').waitFor();
  await button('New chat').click();
  assert.equal(await log.textContent(), '');
  await ask('Which lights are on?');
  assert.equal((await runs())[2].pipeline, ai.id);
  assert.ok(!('conversation_id' in (await runs())[2]));
  await close();
  await page.evaluate(() => hostTest.reply('PRIVATE LATE', 'night'));
  await open();
  assert.equal(await log.textContent(), '');
  assert.ok(await change.isVisible());
  assert.deepEqual(await stored(), [[key, record]]);
  await close();

  // Same browser and view after reloading. No messages, no new approval, no send.
  await page.reload();
  await mount();
  await open();
  assert.ok(await input.isVisible());
  assert.ok((await dialog.innerText()).includes(ai.name));
  assert.match(await dialog.locator('#privacy').innerText(), /personal notes/);
  assert.equal(await log.textContent(), '');
  assert.deepEqual(await runs(), []);
  await page.evaluate(() => hostTest.identity('two'));
  await open();
  assert.ok(await menu.isVisible());
  await use.click();
  assert.equal((await stored()).length, 2);
  await page.evaluate(() => hostTest.identity());
  await open();
  assert.match(await dialog.innerText(), /Evening AI/);
  await page.evaluate(() => {
    history.pushState({}, '', '/taplin/studio');
    hostTest.config.path = 'studio';
    hostTest.configure();
  });
  await open();
  assert.ok(await menu.isVisible());
  await close();
  await page.evaluate(() => {
    history.pushState({}, '', '/taplin/test');
    hostTest.config.path = 'test';
    hostTest.configure();
  });
  await open();
  await change.click();
  await capture('change');
  await menu.selectOption({ label: 'House · Preferred' });
  await use.click();
  assert.equal(await input.inputValue(), '');
  await ask('What is the date?');
  assert.equal((await runs())[0].pipeline, local.id);
  assert.ok(!('conversation_id' in (await runs())[0]));
  await page.evaluate(() => hostTest.reply('Sunday'));
  await dialog.getByText('Sunday').waitFor();
  await change.click();
  await chooseAI();
  await use.click();
  assert.equal(await log.textContent(), '');
  await ask('What is the time?');
  assert.equal((await runs())[1].pipeline, ai.id);
  assert.ok(!('conversation_id' in (await runs())[1]));
  await page.evaluate(() => hostTest.reply('Noon', 'night'));
  await close();
  await page.evaluate(() => hostTest.configure('built_in'));
  await open();
  assert.deepEqual(await menu.locator('option').allTextContents(), ['Select an assistant', 'House · Preferred']);
  assert.ok(await use.isDisabled());
  await close();
  await page.evaluate(() => hostTest.configure());
  await open();
  await page.evaluate(() => { hostTest.listing.pipelines[1].conversation_engine = 'conversation.different'; });
  await ask('Do not redirect this');
  await dialog.getByText(/Nothing sent/).waitFor();
  assert.equal((await runs()).length, 2);
  assert.ok(await use.isDisabled());
  await button('Forget default').click();
  assert.ok(!(await stored()).some(([k]) => k === key));
  assert.equal((await stored()).length, 1, 'Preserve other accounts');
  await close();

  // No automatic fallback, even if the preferred assistant itself uses a provider.
  await page.evaluate(({ ai, local, key }) => {
    localStorage.setItem(key, 'not a valid record');
    hostTest.listing = { preferred_pipeline: ai.id, pipelines: [local, ai] };
  }, { ai, local, key });
  await open();
  assert.ok(await use.isDisabled());
  await button('Forget default').click();
  assert.ok(await use.isDisabled());
  await menu.selectOption({ label: 'Evening AI · Preferred' });
  await accept.check();
  await use.click();
  await page.evaluate(() => { hostTest.listing.preferred_pipeline = 'local'; });
  await ask('What is twelve plus nine?');
  assert.deepEqual((await runs()).at(-1), { type: 'assist_pipeline/run', pipeline: 'night',
    start_stage: 'intent', end_stage: 'intent', input: { text: 'What is twelve plus nine?' } });
  // A text reply can use the action_done envelope with no device targets.
  // Intermediate tool events must never become chat messages or preferences.
  await page.evaluate(() => {
    const emit = hostTest.events.at(-1);
    emit({ type: 'run-start', data: { pipeline: 'night' } });
    emit({ type: 'intent-start' });
    emit({ type: 'intent-progress', data: { chat_log_delta: {
      tool_calls: [{ id: 'synthetic-call', tool_name: 'example_notes', tool_args: { action: 'read' } }]
    } } });
    emit({ type: 'intent-progress', data: { chat_log_delta: {
      role: 'tool_result', tool_call_id: 'synthetic-call', content: 'PRIVATE RESULT'
    } } });
  });
  assert.equal(await log.locator('article.reply').count(), 0);
  assert.doesNotMatch(await dialog.innerText(), /PRIVATE|example_notes|synthetic-call/);
  assert.ok(await button('Stop waiting').isVisible());
  await page.evaluate(() => {
    const emit = hostTest.events.at(-1);
    emit({ type: 'intent-end', data: { intent_output: {
      conversation_id: 'example-topic',
      response: { response_type: 'action_done', data: { targets: [], success: [], failed: [] },
        speech: { plain: { speech: '21' } } }
    } } });
    emit({ type: 'run-end' });
  });
  await dialog.getByText('21', { exact: true }).waitFor();
  assert.doesNotMatch(await dialog.innerText(), /PRIVATE/);
  assert.doesNotMatch(JSON.stringify(await stored()), /PRIVATE|example-topic|example_notes|synthetic-call/);
  // A partial stream cannot be replayed or leave context on the next turn.
  await ask('A follow-up');
  assert.deepEqual((await runs()).at(-1), { type: 'assist_pipeline/run', pipeline: 'night',
    start_stage: 'intent', end_stage: 'intent', input: { text: 'A follow-up' }, conversation_id: 'example-topic' });
  await page.evaluate(() => {
    const emit = hostTest.events.at(-1);
    emit({ type: 'run-start', data: { pipeline: 'night' } });
    emit({ type: 'intent-progress', data: { chat_log_delta: { content: 'PRIVATE PARTIAL' } } });
    emit({ type: 'run-end' });
    hostTest.reply('PRIVATE LATE', 'night', emit);
  });
  await dialog.getByText(/Check the result before trying again/).waitFor();
  assert.equal(await log.locator('article.reply').count(), 1);
  assert.doesNotMatch(await dialog.innerText(), /PRIVATE/);
  await ask('Fresh question');
  assert.ok(!('conversation_id' in (await runs()).at(-1)));
  assert.equal((await runs()).at(-1).pipeline, ai.id);
  await page.evaluate(() => hostTest.reply('Recovered', 'night'));
  await dialog.getByText('Recovered', { exact: true }).waitFor();
  // A provider can perform work before reporting no match. Never encourage
  // a retry based on this code alone, even without progress events.
  for (const progress of [false,true]) {
    await ask('Check a target');
    await page.evaluate(progress => {
      const emit = hostTest.events.at(-1);
      emit({type:'run-start',data:{pipeline:'night'}});
      if (progress) emit({type:'intent-progress',data:{chat_log_delta:{tool_calls:[{id:'PRIVATE'}]}}});
      emit({type:'intent-end',data:{intent_output:{response:{response_type:'error',
        data:{code:'no_valid_targets'},speech:{plain:{speech:'PRIVATE'}}}}}});
      emit({type:'run-end'});
    },progress);
    await dialog.getByText(/Check the result before trying again/).waitFor();
    assert.equal(await log.locator('article.hint').count(),0);
    assert.doesNotMatch(await dialog.innerText(),/PRIVATE/);
  }
  const delivered = (await runs()).length;
  assert.equal(delivered, 7);
  await page.evaluate(() => { hostTest.listing.pipelines[1].name = 'Renamed'; });
  await ask('Blocked after rename');
  await dialog.getByText(/Nothing sent/).waitFor();
  assert.equal((await runs()).length, delivered);
  await close();
  await page.evaluate(() => { hostTest.denyList = true; });
  await open();
  await button('Try again').waitFor();
  assert.ok(!(await dialog.innerText()).includes('PRIVATE'));
  await page.evaluate(() => { hostTest.denyList = false; hostTest.wait = true; });
  await button('Try again').click();
  await page.evaluate(() => { hostTest.identity('three'); hostTest.release(); hostTest.wait = false; });
  assert.equal(await dialog.count(), 0);
  await open();
  assert.ok(await use.isEnabled());
  await use.click();
  await page.evaluate(() => { hostTest.wait = true; });
  await ask('Never send after sign-out');
  await page.waitForFunction(() => typeof hostTest.release === 'function');
  await page.evaluate(() => { hostTest.view.hass = null; hostTest.release(); hostTest.wait = false; });
  await page.waitForFunction(() => !hostTest.release);
  assert.equal(await dialog.count(), 0);
  assert.equal((await runs()).length, delivered);
  await page.evaluate(() => {
    const f = hostTest;
    for (const extra of [{ assistant_picker: true }, { assistant_picker: 'any' }, { assistant_picker: null },
      { pipeline_id: 'local' }, { conversation: 'trial' }]) {
      let failed = false;
      try { f.configure('all', extra); } catch { failed = true; }
      if (!failed) throw Error('Incompatible picker configuration accepted');
    }
    f.view.remove();
  });
  const { listeners, observers, timers, forbidden } = await page.evaluate(() => window.stats);
  assert.deepEqual({ listeners, observers, timers, forbidden }, { listeners:0, observers:0, timers:0, forbidden:[] });
  assert.deepEqual(errors, []);
  await page.context().close();
  console.log('PASS assistant selection, consent, default, session changes and stale results', width);
}

// Use the host font size as well as the browser default. A mobile WebKit
// select can otherwise shrink below its declared minimum touch target.
async function selectorLayout(browser) {
  const { page, errors } = await offlinePage(browser,390,844,'dark',true,true,undefined,true);
  const { dialog, menu, use, accept, open, close, change, input, button } = controls(page);
  const pet = page.locator('button.pet');
  try {
    await page.evaluate(setup,'floating');
    await page.evaluate(({ ai, local }) => {
      document.documentElement.style.fontSize = '14px';
      document.documentElement.style.setProperty('--safe-area-inset-top','59px');
      const f = hostTest;
      f.listing = { preferred_pipeline: ai.id, pipelines: [local, ai] };
      f.view.setConfig({ ...f.config, taplin: { placement: 'floating', conversation: 'full', assistant_picker: 'all' } });
      f.view.lovelace = f.dashboard;
    }, { ai, local });
    const layout = async () => {
      const d = await dialog.boundingBox(), field = await menu.boundingBox();
      assert.ok(d.y >= 58 && d.x >= 0 && d.y + d.height <= 844);
      assert.ok(field.height >= 44 && field.width <= d.width);
      assert.ok(await dialog.locator('header .companion').isVisible());
      assert.ok((await use.boundingBox()).y - field.y - field.height < 90, 'No large empty space before Use');
      return [d.x,d.y,d.width,d.height,field.x,field.y].map(Math.round);
    };
    await open();
    await menu.selectOption({index:0});
    const first = await layout();
    assert.equal(await menu.getAttribute('aria-describedby'), null);
    await close();
    const origin = await pet.boundingBox();
    for (let n = 0; n < 12; n++) await pet.press('ArrowUp');
    assert.ok(Math.abs((await pet.boundingBox()).y - origin.y) > 100);
    await open();
    await menu.selectOption({index:0});
    assert.deepEqual(await layout(), first, 'Same chooser beside an edge or in the middle');
    await menu.selectOption({ index:2 });
    assert.equal(await menu.getAttribute('aria-describedby'), 'details');
    assert.ok(await use.isDisabled());
    await accept.check();
    await use.click();
    await input.fill('Unsent layout check');
    await change.click();
    await accept.waitFor();
    assert.ok(await use.isDisabled(), 'Consent resets when changing the default');
    await page.evaluate(()=>document.documentElement.style.removeProperty('--safe-area-inset-top'));
    await page.setViewportSize({width:320,height:568});
    await button('Forget default').waitFor();
    await page.waitForFunction(()=>innerWidth===320);
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    assert.ok(await dialog.locator('.picker').evaluate(el => el.scrollHeight <= el.clientHeight+1));
    await page.setViewportSize({width:568,height:320});
    await page.evaluate(() => { document.documentElement.style.fontSize = '23px'; });
    await page.waitForFunction(() => innerHeight === 320);
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    const back = button('Back to chat');
    const tab = browser.browserType() === webkit && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
    for (let n = 0; n < 8 && !await back.evaluate(b => b.matches(':focus')); n++) {
      await page.keyboard.press(tab);
    }
    assert.ok(await back.evaluate(b => {
      const r = b.getBoundingClientRect();
      return b.matches(':focus') && r.top >= 0 && r.bottom <= innerHeight &&
        b.contains(b.getRootNode().elementFromPoint(r.x+r.width/2, r.y+r.height/2));
    }), 'Keyboard navigation reveals a reachable return control at large type');
    await page.keyboard.press('Enter');
    assert.ok(await input.evaluate(el => el.matches(':focus')));
    assert.equal(await input.inputValue(),'Unsent layout check');
    assert.equal(await page.evaluate(()=>hostTest.runs.length),0);
    assert.deepEqual(errors,[]);
    await close();
    console.log('PASS chooser position, 14px host type, short phone, rotation and unsent return');
  } finally { await page.context().close(); }
}

async function storageProbe(browser) {
  const { page, errors } = await offlinePage(browser, 390, 844, 'light', true, true, undefined, true);
  const { dialog, open, close, use, change, accept, menu, ask, button } = controls(page);
  await page.evaluate(setup, 'floating');
  await page.evaluate(({ ai, local }) => {
    const f = hostTest;
    f.listing = { preferred_pipeline: 'local', pipelines: [local, ai, { ...ai, id: 'other' }] };
    f.view.setConfig({ ...f.config, taplin: { placement: 'floating', conversation: 'full', assistant_picker: 'all' } });
    f.view.lovelace = f.dashboard;
  }, { ai, local });
  await open();
  await menu.selectOption({ label: 'Evening AI · night' });
  await accept.check();
  await use.click();
  await close();
  await open();
  assert.match(await dialog.innerText(), /conversation.sample_ai · Pipeline night/);
  const [key, first] = await page.evaluate(() => Object.entries(localStorage)[0]);
  const second = JSON.stringify([local.id, local.conversation_engine, local.name]);
  const other = await page.context().newPage();
  const url = page.url();
  await other.route('**/*', route => route.request().url() === url ?
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Second client</title>' }) : route.abort());
  await other.goto(url);
  const setOther = value => other.evaluate(({ key, value }) => {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  }, { key, value });
  const stored = () => other.evaluate(k => localStorage.getItem(k), key);
  assert.equal(await stored(), first);

  // During a delayed Change, a different tab selects another default.
  await page.evaluate(() => { hostTest.wait = true; });
  await change.click();
  const forget = button('Forget default');
  assert.equal(await forget.count(), 0);
  await setOther(second);
  await page.evaluate(() => { hostTest.wait = false; hostTest.release(); });
  await dialog.getByText('Default · House').waitFor();
  await setOther(first);
  await forget.click();
  assert.equal(await stored(), first);
  await dialog.getByText(/Default · Evening AI · night/).waitFor();
  await page.evaluate(() => {
    Storage.prototype.removeItem = () => { throw new Error('PRIVATE STORAGE'); };
    Storage.prototype.setItem = () => { throw new Error('PRIVATE STORAGE'); };
  });
  await forget.click();
  assert.ok(await forget.isVisible());
  assert.match(await dialog.innerText(), /Could not remove/);
  assert.equal(await stored(), first);
  await menu.selectOption({ label: 'House · Preferred' });
  await use.click();
  assert.match(await dialog.innerText(), /Unsaved choice/);
  await ask('Temporary question');
  assert.equal(await page.evaluate(() => hostTest.runs[0].message.pipeline), 'local');
  await page.evaluate(() => hostTest.reply('It is noon.'));
  await dialog.getByText('It is noon.').waitFor();
  await setOther(null);
  await ask('Blocked after changing in another tab');
  await dialog.getByText(/Nothing sent/).waitFor();
  assert.equal(await page.evaluate(() => hostTest.runs.length), 1);
  assert.equal(await stored(), null);
  await page.evaluate(() => {
    Storage.prototype.getItem = () => { throw new Error('PRIVATE READ'); };
  });
  await close();
  await open();
  await menu.selectOption({ label: 'Evening AI · night' });
  await accept.check();
  await button('Use until close').click();
  assert.match(await dialog.innerText(), /Unsaved choice/);
  await ask('Temporary assistant');
  await page.evaluate(() => hostTest.reply('Answer', 'night'));
  await dialog.getByText('Answer', { exact: true }).waitFor();
  await button('New chat').click();
  assert.ok(await change.isVisible());
  assert.equal(await dialog.getByRole('log').textContent(), '');
  await ask('Another question');
  const next = await page.evaluate(() => hostTest.runs.at(-1).message);
  assert.equal(next.pipeline, ai.id);
  assert.ok(!('conversation_id' in next));
  await close();
  await open();
  assert.ok(await menu.isVisible());
  assert.ok(!(await dialog.innerText()).includes('PRIVATE'));
  assert.equal(await stored(), null);
  await close();
  await page.evaluate(() => hostTest.view.remove());
  assert.deepEqual(errors, []);
  await page.context().close();

  const demo = await offlinePage(browser, 390, 844, 'light', false, true);
  const ui = controls(demo.page);
  await demo.page.click('#settings');
  await demo.page.selectOption('#mode', 'choose');
  await demo.page.click('#apply');
  await ui.open();
  await ui.menu.selectOption({ label: 'Evening AI' });
  await ui.accept.check();
  if (captures && browser.browserType() === chromium) {
    await demo.page.screenshot({ path: path.join(captures, 'demo-assistant.png') });
  }
  await ui.use.click();
  await ui.ask('Which lights are on?');
  await ui.dialog.getByText(/floor lamp is on/).waitFor();
  await ui.close();
  await ui.open();
  assert.match(await ui.dialog.innerText(), /Evening AI · Offline demo/);
  assert.equal(await ui.log.textContent(), '');
  assert.deepEqual(await demo.page.evaluate(() => stats.forbidden), []);
  assert.deepEqual(demo.errors, []);
  await demo.page.context().close();
  console.log('PASS duplicate names, conflicting tabs, storage failure and disconnected demo');
}

matrix(exercise, async browser => { await selectorLayout(browser); await storageProbe(browser); }).catch(error => { console.error(error); process.exitCode = 1; });
