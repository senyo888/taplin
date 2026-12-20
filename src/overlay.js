function startOverlay(route, adminPet, residents, link, routeChanged, administrators, aliases, waitForForeground) {
  const address = route;
  const configured = adminPet || residents || administrators || aliases;
  let viewPath = /^\/[A-Za-z0-9_-]+\/([A-Za-z0-9_-]+)$/.exec(route)?.[1];
  const trial = () => location.search === '?taplin=1' || location.search === '?tapling=1';
  const selected = () => location.pathname === address && !location.href.includes('#') && (!aliases || !trial()) &&
    (trial() ? link || adminPet : configured && (!location.search || companionEntryAddress()));
  if ((!viewPath && !aliases) || !selected()) {
    if (configured) {
      floatingStatus = location.hash ? 'The address has a fragment. Open the normal dashboard tab.' :
        'The address has extra options. Open the normal dashboard tab.';
    }
    return;
  }

  // This only controls presentation on a view HA already rendered. Never
  // accept an account, role or resident rule from the page URL or storage.
  const looks = setupLooks(new URL(import.meta.url).searchParams);
  let admin = { look:looks?.get(route + ':admin'), pet:adminPet, picker:'all' };
  let lastId, lastGroup, lastRule;
  function rule(user) {
    if (!validSelection(user?.id) || user.is_active === false) return;
    const elevated = user.is_admin === true;
    if (!elevated && (user.is_admin !== false || user.is_owner !== false)) return;
    const fallback = elevated && (adminPet || (link && trial())) ? admin : undefined;
    const group = elevated ? administrators : residents;
    // The route gate already checked link eligibility. A trial link never
    // grants a resident access or expands a personal administrator rule.
    if (!group || (!elevated && trial()) || !/^[a-f0-9]{32}$/.test(user.id)) return fallback;
    if (lastId !== user.id || lastGroup !== group) {
      const tag = residentTag(route, user.id);
      const match = group.get(tag);
      lastRule = match && { ...match, look:looks?.get(route + ':' + (elevated ? 'admin-' : '') + tag) };
      lastId = user.id;
      lastGroup = group;
    }
    return lastRule ?? fallback;
  }

  // Follow a browser hit, never enumerate a dashboard's roots or its cards.
  // The native view names and view properties are a version-sensitive boundary.
  // A missing public session or dashboard edit flag leaves the overlay off.
  const renderers = ['hui-sections-view', 'hui-masonry-view', 'hui-panel-view'];
  function locate(x, y, retry = true) {
    let hit = document.elementFromPoint(x, y);
    for (let i = 0; hit && i < 16; i++) {
      if (renderers.includes(hit.localName)) break;
      const root = hit.shadowRoot;
      let child = root?.elementFromPoint?.(x, y);
      // Some embedded browsers stop at the shadow host or slot. Only use
      // the frontmost element, never look through a dialog or side drawer.
      if (!child || child === hit) child = root?.elementsFromPoint?.(x, y)?.[0];
      if (!child || child === hit || child.localName === 'slot') {
        if (hit.localName === 'hui-view') {
          // Accept only a single direct renderer or a single slot with
          // one assigned renderer. Never choose between overlapping tabs.
          let children = liveRenderers((root ?? hit).children);
          if (children.length === 1 && children[0].localName === 'slot') {
            if (child?.localName === 'slot' && child !== children[0]) break;
            children = liveRenderers(children[0].assignedElements());
          }
          const layout = children.length === 1 ? children[0] : null;
          if (layout && renderers.includes(layout.localName)) {
            const r = layout.getBoundingClientRect();
            if (x >= r.left && x < r.right) {
              if (y >= r.top && y < r.bottom) return resolveHost(layout);
              if (retry && y >= r.bottom && r.height > 0) {
                // Start at the document again. Never look through a cover
                // or accept a different view at the new point.
                const found = locate(x, r.top + r.height / 2, false);
                if (found?.layout === layout && found.view === hit) return found;
              }
            }
          }
        }
        break;
      }
      hit = child;
    }
    return resolveHost(hit);
  }

  function resolveHost(hit) {
    let layout, view, source, dashboard, conflict = false;
    for (let node = hit; node; node = node.assignedSlot || node.parentElement || node.getRootNode().host) {
      if (renderers.includes(node.localName)) layout ??= node;
      if (layout && node.localName === 'hui-view') view ??= node;
      if (!view || !['hui-view', 'hui-root', 'ha-panel-lovelace'].includes(node.localName)) continue;
      if ('hass' in node) {
        source ??= node;
        // A cached tab can lag behind its enclosing panel during sign-out.
        // Compare the live session on every check, including synchronous Send.
        const a = source.hass, b = node.hass;
        if (b?.connected !== true || b.user?.is_active === false || !a?.user || !b.user ||
            a.connection !== b.connection || a.user.id !== b.user.id ||
            a.user.is_admin !== b.user.is_admin || a.user.is_owner !== b.user.is_owner) conflict = true;
      }
      if ('lovelace' in node) {
        if (dashboard && !consistentView(dashboard.lovelace,node.lovelace,view.index)) conflict = true;
        dashboard ??= node;
      }
      if (node.localName === 'ha-panel-lovelace') break;
    }
    // A direct hit on a slotted card can skip the view's shadow root.
    // Apply the same single-renderer rule during discovery and rechecks.
    if (layout?.assignedSlot && liveRenderers(layout.assignedSlot.assignedElements()).length !== 1) return;
    if (source && dashboard) return { layout, view, source, dashboard, conflict };
  }

  const lifetime = new AbortController();
  const { signal } = lifetime;
  let host, overlay, timer, header, binding, missingSince, alternate = false;
  const headerResize = new ResizeObserver(check);

  // Companion can put the phone's safe area inside the fixed header while
  // --header-height and the scrolling view still report just the toolbar.
  // Read only this view's own Lovelace header. Never use a card's heading.
  function toolbarBottom(view) {
    const root = view.getRootNode();
    const bar = root.host?.localName === 'hui-root'
      ? root.querySelector('.header') ?? root.querySelector('.toolbar') : null;
    if (bar !== header) {
      headerResize.disconnect();
      header = bar;
      if (header) headerResize.observe(header, { box: 'border-box' });
    }
    const rect = header?.getBoundingClientRect();
    // A collapsing toolbar can be partly above the viewport. Its nominal
    // height says nothing about the space it currently occupies.
    return rect?.height && rect.width && getComputedStyle(header).visibility === 'visible'
      ? Math.max(0, Math.ceil(rect.bottom)) : 0;
  }

  // Probe only the proposed footprint in this view. Follow open roots at
  // that point, without reading labels, account data or other card content.
  function controlEdge(view, x, y, across = false) {
    let el = view;
    // Start in the verified renderer's own tree. A slotted renderer and
    // its controls can belong to the outer tree rather than the slot.
    let root = host.layout.getRootNode();
    for (let depth = 0; root && depth < 16; depth++) {
      const belongs = n => n.getRootNode() === root &&
        (depth || root === view.shadowRoot || n === host.layout || host.layout.contains(n));
      const front = root.elementFromPoint?.(x,y);
      const next = front && belongs(front) ? front : root.elementsFromPoint?.(x,y).find(belongs);
      if (!next || next === el) break;
      el = next;
      root = next.shadowRoot;
    }
    for (; el && el !== view; el = el.assignedSlot || el.parentElement || el.getRootNode().host) {
      const marked = el.hasAttribute('data-taplin-protect');
      if (!marked && el.tabIndex < 0 && !el.matches(
        'button,a[href],input,select,textarea,label,summary,[contenteditable=true],ha-switch,ha-icon-button,' +
        '[role=button],[role=switch],[role=link],[role=slider],[role=checkbox],[role=tab],[role=radio]')) continue;
      const rect = el.getBoundingClientRect();
      // A whole clickable dashboard tile can fill the screen. Protect its
      // controls and allow hosts to reserve larger areas explicitly.
      if (rect.width && rect.height && (marked || rect.height <= 112 || rect.width <= 112)) return across ? rect.right : rect.bottom;
    }
    return 0;
  }

  function positionOverlay(view) {
    const rect = view.getBoundingClientRect();
    const vp = window.visualViewport;
    const style = getComputedStyle(view);
    const documentStyle = getComputedStyle(document.documentElement);
    const safe = edge => {
      const pixels = source => {
        const value = source.getPropertyValue('--safe-area-inset-' + edge).trim();
        return /^\d+(\.\d+)?px$/.test(value) ? parseFloat(value) : 0;
      };
      return Math.max(pixels(style), pixels(documentStyle));
    };
    const left = vp?.offsetLeft ?? 0, top = vp?.offsetTop ?? 0;
    const right = innerWidth - left - (vp?.width ?? innerWidth);
    const bottom = innerHeight - top - (vp?.height ?? innerHeight);
    const inset = (edge, value, gap = 0) =>
      'max(' + Math.ceil(Math.max(value, safe(edge) - gap)) + 'px, calc(env(safe-area-inset-' +
      edge + ', 0px) - ' + gap + 'px))';
    // The launcher and paw each have their own 12px horizontal margin.
    // Count an inset once, whether reported by the OS, theme or toolbar.
    overlay.style.top = inset('top', Math.max(top, rect.top, toolbarBottom(view)));
    overlay.style.left = inset('left', Math.max(left, rect.left), 12);
    overlay.style.right = inset('right', Math.max(right, innerWidth - rect.right), 12);
    overlay.style.bottom = Math.max(0, Math.ceil(bottom)) + 'px';
    overlay.style.setProperty('--taplin-bottom', Math.max(0, safe('bottom') - bottom) + 'px');
    return overlay.clientWidth >= 144 && overlay.clientHeight >= 168 && view.getClientRects().length > 0;
  }

  // A retained renderer may still be connected after HA moves it away from
  // this view. Never pair it with the previous view's authority or listeners.
  function attached() {
    if (!host?.layout.isConnected) return false;
    const now = resolveHost(host.layout);
    return now?.view === host.view && !now.conflict && now.source === host.source && now.dashboard === host.dashboard;
  }
  function ready(report = false) {
    if (!selected() || signal.aborted || !attached()) return false;
    const { layout, view, source, dashboard } = host;
    // HA can update the URL before replacing the previous Sections renderer.
    // Wait for the host to confirm the configured view before loading any default.
    const panel = layout.localName === 'hui-panel-view';
    const tabs = dashboard.lovelace?.config?.views;
    if (aliases) {
      const resolved = aliases(dashboard.lovelace,view.index);
      if (!resolved) {
        if (report) floatingStatus = 'No configured view matches the active dashboard tab.';
        return false;
      }
      if (resolved.route !== route) {
        // The tab order can change while the numeric address stays put.
        // Force a new policy object even if two tabs use the same pet.
        ({route, path:viewPath, pet:adminPet, residents, admins:administrators} = resolved);
        admin = { look:looks?.get(route + ':admin'), pet:adminPet, picker:'all' };
        lastId = lastGroup = lastRule = undefined;
      }
    }
    if (configured || link || panel || tabs?.[view.index]?.type === 'panel' ||
        tabs?.some(tab => tab?.path === viewPath && tab.type === 'panel')) {
      if (report) floatingStatus = 'Home Assistant has not confirmed the active dashboard tab.';
      const hostDashboard = dashboard.lovelace;
      if (hostDashboard?.urlPath !== route.split('/')[1] || !Number.isInteger(view.index) || view.index < 0 ||
          hostDashboard.config?.views?.[view.index]?.path !== viewPath) return false;
      const tab = hostDashboard.config.views[view.index];
      if (!matchesRenderer(tab,layout) || tabs.filter(v => v?.path === viewPath).length !== 1) return false;
      if (panel && (!nativePanel(tab) || containsTaplinCard(tab.cards))) return false;
      if (!floatingViewConfirmed(hostDashboard,view,layout,trial())) return false;
    }
    if (report) floatingStatus = 'The view is hidden, in preview or being edited.';
    const visible = !document.hidden && dashboard.lovelace?.editMode === false && !view.editMode && !view.preview &&
      !layout.inert && !layout.hidden && layout.getAttribute('aria-hidden') !== 'true' &&
      !view.inert && !view.hidden && view.getAttribute('aria-hidden') !== 'true' &&
      layout.checkVisibility?.({ visibilityProperty: true }) !== false;
    if (!visible) return false;
    const hass = source.hass;
    if (!sameAppSession({connection:hass?.connection, id:hass?.user?.id,
        admin:hass?.user?.is_admin, owner:hass?.user?.is_owner})) return false;
    if (report) floatingStatus = 'Waiting for the signed-in session or permission for this view.';
    return hass?.connected === true && hass.connection && hass.connection.connected !== false && rule(hass.user);
  }
  function active(context) {
    if (!binding || ready() !== binding.policy) return false;
    const hass = host.source.hass;
    return binding.id === context.id && binding.connection === context.connection &&
      hass.connection === context.connection && hass.user.id === context.id &&
      hass.user.is_admin === context.admin && hass.user.is_owner === context.owner;
  }
  function detach() {
    headerResize.disconnect();
    header = undefined;
    overlay?.remove();
    overlay = host = binding = undefined;
  }
  function stop() {
    lifetime.abort();
    clearTimeout(timer);
    detach();
  }
  let awaitingPolicy = false;
  function suspend(verify = false) {
    if (verify) {
      awaitingPolicy = true;
      overlay?.deferOverlayResume(true);
    }
    clearTimeout(timer);
    // Keep any pending file selection, but don't paint the previous
    // account's controls before the foreground session is confirmed.
    if (overlay) overlay.style.visibility = 'hidden';
  }
  function refresh() {
    // Home Assistant temporarily extends the same URL during dashboard editing.
    // Release the entire binding. Only the original opt-in URL can resume it.
    if (location.pathname === route && ['?taplin=1&edit=1','?tapling=1&edit=1'].includes(location.search) && !location.hash) {
      return detach();
    }
    if (signal.aborted) return;
    if (!selected()) {
      stop();
      routeChanged?.();
      return;
    }
    // Let the launcher suspend its file chooser or pause the open chat.
    // Recheck the session before its visibility listener can restore any controls.
    if (document.hidden) return;
    // A dashboard redraw can retain the native view while removing its
    // floating sibling. Revalidate both before reusing a binding.
    if (host && (!attached() || (overlay && !overlay.isConnected))) detach();
    // A tall header or a narrow floating panel can cover both hits in a
    // column. Alternate sides on a miss without increasing the hit budget.
    if (!host) {
      const x = Math.floor(innerWidth * (alternate ? 0.35 : 0.65));
      host = locate(x, Math.min(136, Math.floor(innerHeight / 2))) ?? locate(x, Math.floor(innerHeight * 0.7));
      alternate = !host && !alternate;
    }
    if (!host) {
      missingSince ??= performance.now();
      floatingStatus = 'The dashboard surface was not found. Close any drawer or pop-up and try again.';
      return;
    }
    missingSince = undefined;
    const { view, source, dashboard } = host;
    floatingStatus = 'Waiting for the dashboard session to reconnect.';
    const policy = ready(true);
    if (!policy) return detach();
    const hass = source.hass;
    // Replace the whole binding even when both users have the same pet.
    // A late decode or reply must never reach the new account.
    if (binding && (binding.id !== hass.user.id || binding.connection !== hass.connection ||
        binding.policy !== policy)) {
      overlay.remove();
      overlay = binding = undefined;
    }
    if (!overlay) {
      overlay = document.createElement('taplin-view');
      binding = { id:hass.user.id, connection:hass.connection, policy };
      overlay.bindOverlay(host.layout, active, policy.pet, policy.allow, policy.look);
      overlay.setConfig({ path: viewPath, taplin: {
        placement: 'floating', conversation: 'full', assistant_picker: policy.picker, pet_catalogue: true
      } });
      document.body.append(overlay);
    }
    // The modal chat handles the keyboard. Resizing its backing surface on
    // every pan also wakes the chat's host ResizeObserver. Keep validating
    // the session and dashboard, and fit the surface again on close.
    if (!overlay.chatOpen && !positionOverlay(view) && !overlay.interacting) {
      floatingStatus = 'The dashboard has too little visible space for the pet.';
      overlay.preview = true;
      return;
    }
    overlay.lovelace = dashboard.lovelace;
    overlay.hass = hass;
    overlay.preview = false;
    if (overlay.style.visibility) {
      overlay.style.removeProperty('visibility');
      overlay.deferOverlayResume(false);
    }
    overlay.fitPaw((x,y) => controlEdge(view,x,y));
    floatingStatus = overlay.overlayStatus;
  }
  function check() {
    if (awaitingPolicy || signal.aborted) return;
    let failed = false;
    try { refresh(); } catch {
      // A host property can throw while its view is being constructed.
      // Drop all authority and retry discovery from scratch at the slow rate.
      detach();
      failed = true;
      floatingStatus = 'Taplin could not read the dashboard. It will retry when the view is open.';
    }
    // A refresh, reconnect or covering drawer can hide the native renderer
    // past the initial search. Back off without abandoning this opted-in URL.
    // Events wake the same check immediately. Never queue a second timer.
    clearTimeout(timer);
    if (signal.aborted) return;
    // A resize or discovery timer can be the only indication of a hidden
    // WebView. Hand off before stopping the last active route check.
    if (document.hidden) return waitForForeground?.();
    const slow = missingSince !== undefined && performance.now() - missingSince >= 15000;
    timer = setTimeout(check, failed || slow ? 2000 : 200);
  }
  // A synchronous session guard also runs before every assistant or preference
  // operation. The timer handles silent edits, SPA transitions and sidebar changes.
  // Permanent views have one document-level navigation controller below.
  if (!routeChanged) {
    window.addEventListener('pagehide', stop, { signal });
    document.addEventListener('visibilitychange', check, { signal });
    window.addEventListener('popstate', check, { signal });
    window.addEventListener('hashchange', check, { signal });
    window.navigation?.addEventListener('currententrychange', check, { signal });
  }
  window.addEventListener('resize', check, { signal });
  window.visualViewport?.addEventListener('resize', check, { signal });
  window.visualViewport?.addEventListener('scroll', check, { signal });
  check();
  return {
    stop, check, suspend,
    get resolvedRoute() { return aliases && binding ? route : undefined; },
    resume() { awaitingPolicy = false; check(); }
  };
}

