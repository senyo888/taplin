// Route an actual module into a synthetic native dashboard. No HA instance or server.
const assert = require('node:assert/strict');
const { matrix, moduleBytes } = require('./offline.cjs');
const origin = 'http://127.0.0.1';
// The seasonal clue temporarily replaces the chat action and accessible
// name. Test both states deliberately, independent of the runner's calendar.
const ordinaryDay = new Date(2026, 5, 15, 12);

function nativeDashboard(layout) {
  const root = document.createElement('hui-root');
  root.style.display = 'block';
  document.body.style.cssText = 'margin:0; background:Canvas; color:CanvasText';
  document.body.append(root);
  const frame = root.attachShadow({mode:'open'});
  frame.innerHTML = '<button style="height:56px">Native shortcut</button><hui-view></hui-view>';
  const view = frame.querySelector('hui-view');
  view.style.cssText = 'display:block;margin-left:10%;overflow:hidden;transform:translateZ(0)';
  const inner = view.attachShadow({mode:'open'});
  const grid = document.createElement(layout);
  grid.style.cssText = 'display:grid;gap:8px';
  inner.append(grid);
  const lab = window.lab = { root, view, grid, calls:[], runs:[], listeners:new Set(), clicks:0 };
  for (let i=0; i<10; i++) {
    const tile = document.createElement('button');
    tile.textContent = 'Original card ' + i;
    tile.style.height = '128px';
    tile.onclick = () => lab.clicks++;
    grid.append(tile);
  }
  lab.rects = () => Array.from(lab.grid.children, el => {
    const {x,y,width,height} = el.getBoundingClientRect();
    return [x,y,width,height];
  });
  lab.original = lab.rects();
  lab.connection = {
    connected: true,
    addEventListener(_, cb) { lab.listeners.add(cb); },
    removeEventListener(_, cb) { lab.listeners.delete(cb); },
    subscribeMessage(cb, args) {
      lab.runs.push(args);
      lab.reply = cb;
      return Promise.resolve(() => { lab.unsubscribed = true; });
    }
  };
  root.hass = {
    connected:true, user:{ id:'alpha' }, connection:lab.connection,
    async callWS(request) {
      lab.calls.push(request);
      return { preferred_pipeline:'built', pipelines:[
        { id:'built', name:'Local', conversation_engine:'conversation.home_assistant' },
        { id:'ai', name:'Other agent', conversation_engine:'conversation.remote' }
      ] };
    }
  };
  root.lovelace = {};
}

