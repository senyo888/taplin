// A real launcher on a synthetic HA session. No authenticated host or provider.
const assert = require('node:assert/strict');
const { matrix, offlinePage } = require('./offline.cjs');
const { setup } = require('./host.cjs');

async function exercise(browser, width, height, theme, reduced) {
  const {page,errors} = await offlinePage(browser,width,height,theme,reduced,true,undefined,true);
  const placement = width < 390 || width === 736 ? 'card' : 'floating';
  await page.clock.install();
  await page.reload(); // Install the simulated clock before the timer instrumentation.
  await page.evaluate(setup, placement);
  await page.evaluate(() => {
    const f = hostTest;
    f.listing = { preferred_pipeline:'local', pipelines:[
      {id:'local',name:'Home',conversation_engine:'homeassistant'},
      {id:'other',name:'Remote',conversation_engine:'conversation.example'}
    ]};
    Object.assign(f.config.taplin,{conversation:'full',assistant_picker:'all'});
    f.apply = () => {
      f.view.setConfig(f.config);
      f.view.lovelace=f.dashboard;
    };
    f.apply();
    f.visit = path => {
      history.pushState({},'',path);
      window.dispatchEvent(new Event('popstate'));
    };
  });
  const pet = page.locator('button.pet');
  const dialog = page.getByRole('dialog',{name:'Text Assist'});
  const input = dialog.getByRole('textbox');
  const log = dialog.getByRole('log');
  const button = name => dialog.getByRole('button',{name,exact:true});
  const open = async () => {
    await pet.tap();
    await input.waitFor();
    await dialog.locator('textarea:enabled').waitFor();
    await button('Close').waitFor();
  };
  const pause = async () => {
    await button('Dismiss text Assist').tap();
    await dialog.waitFor({state:'detached'});
    assert.ok(await pet.evaluate(b=>b.getRootNode().activeElement===b));
  };
  const close = async () => {
    await button('Close').click();
    await dialog.waitFor({state:'detached'});
  };
  const blank = async () => {
    assert.equal(await input.inputValue(),'');
    assert.equal(await log.innerText(),'');
    assert.ok(await button('Send').isDisabled());
  };
  const runs = () => page.evaluate(()=>hostTest.runs.map(r=>r.message));
  const leave = async () => {
    await page.evaluate(()=>{hostTest.visit('/elsewhere/home');hostTest.view.remove();});
    assert.equal(await page.locator('dialog[open],textarea').count(),0);
  };
  const back = async () => {
    await page.evaluate(()=>{
      const f=hostTest;
      f.visit('/taplin/test');
      document.body.append(f.view);
      f.identity();
    });
    await pet.waitFor();
    assert.equal(await dialog.count(),0);
  };
  const draft='Private draft\nKeep this second line';
  const original='Private question';
  const answer='Private answer <b>plain</b>';
  try {
    await pet.tap();
    await button('Use as default').click();
    await input.fill(original);
    await button('Send').tap();
    await page.evaluate(text=>hostTest.reply(text,'local',undefined,'private-key',true),answer);
    await dialog.getByText(answer).waitFor();
    await input.fill(draft);
    await pause();
    await page.getByText('Independent room control').click();
    await page.getByText('Room control works').waitFor();
    assert.equal((await runs()).length,1);
    await open();
    assert.equal(await input.inputValue(),draft);
    assert.equal(await log.locator('article').count(),2);
    assert.equal(await log.locator('.reply div b').count(),0);
    assert.ok(await log.getByText(answer).isVisible());
    assert.match(await dialog.locator('.turn').innerText(),/waiting for your reply/);
    await leave();
    await page.clock.fastForward(240000);
    await back();
    // A new menu request must finish before any private text is exposed.
    await page.evaluate(()=>{ hostTest.wait=true; });
    await pet.tap();
    await page.waitForFunction(()=>!!hostTest.release);
    assert.doesNotMatch(await dialog.textContent(),/Private/);
    await page.evaluate(()=>{hostTest.wait=false;hostTest.release();});
    await input.waitFor();
    assert.equal(await input.inputValue(),draft);
    assert.equal((await runs()).length,1);
    await input.press('Enter');
    assert.equal((await runs()).length,2);
    assert.equal((await runs())[1].conversation_id,'private-key');
    await page.evaluate(()=>hostTest.reply('Second reply'));
    await log.getByText('Second reply').waitFor();
    await close();
    await open();
    await blank();
    await input.fill('Another question');
    await button('Send').click();
    await button('Stop waiting').waitFor();
    assert.equal((await runs())[2].conversation_id,undefined);
    await pause();
    await page.evaluate(()=>hostTest.reply('Private late answer'));
    await open();
    assert.doesNotMatch(await log.innerText(),/late answer/);
    assert.match(await dialog.locator('.turn').innerText(),/Check the result/);
    assert.equal((await runs()).length,3);
    await button('New chat').click();
    await blank();
    await input.fill(draft);
    await pause();
    await page.clock.fastForward(300001);
    await open();
    await blank();
    // A suspended timer cannot extend the deadline during assistant lookup.
    await input.fill(draft);
    await pause();
    await page.evaluate(()=>{hostTest.wait=true;delete hostTest.release;});
    await pet.tap();
    await page.waitForFunction(()=>!!hostTest.release);
    await page.clock.setSystemTime((await page.evaluate(()=>Date.now()))+301000);
    await page.evaluate(()=>{hostTest.wait=false;hostTest.release();});
    await input.waitFor();
    await blank();
    await input.fill(draft);
    await button('Dismiss text Assist').press('Enter');
    await open();
    assert.equal(await input.inputValue(),draft);
    await page.keyboard.press('Escape');
    await open();
    await blank();
    await input.fill(draft);
    await pause();
    await page.evaluate(()=>{hostTest.identity('second');hostTest.identity();});
    await open();
    await blank();
    await input.fill(draft);
    await leave();
    await page.evaluate(()=>{for(const fn of [...hostTest.refs]) fn();});
    await back();
    await open();
    await blank();
    await input.fill(draft);
    await pause();
    await page.evaluate(()=>{hostTest.listing.pipelines[0].name='Reassigned';});
    await pet.tap();
    await button('Use as default').waitFor();
    assert.doesNotMatch(await dialog.textContent(),/Private/);
    await dialog.getByRole('combobox').selectOption({label:'Reassigned · Preferred'});
    await button('Use as default').click();
    await blank();
    await input.fill(draft);
    await pause();
    await page.evaluate(()=>{
      window.dispatchEvent(new Event('pagehide'));
      window.dispatchEvent(new Event('pageshow'));
    });
    await open();
    await blank();
    await close();
    // Full built-in mode without a picker must also validate its target.
    await page.evaluate(()=>{delete hostTest.config.taplin.assistant_picker;hostTest.apply();});
    await open();
    await input.fill(draft);
    await pause();
    await open();
    assert.equal(await input.inputValue(),draft);
    await pause();
    await page.evaluate(()=>{hostTest.listing.pipelines[0].name='Different';});
    await open();
    await blank();
    await input.fill(draft);
    await pause();
    await page.evaluate(()=>{hostTest.wait=true;delete hostTest.release;});
    await pet.tap();
    await page.waitForFunction(()=>!!hostTest.release);
    await page.clock.fastForward(5100);
    await dialog.locator('textarea:enabled').waitFor();
    await blank();
    await input.fill('After timeout');
    await page.evaluate(()=>{hostTest.wait=false;hostTest.release();});
    assert.equal(await input.inputValue(),'After timeout');
    await close();
    await open();
    await input.fill(original);
    await button('Send').click();
    await page.evaluate(text=>hostTest.reply(text),answer);
    await log.getByText(answer).waitFor();
    await pause();
    await open();
    await log.getByText(answer).waitFor();
    await pause();
    await page.evaluate(()=>{hostTest.listing.preferred_pipeline='other';});
    await open();
    await blank();
    await close();
    assert.equal((await runs()).length,4);
    assert.doesNotMatch(await page.evaluate(()=>JSON.stringify(localStorage)),/Private|private-key|Second reply/);
    await page.evaluate(()=>hostTest.view.remove());
    // Stop Playwright's real-time clock synchronisation timer before
    // checking the application timers left in the instrumented window.
    await page.clock.pauseAt((await page.evaluate(()=>Date.now()))+1000);
    assert.deepEqual(await page.evaluate(()=>[hostTest.refs.size,stats.listeners,pendingDelays(),stats.observers,stats.forbidden]),[0,0,[],0,[]]);
    assert.deepEqual(errors,[]);
    console.log('PASS pause, dashboard return, follow-up, expiry, identity, interrupted Send, explicit clear',placement,width);
  } finally { await page.context().close(); }
}

