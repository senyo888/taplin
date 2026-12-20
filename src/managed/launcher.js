// One live, read-only policy per HA frontend session. Never use a historical
// query or browser cache to decide who can see the floating pet.
let refreshManaged = () => {};

// A refresh reads and validates the complete document. Keep the current
// conversation only when the signed-in user's actual rule is unchanged.
// Include the raw assistant filter because the parsed filter is a closure.
function managedAssignment(policy, session, resolved) {
  const path = location.pathname;
  const admin = session.admin === true;
  const params = new URLSearchParams(policy.text);
  const rules = (params.get(admin ? 'admin_pet' : 'resident') ?? '').split(',');
  const assigned = route => policy.group.has(route) || policy.residents.has(route) || policy.admins.has(route);
  function describe(route) {
    const tag = residentTag(route,session.id);
    const personal = rules.find(item => item.startsWith(route + ':' + tag + ':'));
    if (!personal && !(admin && policy.group.has(route))) return;
    const key = personal ? (admin ? 'admin-' : '') + tag : 'admin';
    return [route,personal,admin && !personal && policy.group.get(route)?.id,
      policy.looks.get(route + ':' + key)];
  }
  // Once the renderer has confirmed a shortcut, only its actual tab can
  // affect this conversation. Keep discovery conservative until then.
  const prefix = '/' + path.split('/')[1] + '/';
  const routes = assigned(path) ? [path] : resolved ? [resolved] :
    [...new Set(policy.targets.map(([route]) => route))].filter(route => route.startsWith(prefix)).sort();
  // A personal admin override picks the pet, but the group or explicit
  // link still determines whether a trial address can open it.
  const trial = location.search === '?taplin=1' || location.search === '?tapling=1';
  const trialAllowed = trial && (policy.links.includes(path) || policy.group.has(path));
  return JSON.stringify([assigned(path),trialAllowed,routes.map(describe).filter(Boolean)]);
}

