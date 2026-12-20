// The synthetic host supplies stable IDs only for the optional pet preferences.
const $ = selector => document.querySelector(selector);
let launcher;
const dialog = $('dialog');
const icons = {
  wind: 'M3 8h10a3 3 0 1 0-3-3M2 12h17a2.5 2.5 0 1 0-2.5-2.5M5 16h9a2.5 2.5 0 1 1-2.5 2.5',
  spark: 'M10 4q0 9 8 9-8 0-8 8 0-8-8-8 8 0 8-9ZM19 2v6m-3-3h6',
  home: 'M3 10l9-8 9 8v10H15v-7H9v7H3Z',
  leaf: 'M5 18Q-1 6 20 3q2 20-15 15Zm-2 3 11-11',
  edit: 'M4 16 17 3l4 4-13 13-5 1ZM14 6l4 4',
  eye: 'M2 12Q12-3 22 12 12 27 2 12ZM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  reset: 'M3 4v6h6M4 9a9 9 0 1 1 1 9',
  star: 'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
  lamp: 'M7 3h10l4 11H3ZM12 14v7m-5 0h10m0-7v4',
  light: 'M9 17C9 13 5 14 5 9a7 7 0 1 1 14 0c0 5-4 4-4 8Zm1 4h4',
  speaker: 'M5 3h14v18H5Zm4 11a3 3 0 1 0 6 0 3 3 0 1 0-6 0m3-7h.1',
  blinds: 'M3 4h18M4 8h16M4 12h16M4 16h16m-2-12v17',
  fan: 'M12 12C-3 8 14-5 12 12c4-15 17 2 0 0 15 4-2 17 0 0-4 15-17-2 0 0Z',
  tv: 'M2 5h20v13H2Zm5 16h10'
};
for (const [icon, label, initial, on, off] of [
  ['lamp', 'Floor lamp', true, 'On · 70%', 'Off'],
  ['light', 'Ceiling light', false, 'On', 'Off'],
  ['blinds', 'Blinds', true, 'Open', 'Closed'],
  ['speaker', 'Speaker', false, 'Playing', 'Paused'],
  ['fan', 'Fan', false, 'On', 'Off'],
  ['tv', 'Television', false, 'On', 'Off']
]) {
  const tile = document.createElement('button');
  tile.className = 'tile';
  tile.innerHTML = `<span class="orb" data-icon="${icon}"></span><span class="toggle"></span>
    <b>${label}</b><small></small>`;
  function set(pressed) {
    tile.setAttribute('aria-pressed', pressed);
    tile.querySelector('small').textContent = pressed ? on : off;
  }
  set(initial);
  tile.onclick = () => set(tile.getAttribute('aria-pressed') !== 'true');
  $('#controls').append(tile);
}
$('.brand').insertAdjacentHTML('afterbegin', atHomeLogo);
for (const node of document.querySelectorAll('[data-icon]')) {
  if (node.dataset.icon === 'paw') {
    node.insertAdjacentHTML('afterbegin', speechPaw);
    continue;
  }
  node.insertAdjacentHTML('afterbegin', `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="${icons[node.dataset.icon]}"/></svg>`);
}

function present(title, description, signal) {
  $('#title').textContent = title;
  $('#description').textContent = description;
  dialog.showModal();
  return new Promise(resolve => {
    // Complete on the dismissal itself. The native close event is queued and
    // might otherwise arrive during the next activation.
    function finish() {
      signal?.removeEventListener('abort', finish);
      dialog.oncancel = null;
      $('dialog button').onclick = null;
      dialog.close();
      resolve();
    }
    signal?.addEventListener('abort', finish, { once: true });
    $('dialog button').onclick = finish;
    dialog.oncancel = event => { event.preventDefault(); finish(); };
  });
}

const state = { enabled: true, active: true, editing: false, preview: false, blocked: false, petScope: {} };
const hostRoot = $('#host-dialog').attachShadow({ mode: 'open' });
const settings = $('#settings-panel');
let selection = { placement: 'floating', mode: 'bubble', account: 'standard', dashboard: 'house', resource: 'ready',
  pipeline: 'preferred', handoff: 'ready', scenario: 'normal' };
let available = true;
let fakeAssist;
let problem;

