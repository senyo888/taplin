// Marketplace only. No dashboard discovery or writes on opening the editor.
// HA's storage APIs are separate operations. Publish the entry last, re-read
// each result, and require a new review after an uncertain response.
const managerPath = 'taplin-manager';
const managerIcon = 'taplin:speech-paw';
const pendingTitle = 'Taplin setup · ';
const managerFormat = 'taplin-sidebar-v1';
const managerBusy = new WeakSet();

function managerDocument(id, ticket) {
  return {
    taplin_sidebar:{ format:managerFormat, id, ticket },
    views:[{title:'Taplin', path:'start', type:'custom:taplin-view', cards:[],
      taplin:{placement:'floating', conversation:'full', assistant_picker:'all', pet_catalogue:true}}]
  };
}

function managerRow(ticket) {
  return {url_path:managerPath, require_admin:true, icon:managerIcon,
    title:ticket ? pendingTitle + ticket : 'Taplin', show_in_sidebar:!ticket};
}

function managerConflict() {
  throw new Error('Sidebar conflict', {cause:'sidebar-conflict'});
}

// Match the entire dashboard and its storage ID. Never adopt a user's view,
// even if its title or URL happens to match. The ticket is a public marker.
async function inspectManager(read, signal, current, afterDelete) {
  let registration;
  const issue = await marketplaceLauncher({ read:async type => {
    const rows = await read(type);
    registration = registeredModule(rows,false);
    return rows;
  }},signal,current);
  settingsRequire(!issue && current());
  const panels = await read('get_panels');
  const rows = await read('lovelace/dashboards/list');
  settingsRequire(Array.isArray(rows) && panels && typeof panels === 'object' && !Array.isArray(panels));
  const matches = rows.filter(row => row?.url_path === managerPath);
  const panel = panels[managerPath];
  const base = {resource:registration.id};
  const sameTitle = row => String(row?.title ?? '').trim().toLowerCase() === 'taplin';
  const taken = rows.some(row => row?.url_path !== managerPath && sameTitle(row)) ||
    Object.entries(panels).some(([path,row]) => path !== managerPath && sameTitle(row));
  if (!matches.length) {
    if (panel || (taken && !afterDelete)) managerConflict();
    return {...base,stage:'absent'};
  }
  const [{id,title,show_in_sidebar:visible}] = matches;
  if (matches.length !== 1 || typeof title !== 'string' || !setupPath(id) ||
      rows.filter(row => row?.id === id).length !== 1) managerConflict();
  let ticket = visible ? undefined : title.slice(pendingTitle.length);
  const valid = value => typeof value === 'string' && /^[a-f0-9]{32}$/.test(value);
  const expected = managerRow(ticket);
  if ((!visible && !valid(ticket)) || !exactSettings(matches[0],{...expected,id,mode:'storage'}) ||
      panel?.component_name !== 'lovelace' || panel.config?.mode !== 'storage' ||
      !Object.entries(expected).every(([key,value]) => panel[key] === value)) managerConflict();
  let doc;
  // A later title collision blocks publication, but the identified hidden
  // dashboard is still removable with a separate confirmation.
  if (!visible && taken) base.blocked = true;
  try {
    doc = await read('lovelace/config',{url_path:managerPath,force:true});
  } catch (error) {
    if (error?.code !== 'config_not_found' || visible) throw error;
    return {...base,stage:'blank',id,ticket};
  }
  if (visible) ticket = doc?.taplin_sidebar?.ticket;
  if (!valid(ticket) || !exactSettings(doc,managerDocument(id,ticket))) managerConflict();
  return {...base,stage:visible ? 'ready' : 'saved',id,ticket};
}

// Do not let a registration switch during a dashboard read pass a write gate.
async function managerState(read, signal, current, afterDelete) {
  const state = await inspectManager(read,signal,current,afterDelete);
  if (marketplaceBranch()) {
    const issue = await marketplaceBytes(new URL(import.meta.url),signal);
    settingsRequire(!issue && current());
  }
  const item = registeredModule(await read('lovelace/resources'),false);
  settingsRequire(item && current() && item.id === state.resource &&
    new URL(item.url,location.origin).href === import.meta.url);
  return state;
}

