// Shared controls for the card editor and the administrator's setup dialog.
const companionStyles = `
  * { box-sizing:border-box; min-width:0 }
  [hidden] { display:none !important }
  h2, h3, p { margin:0 }
  h2 { font-size:1.24rem; letter-spacing:-.025em }
  h3 { font-size:1rem }
  p, small { color:var(--secondary); font-size:.89rem; line-height:1.42 }
  label, legend { display:grid; gap:6px; font-weight:600; font-size:.93rem }
  select, button { border:1px solid var(--line); border-radius:14px; background:var(--tile);
    color:var(--ink); font:inherit; min-height:46px; cursor:pointer; padding:8px 12px }
  select { font-size:1rem; font-weight:450; width:100%; height:46px; border-color:var(--field);
    appearance:none; -webkit-appearance:none; padding-inline-end:32px; text-overflow:ellipsis }
  label:has(> select) { position:relative }
  label:has(> select)::after { content:''; position:absolute; inset-inline-end:15px; bottom:20px;
    width:7px; height:7px; transform:rotate(45deg); border:solid currentColor;
    border-width:0 2px 2px 0; pointer-events:none }
  button { font-weight:600; touch-action:manipulation }
  button:disabled { opacity:.6; cursor:default }
  :focus-visible { outline:3px solid var(--accent); outline-offset:2px }
  fieldset { margin:0; padding:0; border:0 }
  legend { padding:0 0 6px }
  .options { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:4px; background:var(--tile);
    border-radius:15px; padding:4px }
  .options label { display:flex; align-items:center; justify-content:center; text-align:center;
    position:relative; border-radius:12px; min-height:44px; cursor:pointer }
  .options input { position:absolute; inset:0; width:100%; height:100%; opacity:0; margin:0; cursor:pointer }
  .options label:has(:checked) { color:var(--on); background:var(--accent) }
  .options label:has(:focus-visible) { outline:3px solid var(--ink); outline-offset:-3px }
  .check { display:flex; align-items:center; min-height:44px; cursor:pointer }
  input[type=checkbox] { flex:none; width:20px; height:20px; accent-color:var(--accent) }
  .row { display:grid; grid-template-columns:1fr 1fr; gap:10px }
  .companion { display:grid; gap:14px }
  .identity { display:flex; align-items:center; gap:10px }
  .identity canvas { flex:none; width:60px; height:65px }
  .identity b { display:block; margin-bottom:2px }
  .identity div { font-size:.9rem }
  @media (forced-colors:active) { .options label:has(:checked) { border:2px solid Highlight } }
`;
function setupSelect(parent, title, name, entries, value) {
  const label = document.createElement('label');
  label.textContent = title;
  const select = document.createElement('select');
  select.name = name;
  for (const [key, text] of entries) select.add(new Option(text, key));
  if (value !== undefined) select.value = value;
  label.append(select);
  parent.append(label);
  return select;
}

function agentLabel(choice, assistants) {
  if (!choice) return 'Unavailable';
  const duplicate = assistants.some(a => a.name === choice.name && a.id !== choice.id);
  return choice.name + (duplicate ? ' · ' + choice.id : '');
}