async function exercise(browser, width, height, colorScheme, reduced) {
  const context = await browser.newContext({ offline:true, serviceWorkers:'block', hasTouch:true,
    viewport:{width,height}, colorScheme, reducedMotion:reduced ? 'reduce' : 'no-preference' });
  context.setDefaultTimeout(3300);
  const errors = [];
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(e.message));
  let moduleEnabled;
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === origin && url.pathname === '/rooms/hall') {
      const flag = moduleEnabled ? '?overlay=/rooms/loft,/rooms/hall' : '?overlay=/rooms/loft';
      return route.fulfill({ contentType:'text/html', body:'<!doctype html><body><script type="module" src="/taplin.js'+flag+'"></script>' });
    }
    if (url.origin === origin && url.pathname === '/taplin.js') {
      return route.fulfill({ contentType:'text/javascript', body:moduleBytes });
    }
    errors.push('unexpected request');
    return route.abort();
  });
  const trigger = name => page.getByRole('button', {name, exact:true});
  const overlay = page.locator('taplin-view[data-overlay]');
  const pet = overlay.locator('button.pet');
  const paw = overlay.locator('.beacon');
  const noPet = async () => {
    assert.equal(await page.locator('taplin-launcher').count(),0);
    assert.equal(await page.getByRole('dialog').count(),0);
    assert.equal(await page.evaluate(() => lab.listeners.size),0);
  };
  await page.clock.install({time:ordinaryDay});
  for (const [enabled, suffix, native] of [[true,'',true], [false,'?taplin=1',true],
    [true,'?taplin=1',false], [true,'?tapling=1',true], [true,'?taplin=1',true]]) {
    moduleEnabled = enabled;
    await page.goto(origin+'/rooms/hall'+suffix);
    await page.evaluate(nativeDashboard, native ? reduced ? 'hui-masonry-view' : 'hui-sections-view' : 'main');
    await page.evaluate(() => { lab.root.hass.user.is_admin = true; });
    await page.clock.fastForward(300);
    await noPet(); // No trustworthy edit state.
    await page.evaluate(() => {
      lab.view.index = 0;
      lab.root.lovelace = {urlPath:'rooms',editMode:false,current_view:0,config:{views:[{path:'hall'}]}};
      delete lab.root.hass.user.is_admin;
    });
    await page.clock.fastForward(300);
    await noPet();
    await page.evaluate(() => { lab.root.hass.user.is_admin = false; });
    await page.clock.fastForward(600);
    await noPet();
    assert.deepEqual(await page.evaluate(() => [lab.calls,lab.runs]),[[],[]]);
    await page.evaluate(() => { lab.root.hass.user.is_admin = true; });
    await page.clock.fastForward(300);
    if (!enabled || !suffix || !native) await noPet();
    else {
      await pet.waitFor();
      assert.equal(await pet.count(),1);
      assert.equal(await paw.count(),1);
    }
  }
  await pet.waitFor();
  const same = async () => {
    assert.equal(await page.evaluate(() => JSON.stringify(lab.rects())===JSON.stringify(lab.original)), true);
    assert.equal(await pet.count(), 1);
  };
  await same();
  // A link-only trial must recheck permissions on a persisted-page return.
  await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true})));
  await noPet();
  await page.evaluate(()=>{
    lab.root.hass.user.is_admin=false;
    window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
  });
  await page.clock.fastForward(300);
  await noPet();
  await page.evaluate(()=>{lab.root.hass.user.is_admin=true;});
  await page.clock.fastForward(300);
  await pet.waitFor({timeout:2000});
  await same();
  assert.equal(await paw.count(),1);
  assert.deepEqual(await page.evaluate(()=>lab.runs),[]);
  assert.deepEqual(await pet.evaluate(b => {
    const box = b.getBoundingClientRect(), host = b.getRootNode().host.getBoundingClientRect();
    return [Math.round(host.right - box.right), Math.round(host.bottom - box.bottom)];
  }), [32, 48]);
  const spot = await pet.boundingBox();
  assert.ok(spot.x >= width*.1 && spot.y >= 56 && spot.x+spot.width<=width && spot.y+spot.height<=height,JSON.stringify({spot,viewport:page.viewportSize(),layer:await overlay.boundingBox()}));
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.deepEqual(await pet.boundingBox(), spot);
  await trigger('Original card 1').tap();
  assert.equal(await page.evaluate(() => lab.clicks),1);
  const scroll = y => page.evaluate(top => new Promise(resolve => {
    window.addEventListener('scroll', () => resolve(), {once:true});
    window.scrollTo(0,top);
  }), y);
  await scroll(250);
  assert.deepEqual(await pet.boundingBox(),spot);
  await scroll(0);
  assert.equal(await pet.getAttribute('data-yield'),null);
  await page.clock.fastForward(10500);
  await page.clock.runFor(650);
  assert.equal(await paw.getAttribute('data-state'),reduced?'visible':'moving');
  if (!reduced) {
    let shifted = false;
    for (let i=0; i<12 && !shifted; i++) {
      await page.clock.runFor(180);
      const pos = await pet.boundingBox();
      shifted = Math.hypot(pos.x-spot.x, pos.y-spot.y) > 2;
    }
    assert.ok(shifted);
  }
  await same();
  assert.ok(await paw.locator('svg.speech-paw').isVisible());
  const first = await paw.boundingBox();
  await paw.tap();
  assert.ok(await overlay.locator('#tilt-hint').isVisible());
  await trigger('Move paw').click();
  await page.keyboard.press('Home');
  await trigger('Save new paw location').click();
  assert.ok((await paw.boundingBox()).x < first.x);
  await paw.tap();
  await trigger('Hide pet').click();
  assert.equal(await pet.count(),0);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value:true, configurable:true });
    document.dispatchEvent(new Event('visibilitychange'));
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  assert.equal(await paw.getAttribute('data-state'),'hidden');
  assert.ok((await paw.boundingBox()).x < first.x);
  await paw.tap();
  await trigger('Show pet').click();
  await paw.tap();
  await trigger('Pet and movement').click();
  const play = page.getByRole('radio',{name:'Play',exact:true});
  await play.check();
  // Ordinary card updates keep an in-progress selection. A renderer moved
  // outside the authorised view loses it even when the DOM stays connected.
  await page.evaluate(() => lab.grid.firstChild.replaceWith(lab.grid.firstChild.cloneNode(true)));
  await page.clock.fastForward(400);
  assert.ok(await play.isChecked());
  await page.evaluate(() => document.body.append(lab.grid));
  await page.clock.fastForward(400);
  await noPet();
  await page.evaluate(() => lab.view.shadowRoot.append(lab.grid));
  await page.clock.fastForward(400);
  await paw.tap();
  await trigger('Pet and movement').click();
  assert.ok(!await play.isChecked());
  await trigger('Cancel').click();
  await page.evaluate(() => lab.grid.setAttribute('aria-hidden','true'));
  await page.clock.fastForward(300);
  await noPet();
  await page.evaluate(() => lab.grid.removeAttribute('aria-hidden'));
  await page.clock.fastForward(300);
  await pet.waitFor();
  await page.evaluate(() => {
    lab.view.hass = {...lab.root.hass, user:{id:'standard',is_admin:false}};
  });
  await page.clock.fastForward(300);
  await noPet();
  await page.evaluate(() => { delete lab.view.hass; });
  await page.clock.fastForward(300);
  await pet.waitFor();
  await page.evaluate(() => { lab.view.lovelace = {editMode:true}; });
  await page.clock.fastForward(300);
  await noPet();
  await page.evaluate(() => { delete lab.view.lovelace; });
  await page.clock.fastForward(300);
  await pet.waitFor();
  await paw.tap();
  await trigger('Pet and movement').click();
  await play.check();
  await page.evaluate(() => {
    const old = lab.grid;
    old.hidden = true;
    old.style.display = 'none';
    lab.grid = document.createElement(old.localName === 'hui-sections-view' ? 'hui-masonry-view' : 'hui-sections-view');
    lab.grid.style.cssText = 'display:grid;gap:8px';
    lab.grid.append(...old.children);
    lab.view.shadowRoot.append(lab.grid);
  });
  await page.clock.runFor(600);
  await same();
  assert.equal(await page.getByRole('dialog').count(),0);
  await pet.focus();
  const before = await pet.boundingBox();
  await page.mouse.move(before.x+34,before.y+36);
  await page.mouse.down();
  await page.evaluate(() => lab.grid.dispatchEvent(new Event('scroll', {composed:false})));
  await page.mouse.up();
  assert.equal(await page.getByRole('dialog').count(),0);
  await pet.press('ArrowLeft');
  assert.ok((await pet.boundingBox()).x < before.x);
  assert.deepEqual(await page.evaluate(() => [lab.calls,lab.runs]),[[],[]]);
  await pet.press('Enter');
  await trigger('Use as default').waitFor();
  const menu = page.getByRole('combobox',{name:'Choose an assistant'});
  await menu.selectOption({label:'Other agent'});
  assert.ok(await trigger('Use as default').isDisabled());
  await page.getByRole('checkbox').check();
  assert.ok(await trigger('Use as default').isEnabled());
  await menu.selectOption({label:'Local · Preferred'});
  await trigger('Use as default').click();
  assert.equal(await page.locator('dialog[open] .start button').count(),0);
  assert.equal(await page.evaluate(() => lab.runs.length),0);
  assert.ok(await trigger('Send').isDisabled());
  await trigger('Dismiss text Assist').click();
  assert.equal(await pet.evaluate(b => b.getRootNode().activeElement === b),true);
  await pet.tap();
  await page.getByRole('textbox').fill('Unsent');
  await page.evaluate(() => history.replaceState({}, '', '?taplin=1&edit=1'));
  await page.clock.fastForward(300);
  await noPet();
  await page.evaluate(() => {
    lab.root.lovelace.editMode = true;
    history.replaceState({}, '', '?taplin=1');
  });
  await page.clock.fastForward(300);
  await noPet();
  await page.evaluate(() => { lab.root.lovelace.editMode = false; });
  await pet.waitFor();
  await pet.tap();
  assert.equal(await page.getByRole('textbox').inputValue(),'');
  assert.equal(await page.evaluate(() => lab.runs.length),0);
  await page.getByRole('textbox').fill('What time is it?');
  await trigger('Send').click();
  assert.equal(await page.evaluate(() => lab.runs.length),1);
  await page.evaluate(() => { lab.root.hass.user = { id:'beta', is_admin:true }; });
  await page.clock.fastForward(300);
  assert.ok(await page.evaluate(() => lab.unsubscribed));
  assert.equal(await page.getByRole('dialog').count(),0);
  await pet.click();
  await trigger('Use as default').waitFor();
  await page.evaluate(() => { lab.root.hass.user.is_admin = false; });
  await page.clock.fastForward(300);
  await noPet();
  await page.evaluate(() => { lab.root.hass.user.is_admin = true; });
  await pet.waitFor();
  await page.evaluate(() => { lab.connection.connected = false; });
  await page.clock.fastForward(300);
  await noPet();
  await page.evaluate(() => { lab.connection.connected = true; });
  await pet.waitFor();
  await page.setViewportSize({ width:width+20, height:height-70 });
  await page.clock.runFor(350);
  await page.waitForFunction(() => {
    const rect = document.querySelector('taplin-view')?.shadowRoot.querySelector('taplin-launcher')
      ?.shadowRoot.querySelector('button.pet')?.getBoundingClientRect();
    return rect && rect.bottom <= innerHeight;
  });
  const resized = await pet.boundingBox();
  assert.ok(resized.x >= (width+20)*.1 && resized.y+resized.height<=height-70,JSON.stringify(resized));
  await page.evaluate(() => lab.view.remove());
  await page.clock.fastForward(300);
  await noPet();
  await page.evaluate(() => lab.root.shadowRoot.append(lab.view));
  await pet.waitFor();
  await page.evaluate(() => history.pushState({},'', '/rooms/elsewhere?taplin=1'));
  await page.clock.fastForward(300);
  await noPet();
  assert.equal(await overlay.count(),0);
  assert.deepEqual(errors,[]);
  await context.close();
  console.log('PASS native overlay', width);
}
// Home Assistant can load the resource long before the native view. Neither
// a slow refresh nor a sheet covering the view should require a tab switch.
async function delayedView(browser) {
  const { fixture } = require('./adoption.cjs');
  const { context, loads, issues } = await fixture(browser, 390, 844, 'dark', false);
  try {
    const page = await context.newPage();
    await page.clock.install({time:ordinaryDay});
    await page.route(origin + '/rooms/hall', route => route.fulfill({contentType:'text/html',
      body:'<!doctype html><body><script type="module" src="/assets/taplin.js?float=/rooms/hall:ember"></script>'}));
    await page.route(origin + '/assets/taplin.js?**', route => route.fulfill({contentType:'text/javascript',body:moduleBytes}));
    const overlay = page.locator('taplin-view[data-overlay]');
    const pet = overlay.locator('button.pet');
    const paw = overlay.locator('.beacon');
    const show = async () => {
      await page.clock.runFor(2200);
      await overlay.getByRole('button',{name:process.argv.includes('--companions') ?
        'Open text Assist with Ember' : 'Open text Assist with Taplin',exact:true}).waitFor();
      assert.equal(await overlay.count(),1);
      assert.equal(await pet.count(),1);
      await pet.tap({trial:true});
      await paw.tap({trial:true});
      assert.ok(await page.evaluate(()=>JSON.stringify(lab.rects())===JSON.stringify(lab.original)));
      assert.deepEqual(await page.evaluate(()=>[lab.calls,lab.runs]),[[],[]]);
    };
    const mount = async (covered=false) => {
      await page.evaluate(nativeDashboard, 'hui-sections-view');
      await page.evaluate(covered => {
        // Make the cover and view eligibility atomic. A timer between two
        // browser calls could otherwise mount the overlay before the cover.
        if (covered) {
          const curtain=document.createElement('div');
          curtain.style.cssText='position:fixed;inset:0;z-index:99999';
          document.body.append(curtain);
          lab.uncover=()=>curtain.remove();
        }
        lab.root.hass.user.is_admin = true;
        lab.view.index = 0;
        lab.root.lovelace = {urlPath:'rooms',editMode:false,current_view:0,config:{views:[{path:'hall'}]}};
      },covered);
    };
    await page.goto(origin + '/rooms/hall');
    await page.evaluate(() => {
      const hit = document.elementFromPoint.bind(document);
      window.hits = 0;
      document.elementFromPoint = (...args) => { hits++; return hit(...args); };
    });
    await page.clock.runFor(17000);
    const count = () => page.evaluate(()=>window.hits);
    const n = await count();
    await page.clock.runFor(10000);
    const more = await count() - n;
    assert.ok(more > 0 && more <= 14, 'Slow search backs off instead of stopping');
    await page.evaluate(() => {
      Object.defineProperty(document,'hidden',{value:true,configurable:true});
      document.dispatchEvent(new Event('visibilitychange'));
    });
    const hidden = await count();
    await page.clock.runFor(30000);
    assert.equal(await count(),hidden);
    await mount();
    await page.evaluate(() => {
      lab.root.lovelace.editMode = true;
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.clock.runFor(2300);
    assert.equal(await overlay.count(),0);
    assert.deepEqual(loads,[]);
    await page.evaluate(()=>{lab.root.lovelace.editMode=false;});
    await show();
    await page.reload();
    await mount(true);
    assert.equal(await overlay.count(),0);
    await page.clock.runFor(19000);
    assert.equal(await overlay.count(),0);
    await page.evaluate(()=>lab.uncover());
    await show();
    // A redraw can preserve the exact HA renderer but remove its siblings.
    // A detached binding cannot restore controls or authorise a stale user.
    await page.evaluate(()=>{
      document.body.replaceChildren(lab.root);
      lab.root.hass.user.is_admin = false;
    });
    await page.clock.runFor(500);
    assert.equal(await overlay.count(),0);
    assert.equal(loads.length,2);
    await page.evaluate(()=>{lab.root.hass.user.is_admin=true;});
    await show();
    await page.evaluate(()=>document.body.replaceChildren(lab.root));
    await show();
    await page.evaluate(()=>lab.root.remove());
    await page.clock.runFor(18000);
    await page.evaluate(()=>{
      history.pushState({},'', '/rooms/other');
      window.dispatchEvent(new Event('location-changed'));
      document.body.append(lab.root);
    });
    await page.clock.runFor(4500);
    assert.equal(await overlay.count(),0);
    assert.equal(await page.evaluate(()=>lab.listeners.size),0);
    assert.equal(loads.length,4);
    // Run the eventless launch regression even without catalogue artwork.
    await page.addInitScript(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});});
    await page.goto(origin + '/rooms/hall');
    await mount();
    await page.clock.runFor(3500);
    assert.equal(await overlay.count(),0);
    assert.equal(loads.length,4);
    await page.evaluate(()=>{delete document.hidden;});
    await show();
    await page.evaluate(()=>{
      Object.defineProperty(document,'hidden',{value:true,configurable:true});
      document.dispatchEvent(new Event('visibilitychange'));
      // A visible resize can revalidate the same route before the queued
      // foreground frame. A second hide must still mask this binding.
      delete document.hidden;
      window.dispatchEvent(new Event('resize'));
      Object.defineProperty(document,'hidden',{value:true,configurable:true});
      document.dispatchEvent(new Event('visibilitychange'));
      lab.root.hass.user = {id:'another',is_admin:false,is_owner:false};
    });
    assert.equal(await overlay.evaluate(el=>getComputedStyle(el).visibility),'hidden');
    await page.clock.runFor(1500);
    // No wake event. The retained layer must not flash the old account.
    assert.equal(await page.evaluate(()=>{
      delete document.hidden;
      return getComputedStyle(document.querySelector('taplin-view[data-overlay]')).visibility;
    }),'hidden');
    await page.clock.runFor(1300);
    assert.equal(await overlay.count(),0);
    assert.equal(await page.evaluate(()=>lab.listeners.size),0);
    assert.equal(loads.length,5);
    assert.deepEqual(await page.evaluate(()=>[lab.calls,lab.runs]),[[],[]]);
    assert.deepEqual(issues,[]);
    console.log('PASS silent cold launch and retained overlay blocked across accounts');
    console.log('PASS late native dashboard, hidden pause, refresh under cover, redraw and route exit');
  } finally { await context.close(); }
}

