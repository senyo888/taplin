// Resolve only configured floating assignments. A view-specific label never
// travels to a different route. Guest labels are resolved separately for the current account only.
async function floatingAssignments(address, dashboards, read, signal, account) {
  const params = new URL(address,location.origin).searchParams;
  const routes = new Map();
  function include(route, key) {
    if (!routes.has(route)) routes.set(route, []);
    routes.get(route).push(key);
  }
  for (const path of floatingViews(params).keys()) include(path,'admin');
  for (const type of ['admin_pet','resident']) {
    for (const [path, people] of residentViews(params,type)) {
      for (const tag of people.keys()) include(path, (type === 'admin_pet' ? 'admin-' : '') + tag);
    }
  }

  // One failing dashboard must not conceal unrelated assignments.
  const tabs = new Map();
  const pending = [...new Set([...routes.keys()].map(path => path.split('/')[1]))]
    .filter(path => dashboards.some(d => d.path === path));
  async function fetchTabs() {
    while (pending.length) {
      const path = pending.shift();
      signal.throwIfAborted();
      try {
        const config = await read('lovelace/config',{url_path:path,force:true});
        if (Array.isArray(config?.views)) tabs.set(path,setupViews(config));
      } catch { signal.throwIfAborted(); }
    }
  }
  await Promise.all(Array.from({length:Math.min(pending.length,3)},fetchTabs));
  // Failed lookups are distinct from a successful read with missing
  // entries. Keep unrelated rows usable, never guess a person or policy.
  async function optional(type) {
    signal.throwIfAborted();
    try { return await read(type); }
    catch { signal.throwIfAborted(); return null; }
  }
  let users, agents;
  const rows = [];
  for (const [route,keys] of routes) {
    const [,path,tab] = route.split('/');
    const dashboard = dashboards.find(d => d.path === path);
    const view = tabs.get(path)?.find(v => v.path === tab);
    const problem = !dashboard ? 'Dashboard missing or unsupported' :
      !tabs.has(path) ? 'Could not read dashboard' : !view ? 'Tab missing or unsupported' :
      view.card ? 'Tab already contains a Taplin card' : '';
    // A personal administrator rule takes precedence over the group.
    const personal = 'admin-' + residentTag(route,account);
    const mine = keys.includes(personal) ? personal : 'admin';
    let accounts;
    for (const key of keys) {
      const rule = setupCurrent(address,route,key);
      let target, issue = problem, editable = !problem;
      let name = 'All administrators', role;
      if (key !== 'admin') {
        if (users === undefined) users = await optional('config/auth/list') || null;
        accounts ??= Array.isArray(users) ? setupAccounts(users,view?.visible,dashboard?.restricted,route) : [];
        const matches = accounts.filter(a => a.label === key.replace(/^admin-/,''));
        const person = matches.length === 1 ? matches[0] : undefined;
        name = person?.name || 'Unavailable account';
        role = key.startsWith('admin-') ? 'Administrator' : 'Resident';
        if (!Array.isArray(users)) issue ||= 'Could not read accounts';
        else if (!person) issue ||= 'Account unavailable';
        else if (person.admin !== key.startsWith('admin-')) issue ||= 'Account role changed';
        else if (person.reason) issue ||= person.reason;
        else {
          const {label,...account} = person;
          target = account;
          role = target.role;
        }
        editable = editable && Boolean(target);
      }
      let access = 'All eligible assistants';
      if (key !== 'admin' && !key.startsWith('admin-') && !rule.access) access = 'Built-in only';
      if (rule.access.startsWith('only-')) {
        if (agents === undefined) {
          const result = await optional('assist_pipeline/pipeline/list');
          agents = Array.isArray(result?.pipelines) ? assistantChoices(result,'all') : null;
        }
        const tags = rule.access.slice(5).split('.');
        if (!agents) {
          issue ||= 'Could not read assistants';
          access = tags.length + ' selected · Names unavailable';
          editable = false;
        } else {
          access = tags.map(tag => {
            const choice = agents.find(a => assistantTag(a) === tag);
            if (!choice) {
              issue ||= 'Check unavailable assistants';
              return 'Unavailable';
            }
            if (agents.some(a => a !== choice && a.name === choice.name)) {
              issue ||= 'Duplicate assistant name. Check the selection in Edit.';
            }
            return choice.name;
          }).join(', ');
        }
      }
      const own = key === mine && editable && visibleToAccount(view.visible,account);
      rows.push({route,dashboard,view,rule,target,access,issue,editable,name,role,own});
    }
  }
  // Every resident editor needs the pipeline list, even for built-in only.
  // Apply a known failure after resolving all rows so order cannot affect it.
  if (agents === null) for (const row of rows) {
    if (!row.target || row.target.admin) continue;
    row.editable = false;
    row.issue ||= 'Could not read assistants';
  }
  return rows.sort((a,b) => String(a.dashboard?.title ?? a.route).localeCompare(b.dashboard?.title ?? b.route) ||
    a.route.localeCompare(b.route) || a.name.localeCompare(b.name));
}

