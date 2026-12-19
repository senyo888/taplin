// HA-shaped objects only. No real account, socket, dashboard or service.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium, matrix, offlinePage, captures } = require('./offline.cjs');

function setup(placement) {
  if (placement === 'card') Object.defineProperty(window, 'navigation', { value: undefined });
  const view = document.createElement('taplin-view');
  document.body.replaceChildren(view);
  document.body.style.cssText = 'display:block;margin:0;background:Canvas;color:CanvasText;font:16px system-ui';
  const tile = document.createElement('button');
  tile.textContent = 'Independent room control';
  tile.style.cssText = 'height:64px;font:inherit';
  tile.onclick = () => tile.textContent = 'Room control works';
  view.cards = [tile];
  const link = document.createElement('span');
  link.textContent = 'Synthetic dashboard';
  view.badges = [link];
  const f = window.hostTest = {
    view, calls: [], runs: [], released: 0, refs: new Set(), events: [],
    pipeline: 'local', agent: 'conversation.home_assistant', dashboard: { editMode: false },
    config: { type: 'custom:taplin-view', path: 'test', taplin: { placement } },
    connection: {
      connected: true,
      addEventListener(type, cb) { if (type === 'disconnected') f.refs.add(cb); },
      removeEventListener(type, cb) { if (type === 'disconnected') f.refs.delete(cb); },
      subscribeMessage(callback, message, options) {
        f.runs.push({ message, options });
        f.events.push(callback);
        if (f.denied) return Promise.reject(Error('PRIVATE DETAIL'));
        const stop = async () => { f.released++; };
        if (f.hold) return new Promise(resolve => { f.ack = () => resolve(stop); });
        return Promise.resolve(stop);
      }
    },
    identity(id = 'one', admin = false, conn = f.connection) {
      if (f.app) f.app.hass = { connected:true, user:{id,is_admin:admin}, connection:conn };
      f.view.hass = {
        connected: true, user: { id, is_admin: admin }, connection: conn, themes: f.themes,
        async callWS(request) {
          f.calls.push(request);
          if (f.denyList) throw Error('PRIVATE PERMISSION');
          if (f.wait) {
            await new Promise(resolve => { f.release = resolve; });
            f.release = undefined;
          }
          if (f.listing) return f.listing;
          return { preferred_pipeline: f.pipeline, pipelines: [
            { id: 'local', conversation_engine: f.agent }, { id: 'other', conversation_engine: 'homeassistant' }
          ] };
        }
      };
    },
    reply(text, id = 'local', callback = f.events.at(-1), topic = 'topic', more = false) {
      callback({ type: 'run-start', data: { pipeline: id } });
      callback({ type: 'intent-start' });
      callback({ type: 'intent-progress', data: { chat_log_delta: 'PRIVATE DELTA' } });
      callback({ type: 'intent-end', data: { intent_output: { conversation_id: topic, continue_conversation: more,
        response: { response_type: 'query_answer', speech: { plain: { speech: text } } } } } });
      callback({ type: 'run-end' });
    }
  };
  view.setConfig(f.config);
  f.identity();
}