// A literal pipeline name can match another pipeline's generated label.
// Compare what is shown, including the way HTML collapses spaces.
function ambiguousAssistants(assistants) {
  const seen = new Map(), ambiguous = new Set();
  for (const choice of assistants) {
    const label = agentLabel(choice, assistants).normalize().replace(/ +/g, ' ');
    if (seen.has(label)) {
      ambiguous.add(seen.get(label));
      ambiguous.add(choice);
    } else seen.set(label, choice);
  }
  return ambiguous;
}
// The two editors share the same exact allowlist, warnings and stale-entry handling.
function assistantFields(main, assistants, access, onChange) {
  const menu = setupSelect(main,'Available assistants (' + assistants.length + ')','policy',
    [['','Built-in only'],['only','Choose specific assistants'], ...(access === 'all' ? [['all','Keep all assistants']] : [])],
    access.startsWith('only-') ? 'only' : access);
  const box = document.createElement('div');
  main.append(box);
  const selected = new Set(access.startsWith('only-') ? access.slice(5).split('.') : []);
  const ambiguous = ambiguousAssistants(assistants);
  const available = new Set(assistants.filter(a => !ambiguous.has(a)).map(assistantTag));
  const limit = assistants.length > 16 ? 'Select up to 16.' : 'Select one or more.';
  function note(text) {
    const p = document.createElement('p');
    p.textContent = text;
    box.append(p);
  }
  note(assistants.length ? limit + ' Other agents may access personal data or control devices.' :
    'No eligible assistants are available.');
  if (ambiguous.size) note('Some labels match. Rename those assistants in Home Assistant and reopen setup to select them.');
  const update = () => {
    const custom = menu.value === 'only';
    box.hidden = !custom;
    const valid = !custom || (selected.size >= 1 && selected.size <= 16 && [...selected].every(tag => available.has(tag)));
    const next = custom ? 'only-' + [...selected].join('.') : menu.value;
    onChange(next, valid);
  };
  for (const choice of assistants) {
    const label = document.createElement('label');
    label.className = 'check';
    box.append(label);
    const input = document.createElement('input');
    label.append(input);
    input.type = 'checkbox';
    const key = assistantTag(choice);
    input.disabled = ambiguous.has(choice);
    input.checked = selected.has(key);
    input.onchange = () => { if (input.checked) selected.add(key); else selected.delete(key); update(); };
    label.append(agentLabel(choice, assistants) + (choice.builtIn ? ' · Built-in' : ' · Other agent'));
  }
  if ([...selected].some(key => !available.has(key))) {
    const clear = document.createElement('button');
    clear.type = 'button';
    clear.textContent = 'Clear unavailable entries';
    box.append(clear);
    clear.onclick = () => {
      for (const key of selected) if (!available.has(key)) selected.delete(key);
      for (const input of box.querySelectorAll('input:disabled')) input.checked = false;
      update();
      clear.remove();
    };
  }
  note('The resident chooses their default in chat.');
  menu.onchange = update;
  update();
  return { menu, box, update };
}

function companionFields(parent, defaults, signal, changed) {
  const fields = document.createElement('div');
  fields.className = 'companion';
  fields.innerHTML = `
    <div class="identity"><canvas width="192" height="208" aria-hidden="true"></canvas>
      <div><b></b><small></small></div></div>
    <fieldset><legend>Starting pet</legend><div class="options"></div></fieldset>
    <div class="row"></div>`;
  parent.append(fields);
  const options = fields.querySelector('.options');
  const canvas = fields.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  let pending;
  function preview() {
    pending?.abort();
    const job = pending = new AbortController();
    const entry = catalogueEntry(defaults.pet);
    fields.querySelector('b').textContent = entry.name;
    const note = fields.querySelector('small');
    note.textContent = petProfiles[entry.id].title;
    ctx.clearRect(0,0,192,208);
    cataloguePet(entry, job.signal).then(async files => {
      if (job.signal.aborted) return;
      const image = await createImageBitmap(files[1], 0,0,192,208);
      if (!job.signal.aborted) ctx.drawImage(image, 0,0);
      image.close();
    }).catch(() => {
      if (!job.signal.aborted) note.textContent = 'Check the local artwork before saving.';
    });
  }
  signal.addEventListener('abort', () => pending?.abort(), { once:true });
  for (const entry of launchPets) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'pet';
    input.value = setupPet(entry);
    input.checked = input.value === defaults.pet;
    input.onchange = () => {
      defaults.pet = input.value;
      preview();
      changed();
    };
    label.append(input, entry.name);
    options.append(label);
  }
  const row = fields.querySelector('.row');
  const move = setupSelect(row, 'Movement', 'movement', Object.entries(setupMotions), defaults.movement);
  move.onchange = () => { defaults.movement = move.value; changed(); };
  const size = setupSelect(row, 'Pet size', 'size', [['auto','Auto'], ...Array.from({ length:16 }, (_,i) => {
    const n = i * 5 + 75;
    return [n,n+'%'];
  })], defaults.size ?? 'auto');
  size.onchange = () => { defaults.size = size.value === 'auto' ? null : +size.value; changed(); };
  preview();
}

// The flag survives closing settings in the same session without retaining the change.
const setupUnverified = new WeakSet();

