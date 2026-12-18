// A visitor is one account-local slot. Only the views which explicitly host
// this generation use it. Their regular adoptions remain intact underneath.
class VisitingFriend {
  #meta;
  #infoKey;
  #account;
  #artKey;
  #scope;
  #session;
  #invalidate;
  #channel;
  #damaged = false;
  get damaged() { return this.#damaged; }
  // A pulse carries no identity or pet data. It can only request a scoped
  // reread. A hidden or editing view reconciles on its next active mount.
  watch(signal, refresh) {
    const notify = () => { if (!document.hidden) refresh(); };
    try {
      const channel = this.#channel = new BroadcastChannel('taplin:visit:1');
      channel.onmessage = notify;
      signal.addEventListener('abort', () => channel.close(), {once:true});
    } catch { /* Check on return even in browsers without channels. */ }
    document.addEventListener('visibilitychange', notify, {signal});
    window.addEventListener('pageshow', notify, {signal});
  }
  async changed(signal, blocked) {
    this.#session();
    const initial = this.#meta;
    const exists = await preferenceStoreExists(signal);
    const info = exists && await withStore(signal, false, store => { this.#session(); return store.get(this.#infoKey); });
    signal.throwIfAborted();
    this.#session();
    if (initial !== this.#meta) return false;
    if (blocked()) return true;
    const current = info.result;
    let valid = false;
    try { valid = VisitingFriend.#valid(current,this.#account); } catch { /* Treat as damaged. */ }
    const incoming = valid && current.views.includes(this.#scope);
    if (this.here || incoming) return this.here !== incoming || current.token !== initial.token;
    // A visit elsewhere updates the invitation tile only. Keep a temporary
    // local pet (and its motion) untouched on this view.
    this.#meta = valid ? current : undefined;
    this.#damaged = current !== undefined && !valid;
    return false;
  }
  constructor(key, session, invalidate) {
    this.#invalidate = invalidate;
    this.#scope = key;
    this.#session = session;
    const [, account] = JSON.parse(key);
    this.#account = account;
    this.#infoKey = VisitingFriend.#headerKey(account);
    this.#artKey = JSON.stringify(['taplin:friend-art:1', account]);
  }
  get name() { return this.#meta?.name; }
  // Only a verified invitation records the edition. Never infer an edition
  // from a local import's display name.
  get seasonal() { return this.#meta?.edition === pocketSanta.integrity; }
  get here() { return this.#meta?.views.includes(this.#scope) ?? false; }

  static #headerKey(account) { return JSON.stringify(['taplin:friend:1', account]); }

  // Only the signed-in administrator's local header. Never load a guest
  // sheet, inspect other accounts or turn a visit into a shared rule.
  static async overview(session, signal) {
    const account = session().id;
    if (!await preferenceStoreExists(signal)) return;
    signal.throwIfAborted();
    if (session().id !== account) return;
    const info = await withStore(signal, false, store => {
      // Opening IndexedDB yields to the host. Recheck at the actual read.
      signal.throwIfAborted();
      if (session().id !== account) throw new Error('Account changed');
      return store.get(VisitingFriend.#headerKey(account));
    });
    signal.throwIfAborted();
    if (session().id !== account || info.result === undefined) return;
    if (!VisitingFriend.#valid(info.result,account)) throw new Error('Invalid visit');
    const { name, views } = info.result;
    return { name, count:views.length, hosts(route) {
      const [,dashboard,tab] = route.split('/');
      return views.includes(JSON.stringify(['ha',account,'/'+dashboard+'/',tab]));
    }};
  }

  static #valid(meta, account) {
    return typeof meta?.token === 'string' && /^[a-f0-9]{32}$/.test(meta.token) &&
      Array.isArray(meta.views) && meta.views.length <= 256 &&
      new Set(meta.views).size === meta.views.length &&
      meta.views.every(v => {
        if (typeof v !== 'string' || v.length > 512) return false;
        const key = JSON.parse(v);
        return Array.isArray(key) && key[0] === 'ha' && key[1] === account &&
          typeof key[2] === 'string' && /^\/[\w-]+\/$/.test(key[2]) && setupPath(key[3]) &&
          (key.length === 4 || (key.length === 5 && key[4] === 'card')) && JSON.stringify(key) === v;
      }) && (meta.edition === undefined || meta.edition === pocketSanta.integrity) &&
      typeof meta.name === 'string' && meta.name.length <= 128 && checkedPetName(meta.name) === meta.name;
  }

  // Choose one artwork in the same transaction as the header. If reading
  // that guest fails, take a fresh snapshot, bypassing only that generation.
  // The verified header still lets the user end the visit.
  async restore(signal, exists) {
    let attempted, reading;
    const snapshot = async skip => {
      signal.throwIfAborted();
      this.#session();
      let meta, art, damaged = false;
      if (exists) await withStore(signal, false, store => {
        this.#session();
        const info = store.get(this.#infoKey);
        info.onsuccess = () => {
          try {
            if (VisitingFriend.#valid(info.result,this.#account)) meta = info.result;
          } catch { /* Invalid names are rejected by the normal validator. */ }
          // A host switch can occur between the two IndexedDB callbacks.
          try { this.#session(); } catch {
            if (!signal.aborted) store.transaction.abort();
            return;
          }
          damaged = info.result !== undefined && !meta;
          if (meta?.views.includes(this.#scope) && meta.token !== skip) {
            attempted = meta.token;
            reading = true;
            art = store.get(this.#artKey);
          } else art = store.get(this.#scope);
        };
      });
      reading = false;
      signal.throwIfAborted();
      this.#session();
      this.#meta = meta;
      this.#damaged = damaged;
      if (this.here && meta.token !== skip) return {visitor:this.#decode(art.result)};
      return {regular:art?.result, fallback:this.here};
    };
    try {
      return await snapshot();
    } catch (error) {
      if (!attempted || signal.aborted) throw error;
      // A transient transaction abort does not mean the image is corrupt.
      // Retry once before falling back. Never retry a rejected decode.
      if (reading) {
        try { return await snapshot(); } catch { signal.throwIfAborted(); }
      }
      return snapshot(attempted);
    }
  }
  #decode(record) {
    if (!this.#meta || record?.token !== this.#meta.token || record.name !== this.name ||
        record.version !== 2 || record.edition !== this.#meta.edition ||
        (this.seasonal && record.name !== pocketSanta.name)) throw new Error('Visitor unavailable');
    return restoredPet(record);
  }
  async read(signal) {
    this.#session();
    const result = await withStore(signal, false, store => { this.#session(); return store.get(this.#artKey); });
    signal.throwIfAborted();
    this.#session();
    return this.#decode(result.result);
  }

  // A concurrent replacement invalidates any older confirmation. Changes to
  // other views on the same generation are merged inside the transaction.
  #update(store, operation, art) {
    this.#session();
    const info = store.get(this.#infoKey);
    const result = {};
    info.onsuccess = () => {
      try {
        this.#session();
        const current = info.result;
        if (this.#damaged && operation === 'leave') {
          let valid = false;
          try { valid = VisitingFriend.#valid(current,this.#account); } catch { /* Still unreadable. */ }
          if (valid || current === undefined) throw new Error();
          store.delete(this.#artKey);
          store.delete(this.#infoKey);
          return;
        }
        if (operation === 'regular' && !this.here) {
          if (current?.views?.includes?.(this.#scope)) throw new Error();
          return;
        }
        if (current !== undefined && (!VisitingFriend.#valid(current,this.#account) || current.token !== this.#meta?.token)) throw new Error();
        if (!current && this.#meta) throw new Error();
        if (Boolean(current?.views.includes(this.#scope)) !== this.here) throw new Error();
        if (operation === 'leave') {
          store.delete(this.#artKey);
          store.delete(this.#infoKey);
          return;
        }
        if (operation === 'invite') {
          store.put(art, this.#artKey);
          result.meta = {token:art.token, name:art.name, views:[this.#scope]};
          if (art.edition) result.meta.edition = art.edition;
        } else {
          const views = current.views.filter(v => v !== this.#scope);
          if (operation === 'host') {
            if (views.length >= 256) throw new Error();
            views.push(this.#scope);
          }
          result.meta = {token:current.token, name:current.name, views};
          if (current.edition) result.meta.edition = current.edition;
        }
        if (!VisitingFriend.#valid(result.meta,this.#account)) throw new Error();
        store.put(result.meta, this.#infoKey);
      } catch {
        // A disconnect during the session check may already have cancelled
        // this same transaction through the picker signal.
        try { store.transaction.abort(); } catch (error) {
          if (error.name !== 'InvalidStateError') throw error;
        }
      }
    };
    return result;
  }
  standDown(store) {
    return this.#update(store, 'regular');
  }
  commit(result, signal) {
    if (!result || (!Object.hasOwn(result,'meta') && !result.removed)) return;
    // A cancelled picker may belong to an earlier mount. The commit is
    // real but its callback must never overwrite a newer in-memory choice.
    if (!signal.aborted) {
      this.#meta = result.meta;
      this.#damaged = false;
    }
    try {
      if (signal.aborted) {
        const pulse = new BroadcastChannel('taplin:visit:1');
        try { pulse.postMessage('changed'); } finally { pulse.close(); }
      } else this.#channel?.postMessage('changed');
    } catch { /* A returning view also checks its own storage. */ }
  }
  async change(operation, pet, signal, gift = false) {
    this.#session();
    let art;
    if (operation === 'invite') {
      const token = Array.from(crypto.getRandomValues(new Uint8Array(16)),
        n => n.toString(16).padStart(2, '0')).join('');
      const pixels = pet.strip.getContext('2d').getImageData(0, 0, stripWidth, cellHeight).data;
      art = {token, name:pet.name, version:2, pixels, motions:pet.motions, pace:pet.pace};
      if (gift) art.edition = pocketSanta.integrity;
    }
    const result = await withStore(signal, true, store => this.#update(store, operation, art), this.#invalidate);
    if (operation === 'leave') result.removed = true;
    this.commit(result, signal);
  }
}

const friendStyles = `
  .catalogue:has(.visitor) .row { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)) minmax(0,1.08fr); gap:5px }
  .catalogue:has(.visitor) button { display:flex; flex-direction:column; align-items:center; justify-content:center; font-size:.8rem }
  .catalogue:has(.visitor) strong { font-size:.89rem }
  .catalogue .visitor:not(:disabled) { background:#124942; color:#ffedc2; border-color:#bd9c5e }
  .catalogue .visitor:not(:disabled) strong { color:inherit }
  .visiting .custom:not(:has(details[open])) {
    display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); align-items:stretch; padding:4px 0 6px }
  .visiting .custom:not(:has(details[open])) :is(.browse,.choose,summary) {
    display:flex; flex-direction:column; gap:5px; align-items:center; justify-content:center;
    border:0; padding:4px 1px; color:var(--accent); height:100%; min-height:48px;
    background:transparent; font-size:.82rem; border-radius:9px; text-align:center }
  .visiting .custom:not(:has(details[open])) :is(.browse,.choose,summary):hover { background:var(--tile) }
  .visiting .custom:not(:has(details[open])) :is(.choose,details) { border:0; border-inline-start:1px solid var(--line); border-radius:0 }
  .visiting .custom:not(:has(details[open])) summary::after { display:none }
  .visiting .custom:not(:has(details[open])) #pair {
    grid-column:1 / -1; font-size:.76rem; text-align:center; padding:4px 4px 0 }
  .manage-visit {
    display:grid; align-content:center; min-height:44px; max-width:7.5rem;
    padding:4px 8px; font-size:.81rem; color:var(--accent); background:var(--tint) }
  .manage-visit bdi { color:var(--ink); overflow:hidden; white-space:nowrap; text-overflow:ellipsis }
  .reading .manage-visit, header:has(.invite-local:not([hidden])) .manage-visit,
  .visiting:has(details[open]) :is(.invite-local,.manage-visit), .visiting .custom:has(details[open]) .browse,
  .visiting .custom:has(details[open]) > #pair { display:none }
  .visiting .custom:has(details[open]) .file-label { display:flex; flex-wrap:wrap; column-gap:5px }
  .visiting .custom:has(details[open]) .file-label::after { content:'· Pick both files' }
  @media (max-height:620px) {
    .visiting .custom:not(:has(details[open])) { padding:0 0 3px }
    .visiting .custom:not(:has(details[open])) :is(.browse,.choose,summary) { gap:2px; padding-block:1px; min-height:44px }
  }
  .visitor-open .layout, .reading .invite-local { display:none !important }
  .visitors,.visit-body,.visit-actions { display:grid; min-width:0; gap:12px }
  .visit-head { display:flex; align-items:center; justify-content:space-between; gap:6px }
  .visit-head button { flex:none; color:var(--accent) }
  .visitors h3 { margin:0; font-size:1rem }
  .visitors .primary { background:var(--accent); color:var(--on) }
  .visitors .danger { color:var(--warn) }
  .visitor-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:6px;
    overflow:auto; max-height:clamp(100px,100dvh - 244px,392px); overscroll-behavior:contain;
    padding:4px; margin:-4px; scroll-padding:5px }
  .visitor-grid button:focus-visible { outline-offset:-3px }
  .visitor-filter { min-width:0; width:100%; min-height:44px; border-radius:12px; font:1rem system-ui;
    color:var(--ink); padding:6px 12px; border:1px solid var(--line); background:var(--tile) }
  .visitor-filter::placeholder { color:var(--secondary); opacity:1 }
  .visitor-grid button { display:flex; align-items:center; gap:6px; text-align:left; padding:6px; font-size:.86rem }
  .visitor-grid canvas { flex:none; width:44px; height:48px; object-fit:contain }
  .visitors .portrait { width:116px; height:126px; margin:0 auto }
  .visit-status:empty { display:none }
  .visitor-profile { display:grid; justify-items:center; text-align:center; gap:7px;
    border-radius:18px; padding:14px; background:var(--tile) }
  .visitor-profile h3 { font-size:1.23rem }
  .visitor-profile strong { font-size:.93rem; color:var(--accent) }
  .visitors .row { flex-wrap:wrap }
  .visitors .winter-scene {
    background:radial-gradient(ellipse at 50% 31%,#28635b,#123548 87%); color:#fff;
    position:relative; isolation:isolate; overflow:hidden; border:1px solid #ceaf73 }
  .winter-scene::before { content:''; position:absolute; inset:0; z-index:-1; opacity:.6;
    background:radial-gradient(circle at 20% 20%,white 1px,transparent 1.7px) 0 0/43px 43px,
      radial-gradient(circle at 70% 40%,#ffe0a4 1.4px,transparent 2px) 0 0/69px 51px;
    mask-image:linear-gradient(black, transparent 82%) }
  .winter-scene .portrait { filter:drop-shadow(0 5px 5px #00192466) }
  .visitors .winter-scene strong { color:#ffda94 }
  .winter-scene p { max-width:29ch; color:white; font-size:.9rem }
  .visitors .winter-confirm { font-size:.85rem; line-height:1.25 }
  @media (forced-colors:active) { .visitors .winter-scene strong,.winter-scene p { color:CanvasText } }
  .visitors .row button { flex-basis:38%; font-size:.86rem }
  .visitor-byline { text-align:center; font-size:.79rem }
  .visitor-byline a { display:inline-block; padding:8px 2px }
  .invite-local { margin-inline-start:auto; color:var(--accent); flex:none; font-size:.8rem }
  .visiting:not(.reading):not(:has(details[open])) header:has(.manage-visit,.invite-local:not([hidden])) {
    display:grid; grid-template-columns:1fr auto; align-items:center; column-gap:5px }
  .visiting header :is(.invite-local,.manage-visit) { grid-column:2; grid-row:1 / span 2 }
  @media(max-width:370px) {
    .visitor-grid button { gap:3px; font-size:.77rem; padding:4px }
    .visitor-grid canvas { width:34px; height:38px }
    .catalogue:has(.visitor) strong { font-size:.8rem }
    .visiting .custom:not(:has(details[open])) :is(.browse,.choose,summary) { font-size:.78rem }
    .visiting header:has(.manage-visit,.invite-local:not([hidden])) h2 { font-size:1rem }
  }
  @media(max-height:680px) {
    .visitors,.visit-body { gap:7px }
    .visitors .portrait { height:100px; width:92px }
    .visitor-grid button { padding:2px }
    .visitor-grid canvas { height:42px }
  }
  @media(min-width:600px) and (max-height:535px) {
    .visitor-grid { grid-template-columns:repeat(4,minmax(0,1fr)) }
    .visitor-grid button { flex-direction:column }
    .visitors .portrait { height:70px; width:65px }
    .visitor-profile { padding:5px }
  }
`;

function visitorPicker({root, dialog, slot, parent, invitation, decode, apply, local, pause}) {
  const find = selector => root.querySelector(selector);
  const panel = find('.visitors');
  const content = find('.visit-body');
  const status = find('.visit-status');
  const heading = find('#visit-title');
  const back = find('.visit-back');
  const invite = find('.invite-local');
  const browse = find('.browse');
  dialog.classList.add('visiting');
  let step, animation, candidate, origin, saving = false;
  let search = '', scroll = 0, lastPet;
  const element = (tag, text, style) => {
    const node = document.createElement(tag);
    if (style) node.className = style;
    if (text) node.textContent = text;
    return node;
  };
  const action = (text, fn, style) => {
    const button = element('button', text, style);
    button.type = 'button';
    button.onclick = event => {
      if (!saving && event.isTrusted && !parent.aborted && !panel.hidden && content.contains(button)) fn();
    };
    return button;
  };
  const row = (...nodes) => {
    const box = element('div', '', 'row');
    box.append(...nodes);
    return box;
  };
  const report = (message, error = false) => {
    status.classList.toggle('error', error);
    status.textContent = message;
  };
  const reset = () => {
    step?.abort();
    animation?.destroy();
    animation = undefined;
    discardPet(candidate);
    candidate = undefined;
    content.replaceChildren();
    report('');
  };
  parent.addEventListener('abort', reset, {once:true});
  function exit() {
    if (saving || panel.hidden) return;
    reset();
    panel.hidden = true;
    dialog.classList.remove('visitor-open');
    dialog.setAttribute('aria-labelledby','pet-title');
    dialog.setAttribute('aria-describedby','privacy');
    pause(false);
    dialog.scrollTop = 0;
    origin.focus({preventScroll:true});
    const overflow = origin.getBoundingClientRect().bottom - dialog.getBoundingClientRect().bottom;
    if (overflow > 0) dialog.scrollTop = overflow + 8;
  }
  function screen(title, previous) {
    reset();
    heading.textContent = title;
    back.textContent = previous === exit ? 'Back to picker' : 'Back';
    back.onclick = () => { if (!saving) previous(); };
    step = new AbortController();
    dialog.scrollTop = 0;
    back.focus({preventScroll:true});
    return step.signal;
  }
  async function save(mode, gift = false) {
    const signal = step.signal;
    saving = true;
    content.inert = true;
    back.disabled = true;
    report('Saving in this browser…');
    try {
      const wasHere = slot.here;
      await slot.change(mode, candidate, signal, gift);
      if (signal.aborted) return;
      const next = mode === 'regular' ? undefined : candidate;
      if (next) candidate = undefined;
      animation?.destroy();
      animation = undefined;
      await apply(next, wasHere, gift);
    } catch {
      if (signal.aborted) return;
      saving = false;
      back.disabled = false;
      content.inert = false;
      report('Could not save. Reopen the dashboard to check storage and the current visitor.', true);
      back.focus();
    }
  }
  function credit(id) {
    const box = element('p', '', 'visitor-byline');
    const link = (name, href) => {
      const a = element('a', name);
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      return a;
    };
    const base = 'https://github.com/senyo888/codex-pets/tree/7ec8850648ff506ac433c1e3d33bbe8d8a10fdc6/pets/';
    const url = id === pocketSanta.id ?
      'https://github.com/senyo888/codex-pets/tree/ce401e3dd447569191a588c76644cba5ecec8600/pets/pocket-santa' :
      base + (id ?? '');
    box.append(link('Codex Pets ↗', url), ' · ',
      link('CC BY 4.0 ↗','https://creativecommons.org/licenses/by/4.0/'));
    return box;
  }
  function endVisit() {
    return action('End visit', () => {
      const keep = () => slot.damaged ? repair() : show();
      screen('End visit?',keep);
      const confirm = action('End visit', () => save('leave'),'danger');
      confirm.setAttribute('aria-describedby','visit-warning');
      const warning = element('p','Remove ' + (slot.name ?? 'the unreadable visitor') +
        ' from this account in this browser? Views hosting this friend return to their regular pets.');
      warning.id = 'visit-warning';
      content.append(warning,row(action('Keep friend', keep),confirm));
    }, 'danger');
  }
  async function show(entry, manual = false, retry = false) {
    const existing = !entry && !manual;
    const seasonal = entry === pocketSanta || (existing && slot.seasonal);
    const signal = screen(seasonal ? 'Special guest' : existing ? 'Visiting friend' : 'Meet your friend', entry && !seasonal ? gallery : exit);
    let pet;
    try {
      report('Preparing preview…');
      if (existing) pet = await slot.read(signal);
      else if (manual) {
        const source = local();
        const strip = idleStrip();
        strip.getContext('2d').drawImage(source.strip,0,0);
        pet = {...source,strip};
      } else {
        const pair = await cataloguePet(entry, signal, retry ? 'reload' : 'default');
        pet = await decode(pair, () => !signal.aborted);
        if (pet?.name !== entry.name) throw new Error();
      }
      if (signal.aborted) return;
      candidate = pet;
      const profile = element('div','','visitor-profile');
      const portrait = element('div','','portrait');
      profile.append(portrait, element('h3', pet.name));
      if (seasonal) {
        profile.classList.add('winter-scene');
        profile.append(element('strong', 'The last parcel'),
          element('p', 'One stop left, and the little green parcel has your name on it.'));
      } else if (entry) profile.append(element('strong',entry.role), element('p',entry.traits.join(' · ')));
      animation = new PetMotion(portrait,null,true);
      animation.use(pet);
      content.append(profile);
      if (entry?.id === 'aureo') content.append(element('p',
        'Reviewed with limitations. Some leftward looks face right.'));
      if (seasonal) {
        if (pet.motions.wave && !matchMedia('(prefers-reduced-motion: reduce)').matches) animation.play('wave','idle');
        const story = profile.querySelector('p');
        story.setAttribute('aria-live','polite');
        if (pet.motions.jump) content.append(action('See the gift', () => {
          story.textContent = 'Santa reaches into his sack and offers you a little green parcel.';
          animation.play('jump','idle');
        }));
      } else if (pet.motions.wave) content.append(action('Say hello', () => animation.play('wave','idle')));
      if (existing) {
        if (!slot.here) content.append(action('Use on this view', () => save('host'), 'primary'));
        else content.append(action('Return to regular pet', () => save('regular')));
        content.append(endVisit());
      } else {
        const message = slot.name ?
          'Inviting ' + pet.name + ' ends ' + slot.name + '’s visit in this browser. Other views return to their regular pet.' :
          'Saved for your account in this browser at this Home Assistant address. Your regular pet is kept.';
        const warning = element('p',message);
        warning.id = 'visit-warning';
        const confirm = action(slot.name ? 'Replace friend' : seasonal ? 'Invite Pocket Santa' : 'Invite to stay',
          () => save('invite',seasonal),'primary');
        if (seasonal) {
          confirm.classList.add('winter-confirm');
          if (!slot.name) warning.textContent = 'Santa visits in this browser at this Home Assistant address. Your regular pet is kept.';
        }
        confirm.setAttribute('aria-describedby','visit-warning');
        content.append(warning,row(action('Maybe later',exit),confirm));
      }
      const source = seasonal ? pocketSanta : entry;
      if (source) content.append(element('p', source.id === 'aureo' ? 'Áureo by @0MartinSmith0' : source.name + ' by Senyo','visitor-byline'), credit(source.id));
      report('');
    } catch {
      if (existing && !signal.aborted) content.append(endVisit());
      if (!signal.aborted) {
        report('Could not open this friend. Try again or use local files. Your current pet is unchanged.', true);
        if (seasonal) content.append(action('Try again', () => existing ? show() : answerDoor(true)));
      }
    } finally {
      if (candidate !== pet) discardPet(pet);
    }
  }
  function answerDoor(retry = false) {
    if (!invitation || !winterVisit()) return exit();
    invitation.acknowledge();
    if (slot.seasonal) show();
    else show(pocketSanta, false, retry);
  }
  function repair() {
    screen('Visiting friend', exit);
    content.append(element('p','The visitor record is damaged. End the visit to clear it. Your regular pet will stay saved.'),endVisit());
  }
  function gallery() {
    const signal = screen('Codex Pets', exit);
    const entries = visitingPets.filter(entry => !entry.season);
    const grid = element('div','','visitor-grid');
    grid.setAttribute('role','region');
    grid.setAttribute('aria-label','Pet catalogue');
    grid.tabIndex = 0;
    const intro = 'Choose a friend to preview. One friend can stay at a time.';
    const help = element('p',intro);
    help.setAttribute('role','status');
    const normalise = text => text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
    let batch;
    signal.addEventListener('abort', () => batch?.abort(), {once:true});
    function draw() {
      batch?.abort();
      batch = new AbortController();
      const current = batch.signal;
      grid.replaceChildren();
      const query = normalise(search.trim());
      const entriesByButton = new Map();
      const paint = async button => {
        const entry = entriesByButton.get(button);
        if (!entry) return;
        entriesByButton.delete(button);
        const image = button.firstChild;
        try {
          const blob = await catalogueAsset(entry,current,true);
          if (current.aborted || !button.isConnected) return;
          const bitmap = await createImageBitmap(blob);
          try {
            if (current.aborted || !button.isConnected) return;
            image.width = bitmap.width;
            image.height = bitmap.height;
            image.getContext('2d').drawImage(bitmap,0,0);
          } finally { bitmap.close(); }
        } catch { image.hidden = true; }
      };
      let observer;
      if (typeof IntersectionObserver === 'function') {
        observer = new IntersectionObserver(items => {
          for (const item of items) if (item.isIntersecting && !current.aborted) {
            observer.unobserve(item.target);
            paint(item.target);
          }
        },{root:grid,rootMargin:'150px 0px'});
        current.addEventListener('abort', () => observer.disconnect(), {once:true});
      }
      let previous;
      for (const entry of entries) {
        if (!normalise(entry.name).includes(query)) continue;
        const button = action(entry.name, () => {
          scroll = grid.scrollTop;
          lastPet = entry;
          show(entry);
        });
        if (entry === lastPet) previous = button;
        const image = element('canvas');
        image.setAttribute('aria-hidden','true');
        image.width = 0;
        button.prepend(image);
        grid.append(button);
        entriesByButton.set(button,entry);
        if (observer) observer.observe(button);
      }
      const count = grid.childElementCount;
      help.textContent = !count ? 'No friends found. Try another name.' :
        query ? (count === 1 ? '1 friend found.' : count + ' friends found.') : intro;
      grid.hidden = !count;
      grid.scrollTop = scroll;
      if (previous) {
        previous.focus({preventScroll:true});
        const item = previous.getBoundingClientRect();
        const area = grid.getBoundingClientRect();
        if (item.bottom > area.bottom || item.top < area.top) grid.scrollTop += item.top - area.top;
      }
      if (!observer && count) {
        const nearby = () => {
          const area = grid.getBoundingClientRect();
          for (const button of entriesByButton.keys()) {
            const item = button.getBoundingClientRect();
            if (item.top > area.bottom + 150) break;
            if (item.bottom >= area.top - 150) paint(button);
          }
        };
        grid.addEventListener('scroll',nearby,{signal:current,passive:true});
        window.addEventListener('resize',nearby,{signal:current});
        nearby();
      }
    }
    if (entries.length > 8) {
      const filter = element('input','','visitor-filter');
      filter.type = 'search';
      filter.placeholder = 'Find a pet';
      filter.setAttribute('aria-label',filter.placeholder);
      filter.autocomplete = 'off';
      filter.spellcheck = false;
      filter.value = search;
      filter.oninput = () => {
        search = filter.value;
        scroll = 0;
        lastPet = undefined;
        draw();
      };
      content.append(filter);
    }
    content.append(help,grid,credit());
    draw();
  }
  function open(button, route) {
    if (parent.aborted || !panel.hidden || button.disabled || find('details').open) return;
    origin = button;
    pause(true);
    panel.hidden = false;
    dialog.classList.add('visitor-open');
    dialog.setAttribute('aria-labelledby','visit-title');
    dialog.removeAttribute('aria-describedby');
    route();
  }
  function bind(button, route) {
    button.onclick = e => { if (e.isTrusted) open(button,route); };
  }
  find('.custom legend').textContent = 'More pets';
  find('#local-pair').textContent = 'Local files';
  const pair = find('#pair');
  pair.prepend('Pick both files · ');
  find('.custom').append(pair);
  browse.hidden = false;
  bind(browse,slot.damaged ? repair : gallery);
  bind(invite,() => show(null,true));
  if (slot.name || slot.damaged) {
    const manage = element('button','','manage-visit');
    manage.type = 'button';
    manage.append(element('bdi',slot.name ?? 'Visiting friend'),element('span',slot.damaged ? 'Repair visit' : 'Manage visit'));
    find('header').append(manage);
    bind(manage,slot.damaged ? repair : () => show());
  }
  const tile = element('button','','visitor');
  if (invitation && winterVisit() && !slot.damaged) {
    tile.type = 'button';
    tile.append(element('strong','Special'),'guest');
    tile.setAttribute('aria-label','Special guest');
    find('.catalogue .row').append(tile);
    bind(tile,answerDoor);
  }
  return {
    get open() { return !panel.hidden; },
    answer: () => { if (tile.isConnected) open(tile,answerDoor); },
    back: () => back.click(),
  };
}