async function fullConversation(page, placement, capture) {
  const pet = page.locator('button.pet');
  const input = page.getByRole('textbox');
  const log = page.getByRole('log');
  const send = page.getByRole('button', { name: 'Send', exact: true });
  const reset = page.getByRole('button', { name: 'New chat', exact: true });
  const runs = () => page.evaluate(() => hostTest.runs.map(r => r.message));
  const ask = async text => { await input.fill(text); await send.click({ timeout: 2500 }); };
  const configure = mode => page.evaluate(({ placement, mode }) => {
    const f = hostTest;
    f.view.setConfig({ ...f.config, taplin: { placement, conversation: mode } });
  }, { placement, mode });
  const before = (await runs()).length;
  await configure('full');
  assert.equal(await input.count(), 0);
  await pet.click();
  assert.equal(await log.textContent(), '');
  await capture('full-open');
  await input.fill('   ');
  assert.ok(await send.isDisabled());
  // A long paste must never silently send a shortened command.
  const tooLong = 'x'.repeat(501);
  await input.fill(tooLong);
  assert.equal(await input.inputValue(), tooLong);
  assert.ok(await page.getByRole('alert').isVisible());
  assert.ok(await send.isDisabled());
  await input.press('Enter');
  assert.equal(await input.inputValue(),tooLong);
  await send.evaluate(button => { button.disabled = false; button.click(); });
  assert.equal((await runs()).length, before);
  const question = 'How warm is the studio?';
  await input.fill(question);
  assert.ok(await page.getByRole('alert').isHidden());
  await input.press('Shift+Enter');
  await input.pressSequentially('In °C, please.');
  const text = await input.inputValue();
  assert.equal(text, question + '\nIn °C, please.');
  assert.equal((await runs()).length, before);
  await input.evaluate(el => {
    el.dispatchEvent(new CompositionEvent('compositionstart'));
    el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',isComposing:true}));
    el.dispatchEvent(new InputEvent('beforeinput',{inputType:'insertLineBreak',cancelable:true}));
    el.dispatchEvent(new CompositionEvent('compositionend'));
    el.dispatchEvent(new InputEvent('beforeinput',{inputType:'insertParagraph',cancelable:true}));
    el.dispatchEvent(new KeyboardEvent('keyup',{key:'Enter'}));
    el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',repeat:true}));
  });
  assert.equal((await runs()).length,before);
  await input.press('Enter');
  await page.locator('dialog[open] .send').evaluate(button => { button.click(); button.click(); });
  assert.deepEqual((await runs()).slice(before), [{ type: 'assist_pipeline/run', pipeline: 'local',
    start_stage: 'intent', end_stage: 'intent', input: { text } }]);
  assert.equal(await reset.isEnabled(), false);
  await page.evaluate(() => hostTest.reply('The studio is 21 °C.', 'local', undefined, 'first'));
  await page.getByText('The studio is 21 °C.').waitFor();
  await ask('And the humidity?');
  assert.equal((await runs()).at(-1).conversation_id, 'first');
  await page.evaluate(() => hostTest.reply('Which room?', 'local', undefined, 'second', true));
  await page.getByText('Which room?').waitFor();
  assert.ok(await page.getByRole('dialog').getByRole('status').filter({ hasText: /waiting for your reply/i }).isVisible());
  await ask('The studio');
  assert.equal((await runs()).at(-1).conversation_id, 'second');
  await page.evaluate(() => hostTest.reply('Humidity in the studio is 48%.'));
  await page.getByText('Humidity in the studio is 48%.').waitFor();
  await capture('full-reply');
  assert.ok(await log.evaluate(el => {
    const reply = el.lastElementChild.getBoundingClientRect();
    const feed = el.parentElement.getBoundingClientRect();
    return reply.top >= feed.top && reply.bottom <= feed.bottom + 1;
  }), 'A short final reply must fit above the restored composer');
  await reset.click();
  assert.equal(await log.textContent(), '');
  assert.ok(await input.evaluate(e => e.getRootNode().activeElement === e));
  assert.equal((await runs()).length, before + 3);
  await ask('Which windows are open?');
  assert.ok(!('conversation_id' in (await runs()).at(-1)));
  await page.getByRole('button', { name: 'Stop waiting' }).click();
  await ask('Is the studio warm?');
  await page.evaluate(() => {
    hostTest.reply('PRIVATE LATE', 'local', hostTest.events.at(-2));
    hostTest.reply('<b>Plain text</b>', 'local', undefined, null);
  });
  await page.getByText('<b>Plain text</b>').waitFor();
  assert.ok(await page.getByRole('dialog').getByRole('status').filter({ hasText: /complete request/i }).isVisible());
  assert.equal(await log.locator('.reply div b').count(), 0);
  assert.ok(!(await log.textContent()).includes('PRIVATE'));
  await ask('Can we talk about that?');
  assert.ok(!('conversation_id' in (await runs()).at(-1)));
  await page.evaluate(() => {
    const cb = hostTest.events.at(-1);
    cb({ type: 'run-start', data: { pipeline: 'local' } });
    cb({ type: 'intent-end', data: { intent_output: { conversation_id: 'stale',
      response: { response_type: 'error', data: { code: 'no_intent_match' },
        speech: { plain: { speech: 'PRIVATE DETAIL' } } } } } });
    cb({ type: 'run-end' });
  });
  await page.getByText(/rephras/i).waitFor({ timeout: 1500 });
  assert.equal(await page.getByText(/PRIVATE/).count(), 0);
  await ask('Is it open?');
  assert.ok(!('conversation_id' in (await runs()).at(-1)));
  await configure('trial');
  await page.evaluate(() => hostTest.reply('PRIVATE AFTER CHANGE'));
  assert.equal(await input.count(), 0);
  await pet.click();
  assert.equal(await log.textContent(), '');
  await input.fill(question);
  assert.ok(await send.isDisabled());
  assert.equal((await runs()).length, before + 7);
  await page.keyboard.press('Escape');

  // A changed preferred pipeline or a non-local agent cannot receive a draft.
  await configure('full');
  await pet.click();
  await ask('Which rooms have open windows?');
  await page.evaluate(() => { hostTest.reply('No windows are open.'); hostTest.pipeline = 'other'; });
  await page.getByText('No windows are open.').waitFor();
  await reset.click();
  assert.equal(await log.textContent(), '');
  await ask('And doors?');
  await page.getByText(/assistant unavailable or changed/).waitFor();
  assert.equal((await runs()).length, before + 8);
  await page.keyboard.press('Escape');
  await page.evaluate(() => { hostTest.pipeline = 'local'; hostTest.agent = 'conversation.external'; });
  await pet.click();
  await ask('Is it cold outside?');
  await page.getByText(/assistant unavailable or changed/).waitFor();
  assert.equal((await runs()).length, before + 8);
  await page.evaluate(() => { hostTest.agent = 'homeassistant'; hostTest.wait = true; });
  await ask('What about tomorrow?');
  await page.evaluate(() => {
    const f = hostTest;
    f.identity('next');
    f.release();
    f.wait = false;
  });
  assert.equal(await input.count(), 0);
  await pet.click();
  assert.equal(await log.textContent(), '');
  assert.equal((await runs()).length, before + 8);
  await page.keyboard.press('Escape');

  // Exercise the real deadline once per engine, including an established ID.
  if (page.viewportSize().width === 390) {
    await pet.click();
    await ask('What is the date today?');
    await page.evaluate(() => hostTest.reply('Sunday', 'local', undefined, 'before-timeout'));
    await page.getByText('Sunday').waitFor();
    const start = Date.now();
    await ask('And tomorrow?');
    assert.equal((await runs()).at(-1).conversation_id, 'before-timeout');
    await page.getByText(/Timed out/).waitFor({ timeout: 23500 });
    assert.ok(Date.now() - start >= 19500);
    assert.equal((await runs()).length, before + 10);
    await ask('What time is it now?');
    assert.ok(!('conversation_id' in (await runs()).at(-1)));
    await page.evaluate(() => {
      hostTest.reply('PRIVATE TIMEOUT', 'local', hostTest.events.at(-2));
      hostTest.reply('It is noon.');
    });
    await page.getByText('It is noon.').waitFor();
    assert.ok(!(await log.textContent()).includes('PRIVATE'));
    await page.keyboard.press('Escape');
  }

  // No picker is configured. A refusal must clear content without letting
  // the next message silently follow a new preferred pipeline.
  const previous = (await runs()).length;
  await pet.click();
  await ask('First local question');
  await page.evaluate(() => {
    hostTest.events.at(-1)({type:'error',data:{code:'unauthorized'}});
    hostTest.pipeline='other';
  });
  await page.getByText(/Access denied/).waitFor();
  assert.equal(await log.textContent(),'');
  await ask('Stay with the original assistant');
  await page.getByText(/assistant unavailable or changed/).waitFor({timeout:1600});
  assert.equal((await runs()).length,previous+1);
  await page.keyboard.press('Escape');
  await page.evaluate(()=>{hostTest.pipeline='local';});
}

