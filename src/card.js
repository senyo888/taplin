// A standalone card is an explicit opt-in for everyone who can see that card.
const taplinGrid = Object.freeze({ columns:12, min_columns:5, rows:3, min_rows:3 });
// No discovery outside its parent view and no live launcher in an editor preview.
function cardDefaults(config) {
  const { pet = 'sprout', movement = 'wander', size = null, height = 180 } = config;
  if (!launchPets.some(entry => setupPet(entry) === pet) || !Object.hasOwn(setupMotions, movement) ||
      (size !== null && !setupSize(size)) || !Number.isInteger(height) || height < 120 || height > 480) {
    throw new Error('Check the Taplin pet, movement, size and height.');
  }
  return { pet, movement, size, height };
}

// These are display rules in this card's HA config, never floating assignments.
// Scope each match to the saved view. A copy elsewhere cannot grant an AI.
function cardRules(rules) {
  if (rules === undefined) return {};
  if (!rules || typeof rules !== 'object' || Array.isArray(rules) ||
      Object.entries(rules).some(([key,value]) => !/^[a-f0-9]{64}$/.test(key) || !assistantFilter(value))) {
    throw new Error('Check the resident assistant choices in this card.');
  }
  return { ...rules };
}

function cardPolicy(rules, route, user) {
  if (user.is_admin === true) return { picker:'all' };
  if (user.is_admin === false && user.is_owner === false && /^[a-f0-9]{32}$/.test(user.id)) {
    const access = rules[residentTag(route,user.id)];
    if (access) return { picker:'all', allow:assistantFilter(access) };
  }
  return { picker:'built_in' };
}

async function cardAudience(read) {
  const urlPath = location.pathname.split('/')[1];
  const dashboard = setupDashboards(await read('lovelace/dashboards/list')).find(d => d.path === urlPath);
  if (!dashboard || dashboard.restricted) return;
  const config = await read('lovelace/config',{url_path:urlPath,force:true});
  const matches = config.views.filter((v,i) => [undefined,'sections','masonry'].includes(v?.type) &&
    !v?.panel && matchesViewPath({urlPath,config},i,v?.path ?? String(i),location.pathname,true));
  if (matches.length !== 1) return;
  const view = matches[0];
  const route = '/' + urlPath + '/' + (view.path ?? config.views.indexOf(view));
  const residents = setupAccounts(await read('config/auth/list'),view.visible,false,route)
    .filter(u => !u.admin && u.id).map(({name,label}) => ({name,label}));
  const assistants = residents.length ? assistantChoices(await read('assist_pipeline/pipeline/list'),'all') : [];
  return {route,residents,assistants};
}