function catalogueEntry(id) {
  // Pet 010 retains its installer and storage identity.
  return launchPets.find(pet => pet.id === (id === 'bubble' ? 'floaty' : id));
}

// A permanent entry maps one exact native path to a bundled pet ID. Reject
// malformed or duplicated entries as a group. Never use route text as a file.
function floatingViews(params) {
  const result = new Map();
  const values = params.getAll('float');
  if (values.length !== 1) return result;
  for (const spec of values[0].split(',')) {
    const match = /^(\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+):([a-z]+)$/.exec(spec);
    const entry = match && catalogueEntry(match[2]);
    if (!entry || result.has(match[1])) return new Map();
    result.set(match[1], entry);
  }
  return result;
}

function residentTag(route, id) {
  return displayTag('tapling:v1:' + route + ':' + id);
}

// SHA-256 of a short UTF-8 label. Local HTTP dashboards have no SubtleCrypto.
// Used only for matching display preferences, never for authentication.
// Cross-checked against independent SHA-256 in the installer and browser tests.
function displayTag(text) {
  const label = new TextEncoder().encode(text);
  const words = new Uint32Array(Math.ceil((label.length + 9) / 64) * 16);
  for (let i = 0; i < label.length; i++) {
    words[i >> 2] |= label[i] << (24 - i % 4 * 8);
  }
  words[label.length >> 2] |= 128 << (24 - label.length % 4 * 8);
  words[words.length - 1] = label.length * 8;
  const state = new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,
    0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);
  const constants = [
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
  ];
  const rotate = (x, n) => x >>> n | x << (32 - n);
  const w = new Uint32Array(64);
  for (let offset = 0; offset < words.length; offset += 16) {
    w.set(words.subarray(offset, offset + 16));
    for (let i = 16; i < 64; i++) {
      const x = w[i-15], y = w[i-2];
      w[i] = w[i-16] + (rotate(x,7) ^ rotate(x,18) ^ x>>>3) +
        w[i-7] + (rotate(y,17) ^ rotate(y,19) ^ y>>>10);
    }
    let [a,b,c,d,e,f,g,h] = state;
    for (let i = 0; i < 64; i++) {
      const t = h + (rotate(e,6) ^ rotate(e,11) ^ rotate(e,25)) +
        ((e & f) ^ (~e & g)) + constants[i] + w[i];
      const u = (rotate(a,2) ^ rotate(a,13) ^ rotate(a,22)) + ((a & b) ^ (a & c) ^ (b & c));
      h=g; g=f; f=e; e=(d+t)>>>0; d=c; c=b; b=a; a=(t+u)>>>0;
    }
    [a,b,c,d,e,f,g,h].forEach((x,i) => { state[i] += x; });
  }
  return Array.from(state, x => x.toString(16).padStart(8,'0')).join('');
}