// A completed no-match is feedback about one question. A transport error
// or partial device result still leaves the outcome uncertain.
async function matchFeedback(page, capture) {
  const start = await page.evaluate(() => hostTest.runs.length);
  const input = page.getByRole('textbox');
  const log = page.getByRole('log');
  const turn = page.locator('dialog[open] .turn');
  const ask = async text => {
    await input.fill(text);
    await page.getByRole('button', { name:'Send', exact:true }).click();
    await page.getByRole('button', { name:'Stop waiting' }).waitFor();
    return page.evaluate(() => hostTest.runs.at(-1).message.conversation_id);
  };
  const noMatch = data => page.evaluate(data => {
    const emit = hostTest.events.at(-1);
    emit({type:'run-start',data:{pipeline:'local'}});
    emit({type:'intent-start'});
    emit({type:'intent-end',data:{intent_output:{conversation_id:'discard',continue_conversation:true,
      response:{response_type:'error',data,speech:{plain:{speech:'PRIVATE PROVIDER DETAIL'}}}}}});
  }, data);
  const end = () => page.evaluate(() => hostTest.events.at(-1)({type:'run-end'}));
  await page.locator('button.pet').click();
  const dialog = page.getByRole('dialog');
  assert.equal(await dialog.locator('.start button').count(),0);
  const opening = await dialog.boundingBox();
  assert.ok(opening.height < 300);
  assert.equal(await input.inputValue(),'');
  assert.equal(await page.evaluate(() => hostTest.runs.length),start);
  assert.equal(await ask('How warm is it'), undefined);
  assert.ok((await dialog.boundingBox()).height > opening.height);
  await noMatch({code:'no_valid_targets'});
  assert.equal(await log.locator('article').count(),1);
  await end();
  await input.waitFor();
  assert.match(await log.innerText(), /room or device/i);
  assert.equal(await turn.textContent(),'');
  assert.equal(await ask('Hello'), undefined);
  await page.evaluate(() => hostTest.reply('Hello from Home Assistant.', 'local', undefined, 'greeting'));
  await input.waitFor();
  assert.equal(await ask('What is your name'), 'greeting');
  await noMatch({code:'no_valid_targets',success:[],failed:[]});
  await end();
  await input.waitFor();
  assert.equal(await turn.textContent(),'');
  assert.deepEqual(await log.locator('article').evaluateAll(rows => rows.map(r=>r.className)),
    ['user','hint','user','reply','user','hint']);
  assert.doesNotMatch(await log.innerText(),/PRIVATE/);
  await capture('unmatched');
  for (const data of [{code:'no_valid_targets',failed:[{}]}, {code:'no_valid_targets',success:[{}]},
      {code:'no_valid_targets',failed:'invalid'}, {code:'unknown'}]) {
    assert.equal(await ask('Check the studio'), undefined);
    await noMatch(data);
    await end();
    await input.waitFor();
    assert.match(await turn.textContent(),/Check the result/);
  }
  assert.equal(await ask('Check again'), undefined);
  await noMatch({code:'no_valid_targets'});
  await page.evaluate(() => hostTest.events.at(-1)({type:'error',data:{code:'no_valid_targets'}}));
  await end();
  await input.waitFor();
  assert.match(await turn.textContent(),/Check the result/);
  assert.equal(await log.locator('article.hint').count(),2);
  assert.equal(await page.evaluate(() => hostTest.runs.length),start+8);
  await ask('Check the room');
  await page.evaluate(() => {
    const emit = hostTest.events.at(-1);
    emit({type:'run-start',data:{pipeline:'local'}});
    emit({type:'intent-progress',data:{chat_log_delta:{tool_calls:[{id:'PRIVATE'}]}}});
    emit({type:'intent-end',data:{intent_output:{response:{response_type:'error',data:{code:'no_valid_targets'}}}}});
    emit({type:'run-end'});
  });
  await input.waitFor();
  assert.match(await turn.textContent(),/Check the result/);
  await page.getByRole('button', {name:'New chat',exact:true}).click();
  assert.equal(await log.innerText(),'');
  assert.ok(Math.abs((await dialog.boundingBox()).height - opening.height) <= 1);
  await input.press('Escape');
}

