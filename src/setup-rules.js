// Setup edits one explicit rule in the *already registered* local module.
// Presentation defaults are separate. A look on its own never grants a view.
const setupMotions = { stay:'Stay', wander:'Wander', playful:'Play' };
const setupPath = value => typeof value === 'string' && /^[a-zA-Z0-9_-]+$/.test(value);
const setupSize = value => Number.isInteger(value) && value >= 75 && value <= 150 && value % 5 === 0;
const setupPet = entry => entry.id === 'floaty' ? 'bubble' : entry.id;
const assistantTag = choice => displayTag('tapling:assistant:v1:' + assistantRecord(choice));

function assistantFilter(access) {
  if (typeof access !== 'string' || !/^only-[a-f0-9]{64}(?:\.[a-f0-9]{64}){0,15}$/.test(access)) return;
  const tags = access.slice(5).split('.');
  const permitted = new Set(tags);
  if (permitted.size === tags.length) {
    const filter = choice => permitted.has(assistantTag(choice));
    filter.policy = tags.sort().join('.');
    return filter;
  }
}

function setupLooks(params) {
  const looks = new Map();
  if (!params.has('look')) return looks;
  if (params.getAll('look').length !== 1) return;
  for (const spec of params.get('look').split(',')) {
    const parts = /^(\/[\w-]+\/[\w-]+:(?:admin|(?:admin-)?[a-f0-9]{64})):(stay|wander|playful):(auto|[1-9]\d{1,2})$/.exec(spec);
    if (!parts || looks.has(parts[1]) || (parts[3] !== 'auto' && !setupSize(+parts[3]))) return;
    looks.set(parts[1], { movement:parts[2], size:parts[3] === 'auto' ? null : +parts[3] });
  }
  return looks;
}

function setupResource(rows) {
  const item = registeredModule(rows);
  if (item && new URL(item.url, location.origin).pathname === new URL(import.meta.url).pathname) return item;
}