// Same account, different dashboards with the same final path. Exercise an
// explicitly confirmed external assistant only through the fake transport.
async function isolation(browser) {
  const {page,errors} = await offlinePage(browser,390,844,'dark',true,true,undefined,true);
  const dialog = page.getByRole('dialog',{name:'Text Assist'});
  const action = name => dialog.getByRole('button',{name,exact:true});
  const input = dialog.getByRole('textbox');
  const pet = page.locator('button.pet');
  const open = async () => { await pet.tap(); await input.waitFor(); };
  const pause = async () => { await action('Dismiss text Assist').tap(); await dialog.waitFor({state:'detached'}); };
  const visit = async dashboard => {
    await page.evaluate(name=>{
      const f=hostTest;
      history.pushState({},'', '/'+name+'/test');
      window.dispatchEvent(new Event('popstate'));
      f.view.remove();
      document.body.append(f.view);
      f.identity();
    },dashboard);
    await pet.waitFor();
    assert.equal(await dialog.count(),0);
  };
  try {
    await page.evaluate(setup,'floating');
    await page.evaluate(()=>{
      const f=hostTest;
      f.listing={preferred_pipeline:'local',pipelines:[
        {id:'local',name:'Home',conversation_engine:'homeassistant'},
        {id:'ai',name:'Other',conversation_engine:'conversation.example'}
      ]};
      f.config.taplin.conversation='full';
      f.config.taplin.assistant_picker='all';
      f.view.setConfig(f.config);
      f.view.lovelace=f.dashboard;
    });
    await pet.tap();
    await dialog.getByRole('combobox').selectOption({label:'Other'});
    await dialog.getByRole('checkbox').check();
    await action('Use as default').tap();
    await input.fill('First dashboard');
    await action('Send').tap();
    await page.evaluate(()=>hostTest.reply('First answer','ai',undefined,'first-topic'));
    await dialog.getByText('First answer').waitFor();
    await input.fill('First draft');
    await visit('second');
    await pet.tap();
    await action('Use as default').tap();
    assert.equal(await input.inputValue(),'');
    assert.equal(await dialog.getByRole('log').innerText(),'');
    await input.fill('Second draft');
    await visit('taplin');
    await open();
    assert.equal(await input.inputValue(),'First draft');
    assert.match(await dialog.innerText(),/First answer/);
    assert.match(await dialog.innerText(),/Other agent/);
    await input.fill('Follow up');
    await action('Send').tap();
    assert.deepEqual(await page.evaluate(()=>hostTest.runs.map(r=>[r.message.pipeline,r.message.conversation_id])),
      [['ai',undefined],['ai','first-topic']]);
    await page.evaluate(()=>hostTest.reply('Second answer','ai'));
    await dialog.getByText('Second answer').waitFor();
    await action('Close').tap();
    await visit('second');
    await open();
    assert.equal(await input.inputValue(),'Second draft');
    await pause();
    // The same browser can change its saved assistant while a view is away.
    await page.evaluate(()=>{
      const key=Object.keys(localStorage).find(k=>k.startsWith('tapling:assistant:') && k.includes('/second/'));
      localStorage.setItem(key,JSON.stringify(['ai','conversation.example','Other']));
    });
    await open();
    assert.equal(await input.inputValue(),'');
    await input.fill('Will expire');
    await page.evaluate(()=>{
      window.dispatchEvent(new Event('pagehide'));
      document.dispatchEvent(new Event('visibilitychange')); // pageshow omitted
    });
    await open();
    assert.equal(await input.inputValue(),'');
    await input.fill('After return');
    await pause();
    await open();
    assert.equal(await input.inputValue(),'After return');
    await pause();
    await page.evaluate(()=>hostTest.identity('one',true));
    await open();
    assert.equal(await input.inputValue(),'');
    await input.fill('Different connection');
    await pause();
    await page.evaluate(()=>{
      hostTest.reconnected={...hostTest.connection};
      hostTest.identity('one',true,hostTest.reconnected);
    });
    await open();
    assert.equal(await input.inputValue(),'');
    await input.fill('Role changed in the app');
    await page.evaluate(()=>{
      const app=document.createElement('home-assistant');
      app.hass={connected:true,connection:hostTest.reconnected,user:{id:'one',is_admin:false}};
      document.body.append(app);
    });
    await dialog.waitFor({state:'detached',timeout:1500});
    assert.equal(await pet.count(),0);
    assert.equal(await page.evaluate(()=>hostTest.runs.length),2);
    assert.deepEqual(errors,[]);
    console.log('PASS dashboard and provider isolation, missing pageshow, changed role and connection');
  } finally { await page.context().close(); }
}