async function exercise(browser, width, height, theme, reduced) {
  const { page, errors } = await offlinePage(browser, width, height, theme, reduced, false, undefined, true);
  const placement = width === 390 || width === 1180 ? 'floating' : 'card';
  await page.evaluate(setup, placement);
  const pet = page.locator('button.pet');
  const input = page.getByRole('textbox');
  const invoke = cmd => page.evaluate(code => window.hostTest[code](), cmd);
  const capture = async name => {
    if (captures && browser.browserType() === chromium) {
      await page.screenshot({ path: path.join(captures, width + '-host-' + name + '.png') });
    }
  };
  const send = async text => { await input.fill(text); await page.click('.send'); };
  const inactive = async () => {
    assert.equal(await page.locator('button.pet,textarea,dialog[open]').count(), 0);
    assert.equal(await page.evaluate(() => hostTest.refs.size), 0);
  };
  const clear = async () => {
    await pet.tap();
    assert.equal(await input.inputValue(), '');
    assert.equal(await page.getByRole('log').textContent(), '');
  };
  await inactive();
  await page.evaluate(() => { hostTest.view.lovelace = hostTest.dashboard; });
  await pet.waitFor();
  assert.equal(await pet.count(), 1);
  // An older renderer can keep the element but omit hui-view and current_view.
  // A reused path with leftover options is not evidence of a Taplin view.
  const retarget = type => page.evaluate(type => {
    const { view, config } = hostTest;
    hostTest.tab = { ...config, type };
    view.lovelace = { editMode:false, config:{ views:[hostTest.tab] } };
  }, type);
  // Legacy hosts may supply the type only to setConfig.
  await clear();
  await input.fill('Discard after explicit change');
  assert.ok(await page.evaluate(() => {
    try { hostTest.view.setConfig({ ...hostTest.config, type:'masonry' }); }
    catch { return true; }
    return false;
  }));
  await inactive();
  await page.evaluate(() => hostTest.view.setConfig(hostTest.config));
  await retarget('custom:taplin-view');
  await clear();
  await input.fill('Discard after silent change');
  await page.evaluate(() => { hostTest.tab.type = 'sections'; });
  await pet.waitFor({ state:'detached', timeout:2000 });
  await inactive();
  assert.ok(await page.locator('.beacon').isHidden());
  for (const type of ['masonry', 'sections', undefined]) {
    await retarget('custom:tapling-view');
    await pet.waitFor();
    await clear();
    await input.fill('Retained view');
    await retarget(type);
    await inactive();
    assert.ok(await page.locator('.beacon').isHidden());
  }
  await retarget('custom:taplin-view');
  await pet.waitFor();
  assert.deepEqual(await page.evaluate(() => hostTest.runs), []);
  await page.evaluate(() => { hostTest.view.lovelace = hostTest.dashboard; });
  await capture(placement);
  await page.click('.beacon');
  await page.click('.toggle');
  assert.equal(await pet.count(), 0);
  await page.getByText('Independent room control').click();
  await page.getByText('Room control works').waitFor();
  await page.click('.beacon');
  await page.click('.toggle');
  await clear();
  await input.fill('Discard this draft');
  await page.getByRole('button', { name: 'Dismiss text Assist' }).tap();
  await page.getByRole('dialog').waitFor({ state: 'detached' });
  assert.ok(await pet.evaluate(b => b.getRootNode().activeElement === b));
  assert.deepEqual(await page.evaluate(() => [hostTest.calls, hostTest.runs]), [[], []]);
  await clear();
  await input.fill('Unsent');
  assert.ok(await page.isDisabled('.send'));
  await page.locator('.send').evaluate(button => { button.disabled = false; button.click(); });
  await invoke('identity');
  assert.equal(await input.inputValue(), 'Unsent');
  assert.deepEqual(await page.evaluate(() => hostTest.calls), []);
  await page.evaluate(() => { hostTest.dashboard.editMode = true; hostTest.view.lovelace = hostTest.dashboard; });
  await inactive();
  await page.evaluate(() => {
    const f = hostTest;
    f.view.preview = true;
    f.dashboard.editMode = false;
    f.view.lovelace = f.dashboard;
  });
  await inactive();
  await page.evaluate(() => { hostTest.view.preview = false; });
  await clear();
  await page.getByText('What time is it?', { exact: true }).click();
  assert.equal(await input.inputValue(), 'What time is it?');
  assert.deepEqual(await page.evaluate(() => hostTest.runs), []);
  await page.click('.send');
  const run = { type: 'assist_pipeline/run', pipeline: 'local', start_stage: 'intent', end_stage: 'intent',
    input: { text: 'What time is it?' } };
  assert.deepEqual(await page.evaluate(() => hostTest.runs), [{ message: run, options: { resubscribe: false } }]);
  assert.deepEqual(await page.evaluate(() => hostTest.calls), [{ type: 'assist_pipeline/pipeline/list' }]);
  await page.evaluate(() => hostTest.reply('It is noon.'));
  await page.getByText('It is noon.').waitFor();
  await capture('reply');
  await send('What day is it?');
  assert.deepEqual(await page.evaluate(() => hostTest.runs[1].message),
    { ...run, input: { text: 'What day is it?' }, conversation_id: 'topic' });
  await page.evaluate(() => { hostTest.reply('Sunday'); hostTest.pipeline = 'other'; });
  await page.getByText('Sunday').waitFor();
  await send('What day is it?');
  await page.getByText(/assistant unavailable or changed/).waitFor();
  await send('What day is it?');
  await page.getByText(/assistant unavailable or changed/).waitFor();
  assert.equal(await page.evaluate(() => hostTest.runs.length), 2);
  await page.keyboard.press('Escape');
  await page.evaluate(() => { hostTest.pipeline = 'local'; hostTest.hold = true; });
  await clear();
  await send('What time is it?');
  await page.evaluate(() => hostTest.identity('two', true));
  assert.equal(await input.count(), 0);
  await page.evaluate(() => { hostTest.ack(); hostTest.reply('PRIVATE LATE'); hostTest.hold = false; });
  assert.equal(await page.evaluate(() => hostTest.released), 3);
  await clear();
  await send('What time is it?');
  assert.equal(await page.evaluate(() => 'conversation_id' in hostTest.runs.at(-1).message), false);
  await page.evaluate(() => { for (const fn of hostTest.refs) fn(); });
  await inactive();
  await page.evaluate(() => hostTest.reply('PRIVATE LATE'));
  await invoke('identity');
  await clear();
  assert.equal(await page.evaluate(() => hostTest.runs.length), 4);
  await page.evaluate(() => { hostTest.wait = true; });
  await send('What time is it?');
  await page.evaluate(() => { hostTest.view.hass = null; hostTest.release(); hostTest.wait = false; });
  await inactive();
  await invoke('identity');
  await clear();
  assert.equal(await page.evaluate(() => hostTest.runs.length), 4);
  await page.evaluate(() => { hostTest.agent = 'conversation.external'; });
  await send('What time is it?');
  await page.getByText(/assistant unavailable or changed/).waitFor();
  assert.equal(await page.evaluate(() => hostTest.runs.length), 4);
  await page.evaluate(() => { hostTest.agent = 'conversation.home_assistant'; hostTest.denied = true; });
  await send('What time is it?');
  await page.getByText(/Assist failed/).waitFor();
  assert.equal(await page.getByText(/PRIVATE/).count(), 0);
  await page.evaluate(() => { hostTest.denied = false; });
  await send('What time is it?');
  await page.evaluate(() => hostTest.reply('PRIVATE CROSSOVER', 'other'));
  await page.getByText(/Assist failed/).waitFor();
  assert.equal(await page.getByText(/PRIVATE/).count(), 0);
  await send('What time is it?');
  await page.evaluate(() => hostTest.events.at(-1)({ type: 'error', data: { message: 'PRIVATE' } }));
  await page.getByText(/Assist failed/).waitFor();
  await page.evaluate(() => { hostTest.denyList = true; });
  const beforeDenial = await page.evaluate(() => hostTest.runs.length);
  await send('What time is it?');
  await page.getByText(/Assist failed/).waitFor();
  assert.equal(await page.evaluate(() => hostTest.runs.length), beforeDenial);
  assert.equal(await page.getByText(/PRIVATE/).count(), 0);
  await page.evaluate(() => { hostTest.denyList = false; });
  for (const transition of ['role', 'connection']) {
    await send('What time is it?');
    await page.evaluate(change => {
      const f = hostTest;
      f.identity('one', true, change === 'role' ? f.connection : { ...f.connection });
      f.reply('PRIVATE PREVIOUS SESSION');
    }, transition);
    assert.equal(await input.count(), 0);
    await clear();
  }
  // The reply arrives in the same task as pushState, before a fallback poll.
  await send('What time is it?');
  await page.evaluate(async () => {
    history.pushState({}, '', '/taplin/interrupted');
    hostTest.reply('PRIVATE FAST RESULT');
    await new Promise(resolve => setTimeout(resolve, 0));
    if (hostTest.view.shadowRoot.querySelector('taplin-launcher')) {
      throw Error('Stale session survived the response');
    }
  });
  await inactive();
  await page.evaluate(() => {
    history.pushState({}, '', '/taplin/test');
    hostTest.identity();
  });
  await clear();
  await send('What time is it?');
  await page.evaluate(() => {
    history.pushState({}, '', '/taplin/alternate');
  });
  await pet.waitFor({ state: 'detached', timeout: 1200 });
  await page.evaluate(() => hostTest.reply('PRIVATE OLD ROUTE'));
  await inactive();
  await page.evaluate(() => {
    const f = hostTest;
    f.config.path = 'alternate';
    f.view.setConfig(f.config);
  });
  await clear();
  await send('What time is it?');
  await page.evaluate(() => {
    const f = hostTest;
    const next = document.createElement('taplin-view');
    document.body.append(next);
    next.setConfig(f.config);
    next.lovelace = f.dashboard;
    const prior = f.view;
    f.view = next;
    f.identity();
    if (next.shadowRoot.querySelector('taplin-launcher').shadowRoot.querySelector('button.pet')) {
      throw Error('Two active views');
    }
    f.identity();
    next.lovelace = f.dashboard;
    const beacon = next.shadowRoot.querySelector('.beacon');
    beacon.click();
    if (!beacon.hidden || next.shadowRoot.querySelector('dialog[open]')) {
      throw Error('Duplicate controls during cached update');
    }
    prior.remove();
    f.reply('PRIVATE OLD OWNER');
  });
  await clear();
  await send('What time is it?');
  await page.evaluate(() => hostTest.view.remove());
  await inactive();
  await page.evaluate(() => { hostTest.reply('PRIVATE'); document.body.append(hostTest.view); });
  await inactive();
  // Lab reuses the old view object without setting lovelace a second time.
  // Fresh hass is required. The current edit flag can change while detached.
  await page.evaluate(() => {
    const f = hostTest;
    f.dashboard.editMode = true;
    f.identity();
  });
  await inactive();
  await page.evaluate(() => { hostTest.dashboard.editMode = false; hostTest.identity(); });
  await pet.waitFor({ timeout: 1200 });
  await clear();
  await page.keyboard.press('Escape');
  await page.evaluate(() => {
    const f = hostTest;
    f.view.lovelace = f.dashboard;
    f.identity();
    f.view.setConfig({ ...f.config, taplin: { placement: 'card', pipeline_id: 'other' } });
  });
  await clear();
  await send('What time is it?');
  assert.equal(await page.evaluate(() => hostTest.runs.at(-1).message.pipeline), 'other');
  await page.evaluate(() => hostTest.reply('Selected answer', 'other'));
  await page.getByText('Selected answer').waitFor();
  for (const code of ['no_intent_match','no_valid_targets']) {
    await send('What time is it?');
    await page.evaluate(code => {
      const emit = hostTest.events.at(-1);
      emit({type:'run-start',data:{pipeline:'other'}});
      emit({type:'intent-end',data:{intent_output:{response:{response_type:'error',data:{code}}}}});
      emit({type:'run-end'});
    },code);
    await page.getByRole('log').getByText(/another trial question/).waitFor();
    await page.getByRole('button',{name:'New chat',exact:true}).click();
    assert.ok(await page.getByRole('button',{name:'What day is it?',exact:true}).isVisible());
  }
  // A deliberate client close can flip connection.connected without sending
  // a disconnected event or updating hass.connected. Exercise both awaits.
  await page.evaluate(() => {
    const f = hostTest;
    f.app = document.createElement('home-assistant');
    document.body.append(f.app);
    f.identity();
  });
  // A retained view can see the app go offline before the transport changes.
  // Test both the visibility wake and the session monitor without a wake.
  for (const [lookup, appOffline] of [[true, false], [false, false], [false, true], [true, true]]) {
    await page.evaluate(wait => { hostTest.wait = wait; }, lookup);
    const prior = await page.evaluate(() => hostTest.runs.length);
    await send('What time is it?');
    await page.getByText('Waiting for a reply…').waitFor();
    await page.evaluate(appOffline => {
      const f = hostTest;
      if (!f.wait) f.events.at(-1)({ type: 'run-start', data: { pipeline: 'other' } });
      if (appOffline) f.app.hass.connected = false;
      else f.connection.connected = false;
      // A wake can find the lost connection before the pending run does.
      if (!f.wait) document.dispatchEvent(new Event('visibilitychange'));
    }, appOffline);
    await pet.waitFor({ state: 'detached', timeout: 1500 });
    await inactive();
    await page.getByText(/Check the result before trying again/).waitFor({ timeout: 1000 });
    if (!appOffline) await invoke('identity'); // Stale data paired with a closed transport.
    await inactive();
    await page.evaluate(() => {
      const f = hostTest;
      f.connection.connected = true;
      f.identity();
      if (f.wait) f.release();
      else {
        const late = f.events.at(-1);
        late({ type: 'intent-end', data: { intent_output: { conversation_id: 'stale',
          response: { speech: { plain: { speech: 'PRIVATE DROPPED TURN' } } } } } });
        late({ type: 'run-end' });
      }
      f.wait = false;
    });
    await clear();
    assert.equal(await page.evaluate(() => hostTest.runs.length), prior + Number(!lookup));
    await send('What day is it?');
    assert.equal(await page.evaluate(() => 'conversation_id' in hostTest.runs.at(-1).message), false);
    await page.evaluate(() => hostTest.reply('Fresh answer', 'other'));
    await page.getByText('Fresh answer').waitFor();
  }
  await fullConversation(page, placement, capture);
  await matchFeedback(page, capture);
  await page.evaluate(() => {
    const f = hostTest;
    for (const opts of [{placement:'floating',start_listening:true},{placement:'unknown'},
      {placement:'card',conversation:true},{placement:'card',conversation:'any'},
      {placement:'card',conversation:null},
      {placement:'card',pipeline_id:'last_used'}, {placement:'card',pipeline_id:null}]) {
      let rejected = false;
      try { f.view.setConfig({ ...f.config, taplin: opts }); } catch { rejected = true; }
      if (!rejected) throw Error('accepted invalid config');
    }
  });
  await inactive();
  await page.evaluate(() => hostTest.view.remove());
  const { listeners, observers, timers, forbidden } = await page.evaluate(() => window.stats);
  assert.deepEqual({ listeners, observers, timers, forbidden }, { listeners:0, observers:0, timers:0, forbidden:[] });
  assert.deepEqual(errors, []);
  await page.close();
  console.log('PASS custom view, intent stream, account switch, recovery', width);
}

if (require.main === module) matrix(exercise).catch(error => { console.error(error); process.exitCode = 1; });
module.exports = { setup };
