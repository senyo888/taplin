// Link-only overlays and explicitly configured floating views are separate opt-ins.
// No dashboard configuration writes, added cards, host style changes or history patch.
// Companion can retain its sign-in flag on the first dashboard after launch.
// Recognise only the single flag alongside a host bridge. Never call the bridge
// or use it for access. The live HA session and configured rule still decide.
function companionEntryAddress() {
  // location.hash alone cannot distinguish a bare trailing #.
  if (location.search !== '?external_auth=1' || location.href.includes('#')) return false;
  try {
    return typeof window.webkit?.messageHandlers?.getExternalAuth?.postMessage === 'function' ||
      typeof window.externalApp?.getExternalAuth === 'function' ||
      typeof window.externalAppV2?.postMessage === 'function';
  } catch { return false; }
}

// Permission and preference keys always refer to a canonical dashboard and
// tab. Never copy a rule to another dashboard or infer identity from a title.
function sameViewAddress(dashboard, index, path, address = location.pathname, card = false) {
  return (dashboard?.current_view === undefined || dashboard.current_view === index) &&
    matchesViewPath(dashboard, index, path, address, card);
}

function matchesViewPath(dashboard, index, path, address, card = false) {
  const views = dashboard?.config?.views;
  if (!setupPath(dashboard?.urlPath) || !setupPath(path) || !Array.isArray(views) ||
      !Number.isInteger(index) || index < 0 || !views[index] || views[index].subview) return false;
  const pathOf = (view, i) => view?.path ?? (card && view ? String(i) : undefined);
  if (pathOf(views[index],index) !== path ||
      views.some((view,i) => i !== index && pathOf(view,i) === path)) return false;
  const base = '/' + dashboard.urlPath;
  if (address === base || address === base + '/') return index === 0;
  if (address === base + '/' + path || address === base + '/' + path + '/') return true;
  // A literal path of "1" takes priority over a shortcut to the second tab.
  if (address !== base + '/' + index && address !== base + '/' + index + '/') return false;
  return !views.some((view,i) => i !== index && view?.path === String(index));
}

// Check contradictions even after the cached index catches up or disappears.
function nativeRouteAgrees(host, dashboard, index) {
  if (host?.localName !== 'hui-root') return true;
  if (host._curView !== undefined && host._curView !== index) return false;
  const route = host.route?.path;
  const suffix = location.pathname.slice(('/' + dashboard.urlPath).length);
  return route === undefined || route === suffix ||
    (index === 0 && ['', '/'].includes(suffix) && ['', '/'].includes(route));
}

// A layout swap can park the former renderer next to its replacement.
// A second renderer remains ambiguous until it is explicitly retired.
function liveRenderers(nodes) {
  return Array.from(nodes).filter(node => !(node.hidden && getComputedStyle(node).display === 'none'));
}

// A native shortcut can leave lovelace.current_view on the tab we left.
// Require positive evidence from the same native root on every use, including
// Send. Older hosts without both signals keep the strict mismatch behaviour.
function floatingViewConfirmed(dashboard, view, layout, trial) {
  const root = view.getRootNode();
  const host = root.host;
  const current = dashboard.current_view;
  if (host?.localName !== 'hui-root') return current === view.index;
  if (!nativeRouteAgrees(host,dashboard,view.index)) return false;
  const stale = current !== undefined && current !== view.index;
  if (stale && (trial || !Number.isInteger(current) || current < 0 || !dashboard.config.views[current] ||
      host._curView === undefined || host.route?.path === undefined)) return false;
  if (current !== view.index && host.lovelace !== dashboard) return false;
  if (root.querySelectorAll('hui-view').length !== 1) return false;
  const layouts = [view, view.shadowRoot].filter(Boolean).flatMap(parent =>
    liveRenderers(parent.children).filter(node => /^hui-.*-view$/.test(node.localName)));
  return layouts.length === 1 && layouts[0] === layout;
}

function matchesRenderer(tab, layout) {
  if (!tab || tab.panel || tab.subview) return false;
  if (tab.type === undefined) return ['hui-sections-view','hui-masonry-view'].includes(layout.localName);
  return ['panel','sections','masonry'].includes(tab.type) && layout.localName === 'hui-' + tab.type + '-view';
}