class TaplinCardEditor extends HTMLElement {
  #root = this.attachShadow({ mode:'open' });
  #config;
  #preview;
  #hass;
  #admin;
  #watch;
  #session() {
    const {user,connection,connected} = this.#hass ?? {};
    if (!this.isConnected || document.hidden || !connection || connected !== true ||
        user?.is_admin !== true || user.is_active === false || !validSelection(user.id)) return;
    const session = {id:user.id,owner:user.is_owner,connection,path:location.pathname,
      app:document.querySelector('home-assistant')};
    if (currentSettingsAdmin(session)) return session;
  }
  #current() {
    const a = this.#admin, b = this.#session();
    return a && b && a.app === b.app && a.id === b.id && a.owner === b.owner &&
      a.path === b.path && a.connection === b.connection;
  }
  #syncAdmin() {
    if (this.isConnected && this.#config && (this.#admin ? !this.#current() : this.#session())) this.#render();
  }
  set hass(value) {
    this.#hass = value;
    this.#syncAdmin();
    this.style.setProperty('--taplin-scheme', value?.themes?.darkMode ? 'dark' : 'light');
  }
  connectedCallback() {
    if (this.#config) this.#render();
    // Home Assistant can replace its root session before updating an open editor.
    // Only compare local identities. Never poll the server for a roster.
    this.#watch = setInterval(() => this.#syncAdmin(),300);
  }
  disconnectedCallback() {
    clearInterval(this.#watch);
    this.#preview?.abort();
    this.#admin = this.#hass = undefined;
    this.#root.replaceChildren();
  }
  setConfig(config) {
    try {
      cardDefaults(config);
      const rules = cardRules(config.resident_assistants);
      if (JSON.stringify(config) === JSON.stringify(this.#config)) return;
      this.#config = { ...config };
      if (config.resident_assistants) this.#config.resident_assistants = rules;
    } catch (error) {
      this.#preview?.abort();
      this.#admin = this.#config = undefined;
      this.#root.replaceChildren();
      throw error;
    }
    if (this.isConnected) this.#render();
  }
  #residentEditor(changed, signal) {
    this.#admin = this.#session();
    if (!this.#admin) return;
    const button = this.#root.querySelector('.load');
    const panel = this.#root.querySelector('.residents');
    const status = this.#root.querySelector('[role=status]');
    const reset = this.#root.querySelector('.reset');
    const confirm = this.#root.querySelector('.confirm');
    button.hidden = false;
    const current = () => !signal.aborted && this.#current();
    const refresh = () => this.#syncAdmin();
    for (const event of ['location-changed','popstate']) window.addEventListener(event,refresh,{signal});
    document.addEventListener('visibilitychange',refresh,{signal});
    let attempt = 0;
    const count = () => Object.keys(this.#config.resident_assistants ?? {}).length;
    reset.hidden = !count();
    const save = rules => {
      if (Object.keys(rules).length) this.#config.resident_assistants = rules;
      else delete this.#config.resident_assistants;
      reset.hidden = !count();
      changed();
      status.textContent = 'Applied to the editor. Save the card to keep your changes.';
    };
    // A lost or disabled account must remain revocable even when lookups fail.
    reset.onclick = event => {
      if (!event.isTrusted || reset.disabled || !current()) return;
      button.disabled = reset.disabled = true;
      confirm.hidden = false;
      panel.hidden = true;
      confirm.querySelector('button').focus({preventScroll:true});
    };
    confirm.onclick = event => {
      if (!event.isTrusted || !current() || confirm.hidden || event.target.tagName !== 'BUTTON') return;
      confirm.hidden = true;
      panel.hidden = button.disabled = reset.disabled = false;
      if (event.target.className === 'remove') {
        attempt++;
        panel.replaceChildren();
        save({});
      }
      button.focus({preventScroll:true});
    };
    button.onclick = async event => {
      if (!event.isTrusted || button.disabled || !current()) return;
      const id = ++attempt;
      const active = () => id === attempt && current();
      const read = async (type, data = {}) => {
        if (!active()) throw new Error('Editor changed');
        const result = await this.#hass.callWS({ type, ...data });
        if (!active()) throw new Error('Editor changed');
        return result;
      };
      button.disabled = reset.disabled = true;
      panel.replaceChildren();
      status.textContent = 'Checking this tab and its residents…';
      const fail = () => {
        if (!active()) return;
        attempt++;
        button.disabled = reset.disabled = false;
        status.textContent = 'Could not check this tab. Save the view first, then try again.';
      };
      const timer = setTimeout(fail,15000);
      signal.addEventListener('abort',() => clearTimeout(timer),{once:true});
      try {
        const options = await cardAudience(read);
        if (!active()) return;
        if (!options) return fail();
        const {route, residents, assistants} = options;
        if (!residents.length) {
          status.textContent = 'No eligible residents on this shared tab.';
          return;
        }
        const unlisted = count() - residents.filter(u => this.#config.resident_assistants?.[u.label]).length;
        if (unlisted) {
          const note = document.createElement('p');
          note.textContent = unlisted + ' saved choices do not match this tab or its residents. Reset all to remove them.';
          panel.append(note);
        }
        const person = setupSelect(panel,'Resident on ' + route,'resident',
          [['','Choose a resident'], ...residents.map(u => [u.label,u.name])],'');
        const fields = document.createElement('div');
        fields.className = 'residents';
        panel.append(fields);
        const hint = 'Changes apply to this card only. Save the card to finish.';
        status.textContent = hint;
        const lock = pending => { person.disabled = button.disabled = reset.disabled = pending; };
        const finish = () => {
          fields.replaceChildren();
          lock(false);
          person.value = '';
          person.focus({preventScroll:true});
        };
        person.onchange = () => {
          const key = person.value;
          if (!active() || person.disabled) return;
          fields.replaceChildren();
          if (!key || !residents.some(u => u.label === key)) return;
          const prior = this.#config.resident_assistants?.[key] ?? '';
          const apply = document.createElement('button');
          const discard = document.createElement('button');
          apply.type = discard.type = 'button';
          apply.textContent = 'Apply to card';
          discard.textContent = 'Discard changes';
          discard.onclick = () => { finish(); status.textContent = hint; };
          assistantFields(fields,assistants,prior,(access,valid) => {
            const pending = access !== prior;
            lock(pending);
            status.textContent = pending ? 'Apply these choices before saving the card, or discard them.' : hint;
            discard.hidden = !pending;
            apply.disabled = !valid || !pending;
            apply.onclick = e => {
              if (!e.isTrusted || !active() || !apply.isConnected || person.value !== key || apply.disabled || !valid) return;
              const rules = cardRules(this.#config.resident_assistants);
              if (access) rules[key] = access;
              else delete rules[key];
              finish();
              save(rules);
            };
          });
          fields.append(apply,discard);
        };
        person.focus({preventScroll:true});
      } catch { fail(); }
      finally {
        clearTimeout(timer);
        if (active()) button.disabled = reset.disabled = false;
      }
    };
  }
  #render() {
    this.#preview?.abort();
    this.#preview = new AbortController();
    const defaults = cardDefaults(this.#config);
    // HA owns grid sizing. Reading only this editor's enclosing section signal
    // avoids guessing from viewport width or a stale grid_options field.
    const host = this.getRootNode().host;
    const section = host?.localName === 'hui-card-element-editor' && Boolean(host.sectionConfig);
    const changed = () => {
      const config = { ...this.#config, ...defaults };
      if (!config.size) delete config.size;
      if (section && !Object.hasOwn(this.#config,'height')) delete config.height;
      this.#config = config;
      this.dispatchEvent(new CustomEvent('config-changed', { detail:{ config:{ ...config } }, bubbles:true, composed:true }));
    };
    this.#root.innerHTML = `<style>${panelStyles.replaceAll(':host > dialog',':host')}
      ${companionStyles}
      :host { display:grid; gap:14px; font:1rem/1.4 system-ui,sans-serif; color:var(--ink); background:var(--paper); border-radius:16px; padding:14px }
      .residents { display:grid; gap:10px; overflow-wrap:anywhere }
      .residents:empty, [role=status]:empty { display:none }
      input[type=range] { width:100%; accent-color:var(--accent); margin:0; height:44px }
    </style><h2>Taplin card</h2><section></section>
      <div class="grid-size" hidden><h3>Card size</h3><p></p></div>
      <label>Masonry height <output></output><input aria-label="Masonry height" type="range" min="120" max="480"></label>
      <p>Saved choices take priority. Tap the lower-left light for settings. Administrators can choose any eligible assistant. Residents start with built-in Assist.</p>
      <button type="button" class="load" hidden>Resident assistants</button>
      <p role="status"></p><div class="residents"></div>
      <button type="button" class="reset" hidden>Reset resident assistants</button>
      <div class="confirm" hidden>
        <p>Return all residents on this card to built-in Assist? This also removes choices for unavailable residents and other tabs. Save the card to finish.</p>
        <button type="button">Cancel</button> <button type="button" class="remove">Reset all</button>
      </div>`;
    this.#residentEditor(changed,this.#preview.signal);
    companionFields(this.#root.querySelector('section'), defaults, this.#preview.signal, changed);
    const slider = this.#root.querySelector('input[type=range]');
    if (section) {
      slider.parentElement.hidden = true;
      const hint = this.#root.querySelector('.grid-size');
      hint.hidden = false;
      const grid = this.#config.grid_options;
      const columns = grid?.columns ?? taplinGrid.columns;
      const rows = grid?.rows ?? taplinGrid.rows;
      hint.querySelector('p').textContent = 'Use Layout to resize the card. ' +
        (columns === 'full' ? 'Full width' : columns + ' columns') + ' · ' +
        (rows === 'auto' ? 'Automatic height' : rows + ' rows');
      return;
    }
    slider.value = String(defaults.height);
    const update = () => {
      const text = slider.value + ' px';
      this.#root.querySelector('output').value = text;
      slider.setAttribute('aria-valuetext', text);
    };
    update();
    slider.oninput = update;
    slider.onchange = () => { defaults.height = slider.valueAsNumber; changed(); };
  }
}

class TaplinCard extends HTMLElement {
  #defaults;
  #rules;
  #view;
  #hass;
  #timer;
  #route;
  #rebind = false;
  #paused = false;
  #editing = false;
  #root = this.attachShadow({ mode:'open' });
  static getConfigElement() { return document.createElement('taplin-card-editor'); }
  static getStubConfig() { return cardDefaults({}); }
  getCardSize() { return Math.ceil((this.#defaults?.height ?? 180) / 50); }
  getGridOptions() { return { ...taplinGrid }; }
  set preview(value) { this.#paused = value !== false; this.#sync(); }
  set editMode(value) { this.#editing = value !== false; this.#sync(); }
  setConfig(config) {
    this.#clear();
    this.#defaults = undefined;
    this.#rules = cardRules(config.resident_assistants);
    this.#defaults = cardDefaults(config);
    this.#root.innerHTML = `<style>:host { display:block; height:100%; min-height:120px }
      .stage { height:100%; min-height:120px }
      p { display:grid; place-content:center; margin:0; text-align:center; box-sizing:border-box;
        border:1px solid var(--divider-color,GrayText); border-radius:20px; height:100%; padding:12px }
      p[hidden] { display:none }</style><div class="stage"><p></p></div>`;
    this.style.setProperty('--taplin-height',this.#defaults.height+'px');
    this.#sync();
  }
  set hass(value) { this.#rebind = false; this.#hass = value; this.#sync(); }
  connectedCallback() {
    // Save → Done can reinsert the same hui-card without calling our setter.
    // Read a fresh host binding only when the wrapper and running app agree.
    const wrapper = this.parentElement;
    if (this.#rebind && wrapper?.localName === 'hui-card') {
      const current = wrapper.hass;
      if (current && current === document.querySelector('home-assistant')?.hass) this.#hass = current;
    }
    this.#rebind = false;
    this.#sync();
    this.#timer = setInterval(() => this.#sync(), 500);
  }
  disconnectedCallback() {
    clearInterval(this.#timer);
    this.#clear();
    this.#rebind = Boolean(this.#hass);
    this.#hass = undefined;
  }
  #clear() { this.#view?.remove(); this.#view = undefined; }
  #host() {
    if (!this.getClientRects().length || this.checkVisibility?.({ visibilityProperty:true, opacityProperty:true }) === false ||
        getComputedStyle(this).visibility !== 'visible') return;
    const hass = this.#hass;
    if (this.#editing || this.#paused || !hass?.connected || !hass.user ||
        hass.user.is_active === false || !hass.connection || hass.connection.connected === false) return;
    let view, layout, dashboard;
    for (let node = this; node; node = node.assignedSlot || node.parentElement || node.getRootNode().host) {
      if (node.inert || node.hidden || node.getAttribute('aria-hidden') === 'true') return;
      if (['hui-masonry-view','hui-sections-view'].includes(node.localName)) layout = node;
      if (layout && node.localName === 'hui-view') view = node;
      if (!view || !['hui-view','hui-root','ha-panel-lovelace'].includes(node.localName)) continue;
      if ('hass' in node && (node.hass?.connected !== true || node.hass.connection !== hass.connection ||
          node.hass.user?.id !== hass.user.id || node.hass.user?.is_admin !== hass.user.is_admin ||
          node.hass.user?.is_owner !== hass.user.is_owner || node.hass.user?.is_active === false)) return;
      if (dashboard && 'lovelace' in node && !consistentView(dashboard,node.lovelace,view.index)) return;
      dashboard ??= node.lovelace;
      if (node.localName === 'ha-panel-lovelace') break;
    }
    if (!view || view.editMode || view.preview || dashboard?.editMode !== false ||
        !Number.isInteger(view.index) || !setupPath(dashboard.urlPath)) return;
    if (dashboard.current_view === undefined) {
      const root = view.getRootNode();
      if (root.host?.localName !== 'hui-root' || root.host.lovelace !== dashboard ||
          root.querySelectorAll('hui-view').length !== 1) return;
    } else if (view.index !== dashboard.current_view) return;
    const active = dashboard.config?.views?.[view.index];
    const path = active?.path ?? String(view.index);
    if (!active || !setupPath(path) || !matchesRenderer(active,layout) ||
        !nativeRouteAgrees(view.getRootNode().host,dashboard,view.index) ||
        !sameViewAddress(dashboard,view.index,path,location.pathname,true)) return;
    return { dashboard, path };
  }
  #inSection() {
    // Editing and preview deliberately have no live session. Still honour
    // the grid when pausing a card copied from a taller Masonry slot.
    for (let node = this; node; node = node.assignedSlot || node.parentElement || node.getRootNode().host) {
      if (node.localName === 'hui-sections-view') return true;
      if (node.localName === 'hui-view') break;
    }
    return false;
  }
  #sync() {
    if (!this.isConnected || !this.#defaults) return;
    const state = this.#host();
    const stage = this.#root.querySelector('.stage');
    const note = stage.querySelector('p');
    stage.style.height = this.#inSection() ? '100%' : 'var(--taplin-height)';
    if (!state) {
      this.#clear();
      note.hidden = false;
      note.textContent = 'Taplin · ' + catalogueEntry(this.#defaults.pet).name + ' · Paused until the dashboard is active';
      return;
    }
    const { id, is_admin:admin, is_owner:owner } = this.#hass.user;
    const route = '/' + state.dashboard.urlPath + '/' + state.path;
    const identity = JSON.stringify([location.pathname,route,id,admin,owner]);
    if (this.#route !== identity) this.#clear();
    this.#route = identity;
    note.hidden = true;
    if (!this.#view) {
      const view = this.#view = document.createElement('taplin-view');
      const policy = cardPolicy(this.#rules, route, this.#hass.user);
      view.bindCard(context => this.#host()?.path === state.path && context.id === id && context.admin === admin &&
        context.owner === owner && context.connection === this.#hass.connection && id === this.#hass.user.id &&
        admin === this.#hass.user.is_admin && owner === this.#hass.user.is_owner, this.#defaults, policy.allow);
      view.setConfig({ path:state.path, taplin:{ placement:'card', pet_catalogue:true, conversation:'full', assistant_picker:policy.picker } });
      stage.append(view);
    }
    this.#view.lovelace = state.dashboard;
    this.#view.hass = this.#hass;
  }
}

if (customElements.get('taplin-view') === TaplinView && !customElements.get('taplin-card') &&
    !customElements.get('taplin-card-editor')) {
  customElements.define('taplin-card-editor', TaplinCardEditor);
  customElements.define('taplin-card', TaplinCard);
  const cards = window.customCards ??= [];
  if (Array.isArray(cards) && Object.isExtensible(cards) && !cards.some(row => row?.type === 'taplin-card')) {
    cards.push({ type:'taplin-card', name:'Taplin', description:'An animated companion for text Assist. Use the light to open settings.', preview:false });
  }
}