async function changeManager(review, remove, inspect, send) {
  let state = await inspect();
  settingsRequire(exactSettings(state,review));
  if (remove) {
    settingsRequire(state.stage !== 'absent');
    await send({type:'lovelace/dashboards/delete',dashboard_id:state.id});
    settingsRequire(exactSettings(await inspect(true),{resource:review.resource,stage:'absent'}));
    return;
  }
  settingsRequire(!state.blocked);
  if (state.stage === 'absent') {
    const ticket = Array.from(crypto.getRandomValues(new Uint8Array(16)),b => b.toString(16).padStart(2,'0')).join('');
    const row = managerRow(ticket);
    const created = await send({type:'lovelace/dashboards/create',...row});
    settingsRequire(setupPath(created?.id) && exactSettings(created,{...row,id:created.id,mode:'storage'}));
    state = await inspect();
    settingsRequire(exactSettings(state,{resource:review.resource,stage:'blank',id:created.id,ticket}));
  }
  if (state.stage === 'blank') {
    await send({type:'lovelace/config/save',url_path:managerPath,config:managerDocument(state.id,state.ticket)});
    const saved = await inspect();
    settingsRequire(exactSettings(saved,{...state,stage:'saved'}));
    state = saved;
  }
  settingsRequire(state.stage === 'saved');
  await send({type:'lovelace/dashboards/update',dashboard_id:state.id,title:'Taplin',show_in_sidebar:true});
  settingsRequire(exactSettings(await inspect(),{...state,stage:'ready'}));
}