// Compare a view-specific pseudonym, never a display name or raw ID in
// the resource URL. Reject the entire resident list on ambiguity.
function residentViews(params, key = 'resident') {
  const result = new Map();
  const values = params.getAll(key);
  if (values.length !== 1) return result;
  for (const spec of values[0].split(',')) {
    const match = /^(\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+):([a-f0-9]{64}):([a-z]+)(?::(all|only-[a-f0-9]{64}(?:\.[a-f0-9]{64}){0,15}))?$/.exec(spec);
    const pet = match && catalogueEntry(match[3]);
    if (!pet || (key === 'admin_pet' && match[4])) return new Map();
    const [, route, tag] = match;
    const users = result.get(route) ?? new Map();
    if (users.has(tag)) return new Map();
    const allow = match[4]?.startsWith('only-') ? assistantFilter(match[4]) : undefined;
    if (match[4]?.startsWith('only-') && !allow) return new Map();
    users.set(tag, { pet, picker: key === 'admin_pet' || match[4] ? 'all' : 'built_in', allow });
    result.set(route, users);
  }
  return result;
}

function configureOverlays() {
  const resource = new URL(import.meta.url);
  // A tab may still be running the previous module during a resource
  // switch. Its existing view owns overlays until the next full reload.
  if (resource.origin !== location.origin || !/^https?:$/.test(location.protocol) ||
      window !== window.top || customElements.get('taplin-view') !== TaplinView ||
      !(customElements.get('tapling-view')?.prototype instanceof TaplinView)) return;
  const params = resource.searchParams;
  if (params.get('sidebar') === '1') {
    try { registerTaplinIcons(); } catch { /* An incompatible host keeps its own icon registry. */ }
  }
  const floating = floatingViews(params);
  const residents = residentViews(params);
  const administrators = residentViews(params, 'admin_pet');
  const links = params.get('overlay')?.split(',') ?? [];
  if (!floating.size && !residents.size && !administrators.size) {
    floatingStatus = 'This module has no configured floating views.';
    const route = location.pathname;
    if (links.includes(route)) {
      const start = () => startOverlay(route, undefined, undefined, true);
      let trial = start();
      window.addEventListener('pageshow', event => {
        if (!event.persisted) return;
        trial?.stop();
        trial = start();
      });
    }
    return;
  }

  // A WebView may restore a dashboard with replaceState before the host
  // publishes a navigation event. Check only the address while waiting.
  const dashboards = new Set([...floating.keys(), ...residents.keys(), ...administrators.keys()].map(path => path.split('/')[1]));
  let current, running, retry, frame, paused = false;
  function cancelWake() {
    clearTimeout(retry);
    retry = undefined;
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
  }
  // The app can start hidden and become visible without a matching event.
  // Wait for rendering to resume. If the host renders in the background,
  // check visibility at most once a second without probing the dashboard.
  function waitForForeground() {
    // A resize can have made the binding visible since the last hide,
    // even when the previous foreground check is still pending.
    running?.suspend();
    if (paused && (frame !== undefined || retry !== undefined)) return;
    paused = true;
    cancelWake();
    frame = requestAnimationFrame(() => {
      frame = undefined;
      if (!document.hidden) return resume();
      retry = setTimeout(() => {
        retry = undefined;
        resume();
      }, 1000);
    });
  }
  function leave() {
    cancelWake();
    running?.stop();
    running = current = undefined;
  }
  function routeLost() {
    // The route controller already stopped itself. A hidden resize can
    // reach this point even if navigation immediately returns to the same URL.
    running = current = undefined;
    enter();
  }
  function enter() {
    if (document.hidden) return waitForForeground();
    if (paused) return;
    // The address can be unchanged even though the view was redrawn or
    // the WebView suspended its timer. Revalidate and rearm that same timer.
    // Companion can consume its entry flag without changing tabs.
    const address = companionEntryAddress() ? location.origin + location.pathname : location.href;
    if (running && current === address) return running.check();
    leave();
    const route = location.pathname;
    const link = links.includes(route);
    const aliases = viewAliases(route, floating, residents, administrators);
    if (floating.has(route) || residents.has(route) || administrators.has(route) || link || aliases) {
      running = startOverlay(route, floating.get(route), residents.get(route), link, routeLost,
        administrators.get(route), aliases, waitForForeground);
      if (running) current = address;
    } else if (dashboards.has(route.split('/')[1])) {
      floatingStatus = 'This dashboard tab is outside the configured floating views.';
    }
    // A restored address can arrive silently minutes after startup. Only
    // compare the address here. No host or storage reads outside an opt-in.
    if (!running) retry = setTimeout(enter, dashboards.has(route.split('/')[1]) ? 1500 : 3000);
  }
  function resume() {
    if (document.hidden) return waitForForeground();
    cancelWake();
    paused = false;
    enter();
  }
  window.addEventListener('pagehide', event => {
    paused = true;
    leave();
    // A cached page can freeze before its visibility flag changes. Its
    // first frame after restoration may be the only foreground signal.
    if (document.hidden || event.persisted) waitForForeground();
  });
  document.addEventListener('visibilitychange', resume);
  // Companion does not always emit pageshow or a matching visibility event.
  // A wake signal only requests a fresh check. It never grants access.
  for (const event of ['pageshow','focus','location-changed','connection-status','popstate','hashchange']) {
    window.addEventListener(event, resume);
  }
  document.addEventListener('resume', resume);
  document.addEventListener('pointerdown', () => { if (paused) resume(); }, { passive:true, capture:true });
  window.navigation?.addEventListener('currententrychange', resume);
  resume();
}
configureOverlays();