function resourceProblem() {
  const Launcher = customElements.get('taplin-launcher');
  if (!Launcher) return 'missing';
  const required = ['placeIn', 'setConfig', 'updateDashboard', 'cancelPending',
    'resetPosition', 'focusCard', 'choosePet'];
  if (Launcher.dashboardApi !== 1 || typeof Launcher.nativeAdapter !== 'function' ||
      required.some(name => typeof Launcher.prototype[name] !== 'function')) return 'incompatible';
  if (selection.resource !== 'ready') return selection.resource;
}

function detach(reason) {
  launcher?.remove();
  launcher = undefined;
  fakeAssist = null;
  problem = reason;
}

function setup() {
  try {
    const issue = resourceProblem();
    if (issue) return detach(issue);
    problem = undefined;
    if (!launcher) {
      launcher = document.createElement('taplin-launcher');
      launcher.addEventListener('taplin-depart', () => showTrip(true));
      launcher.addEventListener('taplin-return', () => showTrip(false));
    }
    fakeAssist = demoAdapter(selection, available);
  } catch {
    detach('incompatible');
  }
}

function controlFailure() {
  detach('incompatible');
  render();
  if (!$('#recovery').hidden) $('#recovery-title').focus();
}

function launcherControl(method, argument) {
  if (!launcher) return;
  try { launcher[method](argument); } catch { controlFailure(); }
}

// The reference shortcut has its own lifetime. It never calls Taplin to
// open a conversation and remains usable on views without a launcher.
let reference;
function stopReference() {
  reference?.abort();
  reference = undefined;
}
$('#stock').onclick = async () => {
  if (reference || document.hidden) return;
  const current = new AbortController();
  reference = current;
  const { signal } = current;
  launcherControl('cancelPending', signal);
  try {
    const text = demoText(selection, available);
    if (selection.account === 'out') {
      await present('Dashboard Assist', 'Choose a signed-in sample user in Demo settings to try text Assist.', signal);
    } else if (!text) {
      await unavailableMessage(available, signal);
    } else {
      const action = { action: 'assist', pipeline_id: selection.pipeline, start_listening: false };
      await showDashboardAssist(text, action, { signal }, 'Dashboard Assist');
    }
  } finally {
    if (reference === current) {
      stopReference();
      $('#stock').focus({ preventScroll: true });
    }
  }
};
window.addEventListener('pagehide', stopReference);
document.addEventListener('visibilitychange', () => { if (document.hidden) stopReference(); });

function handoffOptions() {
  $('#handoff').parentElement.hidden = $('#mode').value !== 'native';
}
$('#mode').onchange = handoffOptions;
$('#settings').onclick = () => {
  const panel = new AbortController();
  launcherControl('cancelPending', panel.signal);
  settings.addEventListener('close', () => panel.abort(), { once: true });
  for (const [name, value] of Object.entries(selection)) $('#' + name).value = value;
  handoffOptions();
  settings.showModal();
  settings.querySelector('.options').scrollTop = 0;
};
$('#discard').onclick = () => settings.close();
$('#apply').onclick = () => {
  if (selection.account !== $('#account').value) state.petScope = {};
  const changedPlacement = selection.placement !== $('#placement').value;
  selection = Object.fromEntries([...settings.querySelectorAll('select')].map(el => [el.id, el.value]));
  settings.close();
  // Changing context replaces the adapter, including on shared-screen sign-out.
  setup();
  render();
  if (!$('#recovery').hidden) $('#recovery-title').focus();
  else if (changedPlacement) launcherControl('focusCard');
};