function sidebarEditor(container, lifetime, active, getHass) {
  const connection = getHass().connection;
  const host = document.createElement('div');
  container.prepend(host);
  host.innerHTML = `<style>
    .sidebar-tools {display:grid;gap:9px;padding:14px;border-radius:16px;background:var(--tile);overflow-wrap:anywhere}
    .sidebar-tools h3 {display:flex;align-items:center;gap:8px}
    .sidebar-tools svg {width:22px;height:22px;color:var(--accent)}
    .sidebar-tools div {display:flex;flex-wrap:wrap;gap:8px}
    .sidebar-tools button {flex:auto;background:var(--paper)}
    .sidebar-tools .primary {background:var(--accent);color:var(--on);border-color:var(--accent)}
    .sidebar-tools .remove-manager {color:var(--warn)}
  </style><div class="sidebar-tools" role="region" aria-label="Taplin sidebar">
    <h3>` + speechPaw + `<span></span></h3><p role="status" tabindex="-1"></p><div></div></div>`;
  const title = host.querySelector('span');
  const note = host.querySelector('p');
  const actions = host.querySelector('.sidebar-tools div');
  let job;
  const live = () => !lifetime.aborted && active() && host.isConnected && !document.hidden;
  function page(heading, text, focus=true) {
    const returnFocus = focus && actions.contains(host.getRootNode().activeElement);
    title.textContent = heading;
    note.textContent = text;
    actions.replaceChildren();
    if (returnFocus) note.focus({preventScroll:true});
  }
  function button(label, run, cls='') {
    const item = document.createElement('button');
    item.type = 'button';
    item.textContent = label;
    item.className = cls;
    item.onclick = event => {
      if (event.isTrusted && live() && actions.contains(item)) run();
    };
    actions.append(item);
  }
  function start(focus=true) {
    job?.abort();
    const present = getHass().panels?.[managerPath];
    page(present ? 'Taplin sidebar' : 'Prefer a floating pet?', present
      ? 'Check setup or remove the manager. Your card and floating assignments stay in place.'
      : 'Set up floating pets from the sidebar. You can close this editor without saving a card.',focus);
    button(present ? 'Manage sidebar entry' : 'Add Taplin to sidebar', () => run(), 'primary');
  }
  function review(state) {
    if (state.blocked) {
      page('Taplin name already in use','Another dashboard or panel now uses this name. Review it in Home Assistant or remove the unfinished manager.');
    } else if (state.stage === 'ready') {
      page('Taplin is in the sidebar','Close this editor and choose Taplin in the sidebar. Removing the entry also deletes the dedicated manager dashboard.');
    } else {
      page(state.stage === 'absent' ? 'Add Taplin to the sidebar?' : 'Finish interrupted setup?',
        'Only administrators see /taplin-manager in the sidebar. Keep this editor open during setup. Return here to remove the dashboard.');
      button(state.stage === 'absent' ? 'Create sidebar entry' : 'Finish setup',() => run(state), 'primary');
    }
    if (state.stage !== 'absent') button('Remove sidebar entry',() => {
      page('Delete the manager dashboard?',
        'This deletes /taplin-manager and its sidebar entry for all administrators. Floating pets, settings, cards and other dashboards stay in place.');
      button('Keep manager',() => review(state));
      button('Delete manager',() => run(state,true),'remove-manager');
    });
    button('Back',start);
  }
  async function run(state,remove=false) {
    if (managerBusy.has(connection)) {
      page('Setup still pending','Wait for the other change to finish. If there is no reply, reload Home Assistant and check the sidebar before retrying.');
      button('Back',start);
      return;
    }
    const controller = job = new AbortController();
    const {signal} = controller;
    let sent = false, locked = false, writing = false;
    const current = () => !signal.aborted && live() && job === controller;
    const running = hass => hass?.config?.state === 'RUNNING' &&
      hass.config.recovery_mode === false && hass.config.safe_mode === false;
    const guard = () => {
      settingsRequire(current());
      const hass = getHass();
      settingsRequire(!marketplaceSetupIssue() && hass.connection === connection &&
        running(hass) && running(document.querySelector('home-assistant')?.hass));
      return hass;
    };
    // HA reads cannot be cancelled on the wire. Detach locally so an
    // unanswered read cannot keep the connection locked after cancellation.
    const read = async (type, data={}) => {
      let cancelRead;
      try {
        const request = guard().callWS({type,...data});
        const cancelled = new Promise((_,reject) => {
          cancelRead = () => reject(signal.reason);
          if (signal.aborted) cancelRead();
          else signal.addEventListener('abort',cancelRead,{once:true});
        });
        const result = await Promise.race([request,cancelled]);
        guard();
        return result;
      } finally {
        if (cancelRead) signal.removeEventListener('abort',cancelRead);
      }
    };
    const inspect = (afterDelete=false) => managerState(read,signal,current,afterDelete);
    const send = async message => {
      const hass = guard();
      sent = true;
      writing = true;
      try {
        const result = await hass.callWS(message);
        guard();
        return result;
      } finally { writing = false; }
    };
    const stop = conflict => {
      // A backgrounded editor cannot authorise new work, but its deadline
      // must still cancel an unanswered read and release the connection.
      if (signal.aborted || job !== controller) return;
      controller.abort();
      if (lifetime.aborted || !host.isConnected) return;
      if (writing) {
        page('Setup still pending','Home Assistant has not replied to a change. Reload Home Assistant and check the sidebar before retrying.');
        return;
      }
      if (sent) page('Check the sidebar','Home Assistant may have completed part of the change. Check again before deciding what to do.');
      else if (conflict) page('Dashboard already in use','An existing or edited dashboard needs review in Home Assistant. Taplin left it unchanged.');
      else page('Could not verify setup','Check the connection and installed Taplin version, then try again. No change was sent.');
      button('Check again',() => run());
      button('Back',start);
    };
    page(!state ? 'Checking the sidebar…' : remove ? 'Removing the manager…' : 'Setting up Taplin…',
      state ? 'Keep this editor open.' : 'Checking the installed module and dashboard.');
    if (!state) button('Stop checking',start);
    const timer = setTimeout(() => stop(false),20000);
    const cancel = () => controller.abort();
    lifetime.addEventListener('abort',cancel,{once:true});
    try {
      guard();
      if (!state) {
        const result = await inspect();
        if (current()) review(result);
        return;
      }
      managerBusy.add(connection);
      locked = true;
      await changeManager(state,remove,inspect,send);
      guard();
      if (remove) page('Sidebar entry removed','Your floating pets and saved cards are unchanged. Save any card edits you want to keep.');
      else page('Taplin is ready','Only here for the sidebar? Choose Cancel, then Done. Save any card edits you want to keep. Open Taplin → Start setup in the sidebar.');
      button('Back',start);
    } catch (error) { stop(error?.cause === 'sidebar-conflict'); }
    finally {
      clearTimeout(timer);
      lifetime.removeEventListener('abort',cancel);
      if (locked) managerBusy.delete(connection);
    }
  }
  start(false);
}