// A freshly upgraded path can be recognised by the read-only installation
// check. The setup editor above must still match the running module's path.
function registeredModule(rows) {
  if (!Array.isArray(rows) || window !== window.top) return;
  const matching = rows.filter(row => typeof row?.url === 'string' &&
    /\/(taplin|tapling)\.js$/i.test(new URL(row.url, location.origin).pathname));
  const [item] = matching;
  if (matching.length !== 1 || item.type !== 'module' || !item.id ||
      rows.filter(row => row.id === item.id).length !== 1 || !/^\/(?!\/)/.test(item.url) ||
      /[\s\\#]/.test(item.url)) return;
  const url = new URL(item.url, location.origin);
  if (url.origin !== location.origin || !url.pathname.endsWith('/taplin.js')) return;
  const p = url.searchParams;
  if ((p.has('float') && !floatingViews(p).size) || (p.has('resident') && !residentViews(p).size) ||
      (p.has('admin_pet') && !residentViews(p, 'admin_pet').size) || !setupLooks(p)) return;
  return { id:item.id, url:item.url };
}

// Preserve unrelated parameters byte-for-byte, including cache keys and trial links.
function setupRule(route, who) {
  if (who === 'admin') return { key:'float', prefix:route + ':' };
  const key = who.startsWith('admin-') ? 'admin_pet' : 'resident';
  return { key, prefix:route + ':' + who.replace(/^admin-/, '') + ':' };
}

function setupChange(url, route, who, next) {
  const { key, prefix } = setupRule(route, who);
  const look = route + ':' + who + ':';
  const [path, ...query] = url.split('?');
  const parts = query.length ? query.join('?').split('&') : [];
  // Prefix the delimiter so a literal "?float" cannot turn into "float".
  const parse = part => new URLSearchParams('&' + part);
  function replace(name, start, spec) {
    const index = parts.findIndex(part => parse(part).has(name));
    if (index < 0) {
      if (spec) parts.push(name + '=' + start + spec);
      return;
    }
    const entries = parse(parts[index]).get(name).split(',');
    const at = entries.findIndex(e => e.startsWith(start));
    if (at < 0 && !spec) return;
    if (spec) entries[at < 0 ? entries.length : at] = start + spec;
    else entries.splice(at, 1);
    if (entries.length) parts[index] = name + '=' + entries.join(',');
    else parts.splice(index, 1);
  }
  replace(key, prefix, next && next.pet + (next.access ? ':' + next.access : ''));
  replace('look', look, next && (next.movement !== defaultMovement || next.size)
    ? next.movement + ':' + (next.size ?? 'auto') : null);
  const proposed = path + (parts.length ? '?' + parts.join('&') : '');
  // Reparse the complete URL independently. Only this one pair and its look
  // may differ, including when original keys or delimiters were encoded.
  function remaining(address) {
    const params = new URL(address,location.origin).searchParams;
    const rest = [];
    for (const [name,value] of params) {
      if (name !== key && name !== 'look') rest.push([name,value]);
      else for (const rule of value.split(',')) {
        if (!rule.startsWith(name === key ? prefix : look)) rest.push([name,rule]);
      }
    }
    return JSON.stringify(rest);
  }
  const result = setupCurrent(proposed, route, who);
  if (remaining(url) !== remaining(proposed) ||
      !setupResource([{ id:'check', type:'module', url:proposed }]) ||
      ['pet','access','movement','size'].some(field => result?.[field] !== next?.[field])) return;
  return proposed;
}

function setupCurrent(url, route, who) {
  const p = new URL(url, location.origin).searchParams;
  const { key, prefix:start } = setupRule(route, who);
  const rule = p.get(key)?.split(',').find(part => part.startsWith(start));
  if (!rule) return;
  const [id, access = ''] = rule.slice(start.length).split(':');
  return { pet:setupPet(catalogueEntry(id)), access, movement:defaultMovement, size:null,
    ...setupLooks(p)?.get(route + ':' + who) };
}

function setupDashboards(rows) {
  return rows.filter(d => d?.mode === 'storage' && setupPath(d.url_path) &&
    rows.filter(other => other?.url_path === d.url_path).length === 1)
    .map(d => ({ path:d.url_path, title:d.title || d.url_path, restricted:d.require_admin !== false }));
}

function containsTaplinCard(cards) {
  return Array.isArray(cards) && cards.some(card => card?.type === 'custom:taplin-card' ||
    containsTaplinCard(card?.cards) || (card?.card && containsTaplinCard([card.card])));
}

// A native Panel has one root card. A stack counts as one. Do not
// reinterpret legacy flags, custom renderers or nested navigation as Panel.
function nativePanel(view) {
  return view?.type === 'panel' && !view.subview && !view.panel &&
    Array.isArray(view.cards) && view.cards.length === 1 && typeof view.cards[0]?.type === 'string';
}

function setupViews(config) {
  const views = config?.views ?? [];
  return views.filter(v => setupPath(v?.path) && !v.subview && !v.panel &&
    ([undefined,'sections','masonry'].includes(v.type) || nativePanel(v)) &&
    views.filter(other => other?.path === v.path).length === 1)
    .map(v => ({ path:v.path, title:v.title || v.path, visible:v.visible,
      card:containsTaplinCard(v.cards) || containsTaplinCard(v.sections) }));
}

function currentSettingsAdmin(context) {
  const live = document.querySelector('home-assistant')?.hass;
  return live?.connected === true && live.connection === context.connection &&
    live.connection.connected !== false && live.user?.is_active !== false &&
    live.user?.id === context.id && live.user.is_admin === true && live.user.is_owner === context.owner;
}

function visibleToAccount(visible, id) {
  return visible === undefined || visible === true ||
    (Array.isArray(visible) && visible.some(entry => entry?.user === id));
}

// A previous role can have its own dormant assignment. Never add a second
// rule implicitly or turn the previous permissions into the new role's.
function oppositeAssignment(url, route, user) {
  if (!user) return false;
  const key = (user.admin ? '' : 'admin-') + residentTag(route,user.id);
  return Boolean(setupCurrent(url,route,key));
}

// Only project display and eligibility fields. Never expose service accounts,
// logins, IDs or authentication details to the account picker.
function setupAccounts(users, visible, restricted, route) {
  const people = users.filter(u => u?.system_generated === false);
  const name = u => typeof u.name === 'string' ? u.name.trim() : '';
  return people.map(u => {
    const groups = Array.isArray(u.group_ids) ? u.group_ids : [];
    const admin = u.is_owner === true || groups.includes('system-admin');
    const role = admin ? (u.is_owner ? 'Owner' : 'Administrator') : 'Resident';
    const shown = visibleToAccount(visible,u.id);
    let reason;
    if (!name(u)) reason = 'No display name';
    else if (u.is_active !== true) reason = 'Account disabled';
    else if (typeof u.id !== 'string' || !/^[a-f0-9]{32}$/.test(u.id) ||
        people.some(other => other !== u && (other.id === u.id ||
          name(other).toLowerCase() === name(u).toLowerCase()))) reason = 'Check for duplicate account names or IDs';
    else if (typeof u.is_owner !== 'boolean' || (u.is_admin !== undefined && u.is_admin !== admin) ||
        (!admin && (!groups.includes('system-users') || u.is_owner !== false))) reason = 'Unsupported account role';
    else if (restricted && !admin) reason = 'Administrators only on this dashboard';
    else if (!shown) reason = 'Hidden on this tab';
    // Optional one-view lookup for the admin overview, including disabled accounts.
    const label = route && typeof u.id === 'string' && /^[a-f0-9]{32}$/.test(u.id) ?
      residentTag(route,u.id) : undefined;
    return { label, name:name(u) || 'Unnamed account', role, admin, reason, id:reason ? undefined : u.id };
  });
}