function render() {
  stopReference();
  const { active, editing, enabled } = state;
  state.placement = selection.placement;
  const card = state.placement === 'card';
  state.preferences = fakeAssist ? {
    instance: 'offline-demo', account: selection.account, dashboard: selection.dashboard
  } : undefined;
  if (launcher) {
    try {
      launcher.placeIn(card ? $('#card-slot') : $('#view'));
      launcher.setConfig({ type: 'custom:taplin-launcher', placement: selection.placement,
        pipeline_id: selection.pipeline });
      launcher.updateDashboard(state, fakeAssist);
    } catch {
      detach('incompatible');
    }
  }
  $('#home').toggleAttribute('aria-current', active);
  $('#garden').toggleAttribute('aria-current', !active);
  $(active ? '#home' : '#garden').setAttribute('aria-current', 'page');
  $('#room').hidden = !active;
  $('#other').hidden = active;
  $('#edit').setAttribute('aria-pressed', editing);
  $('#edit').lastChild.textContent = editing ? 'Done' : 'Edit';
  $('#hide').lastChild.textContent = enabled ? 'Hide' : 'Show';
  $('#hide').setAttribute('aria-label', enabled ? 'Hide Taplin' : 'Show Taplin');
  $('#reset').setAttribute('aria-label', 'Reset Taplin position');
  $('#settings').textContent = problem ? 'Setup' : !fakeAssist ? 'Signed out' :
    selection.mode === 'native' ? 'Native' : 'Bubble';
  $('#hide').disabled = !active || editing || !fakeAssist;
  $('#reset').disabled = !enabled || $('#hide').disabled;
  $('#reset').hidden = card;
  $('#float').hidden = card || $('#reset').disabled || typeof launcher?.previewFloat !== 'function';
  $('#find').hidden = !card;
  $('#find').disabled = $('#reset').disabled;
  $('#pets').disabled = $('#reset').disabled;
  $('#hint').hidden = $('#reset').disabled;
  $('#hint').textContent = card ? 'Tap the card for Assist · Find jumps to it'
    : 'Tap for Assist · Drag or use arrows to move';
  $('#card-slot').hidden = !card || $('#reset').disabled;
  $('#recovery').hidden = !problem || !active || editing;
  if (problem) {
    const simulated = problem === 'removed' || problem === 'stale';
    $('#recovery-title').textContent = {
      missing: 'Taplin didn’t load', incompatible: 'Taplin couldn’t start',
      removed: 'Taplin removed', stale: 'Taplin is out of date'
    }[problem];
    $('#recovery-note').textContent = simulated
      ? 'The dashboard still works. Use Assist above or restore the demo launcher.'
      : 'The dashboard still works. Use Assist above. Rebuild and reopen the preview to reload Taplin.';
    $('#recover').hidden = !simulated;
  }
}
$('#recover').onclick = () => {
  selection.resource = 'ready';
  setup();
  render();
  if (problem) $('#recovery-title').focus();
  else if ($('#pets').disabled) $('#settings').focus();
  else $('#pets').focus();
};
$('#home').onclick = () => { state.active = true; render(); };
$('#garden').onclick = () => { state.active = false; render(); };
$('#edit').onclick = () => { state.editing = !state.editing; render(); };
$('#hide').onclick = () => { state.enabled = !state.enabled; render(); };
$('#reset').onclick = () => launcherControl('resetPosition');
const floatControl = $('#float');
const floatTitle = floatControl.title;
let activeFlight;
function showTrip(moving) {
  floatControl.lastChild.textContent = moving ? 'Stop' : 'Float';
  floatControl.title = moving ? 'Stop and return to the starting point' : floatTitle;
}
floatControl.onkeydown = event => {
  if (event.repeat && event.key === 'Enter') event.preventDefault();
};
floatControl.onclick = async () => {
  const owner = launcher;
  let flight;
  try {
    flight = owner?.previewFloat?.();
    if (!flight) return;
    activeFlight = flight;
    showTrip(true);
    await flight;
  } catch {
    if (owner === launcher) controlFailure();
  } finally {
    if (!flight || activeFlight === flight) {
      activeFlight = undefined;
      showTrip(false);
    }
  }
};
$('#find').onclick = () => launcherControl('focusCard');
$('#pets').onclick = () => launcherControl('choosePet', () => [
  new File([Uint8Array.from(atob('PET_JSON_BASE64'), c => c.charCodeAt(0))], 'pet.json'),
  new File([Uint8Array.from(atob('PET_WEBP_BASE64'), c => c.charCodeAt(0))], 'spritesheet.webp')
]);
$('#availability').onclick = () => {
  available = !available;
  $('#availability').textContent = available ? 'Assist on' : 'Assist off';
  $('#availability').setAttribute('aria-pressed', available);
  setup();
  render();
};
$('#pin').onclick = () => $('#pin').setAttribute('aria-pressed', $('#pin').getAttribute('aria-pressed') !== 'true');
$('#preview-link').hidden = true;
$('#app').hidden = false;
setup();
render();