function configureManagedOverlays() {
  if (new URL(import.meta.url).origin !== location.origin || !/^https?:$/.test(location.protocol) ||
      window !== window.top || customElements.get('taplin-view') !== TaplinView ||
      !(customElements.get('tapling-view')?.prototype instanceof TaplinView)) return;
  let timer, pending, binding, running, retryAt = 0;
  // A timed-out callWS may still be held by its connection. Allow one
  // replacement read, then wait for a slot or a different connection.
  const outstanding = new WeakMap();
  const address = () => companionEntryAddress() ? location.origin + location.pathname : location.href;
  const live = () => document.querySelector('home-assistant')?.hass;
  function matches(session,hass) {
    const user = hass?.user;
    return session && !document.hidden && session.href === address() && hass?.connected === true &&
      hass.connection === session.connection && hass.connection.connected !== false && user?.is_active !== false &&
      session.id === user?.id && session.admin === user.is_admin && session.owner === user.is_owner;
  }
  function valid(hass) {
    return binding && !binding.paused && performance.now() < binding.expires && matches(binding,hass) && matches(binding,live());
  }
  function drop() {
    clearTimeout(timer);
    pending = undefined;
    running?.stop();
    binding = running = undefined;
    retryAt = 0;
  }
  function schedule(delay) {
    clearTimeout(timer);
    timer = setTimeout(check,delay);
  }
  function refresh() {
    drop();
    check();
  }
  function install(session,item) {
    const policy = item.revision && parseSettings(item.text);
    // A revocation can leave no new launcher to invalidate the old draft.
    // Check every paused overlay against this verified document, including
    // views that the resident has left. Cards have their own policy.
    checkChatSession(session);
    for (const [key, entry] of pausedChats) {
      if (!entry.overlay) continue;
      const {route, picker, filter} = entry.overlay;
      const tag = residentTag(route,session.id);
      const grant = policy && (session.admin
        ? policy.group.has(route) || policy.admins.get(route)?.has(tag) || policy.links.includes(route)
        : policy.residents.get(route)?.get(tag));
      if (!grant || (!session.admin && (picker !== grant.picker || filter !== grant.allow?.policy))) {
        forgetChat(key);
      }
    }
    const route = location.pathname;
    const aliases = policy && viewAliases(route,policy.group,policy.residents,policy.admins);
    const resolved = running?.resolvedRoute;
    if (policy?.sidebar && !binding?.sidebar) {
      try { registerSpeechPaw(); } catch { /* Keep native icons available. */ }
    }
    if (running && policy && binding.ownerId === item.owner && Boolean(binding.aliases) === Boolean(aliases) &&
        managedAssignment(binding.policy,session,resolved) === managedAssignment(policy,session,resolved)) {
      // Even when the current rule is unchanged a later reorder must
      // resolve against the most recently verified grants and appearance.
      binding.aliases = aliases;
      binding.policy = policy;
      binding.expires = session.started + 40000;
      binding.paused = false;
      running.resume();
      return;
    }
    running?.stop();
    running = undefined;
    binding = {...session,ownerId:item.owner,policy,aliases,sidebar:policy?.sidebar,expires:session.started+40000};
    if (!item.revision) {
      floatingStatus = 'No saved floating setup found. An administrator can restore a backup in Set up Taplin.';
      return;
    }
    const link = policy.links.includes(route);
    if (!aliases && !policy.group.has(route) && !policy.residents.has(route) && !policy.admins.has(route) && !link) {
      floatingStatus = 'This tab has no floating assignment.';
      return;
    }
    const source = binding;
    const resolve = aliases && ((dashboard,index) => source.aliases(dashboard,index));
    running = startOverlay(route,policy.group.get(route),policy.residents.get(route),link,refresh,
      policy.admins.get(route),resolve,check,{get:key => source.policy.looks.get(key)},valid);
  }
  async function lookup(session) {
    const connection = session.connection;
    const count = outstanding.get(connection) ?? 0;
    if (count >= 2) {
      // A suspended file picker still owns its modal dialog. Without a
      // free read slot there is no pending deadline to release it on wake.
      if (binding?.paused) drop();
      floatingStatus = 'Waiting for Home Assistant to verify floating settings. Reload if it stays offline.';
      return;
    }
    outstanding.set(connection,count+1);
    pending = session;
    const read = async (type,data = {}) => {
      const hass = live();
      settingsRequire(pending === session && matches(session,hass));
      return hass.callWS({type,...data});
    };
    try {
      const item = await readSettings(read);
      if (pending !== session || !matches(session,live()) || performance.now() >= session.deadline) return;
      install(session,item);
      pending = undefined;
      retryAt = session.started + 30000;
    } catch {
      if (pending !== session) return;
      if (!matches(session,live())) return;
      drop();
      floatingStatus = 'Cannot verify floating settings. Check the installation and reload Home Assistant.';
      retryAt = performance.now() + 5000;
    } finally {
      outstanding.set(connection,outstanding.get(connection)-1);
    }
  }
  function check() {
    clearTimeout(timer);
    if (document.hidden) {
      pending = undefined;
      retryAt = 0;
      if (binding && !binding.paused) {
        binding.paused = true;
        running?.suspend(true);
      }
      // Companion can resume rendering without a visibilitychange signal.
      return schedule(1000);
    }
    const hass = live();
    const now = performance.now();
    // A paused overlay is never authorised. Retain it only for the same
    // session and address while reading a fresh policy under a new deadline.
    if ((binding && (binding.paused ? !matches(binding,hass) : !valid(hass))) || (pending && (!matches(pending,hass) || now > pending.deadline))) drop();
    if (!hass?.user?.id || !hass.connection || !hass.connected || hass.connection.connected === false ||
        hass.user.is_active === false || typeof hass.callWS !== 'function') return schedule(500);
    if (!pending && now >= retryAt) {
      lookup({ href:address(),connection:hass.connection,id:hass.user.id,admin:hass.user.is_admin,
        owner:hass.user.is_owner,started:now,deadline:now+8000 });
    }
    schedule(1000);
  }
  refreshManaged = refresh;
  window.addEventListener('pagehide',drop);
  for (const event of ['pageshow','connection-status']) window.addEventListener(event,refresh);
  for (const event of ['focus','location-changed','popstate','hashchange']) window.addEventListener(event,check);
  document.addEventListener('visibilitychange',check);
  document.addEventListener('resume',check);
  window.navigation?.addEventListener('currententrychange',check);
  check();
}
configureManagedOverlays();