// A retained HA view may keep the old hass property while the app changes
// logins. Exercise the interval between host replacement and the next poll.
async function retained(browser) {
  for (const state of ['file','idle','chat','paw','preview','cancel']) {
    const {page,errors} = await offlinePage(browser,390,844,'dark',true,true,undefined,true);
    try {
      await page.evaluate(setup,'floating');
      await page.evaluate(()=>{
        const f=hostTest;
        f.view.lovelace=f.dashboard;
        const app=document.createElement('home-assistant');
        app.hass={connected:true,connection:f.connection,user:{id:'one',is_admin:false}};
        document.body.append(app);
        window.switchLogin=()=>{ app.hass={...app.hass,user:{id:'two',is_admin:false}}; };
        window.reads=0;
        const read=File.prototype.arrayBuffer;
        File.prototype.arrayBuffer=function(){ window.reads++;return read.call(this); };
      });
      const pet=page.locator('button.pet');
      const picker=page.getByRole('dialog',{name:'Choose a pet'});
      await pet.waitFor();
      if (state === 'chat') {
        // No socket event or hass update reaches the retained view.
        await pet.click();
        const draft=page.getByRole('textbox');
        await draft.fill('Only for the first account');
        await page.evaluate(()=>switchLogin());
        await draft.waitFor({state:'detached',timeout:1500});
        assert.equal(await pet.count(),0);
        await page.evaluate(()=>hostTest.identity('two'));
        await pet.click();
        assert.equal(await draft.inputValue(),'');
        assert.deepEqual(await page.evaluate(()=>hostTest.runs),[]);
        assert.deepEqual(errors,[]);
        console.log('PASS idle chat closed on a silent enclosing account change');
        continue;
      }
      if (state !== 'idle') await page.locator('.beacon').click();
      if (['file','preview','cancel'].includes(state)) {
        await page.getByRole('button',{name:'Pet and movement',exact:true}).click();
        await picker.waitFor();
      }
      if (state === 'cancel') {
        // Files can be opened again while the previous manifest is still being read.
        const input=page.locator('dialog[open] input[type=file]');
        await page.evaluate(()=>{
          const read=File.prototype.arrayBuffer;
          File.prototype.arrayBuffer=function(){
            File.prototype.arrayBuffer=read;
            window.delayedRead=new Promise(resolve=>{ window.finishRead=()=>resolve(read.call(this)); });
            return window.delayedRead;
          };
        });
        const pair=['fixtures/ember/pet.json','fixtures/ember/spritesheet.webp'];
        await input.setInputFiles(pair);
        await page.waitForFunction(()=>!!window.finishRead);
        await input.evaluate(input=>{
          input.click=()=>{};
          input.getRootNode().querySelector('.choose').click();
          Object.defineProperty(document,'hidden',{configurable:true,value:true});
          document.dispatchEvent(new Event('visibilitychange'));
          finishRead();
        });
        await page.evaluate(async()=>{await delayedRead;});
        await input.evaluate(input=>{
          input.dispatchEvent(new Event('cancel'));
          delete document.hidden;
          document.dispatchEvent(new Event('visibilitychange'));
        });
        await picker.waitFor();
        assert.doesNotMatch(await picker.innerText(),/Checking the file pair|Ember is ready/);
        await input.setInputFiles(pair);
        await picker.locator('.adopt').waitFor();
        assert.equal(await picker.locator('#pet-name').textContent(),'Ember');
        assert.deepEqual(await page.evaluate(()=>hostTest.runs),[]);
        assert.deepEqual(errors,[]);
        console.log('PASS second file picker cancelled during a slow read, successful retry');
        continue;
      }
      if (state === 'file') {
        await picker.locator('input[type=file]').evaluate(input=>{
          const root=input.getRootNode();
          input.click=()=>{};
          root.querySelector('.choose').click();
          let hidden=true;
          Object.defineProperty(document,'hidden',{configurable:true,get:()=>hidden});
          document.dispatchEvent(new Event('visibilitychange'));
          const pair=new DataTransfer();
          for(const name of ['pet.json','spritesheet.webp']) pair.items.add(new File(['synthetic'],name));
          input.files=pair.files;
          input.dispatchEvent(new Event('change'));
          switchLogin();
          hidden=false;
          document.dispatchEvent(new Event('visibilitychange'));
        });
      } else if (state==='paw') {
        await page.getByRole('button',{name:'Pet and movement',exact:true}).evaluate(button=>{
          switchLogin(); button.click();
        });
        assert.equal(await picker.count(),0);
      } else {
        if (state==='preview') {
          await picker.locator('input[type=file]').setInputFiles(['fixtures/ember/pet.json','fixtures/ember/spritesheet.webp']);
          await picker.locator('.adopt').waitFor();
        }
        await page.evaluate(()=>switchLogin());
      }
      await pet.waitFor({state:'detached',timeout:1500});
      assert.equal(await page.locator('.beacon:visible').count(),0);
      assert.equal(await picker.count(),0);
      assert.equal(await page.evaluate(()=>reads),state==='preview'?2:0);
      assert.deepEqual(await page.evaluate(()=>hostTest.runs),[]);
      assert.deepEqual(errors,[]);
      console.log('PASS retained view account change',state);
    } finally { await page.context().close(); }
  }
}

matrix(exercise,async browser => {
  await retained(browser);
  await isolation(browser);
}).catch(error=>{console.error(error);process.exitCode=1;});