// Reopen the dashboard in another page of the same browser profile. Some
// embedded browsers have neither the Navigation API nor an HA route event
// when the startup address is replaced. A reload of the final URL misses it.
async function coldStart(browser) {
  const { fixture } = require('./adoption.cjs');
  const { context, issues, loads } = await fixture(browser, 390, 844, 'dark', true);
  try {
    await context.addInitScript(() => Object.defineProperty(window, 'navigation', {value:undefined}));
    await context.route(url => url.origin === origin && ['/rooms/hall','/other/start'].includes(url.pathname),
      r => r.fulfill({contentType:'text/html',
      body:'<!doctype html><body><script type="module" src="/assets/taplin.js?float=/rooms/hall:ember"></script>'}));
    await context.route(origin + '/assets/taplin.js?**', r => r.fulfill({contentType:'text/javascript',body:moduleBytes}));
    const launch = async (path, hidden = false) => {
      const page = await context.newPage();
      await page.clock.install({time:ordinaryDay});
      if (hidden) await page.addInitScript(() => {
        Object.defineProperty(document,'hidden',{value:true,configurable:true});
      });
      await page.goto(origin + path);
      await page.evaluate(nativeDashboard, 'hui-sections-view');
      await page.evaluate(() => {
        lab.root.hass.user.is_admin = true;
        lab.view.index = 0;
        lab.root.lovelace = {urlPath:'rooms',editMode:false,current_view:0,config:{views:[{path:'hall'}]}};
      });
      return page;
    };
    const first = await launch('/rooms/hall');
    const tap = name => first.getByRole('button',{name,exact:true}).tap();
    await first.getByRole('button',{name:'Open text Assist with Ember'}).waitFor();
    await first.locator('.beacon').tap();
    await tap('Pet and movement');
    await tap('Sprout Preview');
    await first.getByText('Preview · 74 poses',{exact:true}).waitFor();
    await tap('Use pet');
    await first.getByRole('button',{name:'Open text Assist with Sprout'}).waitFor();
    await first.close();
    assert.equal(loads.length,2);
    const asleep = await launch('/rooms/hall',true);
    await asleep.clock.runFor(3500);
    assert.equal(await asleep.locator('taplin-view[data-overlay]').count(),0);
    await asleep.evaluate(()=>{delete document.hidden;});
    await asleep.touchscreen.tap(160,240);
    await asleep.clock.runFor(500);
    await asleep.getByRole('button',{name:'Open text Assist with Sprout'}).waitFor();
    await asleep.locator('.beacon').tap({trial:true});
    assert.deepEqual(await asleep.evaluate(()=>[lab.calls,lab.runs]),[[],[]]);
    assert.equal(loads.length,2);
    await asleep.close();
    // Cold Companion launch. No tap, navigation, focus or visible event.
    // Check both controls before Playwright can issue a wake-up gesture.
    const silent = await launch('/rooms/hall',true);
    const restored = silent.locator('taplin-view[data-overlay]');
    await silent.clock.runFor(20500);
    assert.equal(await restored.count(),0);
    assert.equal(await silent.evaluate(()=>lab.listeners.size),0);
    await silent.evaluate(()=>{delete document.hidden;});
    await silent.clock.runFor(1250);
    const adopted = restored.getByRole('button',{name:'Open text Assist with Sprout'});
    await adopted.waitFor();
    assert.equal(await restored.count(),1);
    assert.ok(await restored.locator('.beacon').isVisible());
    assert.equal(await silent.evaluate(()=>lab.listeners.size),1);
    assert.deepEqual(await silent.evaluate(()=>[lab.calls,lab.runs]),[[],[]]);
    await adopted.tap({trial:true});
    await restored.locator('.beacon').tap({trial:true});
    assert.equal(loads.length,2);
    await silent.close();
    const page = await launch('/other/start');
    const layer = page.locator('taplin-view[data-overlay]');
    const away = async () => {
      await page.clock.runFor(3200);
      assert.equal(await layer.count(),0);
      assert.equal(await page.evaluate(()=>lab.listeners.size),0);
      assert.equal(loads.length,2);
    };
    const shown = async () => {
      // Advance discovery, then let real IndexedDB I/O complete before
      // advancing the simulated clock through the storage deadline.
      await page.clock.runFor(2200);
      const pet = layer.getByRole('button',{name:'Open text Assist with Sprout'});
      await pet.waitFor();
      assert.equal(await layer.count(),1);
      await pet.tap({trial:true});
      await layer.locator('.beacon').tap({trial:true});
      assert.equal(loads.length,2,'Adoption restored before default fetch');
      assert.deepEqual(await page.evaluate(()=>[lab.calls,lab.runs]),[[],[]]);
    };
    const replace = path => page.evaluate(path=>history.replaceState({},'',path),path);
    await away();
    // An unlisted launch can settle silently on an approved view while
    // hidden. Do not bind until the actual foreground account is eligible.
    await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});});
    await away();
    await replace('/rooms/hall');
    await away();
    await page.evaluate(()=>{lab.root.hass.user.is_admin=false;delete document.hidden;});
    await away();
    await page.evaluate(()=>{lab.root.hass.user.is_admin=true;});
    await shown();
    await page.evaluate(()=>{
      window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));
      if (document.querySelector('taplin-view[data-overlay]') || lab.listeners.size) throw Error('Cached binding survived');
      Object.defineProperty(document,'hidden',{value:true,configurable:true});
    });
    await away();
    await page.evaluate(()=>{delete document.hidden;});
    await shown();
    for (const signal of ['resize','visibilitychange']) {
      await page.evaluate(name=>{
        Object.defineProperty(document,'hidden',{value:true,configurable:true});
        (name==='resize'?window:document).dispatchEvent(new Event(name));
        document.querySelector('taplin-view[data-overlay]').remove();
      },signal);
      await away();
      await page.evaluate(()=>{delete document.hidden;});
      await shown();
      assert.equal(await page.evaluate(()=>lab.listeners.size),1);
    }
    console.log('PASS eventless launch, delayed route, account recheck and foreground redraw');
    await replace('/rooms/hall?starting=1');
    await away();
    await replace('/rooms/hall');
    await shown();
    // Embedded hit tests may stop at the application shell, or at the
    // native view containing a single renderer. Never walk past a cover.
    await replace('/rooms/other');
    await away();
    await page.evaluate(() => {
      lab.root.shadowRoot.elementFromPoint = () => lab.root;
      lab.view.shadowRoot.elementFromPoint = () => null;
      lab.view.shadowRoot.elementsFromPoint = () => [];
      const cover = lab.cover = document.createElement('div');
      cover.style.cssText = 'position:fixed;inset:0;z-index:9999';
      lab.root.shadowRoot.append(cover);
    });
    await replace('/rooms/hall');
    await away();
    await page.evaluate(() => {
      lab.cover.remove();
      lab.second = document.createElement('hui-sections-view');
      lab.view.shadowRoot.append(lab.second);
    });
    await away();
    await page.evaluate(() => { lab.second.remove();lab.root.hass.user.is_admin=false; });
    await away();
    await page.evaluate(() => { lab.root.hass.user.is_admin=true; });
    await shown();
    await replace('/rooms/other');
    await away();
    await page.evaluate(() => {
      lab.slot = document.createElement('slot');
      lab.view.shadowRoot.replaceChildren(lab.slot);
      lab.view.append(lab.grid, lab.second);
    });
    await replace('/rooms/hall');
    await away();
    // Also force the parent hit to stop on the host, even in browsers
    // which normally return a slotted descendant directly.
    await page.evaluate(() => { lab.root.shadowRoot.elementsFromPoint = () => [lab.view]; });
    await away();
    await page.evaluate(() => lab.second.remove());
    await shown();
    await replace('/rooms/other');
    await away();
    await page.evaluate(() => {
      lab.view.shadowRoot.elementFromPoint = () => lab.slot;
      lab.view.append(lab.second);
    });
    await replace('/rooms/hall');
    await away();
    await page.evaluate(() => lab.second.remove());
    await shown();
    await page.evaluate(() => {
      window.dispatchEvent(new Event('pagehide'));
      Object.defineProperty(document,'hidden',{value:true,configurable:true});
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await away();
    await page.evaluate(() => {
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await shown();
    await page.evaluate(() => {
      lab.view.shadowRoot.replaceChildren(lab.grid);
      delete lab.root.shadowRoot.elementFromPoint;
      delete lab.root.shadowRoot.elementsFromPoint;
      delete lab.view.shadowRoot.elementFromPoint;
      delete lab.view.shadowRoot.elementsFromPoint;
    });
    console.log('PASS mobile hit fallback, cover and account exclusion, resume without pageshow');
    await replace('/rooms');
    await shown();
    for (const path of ['/','/other/start',
        '/rooms/other','/rooms/hall?taplin=0','/rooms/hall#more']) {
      await replace(path);
      await away();
      await replace('/rooms/hall');
      await shown();
    }
    await page.evaluate(() => {
      const dashboard = lab.root.lovelace;
      Object.defineProperty(lab.root,'lovelace',{get(){
        if (!lab.ready) throw Error('Dashboard unavailable');
        return dashboard;
      }});
    });
    await away();
    await page.evaluate(()=>{lab.ready=true;lab.root.hass.user.is_admin=false;});
    await away();
    await page.evaluate(()=>{lab.root.hass.user.is_admin=true;lab.root.lovelace.editMode=true;});
    await away();
    await page.evaluate(()=>{
      lab.root.lovelace.editMode=false;
      const panel=document.createElement('div');
      panel.style.cssText='position:fixed;left:60%;width:10%;inset-block:0;z-index:1';
      document.body.append(panel);
    });
    await shown();
    await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
    await away();
    // A WebView may resume with only an HA navigation or focus event.
    // An event while still hidden must never reacquire the old session.
    await page.evaluate(()=>{
      Object.defineProperty(document,'hidden',{value:true,configurable:true});
      window.dispatchEvent(new Event('focus'));
      window.dispatchEvent(new Event('location-changed'));
    });
    await away();
    await page.evaluate(()=>{
      delete document.hidden;
      lab.root.hass.user.is_admin=false;
      window.dispatchEvent(new Event('location-changed'));
    });
    await away();
    await page.evaluate(()=>{lab.root.hass.user.is_admin=true;});
    await shown();
    for (const signal of ['focus','resume','connection-status']) {
      await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
      await away();
      await page.evaluate(name=>(name==='resume'?document:window).dispatchEvent(new Event(name)),signal);
      await shown();
    }
    for (const remove of [false,true]) {
      await page.evaluate(()=>{
        Object.defineProperty(document,'hidden',{value:true,configurable:true});
        document.dispatchEvent(new Event('visibilitychange'));
      });
      if (remove) await layer.evaluate(el=>el.remove());
      await page.clock.runFor(3500);
      await page.evaluate(()=>{
        delete document.hidden; // No corresponding visibilitychange.
        window.dispatchEvent(new Event('focus'));
      });
      await shown();
      await page.evaluate(()=>document.querySelector('taplin-view[data-overlay]').remove());
      await shown(); // The checking timer must also have restarted.
    }
    // An intermediate route can retire the previous controller while
    // hidden. Never reuse it when the original address returns.
    await page.evaluate(()=>{
      Object.defineProperty(document,'hidden',{value:true,configurable:true});
      document.dispatchEvent(new Event('visibilitychange'));
      history.replaceState({},'','/rooms/other');
      window.dispatchEvent(new Event('resize'));
      history.replaceState({},'','/rooms/hall');
    });
    await away();
    await page.evaluate(()=>{
      delete document.hidden;
      window.dispatchEvent(new Event('focus'));
    });
    await shown();
    await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
    await away();
    await page.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
    await shown();
    await replace('/other/start');
    await page.clock.runFor(65000);
    await away();
    await replace('/rooms/hall'); // No event, even after a long stay elsewhere.
    await page.clock.runFor(1600);
    await shown();
    console.log('PASS visible app return, lost visibility event, redraw and late silent navigation');
    await page.clock.runFor(400); // Let the status sample the restored artwork.
    const report = async admin => {
      await replace('/dedicated/test');
      await page.evaluate(()=>window.dispatchEvent(new Event('location-changed')));
      await page.evaluate(require('./host.cjs').setup,'floating');
      await page.evaluate(admin=>{
        hostTest.identity('alpha',admin);
        hostTest.view.lovelace=hostTest.dashboard;
      },admin);
      await page.locator('.beacon').tap();
      return page.locator('.floating-check');
    };
    const status = await report(true);
    await status.locator('summary').tap();
    assert.match(await status.innerText(), /pet and paw were added/);
    await page.getByRole('button',{name:'Close settings'}).tap();
    await replace('/rooms/hall?test=private-value');
    await page.evaluate(()=>window.dispatchEvent(new Event('location-changed')));
    await away();
    const blocked = await report(true);
    await blocked.locator('summary').tap();
    assert.match(await blocked.innerText(), /extra options/);
    assert.doesNotMatch(await blocked.innerText(), /private-value|alpha|rooms/);
    await page.getByRole('button',{name:'Close settings'}).tap();
    assert.ok(await (await report(false)).isHidden());
    assert.deepEqual(await page.evaluate(()=>[hostTest.calls,hostTest.runs]),[[],[]]);
    assert.deepEqual(issues,[]);
    console.log('PASS saved adoption on silent entry, bypass, host recovery, partial cover and page restore');
  } finally { await context.close(); }
}

// A new app document can retain its sign-in flag after the dashboard loads.
// Check the first frame of use without navigating via the dedicated dashboard.
async function companionEntry(browser) {
  const { fixture } = require('./adoption.cjs');
  const { createHash } = require('node:crypto');
  const { context, issues, loads } = await fixture(browser, 390, 844, 'dark', true);
  const route = '/rooms/hall', query = '?external_auth=1';
  const admin = 'a'.repeat(32), resident = 'b'.repeat(32), other = 'c'.repeat(32);
  const tag = id => createHash('sha256').update('tapling:v1:'+route+':'+id).digest('hex');
  const personal = 'overlay='+route+'&admin_pet='+route+':'+tag(admin)+':ember&resident='+route+':'+tag(resident)+':sprout';
  try {
    const page = await context.newPage();
    await page.clock.install({time:ordinaryDay});
    let flags = personal;
    await page.route(origin+'/rooms/**', r => r.fulfill({contentType:'text/html',
      body:'<!doctype html><body><script type="module" src="/assets/taplin.js?'+flags+'"></script>'}));
    await page.route(origin+'/assets/taplin.js?**', r => r.fulfill({contentType:'text/javascript',body:moduleBytes}));
    await page.addInitScript(() => {
      window.bridgeCalls = 0;
      const postMessage = () => window.bridgeCalls++;
      window.webkit = {messageHandlers:{getExternalAuth:{postMessage}}};
    });
    const layer = page.locator('taplin-view[data-overlay]');
    const account = (id, elevated) => page.evaluate(([id,elevated])=>{
      lab.root.hass.user = {id,is_admin:elevated,is_owner:false};
    },[id,elevated]);
    const start = async (id,elevated) => {
      await page.goto(origin+route+query);
      await page.evaluate(nativeDashboard,'hui-sections-view');
      await page.evaluate(()=>{
        lab.view.index = 0;
        lab.root.lovelace = {urlPath:'rooms',editMode:false,current_view:0,config:{views:[{path:'hall'}]}};
      });
      await account(id,elevated);
    };
    const absent = async () => {
      await page.clock.runFor(1800);
      assert.equal(await layer.count(),0);
      assert.equal(await page.evaluate(()=>lab.listeners.size),0);
    };
    const shown = async name => {
      await page.clock.runFor(2100);
      assert.equal(await layer.count(),1);
      await layer.getByRole('button',{name:'Open text Assist with '+(process.argv.includes('--companions') ? name : 'Taplin'),exact:true}).waitFor();
      assert.ok(await layer.locator('.beacon').isVisible());
      assert.equal(page.url(),origin+route+query);
      assert.deepEqual(await page.evaluate(()=>[bridgeCalls,lab.calls,lab.runs]),[0,[],[]]);
    };
    // An administrator with only a link trial must not inherit another
    // administrator's personal rule just because the address has a query.
    await start(other,true);
    await absent();
    await account(other,false);
    await absent();
    assert.deepEqual(loads,[]);
    await start(admin,true);
    await shown('Ember');
    await page.setViewportSize({width:1024,height:768});
    await start(resident,false);
    await shown('Sprout');
    await account(other,false);
    await absent();
    await account(resident,false);
    await shown('Sprout');
    for (const suffix of ['&edit=1','&taplin=0','&taplin=1','&external_auth=1','&other=1','#more','#']) {
      await page.evaluate(url=>history.replaceState({},'',url),route+query+suffix);
      await absent();
      await page.evaluate(url=>history.replaceState({},'',url),route+query);
      await shown('Sprout');
    }
    flags='overlay='+route;
    await start(admin,true);
    await absent();
    flags='float='+route+':ember';
    await start(admin,true);
    await shown('Ember');
    await page.evaluate(()=>{delete window.webkit;});
    await absent();
    await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});});
    await absent();
    await page.evaluate(()=>{
      window.externalApp = {getExternalAuth(){window.bridgeCalls++;}};
      delete document.hidden;
    });
    await shown('Ember');
    await layer.locator('button.pet').tap({trial:true});
    await layer.locator('.beacon').tap({trial:true});
    await page.evaluate(()=>{
      delete window.externalApp;
      window.externalAppV2 = {postMessage(){window.bridgeCalls++;}};
      lab.root.lovelace.editMode = true;
    });
    await absent();
    await page.evaluate(()=>{lab.root.lovelace.editMode = false;});
    await shown('Ember');
    await page.evaluate(()=>{history.replaceState({},'', '/rooms/other?external_auth=1');});
    await absent();
    await page.evaluate(url=>history.replaceState({},'',url),route+'?external_auth=0');
    await absent();
    assert.deepEqual(await page.evaluate(()=>[bridgeCalls,lab.calls,lab.runs]),[0,[],[]]);
    assert.deepEqual(issues,[]);
    console.log('PASS Companion entry, account, trial and address isolation');

    await page.clock.setSystemTime(new Date(2026,11,18,12));
    await start(admin,true);
    const knock = layer.locator('button.pet[data-knock]');
    await page.clock.runFor(2200);
    await layer.locator('button.pet:not([data-restoring])').waitFor();
    await page.clock.runFor(2000);
    assert.ok(await knock.isVisible());
    await page.clock.fastForward(30_000);
    assert.ok(await knock.isVisible());
    await knock.tap();
    await layer.getByRole('button',{name:'Open paw'}).waitFor();
    assert.deepEqual(await page.evaluate(()=>[bridgeCalls,lab.calls,lab.runs]),[0,[],[]]);
    await page.evaluate(()=>history.replaceState({},'', '/rooms/other'));
    await absent();
    await page.evaluate(url=>history.replaceState({},'',url),route+query);
    await shown('Ember');
    await page.clock.runFor(2500);
    assert.ok(await knock.isHidden());
    assert.deepEqual(issues,[]);
    console.log('PASS seasonal Companion entry, clue without Assist and no knock on view return');
  } finally { await context.close(); }
}