function showSetup(parent, signal, session, close, openManager = false) {
  const host = document.createElement('div');
  parent.append(host);
  const root = host.attachShadow({ mode:'open' });
  root.innerHTML = `<style>
    ${panelStyles}
    ${companionStyles}
    dialog { width:min(92vw,27rem); max-width:100%; max-height:90dvh; padding:0;
      border:1px solid var(--line); border-radius:24px; color:var(--ink); background:var(--paper);
      box-shadow:0 20px 62px #07142740; font:1rem/1.35 system-ui,sans-serif; overflow-wrap:anywhere }
    dialog[open] { display:flex; flex-direction:column }
    header, footer { display:flex; flex:none; align-items:center; gap:10px; padding:14px 20px }
    header { padding-bottom:10px }
    header svg { width:29px; height:29px; color:var(--accent) }
    header button { margin-inline-start:auto; min-width:44px; border:0; font-size:1.3rem; padding:0 }
    main { padding:4px 20px 16px; display:grid; gap:15px; overflow:auto; overscroll-behavior:contain }
    footer { border-top:1px solid var(--line) }
    footer button { flex:1 }
    .primary { background:var(--accent); color:var(--on); border-color:transparent }
    ${manageStyles}
    .accounts { display:grid; gap:8px }
    .account { display:grid; text-align:start; gap:3px; white-space:normal; padding:11px 14px }
    .account:not(:disabled):hover { border-color:var(--accent) }
    .account small { color:var(--secondary); font-weight:450 }
    .account:disabled { opacity:1; background:transparent; color:var(--secondary); cursor:default }
    .account:disabled small { color:var(--warn) }
    .danger { color:var(--warn) }
    .step { color:var(--accent); font-size:.82rem; font-weight:650 }
    .box { display:grid; gap:6px; padding:14px; border-radius:16px; background:var(--tile) }
    .heading { display:grid; gap:5px }
    @media (max-height:460px) { header, footer { padding-block:6px } }
    @media (max-width:355px) { header, main, footer { padding-inline:14px } }
  </style><dialog aria-labelledby="setup-title"><header>${speechPaw}<h2 id="setup-title">Set up Taplin</h2>
    <button aria-label="Close setup">×</button></header><main></main><footer></footer></dialog>`;
  const dialog = root.querySelector('dialog');
  const main = root.querySelector('main');
  const footer = root.querySelector('footer');
  let step, base, dashboard, view, target, assistants, prior, draft, submitted = false;
  let fromManager = openManager, selected, copying;
  const exit = root.querySelector('header button');
  const connection = session().connection;
  const route = () => '/' + dashboard.path + '/' + view.path;
  const who = user => user ? (user.admin ? 'admin-' : '') + residentTag(route(), user.id) : 'admin';
  const standard = () => target && !target.admin;
  const group = () => setupCurrent(base.url, route(), 'admin');
  const audience = () => target ? target.name + ' · ' + target.role : 'All administrators';
  const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
  function add(where, tag, text, cls) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    where.append(el);
    return el;
  }
  function action(where, label, run, cls) {
    const button = add(where, 'button', label, cls);
    button.onclick = e => {
      if (!e.isTrusted || signal.aborted || !button.isConnected || button.disabled) return;
      run();
    };
    return button;
  }
  function page(title, number) {
    step?.abort();
    step = new AbortController();
    dialog.classList.remove('overview');
    root.querySelector('h2').textContent = 'Set up Taplin';
    main.replaceChildren();
    footer.replaceChildren();
    const heading = add(main, 'div', '', 'heading');
    if (number) add(heading,'span','Step ' + number + ' of 3','step');
    const h = add(heading,'h3',title);
    h.tabIndex = -1;
    h.focus({ preventScroll:true });
    main.scrollTop = 0;
  }
  function explain(text) { return add(main, 'p', text); }
  function stop(message) {
    exit.disabled = false;
    page(submitted ? 'Check the saved setup' : 'Setup paused');
    explain(message);
    explain('Reload the dashboard and reopen setup. Check Dashboard resources if the problem continues.');
    action(footer, 'Close', close, 'primary');
  }
  function guard() {
    signal.throwIfAborted();
    return session();
  }
  async function read(type, data = {}) {
    const current = step;
    current.signal.throwIfAborted();
    const result = await guard().callWS({ type, ...data });
    current.signal.throwIfAborted();
    guard();
    return result;
  }
  function load(task) {
    page('Checking Home Assistant…');
    const active = step;
    const timer = setTimeout(() => {
      if (!signal.aborted && step === active) stop(submitted ?
        'The change could not be verified. Check before trying again.' : 'Home Assistant did not respond. No change was sent.');
    }, 15000);
    task(active.signal).catch(() => {
      if (!signal.aborted && step === active) stop(submitted ?
        'The change could not be verified. Check before trying again.' : 'Could not read the setup. Check your connection and administrator access.');
    }).finally(() => clearTimeout(timer));
    active.signal.addEventListener('abort', () => clearTimeout(timer), { once:true });
  }
  const resource = async () => setupResource(await read('lovelace/resources'));
  const dashboards = async () => setupDashboards(await read('lovelace/dashboards/list'));
  const views = async (d = dashboard) => setupViews(await read('lovelace/config',{ url_path:d.path, force:true }));
  const people = async () => setupAccounts(await read('config/auth/list'), view.visible, dashboard.restricted);
  const agents = async () => assistantChoices(await read('assist_pipeline/pipeline/list'), 'all');

  function manage() {
    fromManager = true;
    selected = copying = target = dashboard = view = undefined;
    start(true);
  }

  function selectAssignment(row, copy) {
    selected = row;
    target = row.target;
    if (copy) {
      copying = row;
      dashboard = view = undefined;
      start();
    } else {
      dashboard = row.dashboard;
      view = row.view;
      beginEdit();
    }
  }

  function beginEdit() {
    if (!standard()) return edit();
    load(async active => {
      assistants = await agents();
      active.throwIfAborted();
      edit();
    });
  }

  // Copy starting settings to one new view for the same audience. Resolve
  // the account again for the destination, never transfer its source label.
  async function copyAllowed() {
    const source = copying;
    if (!source) return true;
    if (source.route === route() || setupCurrent(base.url,route(),who(target)) ||
        oppositeAssignment(base.url,route(),target)) return false;
    if (!(await dashboards()).some(d => same(d,source.dashboard)) ||
        !(await views(source.dashboard)).some(v => same(v,source.view))) return false;
    if (!target) return true;
    const users = await read('config/auth/list');
    return [source,{dashboard,view}].every(row =>
      setupAccounts(users,row.view.visible,row.dashboard.restricted).some(u => same(u,target)));
  }

  function start(overview = false) {
    load(async active => {
      if (setupUnverified.has(connection)) return stop('A previous change was interrupted. Fully reload Home Assistant. Check the shared resource before making another change.');
      const item = await resource();
      active.throwIfAborted();
      if (!item || new URL(item.url, location.origin).href !== import.meta.url) {
        return stop('Use one current local Taplin module with valid rules. No changes made.');
      }
      if (copying && !same(base,item)) return stop('The saved setup changed. Reopen Manage Taplins.');
      base = item;
      const entries = await dashboards();
      active.throwIfAborted();
      if (overview) {
        const rows = await floatingAssignments(item.url,entries,read,active,guard().id);
        active.throwIfAborted();
        guard();
        page(rows.length ? rows.length + (rows.length === 1 ? ' floating assignment' : ' floating assignments') :
          'No floating pets assigned');
        dialog.classList.add('overview');
        root.querySelector('h2').textContent = 'Manage Taplins';
        assignmentList({rows,main,footer,signal:step.signal,guard,add,action,refresh:manage,
          create:() => start(),select:selectAssignment});
        return;
      }
      if (!entries.length) return stop('No storage dashboards found. Create a dashboard in Home Assistant first.');
      page(copying ? 'Copy to another tab' : 'Where should your pet float?', 1);
      explain(copying ? catalogueEntry(copying.rule.pet).name + ' · ' + audience() + ' · From ' + copying.route :
        'Keep your cards in place. Choose one dashboard and tab, then set who will see the pet.');
      const choices = entries.map(d => [d.path, d.title + '  ·  /' + d.path]);
      const select = setupSelect(main, 'Dashboard', 'dashboard', [['','Choose dashboard'],...choices], dashboard?.path);
      const slot = add(main,'div');
      const hint = explain('For a pet inside a card, use Edit dashboard → Add card → Taplin instead.');
      if (fromManager) action(footer,'Back',manage);
      else action(footer,'Manage Taplins',manage);
      const next = action(footer, 'Continue', copying ? () => load(async active => {
        const allowed = await copyAllowed();
        active.throwIfAborted();
        if (!allowed) return stop('Check both tabs and account access. Copies need a new assignment.');
        beginEdit();
      }) : choose, 'primary');
      next.disabled = true;
      let version = 0;
      const current = step;
      select.onchange = async () => {
        const request = ++version;
        dashboard = entries.find(d => d.path === select.value);
        next.disabled = true;
        slot.replaceChildren();
        if (!dashboard) return;
        hint.textContent = 'Checking tabs…';
        try {
          const tabs = await views();
          if (current.signal.aborted || request !== version) return;
          if (!tabs.length) {
            hint.textContent = 'Choose a different dashboard. Taplin needs a Sections, Masonry or single-card Panel tab with a unique path.';
            return;
          }
          const tab = setupSelect(slot, 'View', 'view', tabs.map(v => [v.path, v.title + '  ·  /' + v.path]));
          if (tabs.some(v => v.path === view?.path)) tab.value = view.path;
          tab.onchange = () => {
            view = tabs.find(v => v.path === tab.value);
            const p = new URL(base.url,location.origin).searchParams;
            const count = (residentViews(p).get(route())?.size ?? 0) +
              (residentViews(p,'admin_pet').get(route())?.size ?? 0);
            const summary = floatingViews(p).has(route()) ? 'Administrators on' : 'Administrators off';
            const enrolled = summary + (count ? ' · Individual rules ' + count : '');
            hint.textContent = view.card ? 'This view already has a Taplin card. Choose another view.' :
              enrolled + (dashboard.restricted ? ' · Admin dashboard' : '') + '. Saved pets take priority.';
            next.disabled = view.card;
            if (copying && !view.card) {
              if (setupCurrent(base.url,route(),who(target))) {
                hint.textContent = 'Already assigned here. Choose a different tab or edit the existing pet.';
                next.disabled = true;
              } else if (oppositeAssignment(base.url,route(),target)) {
                hint.textContent = 'An assignment from a previous account role exists here. Check Manage Taplins.';
                next.disabled = true;
              } else if (target && !visibleToAccount(view.visible,target.id)) {
                hint.textContent = 'This tab is hidden from the selected account.';
                next.disabled = true;
              } else if (standard() && dashboard.restricted) {
                hint.textContent = 'This dashboard is for administrators only.';
                next.disabled = true;
              } else hint.textContent = 'Copies the starting settings. Device choices stay on their original tab.';
            }
          };
          tab.onchange();
        } catch {
          if (current === step && request === version) hint.textContent = 'Cannot read this dashboard. Try another one.';
        }
      };
      if (select.value) select.onchange();
    });
  }
  function choose() {
    page('Who will see the pet?', 2);
    explain(dashboard.title + ' / ' + view.title);
    action(main,'Choose an account', accounts, 'primary');
    explain('Give one person or a shared login its own pet on this tab.');
    action(main,'All administrators', () => { target = undefined; edit(); });
    explain('Set a shared starting pet. Individual administrator choices take priority.');
    action(footer,'Back',start);
  }
  function accounts() {
    load(async active => {
      const users = await people();
      active.throwIfAborted();
      page('Choose an account', 2);
      explain('Only accounts that can see this tab are available. Taplin leaves Home Assistant permissions unchanged.');
      if (!users.length) explain('No personal accounts found.');
      const list = add(main,'div','','accounts');
      for (const user of users) {
        const rule = user.id && setupCurrent(base.url, route(), who(user));
        const button = action(list,'', () => {
          target = user;
          beginEdit();
        },'account');
        button.disabled = Boolean(user.reason);
        add(button,'bdi',user.name);
        const info = user.reason || (rule ? catalogueEntry(rule.pet).name :
          user.admin && group() ? 'Uses group pet' : '');
        add(button,'small',user.role + (info ? ' · ' + info : ''));
      }
      action(footer,'Back',choose);
    });
  }
  function edit(keep = false) {
    page('Choose starting settings', 2);
    explain((selected ? dashboard.title + ' / ' : '') + view.title + ' · ' + audience());
    if (copying) explain('Copying from ' + copying.route + '. Check the settings before applying.');
    if (!keep) {
      prior = setupCurrent(base.url,route(),who(target));
      draft = copying ? { ...copying.rule } : prior ? { ...prior } : { pet:'sprout', movement:'wander', size:null, access:'' };
    }
    const review = action(footer,'Review', () => confirm(false), 'primary');
    let valid = true;
    const changed = () => { review.disabled = !valid || same(prior,draft); };
    companionFields(main,draft,step.signal,changed);
    if (standard()) {
      const { menu, box, update } = assistantFields(main, assistants, draft.access, (access, ok) => {
        valid = ok;
        draft.access = access;
        changed();
      });
      // Scroll only the wizard when revealing choices. Never jump back to
      // the start of a long list while the administrator ticks boxes.
      const reveal = () => {
        if (box.hidden) return;
        const top = menu.parentElement.getBoundingClientRect().top;
        main.scrollTop += top - main.getBoundingClientRect().top - 8;
      };
      menu.onfocus = reveal;
      menu.onchange = () => { update(); reveal(); };
      if (keep && !box.hidden) menu.focus({preventScroll:true});
    } else explain('Administrators can choose any eligible assistant in chat.');
    if (prior) action(main,'Remove from this view', () => confirm(true),'danger');
    footer.prepend(action(footer,'Back',copying ? start : selected ? manage : target ? accounts : choose));
    changed();
  }
  function confirm(remove) {
    const next = remove ? undefined : draft;
    const url = setupChange(base.url,route(),who(target),next);
    page(remove ? 'Remove this floating pet?' : 'Review your setup',3);
    const box = add(main,'div','','box');
    add(box,'b',dashboard.title + ' / ' + view.title);
    add(box,'p',route());
    add(box,'b', audience());
    if (copying) add(box,'p','Copied from ' + copying.route);
    function describe(label, rule) {
      add(box,'p',label + (rule ? [catalogueEntry(rule.pet).name,setupMotions[rule.movement],
        rule.size ? rule.size+'%' : 'Auto'].join(' · ') : 'Off'));
      if (!rule) return;
      const access = rule.access;
      const names = !standard() || access === 'all' ? 'All eligible' : !access ? 'Built-in only' :
        access.slice(5).split('.').map(tag => agentLabel(assistants.find(c => assistantTag(c) === tag), assistants)).join(', ');
      add(box,'p','Assistants · ' + names);
    }
    const fallback = target?.admin && group();
    describe('Now · ',prior || fallback);
    describe('After · ',next || fallback);
    if (fallback) explain(remove ? 'Removing this personal rule restores the administrator group pet.' :
      'This choice takes priority over the administrator group pet on this tab.');
    if (!target) explain('Individual administrator rules stay in place.');
    explain('Updates the shared Taplin resource. Paths and coded account or assistant labels may be visible to other clients. No cards or saved choices change.');
    if (target && next?.access) explain('Other agents can use external services or personal data. This list only controls Taplin’s picker.');
    action(footer,'Back', () => edit(true));
    if (!remove && oppositeAssignment(base.url,route(),target)) {
      return explain('Check the existing assignment for this account’s previous role before saving.');
    }
    if (!url) return explain('Taplin could not isolate this change. Check the resource in Home Assistant.');
    if (url.length > 4000) return explain('The resource is too long. Reduce the number of rules.');
    action(footer, remove ? 'Remove' : 'Apply', () => write(base, url, false), 'primary');
  }
  function write(expected, url, undo) {
    submitted = false;
    load(async active => {
      const matched = (await dashboards()).some(d => same(d,dashboard)) && await copyAllowed() &&
        (await views()).some(v => same(v,view)) && (!target ||
          ((await people()).some(u => same(u,target)) && (!standard() || same(await agents(), assistants))));
      const current = await resource();
      active.throwIfAborted();
      if (!matched || !same(current,expected)) return stop('The dashboard, account, assistants or resource changed. Nothing was overwritten.');
      const context = guard();
      submitted = true;
      exit.disabled = true;
      setupUnverified.add(connection);
      main.querySelector('h3').textContent = 'Saving and checking…';
      explain('Keep this window open until Home Assistant confirms the change.');
      await context.callWS({ type:'lovelace/resources/update', resource_id:current.id, res_type:'module', url });
      active.throwIfAborted();
      const saved = await resource();
      active.throwIfAborted();
      if (!same(saved,{ id:current.id, url })) return stop('The saved resource differs. Check before trying again.');
      setupUnverified.delete(connection);
      exit.disabled = false;
      page(undo ? 'Previous setup restored' : 'Setup saved');
      explain('Reload each affected dashboard to use the new settings. Saved pets, movement and sizes take priority.');
      explain('Tap the pet to chat. Use the paw for settings. In a card, tap the light at the bottom left.');
      if (!undo) action(footer,'Undo', () => write(saved, base.url, true));
      action(footer,'Done',close,'primary');
    });
  }
  dialog.oncancel = event => { event.preventDefault(); if (!exit.disabled) close(); };
  exit.onclick = close;
  signal.addEventListener('abort', () => { step?.abort(); dialog.close(); host.remove(); }, { once:true });
  dialog.showModal();
  if (openManager) manage();
  else start();
}
