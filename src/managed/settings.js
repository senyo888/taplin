// Managed installation only. Store data separately from the installer-owned URL.
// One fixed storage dashboard, no templates, executable resources or user cards.
const settingsPath = 'taplin-settings';
const settingsTitle = 'Taplin settings';
const settingsKeys = ['float','admin_pet','resident','look','overlay','sidebar'];
const settingsLimit = 16384;
const settingsFormat = 'taplin-settings-v1';
const settingsRoute = /^\/[\w-]+\/[\w-]+$/;
const settingsMatch = (a,b) => JSON.stringify(a) === JSON.stringify(b);
function settingsRequire(ok) {
  if (!ok) throw new Error('Cannot verify Taplin settings');
}

// Use the same parsers as the launcher. Accept only the closed, canonical
// rule language. Never copy a resource address, cache key or arbitrary field.
function settingsRules(params) {
  const fields = [];
  for (const key of settingsKeys) {
    if (!params.has(key)) continue;
    const values = params.getAll(key);
    settingsRequire(values.length === 1 && /^[\w\-/:.,]+$/.test(values[0]));
    fields.push(key + '=' + values[0]);
  }
  const text = fields.join('&');
  settingsRequire(text.length <= settingsLimit);
  const p = new URLSearchParams(text);
  const group = floatingViews(p);
  const admins = residentViews(p,'admin_pet');
  const residents = residentViews(p);
  const looks = setupLooks(p);
  const links = p.get('overlay')?.split(',') ?? [];
  settingsRequire(looks && (!p.has('float') || group.size) && (!p.has('admin_pet') || admins.size) &&
    (!p.has('resident') || residents.size) && (!p.has('sidebar') || p.get('sidebar') === '1') &&
    new Set(links).size === links.length && links.every(path => settingsRoute.test(path)));
  const targets = [];
  for (const route of group.keys()) targets.push([route,'admin']);
  for (const [route,users] of admins) for (const tag of users.keys()) targets.push([route,'admin-' + tag]);
  for (const [route,users] of residents) for (const tag of users.keys()) {
    settingsRequire(!admins.get(route)?.has(tag));
    targets.push([route,tag]);
  }
  const keys = new Set(targets.map(pair => pair.join(':')));
  settingsRequire([...looks.keys()].every(k => keys.has(k)) && targets.length + links.length <= 100 &&
    [...links,...targets.map(([route]) => route)].every(route => route.split('/')[1] !== settingsPath));
  return { text, targets, links, sidebar:p.has('sidebar'), group, admins, residents, looks };
}

function parseSettings(text) {
  settingsRequire(typeof text === 'string' && text.length <= settingsLimit);
  const policy = settingsRules(new URLSearchParams(text));
  settingsRequire(policy.text === text);
  return policy;
}

function settingsBackup(text) {
  parseSettings(text);
  return { format:settingsFormat, rules:text, sha256:displayTag(settingsFormat + '\n' + text) };
}

function settingsDocument(text,revision) {
  settingsRequire(Number.isSafeInteger(revision) && revision > 0);
  return {
    views:[{ title:settingsTitle, path:'settings', cards:[{ type:'markdown',
      content:'Manage floating pets in **Taplin → Set up Taplin**. Leave this dashboard unchanged.' }] }],
    taplin:settingsBackup(text), revision
  };
}

// Compare complete objects independent of HA's serialization key order.
// Never treat an edited dashboard or future schema as ours to overwrite.
function exactSettings(value, model) {
  if (value === model) return true;
  if (!value || !model || typeof value !== 'object' || typeof model !== 'object' ||
      Array.isArray(value) !== Array.isArray(model)) return false;
  const keys = Object.keys(model);
  return Object.keys(value).length === keys.length &&
    keys.every(key => Object.hasOwn(value,key) && exactSettings(value[key],model[key]));
}

async function settingsImport(file) {
  settingsRequire(file.size > 0 && file.size <= settingsLimit + 256);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const raw = new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes);
  const text = JSON.parse(raw)?.rules;
  // Byte-exact format also rejects duplicate keys, extra data and schema drift.
  settingsRequire(JSON.stringify(settingsBackup(text)) === raw);
  return text;
}

function settingsAddress(text) {
  // In-memory adapter for the original wizard. Never register or request this URL.
  return new URL(import.meta.url).pathname + (text ? '?' + text : '');
}

function settingsOwner(rows) {
  const entries = rows.filter(d => d?.url_path === settingsPath);
  if (!entries.length) return null;
  const [d] = entries;
  settingsRequire(entries.length === 1 && d.mode === 'storage' && d.title === settingsTitle &&
    d.require_admin === false && d.show_in_sidebar === false && typeof d.id === 'string' && d.id &&
    rows.filter(other => other?.id === d.id).length === 1);
  return d.id;
}

async function readSettings(read) {
  const item = registeredModule(await read('lovelace/resources'),false);
  settingsRequire(item && new URL(item.url,location.origin).href === import.meta.url);
  const owner = settingsOwner(await read('lovelace/dashboards/list'));
  let text = '', revision = 0;
  if (owner) {
    let doc, missing = false;
    try {
      doc = await read('lovelace/config',{url_path:settingsPath,force:true});
    } catch (error) {
      if (error?.code !== 'config_not_found') throw error;
      missing = true;
    }
    if (!missing) {
      text = doc?.taplin?.rules;
      revision = doc?.revision;
      settingsRequire(exactSettings(doc,settingsDocument(text,revision)));
    }
  }
  // An installer can replace or remove the module while a dashboard read is pending.
  // Check the same ID and exact URL before using even an empty settings result.
  const latest = registeredModule(await read('lovelace/resources'),false);
  settingsRequire(latest && latest.id === item.id && latest.url === item.url);
  return { id:item.id, resource:item.url, owner, revision, url:settingsAddress(text), text };
}

// Recheck before and after every write. The host has no atomic compare-and-set.
// One administrator at a time is necessary even with revision checks.
async function saveSettings(read,send,base,text,validate) {
  const revision = base.revision + 1;
  const config = settingsDocument(text,revision);
  const current = await readSettings(read);
  settingsRequire(settingsMatch(base,current));
  let owner = base.owner;
  if (!owner) {
    const created = await send({ type:'lovelace/dashboards/create',url_path:settingsPath,
      title:settingsTitle,icon:'taplin:home',show_in_sidebar:false,require_admin:false });
    owner = settingsOwner([created]);
    settingsRequire(owner);
  }
  if (validate) await validate();
  // An interrupted first write may leave a blank row. Only an explicit
  // recovery action can finish it. Recheck identity and absence of content.
  const expected = {...base,owner};
  settingsRequire(settingsMatch(await readSettings(read),expected));
  await send({type:'lovelace/config/save',url_path:settingsPath,config});
  const saved = await readSettings(read);
  settingsRequire(settingsMatch(saved,{...expected,revision,text,url:settingsAddress(text)}));
  return saved;
}