// A configured normal visit is independent of the older link-only trial.
async function floating(browser) {
  const { fixture } = require('./adoption.cjs');
  const { context, loads, server, issues } = await fixture(browser, 390, 844, 'dark', false);
  try {
    const page = await context.newPage();
    const real = process.argv.includes('--companions');
    let flags = 'float=/rooms/hall:ember,/rooms/loft:sprout&sidebar=1';
    await page.route(origin + '/rooms/**', route => route.fulfill({contentType:'text/html',
      body:'<!doctype html><body><script>window.customIcons={}</script><script type="module" src="/assets/taplin.js?' + flags + '"></script>'}));
    await page.route(origin + '/assets/taplin.js?**', route => route.fulfill({contentType:'text/javascript',body:moduleBytes}));
    const overlay = page.locator('taplin-view[data-overlay]');
    const pet = overlay.locator('button.pet');
    const go = async (path, index) => page.evaluate(([path,index]) => {
      history.pushState({}, '', path);
      if (index !== null) lab.root.lovelace.current_view = lab.view.index = index;
      window.dispatchEvent(new Event('location-changed'));
    },[path,index]);
    const mount = async (admin = true) => {
      await page.goto(origin + '/rooms/hall');
      await page.evaluate(nativeDashboard, 'hui-sections-view');
      await page.evaluate(admin => {
        lab.root.hass.user.is_admin = admin;
        lab.view.index = 0;
        lab.root.lovelace = {urlPath:'rooms', editMode:false, current_view:0, config:{views:[{path:'hall'},{path:'loft'}]}};
      },admin);
    };
    const absent = async () => {
      await page.waitForTimeout(330);
      assert.equal(await overlay.count(), 0);
      assert.equal(await page.evaluate(() => lab.listeners.size),0);
    };
    const shown = async name => {
      await overlay.getByRole('button', {name:'Open text Assist with ' + name, exact:true}).waitFor();
      assert.equal(await pet.count(),1);
      assert.ok(await page.evaluate(() => JSON.stringify(lab.original)===JSON.stringify(lab.rects())));
    };
    await mount(false);
    await absent();
    assert.deepEqual(loads,[]);
    assert.ok(await page.evaluate(async () => {
      const icon = await window.customIcons.taplin.getIcon('speech-paw');
      const path = new Path2D(icon.path);
      const ctx = document.createElement('canvas').getContext('2d');
      return [[77,122],[108,93],[148,93],[179,122],[128,162],[92,211]].every(([x,y]) => ctx.isPointInPath(path,x,y))
        && !ctx.isPointInPath(path,128,100) && !ctx.isPointInPath(path,50,60);
    }), 'Sidebar has four separate toes, speech pad and tail without the house');
    await page.evaluate(() => {
      lab.root.lovelace.urlPath = 'other';
      lab.root.hass.user.is_admin = true;
    });
    await absent(); // Another dashboard can reuse the same view path and index.
    assert.deepEqual(loads,[]);
    await page.evaluate(() => { lab.root.lovelace.urlPath = 'rooms'; });
    await shown(real ? 'Ember' : 'Taplin');
    await page.waitForFunction(() => performance.getEntriesByType('resource').some(e => e.name.endsWith('.webp')));
    assert.deepEqual(loads,['ember-8ce0e3d81524.webp']);
    assert.deepEqual(await page.evaluate(async () => [await indexedDB.databases(), localStorage.length]), [[],0]);
    await go('/rooms/loft', null); // stale renderer still identifies the previous view
    await absent();
    assert.equal(loads.length,1);
    await go('/rooms/loft',1);
    await shown(real ? 'Sprout' : 'Taplin');
    await page.waitForTimeout(300);
    assert.equal(loads[1],'sprout-1afe0cd9d765.webp');
    for (const other of ['/rooms/loft?taplin=0','/rooms/loft?edit=1','/rooms/hall?cv_native=1',
      '/rooms/hall?taplin=1&extra=1','/rooms/hall#more','/other/hall','/rooms/other']) {
      await go(other,0);
      await absent();
    }
    assert.equal(loads.length,2);
    assert.deepEqual(await page.evaluate(() => [lab.calls,lab.runs]),[[],[]]);
    if (real) {
      server.fault='hold';
      await go('/rooms/hall',0);
      for (let i=0; i<35 && !server.release; ++i) await page.waitForTimeout(60);
      assert.ok(server.release);
      // A pending configured default must not briefly draw the built-in
      // companion or leak the previous view's pet into this one.
      await page.waitForTimeout(330);
      assert.equal(await pet.locator('svg,canvas').count(),0);
      await pet.tap();
      const chat=overlay.getByRole('dialog',{name:'Text Assist'});
      await chat.getByRole('button',{name:'Close',exact:true}).tap();
      await chat.waitFor({state:'detached'});
      assert.ok(await pet.evaluate(el => el.getRootNode().activeElement === el));
      assert.deepEqual(await page.evaluate(() => lab.runs),[]);
      await page.evaluate(() => {
        Object.defineProperty(document,'hidden',{value:true,configurable:true});
        document.dispatchEvent(new Event('visibilitychange'));
      });
      server.fault='';
      server.release();
      delete server.release;
      await page.evaluate(() => {
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await shown('Ember');
      await pet.tap();
      await overlay.getByRole('dialog',{name:'Text Assist'}).waitFor();
      await page.evaluate(() => { lab.view.index=1; });
      await absent();
      assert.equal(await page.getByRole('dialog').count(),0);
      await page.evaluate(() => { lab.view.index=0; });
      await shown('Ember');
      const tap = name => overlay.getByRole('button',{name,exact:true}).tap();
      await overlay.locator('.beacon').tap();
      await tap('Pet and movement');
      await tap('Bubble Preview');
      await overlay.getByText('Preview · 74 poses',{exact:true}).waitFor();
      await tap('Use pet');
      await shown('Bubble');
      const count = loads.length;
      await mount();
      await shown('Bubble');
      assert.equal(loads.length,count,'Saved adoption wins without a default fetch');
      server.fault='hold';
      await go('/rooms/loft',1);
      for (let i=0; i<35 && !server.release; ++i) await page.waitForTimeout(60);
      assert.ok(server.release);
      await go('/rooms/hall',0);
      server.release();
      await shown('Bubble');
      await page.waitForTimeout(350);
      await shown('Bubble');
    }
    for (flags of ['float=/rooms/hall:ember,/rooms/hall:floaty','float=/rooms/hall:unknown',
      'float=/rooms/hall:sprout&float=/rooms/loft:ember','float=/rooms/hall:../file']) {
      await mount();
      await absent();
      assert.ok(await page.evaluate(() => !window.customIcons.taplin));
    }
    // A still-open older dashboard has already claimed the overlay.
    flags='float=/rooms/hall:ember&sidebar=1';
    await page.addInitScript(() => customElements.define('tapling-view', class extends HTMLElement {}));
    await mount();
    await absent();
    assert.deepEqual(issues,[]);
    console.log('PASS configured floating views, administrator gate, sidebar, isolation, navigation', real ? 'catalogue' : 'fallback');
  } finally {
    await context.close();
  }
}

// A single browser, two residents with the same display name and a shared
// dashboard. No host-issued session, real credentials or network access.
async function household(browser) {
  const { fixture } = require('./adoption.cjs');
  const { createHash } = require('node:crypto');
  const { context, issues, loads } = await fixture(browser, 390, 844, 'dark', true);
  const one = 'c'.repeat(32), two = 'd'.repeat(32), other = 'e'.repeat(32);
  const tag = (id, path='/rooms/hall') => createHash('sha256').update('tapling:v1:'+path+':'+id).digest('hex');
  const first = '/rooms/hall:'+tag(one)+':ember';
  const second = '/rooms/hall:'+tag(two)+':sprout:all';
  let flags = 'float=/rooms/hall:bubble&resident='+first+','+second;
  try {
    const page = await context.newPage();
    await page.clock.setFixedTime(ordinaryDay);
    await page.route(origin+'/rooms/**', route => route.fulfill({contentType:'text/html',
      body:'<!doctype html><body><script type="module" src="/assets/taplin.js?'+flags+'"></script>'}));
    await page.route(origin+'/assets/taplin.js?**', route => route.fulfill({contentType:'text/javascript',body:moduleBytes}));
    const overlay = page.locator('taplin-view[data-overlay]');
    const pet = overlay.locator('button.pet');
    const dialog = overlay.getByRole('dialog',{name:'Text Assist'});
    const button = name => overlay.getByRole('button',{name,exact:true});
    const change = (id,patch={}) => page.evaluate(([id,patch])=>{
      lab.root.hass.user = { id, name:'Resident', is_admin:false, is_owner:false, ...patch };
    },[id,patch]);
    const visit = async (id, suffix='') => {
      await page.goto(origin+'/rooms/hall'+suffix);
      await page.evaluate(nativeDashboard,'hui-sections-view');
      await page.evaluate(()=>{
        lab.view.index = 0;
        lab.root.lovelace = {urlPath:'rooms',editMode:false,current_view:0,config:{views:[{path:'hall'},{path:'loft'}]}};
      });
      await change(id);
    };
    const shown = async name => {
      await button('Open text Assist with '+name).waitFor();
      assert.equal(await pet.count(),1);
      assert.ok(await page.evaluate(()=>JSON.stringify(lab.rects())===JSON.stringify(lab.original)));
    };
    const absent = async () => {
      await page.waitForTimeout(360);
      assert.equal(await overlay.count(),0);
      assert.equal(await page.evaluate(()=>lab.listeners.size),0);
    };
    await visit(other);
    await absent();
    await change(one,{is_owner:null});
    await absent();
    await change(one,{is_active:false});
    await absent();
    await change(one,{is_admin:null});
    await absent();
    assert.equal(loads.length,0);
    await page.evaluate(()=>{lab.view.hass = lab.root.hass;});
    await change(one);
    await shown('Ember');
    await pet.tap();
    await button('Use as default').waitFor();
    assert.equal(await dialog.getByRole('option',{name:'Other agent'}).count(),0);
    await button('Use as default').click();
    await dialog.getByRole('textbox').fill('Private unsent draft');
    // Change the user and attempt Send synchronously, before the overlay timer.
    // A retained view may still have the old user when the enclosing root changes.
    await button('Send').evaluate((send,id)=>{
      lab.root.hass = {...lab.view.hass,user:{...lab.view.hass.user,id}};
      send.click();
    },two);
    await absent();
    assert.equal(await page.evaluate(()=>lab.runs.length),0);
    await page.evaluate(()=>{delete lab.view.hass;});
    await change(one);
    await shown('Ember');
    await pet.tap();
    await dialog.getByRole('textbox').fill('Second unsent draft');
    await button('Send').evaluate((send,id)=>{lab.root.hass.user.id=id;send.click();},two);
    await shown('Sprout');
    assert.equal(await dialog.count(),0);
    assert.equal(await page.evaluate(()=>lab.runs.length),0);
    await pet.tap();
    await dialog.getByRole('combobox').selectOption({label:'Other agent'});
    assert.ok(await button('Use as default').isDisabled());
    await dialog.getByRole('checkbox').check();
    await button('Use as default').click();
    assert.equal(await dialog.getByRole('textbox').inputValue(),'');
    await button('Close').click();
    await overlay.locator('.beacon').tap();
    await button('Pet and movement').click();
    await button('Bubble Preview').click();
    await overlay.getByText('Preview · 74 poses',{exact:true}).waitFor();
    await button('Use pet').click();
    await shown('Bubble');
    await change(one);
    await shown('Ember');
    await pet.tap();
    assert.equal(await dialog.getByRole('textbox').inputValue(),'');
    await button('Send').waitFor();
    const defaults = await page.evaluate(()=>Object.entries(localStorage)
      .filter(([key])=>key.startsWith('tapling:assistant:v1:'))
      .map(([key,value])=>[JSON.parse(key.slice('tapling:assistant:v1:'.length))[1],JSON.parse(value)[0]]));
    assert.deepEqual(defaults.sort(),[[one,'built'],[two,'ai']]);
    await change(other);
    await absent();
    await change(other,{is_admin:true});
    await shown('Bubble');
    await change(one);
    await shown('Ember');
    await page.evaluate(()=>{lab.root.lovelace.editMode=true});
    await absent();
    await page.evaluate(()=>{lab.root.lovelace.editMode=false;lab.view.index=1});
    await absent();
    await page.evaluate(()=>{lab.view.index=0;lab.connection.connected=false});
    await absent();
    await page.evaluate(()=>{lab.connection.connected=true});
    await shown('Ember');
    await visit(two);
    await shown('Bubble');
    await pet.tap();
    assert.equal(await dialog.getByRole('textbox').inputValue(),'');
    assert.match(await dialog.locator('#identity').innerText(),/^Other agent ·/);
    await visit(one,'?tapling=1');
    await absent();
    await visit(one,'?taplin=1');
    await absent();
    await visit(one,'?taplin=0');
    await absent();
    await visit(one,'?cv_native=1');
    await absent();
    const permitted = [
      {id:'built', name:'Local', conversation_engine:'conversation.home_assistant'},
      {id:'ai', name:'Café', conversation_engine:'conversation.remote'}
    ];
    const tags = permitted.map(p => createHash('sha256').update('tapling:assistant:v1:' +
      JSON.stringify([p.id,p.conversation_engine,p.name])).digest('hex'));
    // Compare the actual installer output to independent UTF-8 digests and use
    // that exact resource entry for both allowed and refused synthetic turns.
    const { execFileSync } = require('node:child_process');
    const entry = execFileSync('python3',['-I','-B','-c',[
      'import json, runpy, sys',
      'helper = runpy.run_path("scripts/resident.py")',
      'tags = [helper["assistant_tag"](p["id"],p["conversation_engine"],p["name"]) for p in json.load(sys.stdin)]',
      'print(helper["rule"]("/rooms/hall",sys.argv[1],"ember",assistants=tags))'
    ].join('\n'),other],{cwd:require('node:path').resolve(__dirname,'..'),encoding:'utf8',input:JSON.stringify(permitted)}).trim();
    assert.equal(entry,'/rooms/hall:'+tag(other)+':ember:only-'+tags.join('.'));
    flags = 'resident='+entry;
    const limited = async () => {
      await visit(other);
      await shown('Ember');
      await page.evaluate(rows => {
        lab.rows = [...rows,{...rows[0],id:'extra'},{...rows[1],id:'copy'}];
        lab.root.hass.callWS = async () => ({preferred_pipeline:'copy',pipelines:lab.rows});
      },permitted);
      await pet.tap();
    };
    await limited();
    const select = dialog.getByRole('combobox');
    await button('Use as default').waitFor();
    assert.deepEqual((await select.locator('option').allTextContents()).slice(1),['Local','Café']);
    await select.selectOption({label:'Café'});
    assert.ok(await button('Use as default').isDisabled());
    await dialog.getByRole('checkbox').check();
    await button('Use as default').click();
    await limited();
    await dialog.getByRole('textbox').fill('Unsent');
    await page.evaluate(()=>{lab.rows[1].conversation_engine='conversation.changed';});
    await button('Send').click();
    await button('Use as default').waitFor();
    assert.deepEqual((await select.locator('option').allTextContents()).slice(1),['Local']);
    assert.equal(await page.evaluate(()=>lab.runs.length),0);
    await button('Close').click();
    await page.evaluate(()=>{lab.rows[1].conversation_engine='conversation.remote';lab.rows[1].name='Renamed';});
    await pet.tap();
    await button('Use as default').waitFor();
    assert.deepEqual((await select.locator('option').allTextContents()).slice(1),['Local']);
    assert.ok(await button('Use as default').isDisabled());
    await limited();
    for (const id of ['ai','built']) {
      if (id === 'built') {
        await button('Change assistant').click();
        await select.selectOption({label:'Local'});
        await button('Use as default').click();
      }
      await dialog.getByRole('textbox').fill('Fixture question');
      await button('Send').click();
      await page.waitForFunction(id=>lab.runs.at(-1)?.pipeline===id,id);
      await page.evaluate(id=>{
        lab.reply({type:'run-start',data:{pipeline:id}});
        lab.reply({type:'intent-start'});
        lab.reply({type:'intent-end',data:{intent_output:{response:{
          response_type:'query_answer',speech:{plain:{speech:'Fixture reply '+id}}
        }}}});
        lab.reply({type:'run-end'});
      },id);
      await dialog.getByText('Fixture reply '+id,{exact:true}).waitFor();
    }
    assert.deepEqual(await page.evaluate(()=>lab.runs.map(run=>run.pipeline)),['ai','built']);
    for (const invalid of [first+','+first, first+'&resident='+second, first+',oops',
      first+':only-',first+':only-'+tags[0]+'.'+tags[0],first+':only-'+tags[1].slice(1),
      first+':unknown', first.replace(tag(one),tag(one,'/rooms/loft')), first.replace(tag(one),one),
      first.replace('ember','unknown')]) {
      flags='resident='+invalid;
      await visit(one);
      await absent();
    }
    for (const id of ['floaty','bubble']) {
      flags = 'resident=' + first.replace(':ember', ':' + id);
      await visit(one);
      await shown('Bubble');
    }
    flags='resident='+first;
    await visit(one);
    await shown('Ember');
    await page.evaluate(()=>{lab.root.lovelace.current_view=1;});
    await absent();
    await page.evaluate(()=>{
      delete lab.root.lovelace.current_view;
      lab.duplicate = document.createElement('hui-view');
      lab.view.after(lab.duplicate);
    });
    await absent();
    await page.evaluate(()=>{lab.duplicate.remove();});
    await shown('Ember');
    await page.evaluate(()=>{lab.view.index=1;});
    await absent();
    await page.evaluate(()=>{lab.view.index=0;});
    await shown('Ember');
    await change(other,{is_admin:true});
    await absent();
    assert.deepEqual(issues,[]);
    console.log('PASS resident allowlist, account switch, assistant and adoption isolation, stale Send and malformed rules');
  } finally { await context.close(); }
}

// Simulate a Companion safe area, a resized toolbar and a scrolled native view.
// Computed background alone can miss native button painting. Compare the
// visible control with the same dashboard pixels underneath its hit target.
async function checkPawPixels(page, paw, side) {
  const clip = await paw.boundingBox();
  const capture = async () => (await page.screenshot({clip, scale:'css'})).toString('base64');
  await page.mouse.move(clip.x+24, clip.y+24);
  const visible = await capture();
  await paw.evaluate(el => el.style.visibility='hidden');
  const underneath = await capture();
  await paw.evaluate(el => el.style.removeProperty('visibility'));
  const counts = await page.evaluate(async ({frames,side}) => {
    const [front, back] = await Promise.all(frames.map(async png => {
      const img = new Image();
      img.src = 'data:image/png;base64,' + png;
      await img.decode();
      const ctx = document.createElement('canvas').getContext('2d');
      ctx.drawImage(img,0,0,48,48);
      return ctx.getImageData(0,0,48,48).data;
    }));
    const changed = { paw:0, light:0, outside:0 };
    for (let y=0; y<48; y++) for (let x=0; x<48; x++) {
      const n = (y*48+x)*4;
      if (![0,1,2].some(i => Math.abs(front[n+i]-back[n+i])>2)) continue;
      if (x>=10 && x<38 && y>=10 && y<38) changed.paw++;
      else if ((side === 'left' ? x>=33 : x<15) && y>=30 && y<46) changed.light++;
      else changed.outside++;
    }
    return changed;
  }, {frames:[visible, underneath],side});
  assert.ok(counts.paw>80 && counts.light>6, JSON.stringify(counts));
  assert.equal(counts.outside,0,'Only the paw and status light should paint');
}

// The whole paw target must stay below the menu, including after swapping sides.
async function pawGestures(page,paw,mount,check) {
  const command = name => page.getByRole('button',{name,exact:true});
  const save = command('Save new paw location');
  const original = await paw.boundingBox();
  const position = () => page.evaluate(() => Object.entries(localStorage).filter(([k]) => k.startsWith('tapling:paw:')));
  const hold = async () => {
    const r = await paw.boundingBox();
    await page.mouse.move(r.x + 24,r.y + 24);
    await page.mouse.down();
    await page.waitForTimeout(940);
    assert.ok(await save.isHidden());
    await page.waitForTimeout(340);
    assert.ok(await save.isVisible());
  };
  // An early drag is neither an activation nor an opt-in to storage.
  await page.mouse.move(original.x + 24,original.y + 24);
  await page.mouse.down();
  await page.mouse.move(140,340);
  await page.mouse.up();
  assert.equal(await page.getByRole('dialog').count(),0);
  assert.ok(await save.isHidden());
  await hold();
  await page.mouse.move(134,440,{steps:6});
  await page.mouse.up();
  const moved = await paw.boundingBox();
  assert.ok(Math.abs(moved.x-110)<1 && Math.abs(moved.y-416)<1);
  assert.deepEqual(await position(),[]);
  assert.equal(await page.getByRole('dialog').count(),0);
  await command('Cancel').tap();
  assert.deepEqual(await paw.boundingBox(),original);
  assert.deepEqual(await position(),[]);
  await hold();
  await page.mouse.move(134,440,{steps:4});
  await page.mouse.up();
  await save.tap();
  assert.deepEqual(await paw.boundingBox(),moved);
  const [[key,value]] = await position();
  assert.deepEqual(Object.keys(JSON.parse(value)).sort(),['x','y']);
  await mount(59);
  await paw.waitFor();
  await page.waitForTimeout(320);
  assert.deepEqual(await paw.boundingBox(),moved);
  const user = async id => {
    await page.evaluate(id => lab.root.hass.user.id=id,id);
    await page.waitForTimeout(340);
  };
  await user('beta');
  assert.deepEqual(await paw.boundingBox(),original);
  await user('alpha');
  assert.deepEqual(await paw.boundingBox(),moved);
  await paw.tap();
  await command('Move paw').tap();
  await page.keyboard.press('ArrowUp');
  assert.equal((await paw.boundingBox()).y,moved.y-12);
  await page.keyboard.press('Escape');
  assert.deepEqual(await paw.boundingBox(),moved);
  await paw.tap();
  await command('Move paw').tap();
  await page.mouse.move(134,440);
  await page.mouse.down();
  await page.mouse.move(193,845,{steps:5});
  await page.mouse.up();
  const lower = await paw.boundingBox(), tray = await save.boundingBox();
  assert.ok(lower.y >= 790 && lower.y+48 <= 840 && tray.y+tray.height < lower.y);
  await page.evaluate(k=>localStorage.setItem(k,'{"x":0,"y":0}'),key);
  await save.tap();
  assert.ok(await page.getByText(/changed elsewhere/).isVisible());
  await command('Cancel').tap();
  await check('left');
  await paw.tap();
  await page.evaluate(k=>localStorage.setItem(k,'{"x":0.5,"y":0.5}'),key);
  await command('Reset paw').tap();
  assert.ok(await page.getByText(/changed elsewhere/).isVisible());
  await command('Cancel').tap();
  await paw.tap();
  await command('Reset paw').tap();
  await check();
  assert.deepEqual(await position(),[]);
  await paw.tap();
  await command('Move paw').click();
  await page.keyboard.press('Home');
  await page.keyboard.down('Enter');
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  assert.ok(await save.isVisible());
  assert.deepEqual(await position(),[]);
  await page.evaluate(()=>{Storage.prototype.setItem = () => { throw Error('full'); };});
  await save.tap();
  assert.ok(await page.getByText(/Check browser storage/).isVisible());
  await user('beta');
  assert.ok(await save.isHidden());
  assert.deepEqual(await position(),[]);
  assert.deepEqual(await page.evaluate(()=>[lab.calls,lab.runs,lab.clicks]),[[],[],0]);
  await mount(59);
  await check();
  console.log('PASS hold, drag, lower edge, cancel, save, reload, keyboard, reset, storage and account isolation');
}

async function toolbar(browser) {
  const context = await browser.newContext({offline:true, serviceWorkers:'block', hasTouch:true,
    viewport:{width:393,height:852}, reducedMotion:'reduce'});
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(4000);
    const errors = [];
    page.on('pageerror',e=>errors.push(e.message));
    await context.route('**/*', route => {
      const url = route.request().url();
      if (url === origin+'/rooms/hall?taplin=1') return route.fulfill({contentType:'text/html',
        body:'<!doctype html><body><script type="module" src="/taplin.js?overlay=/rooms/hall"></script>'});
      if (url === origin+'/taplin.js?overlay=/rooms/hall') return route.fulfill({contentType:'text/javascript',body:moduleBytes});
      errors.push('unexpected request');
      return route.abort();
    });
    const mount = async inset => {
      await page.goto(origin+'/rooms/hall?taplin=1');
      await page.evaluate(nativeDashboard,'hui-sections-view');
      await page.evaluate(inset => {
        const {root,view} = lab;
        root.style.cssText = 'display:block;--header-height:calc(56px + var(--safe-area-inset-top));--safe-area-inset-top:' + inset + 'px';
        const header = lab.header = document.createElement('div');
        header.className = 'header';
        header.style.cssText = 'position:fixed;z-index:1;inset:0 0 auto;height:var(--header-height);background:Canvas';
        header.innerHTML = '<button style="position:absolute;right:8px;bottom:4px;width:48px;height:48px">More options</button>';
        lab.taps = 0;
        header.querySelector('button').onclick = () => lab.taps++;
        view.previousElementSibling.replaceWith(header);
        view.style.marginTop = 'var(--header-height)';
        lab.root.hass.user.is_admin = true;
        lab.view.index = 0;
        lab.root.lovelace = {urlPath:'rooms',editMode:false,current_view:0,config:{views:[{path:'hall'}]}};
      }, inset);
    };
    const paw = page.locator('taplin-view[data-overlay] .beacon');
    const menu = page.getByRole('button',{name:'More options'});
    const check = async (side = 'right') => {
      await paw.waitFor();
      await page.waitForTimeout(280);
      const [a,b,h,v] = await Promise.all([paw.boundingBox(),menu.boundingBox(),
        page.locator('hui-root .header').boundingBox(),page.locator('hui-view').boundingBox()]);
      assert.ok(a.width>=48 && a.height>=48);
      await page.mouse.move(a.x+a.width/2, a.y+a.height/2);
      const paint = await paw.evaluate(el => {
        const style = getComputedStyle(el);
        return [style.appearance, style.backgroundColor, style.backgroundImage, style.boxShadow, getComputedStyle(el,'::after').width];
      });
      assert.deepEqual(paint,['none','rgba(0, 0, 0, 0)','none','none','5px']);
      assert.ok(a.y>=h.y+h.height+4 && a.y<=h.y+h.height+14, JSON.stringify({a,b,h}));
      assert.ok(side==='right' ? Math.abs(v.x+v.width-a.x-a.width-12)<1 : Math.abs(a.x-v.x-12)<1);
      const taps = await page.evaluate(() => lab.taps);
      await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
      assert.equal(await page.evaluate(() => lab.taps), taps+1);
      assert.equal(await page.getByRole('dialog').count(),0);
    };
    await mount(154); // A 210px header covers the first host discovery point.
    await check();
    await mount(59);
    await check();
    await checkPawPixels(page,paw,'right');
    await pawGestures(page,paw,mount,check);
    const travelBounds = async (label, edge) => {
      const pet = page.locator('taplin-view[data-overlay] button.pet');
      const field = page.locator('taplin-view[data-overlay] taplin-launcher');
      const { width, height } = page.viewportSize();
      const area = await field.boundingBox(), corner = await paw.boundingBox();
      assert.ok(Math.abs(area.y - (edge + 4)) < 1, JSON.stringify({label,area,edge}));
      assert.ok(Math.abs(area.y + area.height - (height - 12)) < 1);
      assert.ok(Math.abs(corner.y - (edge + 4)) < 1);
      const drag = async (x,y) => {
        const start = await pet.boundingBox();
        await page.mouse.move(start.x + 36,start.y + 36);
        await page.mouse.down();
        await page.mouse.move(x, y, {steps:5});
        await page.mouse.up();
        return pet.boundingBox();
      };
      const upper = await drag(area.x + area.width / 2, edge + 32);
      assert.ok(Math.abs(upper.y - area.y) < 1, JSON.stringify({label,upper,area}));
      const guarded = await drag(corner.x + 24, corner.y + 24);
      assert.ok(guarded.y >= corner.y + corner.height, JSON.stringify({label,guarded,corner}));
      await paw.tap({trial:true});
      const lower = await drag(width / 2, height - 12);
      assert.ok(Math.abs(lower.y + lower.height - (height - 12)) < 1);
      await pet.press('Home');
      assert.equal(await page.getByRole('dialog').count(),0);
      console.log('BOUNDS',label,width,height,'paw',corner.y,'pet',upper.y,'bottom',lower.y+lower.height);
    };
    await travelBounds('visible',115);
    // Navigation extensions can replace the toolbar with a modal side drawer.
    // Exercise the actual targets, including after the shell changes in place.
    const usable = async () => {
      const pet = page.locator('taplin-view[data-overlay] button.pet');
      await paw.waitFor();
      await page.waitForTimeout(300);
      assert.equal(await paw.count(), 1);
      assert.equal(await pet.count(), 1);
      for (const target of [paw,pet]) {
        const box = await target.boundingBox();
        assert.ok(box.y >= 59 && box.y + box.height <= 852 && box.x >= 0 && box.x + box.width <= 393);
      }
      await paw.tap();
      await page.getByRole('button',{name:'Close settings',exact:true}).tap();
      await pet.tap();
      const chat = page.getByRole('dialog',{name:'Text Assist'});
      await chat.getByRole('button',{name:'Close',exact:true}).tap();
      await chat.waitFor({state:'hidden'});
      assert.equal(await page.evaluate(() => lab.runs.length),0);
    };
    await page.evaluate(() => {
      document.documentElement.style.setProperty('--safe-area-inset-top','59px');
      lab.root.hass.kioskMode = true;
      lab.header.style.display = 'none';
      lab.view.style.setProperty('--header-height','0px');
    });
    await usable();
    await travelBounds('hidden',59);
    await page.evaluate(() => {
      const badge = lab.badge = document.createElement('button');
      badge.textContent = 'Dashboard badge';
      badge.style.cssText = 'position:absolute;top:63px;right:10px;width:98px;height:44px';
      badge.onclick = () => lab.badgeTapped = true;
      lab.view.shadowRoot.append(badge);
      const second = lab.secondBadge = badge.cloneNode(true);
      second.textContent = 'Next control';
      second.style.top = '111px';
      second.onclick = () => lab.secondTapped = true;
      lab.view.shadowRoot.append(second);
    });
    await page.waitForTimeout(400);
    const badge = page.getByRole('button',{name:'Dashboard badge'});
    const second = page.getByRole('button',{name:'Next control'});
    const badgeBox = await second.boundingBox();
    assert.ok((await paw.boundingBox()).y >= badgeBox.y + badgeBox.height);
    await badge.tap();
    await second.tap();
    assert.ok(await page.evaluate(() => lab.badgeTapped && lab.secondTapped));
    await page.evaluate(() => { lab.badge.remove(); lab.secondBadge.remove(); });
    await page.waitForTimeout(350);
    await page.evaluate(() => {
      const drawer = document.createElement('dialog');
      drawer.style.cssText = 'position:fixed;inset:0 auto 0 0;margin:0;width:75vw;height:100%';
      drawer.innerHTML = '<form method="dialog"><button>Close drawer</button></form>';
      lab.root.shadowRoot.append(drawer);
      drawer.showModal();
    });
    await page.getByRole('button',{name:'Close drawer'}).tap();
    await usable();
    await page.evaluate(() => {
      lab.header.remove();
      lab.root.lovelace.editMode = true;
    });
    await paw.waitFor({state:'detached'});
    await page.evaluate(() => { lab.root.lovelace.editMode = false; });
    await usable();
    await travelBounds('absent after edit',59);
    await page.setViewportSize({width:852,height:393});
    await page.evaluate(() => {
      document.documentElement.style.setProperty('--safe-area-inset-top','0px');
      lab.root.style.setProperty('--safe-area-inset-top','0px');
      lab.root.style.setProperty('--safe-area-inset-right','52px');
    });
    await page.waitForTimeout(420);
    await travelBounds('landscape',0);
    const landscape = await paw.boundingBox();
    assert.ok(landscape.x+landscape.width<=852-52);
    await page.evaluate(() => lab.root.style.setProperty('--safe-area-inset-bottom','34px'));
    await page.waitForTimeout(400);
    const field = await page.locator('taplin-view[data-overlay] taplin-launcher').boundingBox();
    assert.ok(Math.abs(field.y + field.height - 359) < 1);
    // The vertical gap below a shifted paw can disappear on a shallow
    // dashboard with a bottom inset. Leave the badge and paw usable.
    await page.setViewportSize({width:852,height:188});
    await page.evaluate(() => {
      lab.badge.style.top = '4px';
      lab.badge.style.right = '52px';
      lab.view.shadowRoot.append(lab.badge);
    });
    await page.waitForTimeout(430);
    await paw.tap();
    await page.getByRole('button',{name:'Move paw'}).tap();
    const from = await paw.boundingBox();
    await page.mouse.move(from.x+24,from.y+24);
    await page.mouse.down();
    await page.mouse.move(412,28,{steps:4});
    await page.mouse.up();
    for (const title of ['Cancel','Save new paw location']) {
      const item = page.getByRole('button',{name:title});
      const box = await item.boundingBox();
      assert.ok(box.y >= 52 && box.y + box.height <= 154);
      await item.tap({trial:true});
    }
    await page.getByRole('button',{name:'Cancel'}).tap();
    const compact = await paw.boundingBox();
    assert.ok(compact.y + compact.height + 4 + 72 <= 188 - 34);
    assert.ok(compact.x + compact.width <= (await badge.boundingBox()).x);
    await badge.tap();
    await paw.tap({trial:true});
    await paw.tap();
    await page.getByRole('slider',{name:'Pet size'}).press('End');
    await page.getByRole('button',{name:'Close settings'}).tap();
    const largePet=page.locator('taplin-view[data-overlay] button.pet');
    await largePet.focus();
    for (let i=0;i<9;i++) await page.keyboard.press('ArrowRight');
    const large=await largePet.boundingBox(), light=await paw.boundingBox();
    assert.equal(large.width,108);
    assert.ok(large.x+large.width<=light.x || large.x>=light.x+light.width ||
      large.y+large.height<=light.y || large.y>=light.y+light.height);
    await paw.tap();
    await page.getByRole('button',{name:'Auto',exact:true}).tap();
    await page.getByRole('button',{name:'Close settings'}).tap();
    await page.evaluate(() => lab.badge.remove());
    await page.setViewportSize({width:852,height:393});
    await page.waitForTimeout(350);
    await page.locator('taplin-view[data-overlay] button.pet').tap();
    const dialog = page.getByRole('dialog',{name:'Text Assist'});
    await dialog.getByRole('button',{name:'Use as default'}).tap();
    await dialog.getByRole('textbox').fill('Unsent during resize');
    await page.setViewportSize({width:852,height:158});
    await page.waitForTimeout(400);
    assert.equal(await dialog.getByRole('textbox').inputValue(),'Unsent during resize');
    await page.setViewportSize({width:393,height:852});
    await dialog.getByRole('button',{name:'Close',exact:true}).tap();
    assert.equal(await page.evaluate(() => lab.runs.length),0);
    await page.evaluate(() => {
      lab.root.style.setProperty('--safe-area-inset-top','59px');
      lab.root.style.removeProperty('--safe-area-inset-right');
      lab.root.style.removeProperty('--safe-area-inset-bottom');
      lab.view.before(lab.header);
      lab.header.style.removeProperty('display');
      lab.view.style.removeProperty('--header-height');
      document.documentElement.style.removeProperty('--safe-area-inset-top');
      lab.root.hass.kioskMode = false;
    });
    await check();
    await page.evaluate(() => scrollTo(0,315));
    await check();
    await page.evaluate(() => { lab.header.style.transform='translateY(-38px)'; });
    await check();
    await travelBounds('collapsing',77);
    await page.evaluate(() => { lab.header.style.removeProperty('transform'); });
    await page.evaluate(() => { lab.header.style.height='132px'; });
    await check();
    await page.setViewportSize({width:852,height:393});
    await page.evaluate(() => {
      lab.header.style.height='56px';
      lab.root.style.setProperty('--safe-area-inset-top','0px');
    });
    await check();
    await paw.tap();
    await page.getByRole('button',{name:'Move paw'}).tap();
    await page.keyboard.press('Home');
    await page.getByRole('button',{name:'Save new paw location'}).tap();
    await check('left');
    await page.setViewportSize({width:1180,height:820});
    await page.evaluate(() => {
      lab.view.style.marginLeft='258px';
      const replacement = lab.header.cloneNode(true);
      replacement.style.height='82px';
      replacement.querySelector('button').onclick = () => lab.taps++;
      lab.header.replaceWith(replacement);
      lab.header = replacement;
    });
    await check('left');
    await travelBounds('tablet docked',82);
    await page.emulateMedia({colorScheme:'dark'});
    await page.evaluate(() => document.documentElement.style.colorScheme='dark');
    await checkPawPixels(page,paw,'left');
    assert.deepEqual(errors,[]);
    console.log('PASS native toolbar hit target, safe area, scroll, tall header, rotation, swap and sidebar');
  } finally { await context.close(); }
}

module.exports = { nativeDashboard, runOverlay };
if (require.main === module) runOverlay();
function runOverlay() {
  return matrix(exercise, async browser => {
    await delayedView(browser);
    await companionEntry(browser);
    if (process.argv.includes('--companions')) {
      await coldStart(browser);
      await household(browser);
    }
    await toolbar(browser);
    await floating(browser);
  }).catch(e => { console.error(e); process.exitCode = 1; });
}