const manageStyles = `
  dialog.overview { width:min(94vw,40rem) }
  .overview main { gap:12px; padding-top:5px }
  .overview h3 { font-size:1rem; outline:none }
  .overview .heading { gap:4px }
  .overview .guest:not([hidden]) { display:grid; gap:4px; padding:11px 15px;
    border:1px solid var(--line); border-radius:16px; background:var(--tint) }
  .guest .summary { display:flex; align-items:center; flex-wrap:wrap; gap:1px 9px }
  .guest bdi, .assignment .visit { font-weight:650; color:var(--accent) }
  .guest small { line-height:1.4 }
  .guest .summary small { border-radius:10px; padding:2px 8px; background:var(--paper) }
  .overview .results { font-size:.85rem }
  .overview .results:empty { display:none }
  .overview main { scroll-padding-block:10px }
  .filters input[type=search] { font-size:max(16px,1rem); appearance:none }
  .filters { display:flex; gap:8px; flex-wrap:wrap }
  .filters input { font:inherit; padding:10px 13px; background:var(--tile); color:var(--ink);
    border:1px solid var(--field); border-radius:14px; flex:1 1 10rem; min-height:46px }
  .filters input::placeholder { color:var(--secondary); opacity:1 }
  .filters button { font-size:.87rem }
  .filters button[aria-pressed=true] { background:var(--accent); color:var(--on) }
  .overview section { border:1px solid var(--line); border-radius:18px; background:var(--tile) }
  .route { padding:14px 15px 11px; display:grid; gap:2px }
  .route h4 { margin:0; font:inherit; font-weight:700; letter-spacing:-.01em }
  .route small { font-size:.81rem }
  .assignment { display:grid; align-items:center; gap:12px; grid-template-columns:48px minmax(0,1fr) auto;
    padding:13px 14px; border-top:1px solid var(--line) }
  .assignment .portrait { display:grid; place-items:center; align-self:start; padding-top:2px }
  .portrait { height:52px }
  .portrait svg { width:28px; color:var(--secondary) }
  .portrait canvas { width:48px; height:52px }
  .assignment .info { display:grid; gap:3px }
  .assignment .who { display:flex; align-items:baseline; gap:3px 7px; flex-wrap:wrap }
  .assignment bdi { font-weight:650 }
  .assignment .who small { font-size:.78rem }
  .assignment .info .pet { font-size:.91rem; color:var(--accent); font-weight:600 }
  .assignment .buttons { display:flex; gap:7px }
  .assignment button { background:var(--paper); font-size:.9rem; min-height:44px; padding:7px 14px }
  .assignment button:first-child { color:var(--accent) }
  .assignment button:hover { border-color:var(--accent) }
  @media(max-width:580px), (max-width:38rem) {
    .filters input { flex-basis:100% }
    .assignment { grid-template-columns:44px 1fr; gap:10px; padding:12px }
    .assignment .buttons { grid-column:1/-1 }
    .assignment button { flex:1 }
    .overview main { padding-inline:13px }
    .overview footer { padding-inline:13px }
  }
`;