// Consider aliases only inside a dashboard with permanent assignments.
// A trial link, unrelated path or unrecognised query never starts discovery.
function viewAliases(address, group, residents, admins) {
  const match = /^\/([\w-]+)(?:\/([\w-]+))?\/?$/.exec(address);
  if (!match || location.href.includes('#') || (location.search && !companionEntryAddress())) return;
  const prefix = '/' + match[1] + '/';
  const configured = route => group.has(route) || residents.has(route) || admins.has(route);
  if (configured(address)) return;
  if (match[2] && !/^(0|[1-9]\d*)$/.test(match[2])) {
    if (!address.endsWith('/') || !configured(prefix + match[2])) return;
  } else if (![group,residents,admins].some(map => Array.from(map.keys()).some(key => key.startsWith(prefix)))) return;
  return (dashboard, index) => {
    const path = dashboard?.config?.views?.[index]?.path;
    // The floating controller checks the live renderer and index separately.
    if (dashboard?.urlPath !== match[1] || !matchesViewPath(dashboard,index,path,address)) return;
    const route = prefix + path;
    if (configured(route)) return {route, path, pet:group.get(route), residents:residents.get(route), admins:admins.get(route)};
  };
}

// During a dashboard change a cached view can disagree with its enclosing
// root even if both have the same login and tab number.
function consistentView(first, other, index) {
  if (first === other) return true;
  if (!first || !other || first.urlPath !== other.urlPath || first.editMode !== other.editMode) return false;
  const left = first.config?.views?.[index], right = other.config?.views?.[index];
  return !!left && !!right && left.path === right.path && left.type === right.type &&
    (right.type !== 'panel' || (nativePanel(right) && !containsTaplinCard(right.cards))) &&
    !!left.subview === !!right.subview && !!left.panel === !!right.panel &&
    (other.current_view === undefined || other.current_view === index) &&
    sameViewAddress(other,index,right.path ?? String(index),location.pathname,true);
}

// A retained dashboard can lag behind the app when switching accounts.
let observedApp = false;
function sameAppSession(context) {
  const app = document.querySelector('home-assistant');
  if (!app) return !observedApp;
  observedApp = true;
  const hass = app.hass;
  return hass?.connected === true && hass.connection === context.connection &&
    hass.connection?.connected !== false && hass.user?.is_active !== false &&
    hass.user?.id === context.id && hass.user.is_admin === context.admin && hass.user.is_owner === context.owner;
}

// Dedicated views do not have the floating controller's host checks.
function dedicatedViewAddress(element, dashboard, base, bound) {
  const {path} = bound;
  const sameOptions = tab => {
    if (!taplinViewType(tab?.type)) return false;
    const live = viewOptions(tab);
    return live && Object.keys(live).every(key => live[key] === bound[key]);
  };
  if (dashboard?.urlPath !== undefined && base !== '/' + dashboard.urlPath + '/') return false;
  const exact = location.pathname === base + path;
  const parent = element.closest('hui-view') ?? element.getRootNode().host;
  const view = parent?.localName === 'hui-view' ? parent : undefined;
  const root = view?.getRootNode()?.host;
  // A legacy renderer may supply only editMode. Limit it to an exact
  // address, and still enforce the current root's policy when available.
  if (!dashboard?.config?.views) {
    if (!exact) return false;
    if (root?.localName !== 'hui-root' || !root.lovelace?.config?.views) return true;
    dashboard = root.lovelace;
    if (dashboard.editMode !== false || base !== '/' + dashboard.urlPath + '/') return false;
  }
  if (!Array.isArray(dashboard.config.views)) return false;
  if (dashboard.current_view === undefined && !view) {
    const matches = dashboard.config.views.filter(tab => tab?.path === path);
    return exact && matches.length === 1 && sameOptions(matches[0]);
  }
  if (dashboard.current_view === undefined) {
    const root = view?.getRootNode();
    if (root?.host?.localName !== 'hui-root' || root.host.lovelace !== dashboard ||
        root.querySelectorAll('hui-view').length !== 1) return false;
  }
  const index = view ? view.index : dashboard.current_view;
  if (root?.localName === 'hui-root' && (!nativeRouteAgrees(root,dashboard,index) ||
      !consistentView(dashboard,root.lovelace,index) ||
      !sameOptions(root.lovelace.config?.views?.[index]))) return false;
  const tab = dashboard.config.views[index];
  if (dashboard.current_view !== undefined && dashboard.current_view !== index) return false;
  if (tab?.path !== path || !sameOptions(tab)) return false;
  if (exact) return dashboard.config.views.filter(v => v?.path === path).length === 1;
  return sameViewAddress(dashboard,index,path);
}