function assignmentList({rows,main,footer,signal,guard,add,action,refresh,create,select}) {
  const total = rows.length;
  const issues = rows.filter(r => r.issue).length;
  const heading = main.querySelector('.heading');
  add(heading,'p',total ? 'These are starting settings. Each device can keep its own pet, size and movement.' :
    'Add a floating pet to a dashboard for one account or all administrators.');
  action(footer,'Refresh',refresh);
  action(footer,'Add Taplin',create,'primary');
  const guest = add(main,'aside','','guest');
  guest.hidden = true;
  guest.setAttribute('aria-live','polite');
  const mine = new Map();
  // A slow or unavailable browser store must never block shared settings.
  VisitingFriend.overview(guard,signal).catch(() => null).then(visit => {
    if (signal.aborted || visit === undefined) return;
    try { guard(); } catch { return; }
    if (visit === null) {
      add(guest,'small','Could not check this browser for a guest. Try Refresh.');
    } else {
      add(guest,'small','Your guest in this browser');
      const summary = add(guest,'div','','summary');
      add(summary,'bdi',visit.name);
      add(summary,'small',visit.count ? 'Saved for ' + visit.count + (visit.count === 1 ? ' view' : ' views') : 'No views selected');
      add(guest,'small','Open Pet and movement to manage the visit.');
      for (const [route,item] of mine) {
        if (!visit.hosts(route)) continue;
        const tag = add(item.info,'small','Your guest · ','visit');
        add(tag,'bdi',visit.name);
        item.terms += ' ' + tag.textContent.toLowerCase();
      }
    }
    guest.hidden = false;
    if (total) filter();
  });
  if (!total) return;

  const filters = add(main,'div','','filters');
  const search = add(filters,'input');
  search.type = 'search';
  search.placeholder = 'Find a dashboard, pet or person';
  search.setAttribute('aria-label',search.placeholder);
  search.autocomplete = 'off';
  search.spellcheck = false;
  const results = add(main,'p','','results');
  results.setAttribute('role','status');
  results.setAttribute('aria-atomic','true');
  const sections = new Map();
  let onlyIssues = false;
  function filter() {
    const query = search.value.trim().toLowerCase();
    guest.hidden = !guest.childElementCount || onlyIssues || !guest.textContent.toLowerCase().includes(query);
    let found = 0;
    for (const {section,items} of sections.values()) {
      let any = false;
      for (const {el,terms,issue} of items) {
        el.hidden = (onlyIssues && !issue) || !terms.includes(query);
        if (!el.hidden) { any = true; found++; }
      }
      section.hidden = !any;
    }
    results.textContent = !query && !onlyIssues ? '' :
      found ? found + (found === 1 ? ' matching assignment' : ' matching assignments') :
      guest.hidden ? 'No matching assignments.' : 'No matching assignments for this guest.';
  }
  if (issues) {
    const toggle = action(filters,'Needs attention (' + issues + ')',() => {
      onlyIssues = !onlyIssues;
      toggle.setAttribute('aria-pressed',String(onlyIssues));
      filter();
    });
    toggle.setAttribute('aria-pressed','false');
  }
  search.oninput = filter;
  const portraits = new Map();
  for (const row of rows) {
    const {route,dashboard,view,rule,name,role,issue} = row;
    if (!sections.has(route)) {
      const section = add(main,'section');
      const title = add(section,'div','','route');
      const [,path,tab] = route.split('/');
      const home = dashboard?.title || path, label = view?.title || tab;
      add(title,'h4',home === label ? label : home + ' / ' + label);
      add(title,'small',route);
      sections.set(route,{section,title,items:[]});
    }
    const {section,title,items} = sections.get(route);
    const el = add(section,'div','','assignment');
    const entry = catalogueEntry(rule.pet);
    const portrait = add(el,'div','','portrait');
    portrait.setAttribute('aria-hidden','true');
    portrait.innerHTML = speechPaw;
    if (!portraits.has(entry)) portraits.set(entry,[]);
    portraits.get(entry).push(portrait);
    const info = add(el,'div','','info');
    const who = add(info,'div','','who');
    add(who,'bdi',name);
    if (role && role !== name) add(who,'small',role);
    add(info,'span',[entry.name,setupMotions[rule.movement],rule.size ? rule.size+'%' : 'Auto'].join(' · '),'pet');
    if (row.access) add(info,'small','Assistants · ' + row.access);
    if (rule.access === 'all') add(info,'small','Choose specific assistants before copying.');
    if (issue) add(info,'small',issue,'danger');
    if (row.editable) {
      const buttons = add(el,'div','','buttons');
      buttons.setAttribute('role','group');
      buttons.setAttribute('aria-label',name + ' · ' + route);
      action(buttons,'Edit',() => select(row,false));
      if (!issue && rule.access !== 'all') action(buttons,'Copy',() => select(row,true));
    }
    const fields = [title,who,info].flatMap(group => Array.from(group.children, child => child.textContent));
    const item = {el,info,issue,terms:fields.join(' ').toLowerCase()};
    items.push(item);
    if (row.own) mine.set(route,item);
  }
  filter();
  // One static crop per distinct resident, never a player or an account photo.
  for (const [entry,slots] of portraits) {
    cataloguePet(entry,signal).then(async files => {
      if (signal.aborted) return;
      const image = await createImageBitmap(files[1],0,0,192,208);
      try {
        if (!signal.aborted) for (const slot of slots) {
          const canvas = document.createElement('canvas');
          canvas.width=96; canvas.height=104;
          canvas.getContext('2d').drawImage(image,0,0,96,104);
          slot.replaceChildren(canvas);
        }
      } finally { image.close(); }
    }).catch(() => {}); // Text and the paw work without artwork.
  }
}
