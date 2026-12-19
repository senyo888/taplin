// A user opens the destination in a separate browser tab. Never issue a
// request to inspect the address or derive an address from imported data.
function downloadDestination(raw) {
  const value = raw.trim();
  if (value.length > 2048 || !/^https:\/\/[^/\\?#]/i.test(value) ||
      /[\s\\\p{Cc}\p{Cf}]/u.test(value) || value.split('/')[2].includes('@')) return;
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && url.hostname && !url.username && !url.password) return url;
  } catch { /* Wait for a complete address. */ }
}

// Display copy by Codex Pets (pet 010 renamed to Bubble), CC BY 4.0. The source links below use the
// profile revision, independent of the package pins in catalogue.js.
const petProfiles = {
  floaty: {
    silhouette: 0x0fb0d1f2,
    title: 'The quiet companion',
    intro: 'Bubble’s idea of a perfect afternoon is doing separate things in the same room. A quiet spot beside you and the occasional wave will do nicely.',
    story: 'This little house spirit does try to be discreet. Unfortunately, every casual glance over your shoulder comes with a flick of the crest and a great big sweep of the tail.'
  },
  sprout: {
    silhouette: 0x4fa5d61f,
    title: 'The shy little explorer',
    intro: 'Sprout is a little shy around new faces. For about three seconds. Then curiosity takes over and the whole seedling tips forward for a better look.',
    story: 'Even the leaves have different ideas about saying hello. One waves straight away. The other needs a moment to work up the courage.'
  },
  ember: {
    silhouette: 0x6ce8325a,
    title: 'The enthusiastic optimist',
    intro: 'Ember has a gift for making small victories feel enormous. Fixed a typo? That calls for a leap into the air, eyes squeezed shut and a grin from ear to ear.',
    story: 'When things go wrong, those ears droop in sympathy. Come review time, Ember rests a paw against one cheek and gives your work the full attention of a fox who suspects there’s a biscuit in it.'
  }
};

// Older adoptions have no catalogue ID. Match the published name and a
// display-only FNV-1a checksum of the neutral pose's alpha channel. This
// never authenticates artwork, selects a download or changes a saved record.
function profileFor(pet) {
  const entry = launchPets.find(item => item.name === pet?.name);
  const pixels = pet?.motions.rest;
  if (!entry || !pixels) return;
  const profile = petProfiles[entry.id];
  if (profile && silhouette(pixels) === profile.silhouette) return { ...profile, id: entry.id };
}

class PetSelection {
  #active;
  #scope;
  #key;
  #movementChoice;
  #adoption;
  #source;
  get #adopted() { return this.#source === 'adoption'; }
  #temporaryMode;
  preferences;
  movement = defaultMovement;
  #next;
  #decoding = false;
  #decodeTail = Promise.resolve();
  #close;
  #fileVisibility;
  #pendingOpen;

  get open() {
    return Boolean(this.#close);
  }

  cancelPending() {
    this.#pendingOpen?.abort();
    this.#pendingOpen = undefined;
  }

  takeNotice() {
    return this.#adoption?.invitation?.takeNotice();
  }

  handleFileVisibility(hidden = document.hidden) {
    if (!this.#fileVisibility) return false;
    this.#fileVisibility(hidden);
    return true;
  }

  setScope(scope, key, movementChoice, adoption) {
    if (scope === this.#scope && key === this.#key && movementChoice === this.#movementChoice &&
        adoption === this.#adoption) return false;
    this.#close?.();
    discardPet(this.#active);
    this.#active = undefined;
    this.#scope = scope;
    this.#key = key;
    this.#movementChoice = movementChoice;
    this.#adoption = adoption;
    this.#source = undefined;
    this.#temporaryMode = undefined;
    this.movement = adoption?.movement ?? defaultMovement;
    this.preferences = adoption ? new PetPreferences(adoption.key, adoption.session, adoption.catalogue)
      : key ? new PetPreferences(key) : undefined;
    return true;
  }

  // Catalogue and local choices share the decoder, even across picker closes.
  #decode(files, current) {
    const result = this.#decodeTail.then(() => current() ? decodePet(files, current) : undefined);
    this.#decodeTail = result.then(() => {}, () => {});
    return result;
  }

  // Browser decoding cannot be cancelled. Collapse rapid picks to the last
  // pair, allow only one decode at a time and discard stale completions.
  async #drain() {
    if (this.#decoding) return;
    this.#decoding = true;
    try {
      while (this.#next) {
        const job = this.#next;
        const current = () => this.#next === job && job.active();
        try {
          const pet = await this.#decode(job.files, current);
          if (current()) job.ready(pet);
          else discardPet(pet);
        } catch (error) {
          if (current()) job.fail(error instanceof PetInputError
            ? error.message : 'Could not read this pet. Try another file pair.');
        }
        if (this.#next === job) this.#next = undefined;
      }
    } finally {
      this.#decoding = false;
    }
  }

  #readMovement() {
    const recorded = this.#movementChoice?.read();
    if (recorded !== undefined && (!this.#temporaryMode || recorded !== this.#temporaryMode.baseline)) {
      this.#temporaryMode = undefined;
      this.movement = movementMode(recorded ?? this.#adoption?.movement);
    }
    return recorded;
  }

  bind(button, signal, motion, placement) {
    const prefs = this.preferences;
    const choice = this.#movementChoice;
    const adoption = this.#adoption;
    // Revalidate at the point of use. A file or decode can return before
    // the next host check, and the previous session may still own this DOM.
    const active = () => {
      if (signal.aborted) return false;
      try { adoption?.session(); return !signal.aborted; } catch { return false; }
    };
    this.#readMovement();
    const sprout = button.querySelector('svg');
    const render = () => {
      const pet = this.#active;
      motion.use(pet);
      button.setAttribute('aria-label', pet ? 'Open text Assist with ' + pet.name : 'Open text Assist with Taplin');
    };
    // Keep the same motion container for hit testing, clipping and chat, but
    // don't draw the built-in sprout while the actual companion is unknown.
    const restoring = prefs && !prefs.loaded;
    if (restoring) {
      button.setAttribute('data-restoring', '');
      motion.pause(true, 'restore');
    }
    render();
    const restorePet = (keepOnFailure = false, reloading = false) => prefs.load(signal).then(async pet => {
      if (signal.aborted || prefs !== this.preferences) return discardPet(pet);
      try { adoption?.session(); } catch {
        prefs.loaded = false;
        return discardPet(pet);
      }
      if (keepOnFailure && !prefs.available) return;
      this.#active = this.#source = undefined;
      if (!adoption && pet === null) {
        this.movement = defaultMovement;
        if (reloading) placement.clear();
      } else if (prefs.deferred) {
        this.#active = pet;
        this.#source = 'visitor';
      } else if (prefs.saved) {
        this.#active = pet;
        if (adoption) this.#source = 'adoption';
        else {
          this.movement = prefs.movement;
          placement.restore(prefs.position);
        }
      } else if (adoption?.defaultPet && prefs.available && (!prefs.problem || prefs.friend?.here)) {
        // A configured default is temporary and never writes an adoption.
        // Stay pending across an interrupted fetch so the next mount retries
        // the preference read first (another tab may have adopted meanwhile).
        prefs.loaded = false;
        const entry = adoption.defaultPet;
        const current = () => !signal.aborted && prefs === this.preferences;
        let decoded;
        try {
          const files = await cataloguePet(entry, signal);
          if (!current()) return;
          adoption.session();
          decoded = await this.#decode(files, current);
          if (!current()) return;
          adoption.session();
          if (decoded?.name === entry.name) {
            this.#active = decoded;
            this.#source = 'default';
          }
        } catch {
          // The built-in drawing and controls still work without the sheet.
        } finally {
          if (decoded !== this.#active) discardPet(decoded);
          if (current()) prefs.loaded = true;
        }
      }
      if (signal.aborted || prefs !== this.preferences) return;
      render();
      motion.pause(false, 'restore');
      button.removeAttribute('data-restoring');
      placement.resume();
    });
    let loading = restoring ? restorePet() : null;
    adoption?.invitation?.connect(button, signal, placement.chatTip);
    if (adoption?.invitation) Promise.resolve(loading).then(() => {
      if (!signal.aborted && !adoption.invitation.ready() && prefs.available && !prefs.friend?.damaged && !prefs.friend?.seasonal && !this.open)
        adoption.invitation.hint(button, signal, placement.chatTip);
    });
    const returnToPet = (keepOnFailure = false) => {
      // Leave the displayed canvas intact until its replacement is painted,
      // including when the view's default sheet needs a fresh download.
      const previous = this.#active;
      loading = restorePet(keepOnFailure, true).finally(() => {
        if (previous !== this.#active) discardPet(previous);
      });
      return loading;
    };
    let dirty = false, updating = false;
    const reconcile = async () => {
      dirty = true;
      if (updating || signal.aborted || document.hidden || this.open) return;
      updating = true;
      let retry = true;
      try {
        while (dirty && !signal.aborted && !document.hidden && !this.open) {
          dirty = false;
          await loading;
          if (signal.aborted) return;
          try {
            if (prefs.loaded && (prefs.available || this.#source === 'temporary') &&
                !await prefs.friend.changed(signal, () => this.open)) continue;
            if (signal.aborted) return;
            if (this.open) { dirty = true; return; }
            await returnToPet(true);
            if (prefs.available) continue;
          } catch { /* Storage can be briefly unavailable on wake. */ }
          // Preserve queued changes and give a lone failed wake one retry.
          if (retry) dirty = true;
          retry = false;
        }
      } finally { updating = false; }
    };
    prefs?.friend?.watch(signal,reconcile);
    if (prefs?.friend) {
      if (!restoring) reconcile();
      else loading.then(() => { if (!prefs.available && !signal.aborted) reconcile(); });
    }
    signal.addEventListener('abort', () => {
      this.cancelPending();
      this.#close?.();
      this.#active?.strip.remove();
    }, { once: true });
    return async (sample, seasonal) => {
      if (loading || prefs?.deferred) {
        this.cancelPending();
        const pending = this.#pendingOpen = new AbortController();
        const notice = button.getRootNode().querySelector('[role=status]');
        const message = 'Checking saved pet…';
        const timer = setTimeout(() => {
          if (!notice) return;
          notice.textContent = message;
          notice.setAttribute('data-checking', '');
        }, 300);
        pending.signal.addEventListener('abort', () => {
          clearTimeout(timer);
          notice?.removeAttribute('data-checking');
          if (notice?.textContent === message) notice.textContent = '';
        }, {once:true});
        // A refresh can start while the picker waits for the generation.
        let observed;
        do {
          observed = loading;
          await observed;
          if (pending.signal.aborted) return;
          if (prefs?.deferred) await prefs.preparePicker(pending.signal);
          if (pending.signal.aborted) return;
        } while (loading !== observed);
        this.cancelPending();
      }
      if (this.#close || !this.#scope || !placement.canChoose() || !active()) return;
      // A second tab may have changed this view since it mounted. Compare
      // against this exact value again on Apply, never on a pet-only change.
      const recorded = this.#readMovement();
      let temporary = Boolean(choice && recorded === undefined);
      let retry = false;
      const host = document.createElement('div');
      const root = host.attachShadow({ mode: 'open' });
      root.innerHTML = `
        <style>
          ${petStyles}
          ${panelStyles}
          * { box-sizing: border-box }
          [hidden], .status:empty, .extra:not(:has(button:not([hidden]))) { display: none !important }
          dialog {
            --gap: 14px;
            pointer-events: auto; width: min(426px, 96vw); max-width: none;
            max-height: calc(100dvh - 16px); padding: 20px; overflow: auto; overscroll-behavior: contain;
            background: var(--paper); color: var(--ink); border: 1px solid var(--line); border-radius: 24px;
            box-shadow: 0 22px 64px #07142744; font: 1rem/1.3 system-ui, sans-serif;
            overflow-wrap: anywhere; scroll-padding: 8px;
          }
          .layout, .main, .tools { display: grid; gap: var(--gap); min-width: 0; align-content: start }
          h2, p, fieldset { margin: 0 }
          h2 { display: flex; align-items: center; gap: 9px; font-size: 1.35rem; letter-spacing: -.035em }
          h2 .at-home { flex: none; width: 1.3em; height: 1.3em }
          p, .status, .stage small { font-size: .83rem; color: var(--secondary) }
          #privacy { margin-top: 2px }
          .row { display: flex; gap: 8px }
          button, summary, .installers a {
            min-width: 0; min-height: 46px; padding: 6px 9px; font: 600 .92rem/1.22 system-ui;
            background: var(--tile); color: var(--ink); border: 1px solid var(--line);
            border-radius: 13px; cursor: pointer; flex: 1; overflow-wrap: anywhere;
            -webkit-tap-highlight-color: transparent; touch-action: manipulation;
          }
          a { color: var(--accent) }
          button:disabled { cursor: default }
          button:disabled:not(.choose, .meet) { color: var(--secondary); background: var(--tile) }
          button:enabled:hover, .installers a:hover { border-color: var(--accent) }
          .apply:enabled, .adopt:enabled { background: var(--accent); color: var(--on); border-color: transparent }
          .apply:enabled:hover, .adopt:enabled:hover { box-shadow: inset 0 0 0 2px var(--ink) }
          :focus-visible, .modes input:focus-visible + span { outline: 3px solid var(--accent); outline-offset: 2px }
          h2:focus { outline: none }
          .catalogue button {
            display: grid; place-content: center; gap: 1px; padding: 6px 2px;
            font-size: .79rem; font-weight: 500; color: var(--secondary);
            background: color-mix(in srgb, var(--pet) 14%, var(--paper));
            border-color: color-mix(in srgb, var(--pet) 42%, var(--paper));
          }
          .catalogue strong { color: var(--ink); font-size: .98rem }
          [data-pet="floaty"] { --pet: #449cf1 }
          [data-pet="sprout"] { --pet: #20b48d }
          [data-pet="ember"] { --pet: #f58a3b }
          .catalogue [aria-pressed=true], .catalogue [aria-busy=true] {
            border-color: var(--accent); box-shadow: inset 0 0 0 1px var(--accent);
          }
          .stage { display: flex; align-items: center; gap: 12px; min-width: 0 }
          .art { width: 76px; height: 80px; display: flex; flex: none; align-items: center }
          .art svg { width: 100%; display: block }
          .stage bdi { display: block; font-size: 1.12rem; font-weight: 650 }
          .motion-options { display: flex; gap: 10px }
          .motion-options label, legend, .downloads label { font-size: .86rem; font-weight: 600 }
          .motion-options label { flex: 1; min-width: 0 }
          select, .address {
            width: 100%; min-height: 44px; margin-top: 4px; padding: 6px 9px;
            background: var(--tile); color: var(--ink); border: 1px solid var(--field);
            font: 1rem system-ui; border-radius: 11px;
          }
          /* Native macOS selects can ignore min-height. Keep the menu native
             and give its trigger the same hit area on both engines. */
          .motion-options label { position: relative }
          select { appearance: none; padding-inline-end: 25px; cursor: pointer }
          select:focus-visible { border-color: var(--accent); outline: 2px solid var(--accent); outline-offset: -2px }
          @media (forced-colors: active) {
            select { appearance: auto }
            .motion-options label::after { display: none }
          }
          .motion-options label::after {
            content: ''; position: absolute; inset-inline-end: 12px; bottom: 20px; width: 6px; height: 6px;
            border: solid currentColor; border-width: 0 2px 2px 0; transform: rotate(45deg); pointer-events: none;
          }
          fieldset { border: none; padding: 0; min-width: 0 }
          legend { padding: 0 }
          .modes { display: flex; margin-block: 4px; background: var(--tile); border-radius: 13px; padding: 3px }
          .modes label { position: relative; flex: 1; min-width: 0 }
          .modes input { position: absolute; inset: 0; margin: 0; opacity: 0; width: 100%; height: 100%; cursor: pointer }
          .modes span { display: grid; place-items: center; min-height: 44px; font-size: .9rem; font-weight: 600;
            padding: 2px; border-radius: 10px; text-align: center }
          .modes input:hover + span { background: var(--tint) }
          .modes input:checked + span { color: var(--on); background: var(--accent) }
          .reduced { display: none }
          @media (prefers-reduced-motion: reduce) {
            .reduced { display: block }
            #travel-note { display: none }
          }
          .custom { border: 1px solid var(--line); border-radius: 15px }
          .custom legend { margin-inline-start: 10px; padding: 0 6px }
          .choose, summary {
            display: flex; gap: 10px; align-items: center; min-height: 48px; width: 100%;
            background: transparent; padding-inline: 14px; border: none; color: var(--accent);
          }
          .choose { border-radius: 12px 12px 0 0; text-align: start }
          .file-label { display: grid; gap: 2px }
          #pair { font-size: .8rem; font-weight: 450; color: var(--secondary); line-height: 1.25 }
          #pair span { color: var(--accent) }
          summary { border-radius: 0 0 14px 14px; list-style: none }
          summary::-webkit-details-marker { display: none }
          details { border-top: 1px solid var(--line) }
          .custom svg { flex: none; width: 19px; height: 19px; fill: none; stroke: currentColor;
            stroke-linecap: round; stroke-linejoin: round; stroke-width: 1.8 }
          summary::after { content: ''; width: 7px; height: 7px; margin-inline-start: auto;
            border: solid currentColor; border-width: 0 2px 2px 0; transform: translateY(-2px) rotate(45deg) }
          details[open] summary::after { transform: translateY(2px) rotate(225deg) }
          .choose:hover, summary:hover, .extra button:hover, .forget:hover { background: var(--tile) }
          .choose:focus-visible, summary:focus-visible { outline-offset: -4px }
          .management, .extra { display: flex; gap: 6px; align-items: center }
          .management:has(.memory[hidden]):not(:has(.extra button:not([hidden]))) { display: none !important }
          .management > * { flex: 1; min-width: 0 }
          .extra button, .forget {
            min-height: 44px; background: transparent; color: var(--accent); border-color: transparent;
            font-size: .83rem; padding: 4px 2px;
          }
          .memory label, .saved { display: flex; gap: 8px; align-items: center; min-height: 44px; font-weight: 600 }
          .remember { width: 20px; height: 20px; margin: 0; accent-color: var(--accent) }
          .forget { width: 100%; color: var(--warn) }
          dialog:not(.host) .management { display: block }
          .host .saved { display: none }
          .host #scope-note { font-size: .8rem }
          .host .memory:has(#scope-note:not([hidden])) { flex: 2 }
          .host.previewing .management { display: none }
          /* Use one row for saved-pet controls, progress or the preview note.
             Let larger text grow naturally rather than clipping the dialog. */
          .browsing .management, .browsing .status { min-height: 44px }
          .browsing .status { align-content: center }
          .browsing .stage { min-height: 3.875rem }
          .motion-options:disabled { color: var(--secondary) }
          .browsing .management .adopt {
            min-height: 44px; padding: 3px; font-size: .83rem;
          }
          .browsing:has(.catalogue [aria-busy=true]) .management { display: none }
          .error { color: var(--warn) }
          .decisions { display: grid; gap: var(--gap) }
          .decisions:has(.adopt:not([hidden])) .apply:enabled { background: var(--tint); color: var(--accent) }
          .downloads, .downloads > div { display: grid; gap: 8px; align-content: start }
          .downloads { padding: 0 14px 14px; gap: 10px }
          .downloads > div { min-width: 0 }
          .downloads .row { flex-wrap: wrap; gap: 5px }
          .installers a { min-width: 4.6rem; display: grid; place-items: center; padding: 3px;
            font-size: .85rem; text-decoration: none; color: var(--accent) }
          .address { margin: 0; min-width: 0 }
          .address::placeholder { color: var(--secondary); opacity: 1 }
          .credit { text-align: center }
          dialog:has(details[open]) :is(.main > :not(header), .management, .adopt, .status, .apply) { display: none }
          @media (max-height: 780px), (max-width: 360px) {
            dialog { --gap: 8px; padding: 13px; border-radius: 19px }
            h2 { font-size: 1.18rem }
            .art { width: 54px; height: 58px }
            .modes { margin-block: 2px }
            .downloads, .downloads > div { gap: 6px }
            .downloads { padding: 0 9px 9px }
          }
          @media (max-height: 645px) and (min-height: 536px) {
            dialog:has(details[open]) #privacy { display: none }
            /* Leave room for the longer local filename on narrow phones. */
            .custom:not(:has(details[open])) { display: grid; grid-template-columns: 1.08fr .92fr; align-items: stretch }
            details:not([open]) { border-top: 0; border-inline-start: 1px solid var(--line) }
            .custom:not(:has(details[open])) :is(.choose, summary) {
              font-size: .85rem; gap: 6px; padding: 5px 8px; border-radius: 10px; text-align: start; height: 100%;
            }
            .custom:not(:has(details[open])) #pair { font-size: .75rem }
            .custom:not(:has(details[open])) summary::after { flex: none; width: 6px; height: 6px }
          }
          @media (max-height: 620px) {
            dialog { --gap: 5px; padding: 10px }
            .modes { padding: 2px }
          }
          @media (min-height: 536px) and (max-height: 719px) {
            .actions { gap: 5px }
            dialog:not(:has(details[open])) .decisions:has(.adopt:not([hidden])) {
              grid-template-columns: minmax(0, 1.2fr) minmax(0, 2fr);
            }
            .decisions:has(.adopt:not([hidden])) button { font-size: .86rem; padding: 4px 2px }
          }
          /* Keep both panes in the normal focus order on short, wide displays. */
          @media (min-width: 560px) and (max-height: 535px) {
            dialog { width: min(746px, 98vw); max-height: calc(100dvh - 6px) }
            .layout { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 16px }
            .tools { align-content: space-between }
            .art { width: 37px; height: 38px }
            .main { gap: 3px }
            #privacy { margin: 0 }
            .main p { font-size: .8rem }
            h2 { font-size: 1.1rem }
            .custom :is(.choose, summary) { padding: 4px 8px; font-size: .85rem; gap: 7px }
            .downloads p { font-size: .8rem }
            .catalogue button { padding: 3px 1px }
            .modes { margin-block: 0 }
            .motion-options select { margin-top: 0 }
            dialog:has(details[open]) .layout, dialog:has(details[open]) .tools,
            dialog:has(details[open]) .main { display: contents }
            dialog:has(details[open]) header { display: none }
            /* Share the first row's height so longer file names and enlarged
               text push both columns down without covering the downloads. */
            @supports (grid-template-rows: subgrid) and selector(details::details-content) {
              dialog:has(details[open]) .custom {
                display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: auto auto;
              }
              dialog:has(details[open]) .choose { grid-column: 1; grid-row: 1; z-index: 1 }
              details[open] {
                display: grid; grid-template-rows: subgrid; grid-template-columns: subgrid;
                grid-column: 1 / -1; grid-row: 1 / -1; border: 0;
              }
              details[open] summary { grid-row: 1; grid-column: 2 }
              details[open]::details-content { grid-row: 2; grid-column: 1 / -1 }
            }
            details[open] .downloads { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 14px }
            details[open] .downloads > div { gap: 4px }
            details[open] .installers a { min-width: 4.2rem }
            .actions { margin-top: 4px }
          }
          .stage { position: relative }
          .stage .info { min-width: 0 }
          .stage .trait { color: var(--accent); font-size: .86rem; margin-top: 1px }
          .browsing .stage, .stage:has(.meet:not([hidden])) { gap: 8px }
          .stage:has(.meet:not([hidden])) small { display: block; margin-top: 2px }
          .meet {
            margin-inline-start: auto; flex: none; display: flex; align-items: center; justify-content: center;
            gap: 6px; padding: 6px 10px; min-width: 44px; min-height: 44px; border: 0;
            color: var(--accent); background: var(--tint); font-size: .82rem;
          }
          .meet svg { width: 19px; height: 19px; fill: none; stroke: currentColor; stroke-width: 1.7;
            stroke-linecap: round; stroke-linejoin: round }
          .meet::after { content: ''; position: absolute; inset: 0 }
          .meet:hover, .back:hover { box-shadow: inset 0 0 0 1px var(--accent) }
          dialog.reading .layout, dialog.reading .main { display: contents }
          dialog.reading :is(.tools, .catalogue, .motion-options, .movement, #privacy, .meet, .stage small) { display: none }
          dialog.reading .stage { margin-block: var(--gap); gap: 12px }
          dialog.reading .trait { font-size: .96rem; color: var(--accent); font-weight: 550 }
          .story { display: grid; gap: max(10px, var(--gap)) }
          .story:focus-visible { outline: 2px solid var(--accent); outline-offset: 4px; border-radius: 10px }
          .story p { font-size: .98rem; line-height: 1.48; color: var(--ink) }
          .story .byline { display: flex; align-items: center; justify-content: center; flex-wrap: wrap;
            gap: 0 9px; color: var(--secondary); font-size: .84rem }
          .byline a { display: inline-flex; align-items: center; min-height: 44px; text-underline-offset: 3px }
          .back { color: var(--accent); background: var(--tint); width: 100% }
          @media (min-width: 375px) and (max-width: 450px) and (min-height: 536px) {
            .meet span { width: 4rem; text-wrap: balance }
            .meet { padding-inline: 5px }
            .browsing .art, .stage:has(.meet:not([hidden])) .art { max-width: 64px }
          }
          @media (min-width: 375px) and (max-width: 413px) and (min-height: 536px) {
            .meet svg { display: none }
          }
          @media (max-width: 374px), (max-height: 535px) {
            .meet span { display: none }
            .stage .trait { font-size: .82rem }
            .stage:has(.meet:not([hidden])) .info { line-height: 1.18 }
          }
          @media (max-height: 620px) {
            .story p { font-size: .92rem; line-height: 1.4 }
          }
          @media (min-width: 560px) and (max-height: 535px) {
            .stage:has(.meet:not([hidden])) { gap: 4px }
            /* Allow two lines for the pose count beside a longer label. */
            .browsing .stage { min-height: max(44px, 3.0625rem) }
            .stage:has(.meet:not([hidden])) .info {
              display: grid; grid-template-columns: auto 1fr; align-items: baseline;
            }
            .stage:has(.meet:not([hidden])) .trait { grid-area: 2 / 1 / 3 / -1 }
            .stage:has(.meet:not([hidden])) bdi { font-size: 1rem }
            .stage:has(.meet:not([hidden])) small { margin-inline-start: 4px; font-size: .75rem }
            dialog.reading header { display: none }
            dialog.reading .stage { margin-block: 0 8px }
            .story { grid-template-columns: 1fr 1fr; gap: 8px 16px }
            .story p { font-size: .9rem; line-height: 1.36 }
          }
          @media (forced-colors: active) {
            .art { forced-color-adjust: none }
            .catalogue [aria-pressed=true], .modes input:checked + span { border: 2px solid Highlight }
          }
          ${friendStyles}
        </style>
        <dialog aria-labelledby="pet-title" aria-describedby="privacy">
          <section class="visitors" hidden>
            <div class="visit-head">
              <h2 id="visit-title"></h2>
              <button type="button" class="visit-back">Back to picker</button>
            </div>
            <p class="visit-status" role="status" aria-live="polite"></p>
            <div class="visit-body"></div>
          </section>
          <div class="layout">
            <div class="main">
              <header>
                <button type="button" class="invite-local" hidden>Invite friend</button>
                <h2 id="pet-title">${atHomeLogo}<span>Choose a pet</span></h2>
                <p id="privacy">Only in this tab. No upload. Reload to clear.</p>
              </header>
              <section class="catalogue" aria-label="Codex Pets" hidden>
                <div class="row"></div>
                <p id="install-note" hidden>Preview any pet. <b>Use pet</b> saves it for this account and view on this browser.</p>
              </section>
              <div class="stage">
                <div class="art" aria-hidden="true"></div>
                <div class="info">
                  <bdi id="pet-name"></bdi><p id="trait" class="trait" hidden></p><small id="pet-state"></small>
                </div>
                <button class="meet" type="button" aria-label="Meet your pet" title="Meet your pet"
                  aria-controls="personality" aria-expanded="false" hidden>
                  <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14"/></svg>
                  <span>Meet your pet</span>
                </button>
              </div>
              <section class="story" id="personality" aria-labelledby="pet-name trait"
                aria-describedby="pet-state" tabindex="-1" hidden>
                <p class="intro"></p>
                <p class="anecdote"></p>
                <div class="byline">
                  <a class="profile-source" target="_blank" rel="noopener noreferrer">Codex Pets ↗</a> ·
                  <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0 ↗</a>
                </div>
                <button class="back" type="button">Back to picker</button>
              </section>
              <fieldset class="motion-options" hidden>
                <label>Preview motion
                  <select class="pose"></select>
                </label>
                <label>Pace
                  <select class="pace">
                    <option value="calm">Calm</option><option value="normal">Normal</option><option value="lively">Lively</option>
                  </select>
                </label>
              </fieldset>
              <fieldset class="movement" aria-describedby="movement-description">
                <legend>Movement</legend>
                <div class="modes">
                  <label><input type="radio" name="movement" value="stay"><span>Stay</span></label>
                  <label><input type="radio" name="movement" value="wander"><span>Wander</span></label>
                  <label><input type="radio" name="movement" value="playful"><span>Play</span></label>
                </div>
                <div id="movement-description" aria-live="polite">
                  <p id="travel-note"></p>
                  <p class="reduced">Reduced motion on · Your pet stays still.</p>
                </div>
              </fieldset>
            </div>
            <div class="tools">
              <fieldset class="custom">
                <legend>Custom pet</legend>
                <button type="button" class="browse" hidden>
                  <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>
                  Codex Pets
                </button>
                <input type="file" multiple accept=".json,.webp" aria-label="Pet files" hidden>
                <button class="choose" type="button" aria-labelledby="local-pair" aria-describedby="pair" autofocus>
                  <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 17V6a2 2 0 0 1 2-2h4l3 3h6a2 2 0 0 1 2 2v1M3 18l2-7h17l-2 7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg>
                  <span class="file-label">
                    <span id="local-pair">Pick both files (local)</span>
                    <span id="pair">pet.json <span aria-hidden="true">+</span> spritesheet.webp</span>
                  </span>
                </button>
                <details>
                  <summary>
                    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9 15 6-6m-5-1 3-3a4.3 4.3 0 1 1 6 6l-3 3m-2 2-3 3a4.3 4.3 0 1 1-6-6l3-3"/></svg>
                    Use a link
                  </summary>
                  <div class="downloads">
                    <div>
                      <p class="desktop" hidden>Desktop pet? Use <b>Open in Codex</b>. Taplin is for Home Assistant.</p>
                      <p>Links open a new tab. Save both files for one version 2 pet, then return here.</p>
                      <div class="row installers"></div>
                      <p class="credit"><a href="https://github.com/senyo888/codex-pets" target="_blank" rel="noopener noreferrer">Codex Pets by Senyo</a>
                        · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a></p>
                    </div>
                    <div>
                      <label for="address">Custom download link</label>
                      <input id="address" class="address" type="url" placeholder="https://…" dir="ltr"
                        spellcheck="false" autocomplete="off" autocapitalize="off" aria-describedby="destination">
                      <p id="destination" aria-live="polite"></p>
                      <button class="open-link" type="button" disabled>Open link ↗</button>
                    </div>
                  </div>
                </details>
              </fieldset>
              <div class="management">
                <div class="row extra">
                  <button class="sample" type="button">Try sample</button>
                  <button class="restore" type="button">Restore sprout</button>
                </div>
                <div class="memory" hidden>
                  <label><input class="remember" type="checkbox" aria-describedby="scope-note">Remember pet and position</label>
                  <div class="saved">Remembering pet and position</div>
                  <p id="scope-note">For this account and dashboard. Others using this browser profile may see saved pets.</p>
                  <button class="forget" type="button">Forget and reset</button>
                </div>
              </div>
              <div class="status" id="status" role="status" aria-live="polite" aria-atomic="true"></div>
              <div class="decisions">
                <button type="button" class="adopt" hidden>Adopt pet</button>
                <div class="row actions">
                  <button class="cancel" type="button">Cancel</button>
                  <button class="apply" type="button" disabled>Use pet</button>
                </div>
              </div>
            </div>
          </div>
        </dialog>`;

      const find = s => root.querySelector(s);
      const dialog = find('dialog');
      const address = find('.address');
      const openLink = find('.open-link');
      const checkAddress = () => {
        const url = downloadDestination(address.value);
        openLink.disabled = !url;
        find('#destination').textContent = url ? 'Opens ' + url.origin + ' in a new tab.' :
          address.value ? 'Enter an HTTPS link without a username or password.' : 'Only open HTTPS links you trust.';
        return url;
      };
      address.oninput = checkAddress;
      const clearAddress = () => { address.value = ''; checkAddress(); };
      clearAddress();
      const input = find('input[type=file]');
      const use = find('.apply');
      const adopt = find('.adopt');
      const shelf = find('.catalogue');
      const remember = find('.remember');
      const forget = find('.forget');
      const restore = find('.restore');
      const operation = new AbortController();
      const saved = prefs?.saved;
      if (choice) {
        find('#privacy').textContent = temporary ? 'Movement is temporary on this browser.' :
          this.#temporaryMode ? 'Movement is temporary. Select a mode again and choose Use pet to save it.' :
            'Movement is saved on this browser.';
      }
      if (adoption) {
        dialog.classList.add('host');
        find('.desktop').hidden = false;
        find('.choose').autofocus = false;
        find('#pet-title').tabIndex = -1;
        find('#pet-title').autofocus = true;
        if (!choice) find('#privacy').textContent = 'Adopt a pet for this card or try a local pair.';
        find('.memory').hidden = !prefs.available || (!saved && !prefs.problem);
        find('.memory label').hidden = true;
        find('#scope-note').textContent = this.#adopted ? 'Saved for this account and view on this browser.' :
          saved ? 'Your saved pet will return on reload.' : 'Clear the unreadable choice for this account and view.';
        if (this.#adopted) {
          find('#scope-note').hidden = true;
          if (!temporary && !this.#temporaryMode) find('#privacy').textContent = 'Saved here for this account and view.';
        } else if (saved) {
          const warning = temporary || this.#temporaryMode ? find('#privacy').textContent + ' ' : '';
          find('#privacy').textContent = warning + find('#scope-note').textContent;
          find('#scope-note').hidden = true;
        }
        forget.textContent = 'Remove saved pet';
        if (prefs.friend?.here) {
          find('.memory').hidden = true;
          find('#privacy').textContent = 'Your regular pet is kept.';
        }
        restore.textContent = 'Use built-in for now';
        shelf.hidden = !adoption.catalogue;
      } else if (prefs) {
        find('#privacy').textContent = saved ? 'Saved locally. No upload.' :
          'Temporary unless saved. No upload.';
        find('.memory').hidden = false;
        find('.memory label').hidden = saved || Boolean(prefs.problem);
        find('.saved').hidden = !saved;
        forget.hidden = !saved && !prefs.problem;
      }
      const status = find('.status');
      status.textContent = prefs?.problem || '';
      if (adoption?.catalogue && prefs.available && !saved && !this.#active && !status.textContent) {
        status.textContent = 'Preview a pet above, then choose Use pet to save it.';
      }
      status.classList.toggle('error', Boolean(prefs?.problem));
      const art = find('.art');
      let candidate, catalogueChoice, preview, previewPet, busy = false, rejected = false;
      const pace = find('.pace');
      const pose = find('.pose');
      const movement = find('.movement');
      find('input[value="' + this.movement + '"]').checked = true;
      const selectedMode = () => movementMode(find('.modes input:checked')?.value);
      const explainMovement = () => {
        find('#travel-note').textContent = {
          stay: placement.keepPosition ? 'Animates in the card without travelling.' : 'Animates in place until you move it.',
          wander: 'Glides, then rests for 15–120 seconds.',
          playful: 'Glides or bounces, then rests for 15–120 seconds.'
        }[selectedMode()];
      };
      explainMovement();
      const changed = () => {
        // Keep removal of the saved pet separate from both kinds of preview.
        dialog.classList.toggle('previewing', Boolean(candidate || (rejected && adoption?.catalogue)));
        dialog.setAttribute('aria-describedby', candidate ? 'pet-name pet-state status' : 'privacy');
        const retimed = this.#active && pace.value !== this.#active.pace;
        const movementPending = retry || selectedMode() !== this.movement;
        find('.invite-local').hidden = !prefs?.friend || prefs.friend.damaged || !prefs.available || !candidate || Boolean(catalogueChoice) || rejected;
        adopt.hidden = (prefs?.friend?.here && !candidate) || Boolean(catalogueChoice) || !adoption || !prefs.available || prefs.deferred || rejected || movementPending ||
          !(candidate || (this.#active && (!this.#adopted || retimed)));
        adopt.textContent = candidate || !this.#adopted ? 'Adopt pet on this browser' : 'Save pace';
        shelf.hidden = !adoption?.catalogue || !prefs.available || prefs.deferred || Boolean(candidate && !catalogueChoice);
        dialog.classList.toggle('browsing', !shelf.hidden);
        // One primary action for the configured pet. Keep temporary previews
        // and pace changes distinct from saving the artwork.
        const direct = !adopt.hidden && !shelf.hidden && !candidate && !retimed;
        use.hidden = direct;
        if (direct) {
          adopt.textContent = 'Adopt pet';
          adopt.setAttribute('aria-description', this.#source === 'default'
            ? 'Save the default pet for this account and view in this browser.'
            : 'Save the shown pet and replace any saved pet for this account and view in this browser.');
          if (adopt.parentNode !== use.parentNode) use.before(adopt);
        } else {
          adopt.removeAttribute('aria-description');
          const row = find(!shelf.hidden && !candidate ? '.management' : '.decisions');
          if (adopt.parentNode !== row) row.prepend(adopt);
        }
        for (const control of shelf.querySelectorAll('[data-pet]')) {
          control.setAttribute('aria-pressed', String(control === catalogueChoice));
        }
        use.textContent = temporary || (adoption && (candidate || retimed)) ? 'Use for now' : 'Use pet';
        if (adoption && !temporary && movementPending && (candidate || retimed)) {
          use.textContent = 'Try pet and save movement';
        }
        if (catalogueChoice) use.textContent = 'Use pet';
        use.disabled = busy || rejected ||
          (!candidate && !remember.checked && !retimed && !retry && selectedMode() === this.movement);
      };
      movement.onchange = () => { explainMovement(); changed(); };
      movement.onclick = event => {
        if (event.target.matches('input') && this.#temporaryMode && !temporary) {
          retry = true;
          changed();
        }
      };
      remember.onchange = changed;
      pace.onchange = () => {
        if (!previewPet) return;
        previewPet.pace = pace.value;
        preview?.play(pose.value);
        preview?.use(previewPet);
        changed();
      };
      pose.onchange = () => preview?.play(pose.value);
      const details = find('details');
      details.ontoggle = () => preview?.pause(details.open || dialog.hidden);

      const meet = find('.meet');
      const story = find('.story');
      const showStory = open => {
        dialog.classList.toggle('reading', open);
        dialog.setAttribute('aria-describedby', open ? 'pet-name trait pet-state' :
          candidate ? 'pet-name pet-state status' : 'privacy');
        story.hidden = !open;
        meet.setAttribute('aria-expanded', String(open));
        find('#pet-title span').textContent = open ? 'Meet your pet' : 'Choose a pet';
        dialog.scrollTop = 0;
        if (open) story.focus({ preventScroll: true });
        else meet.focus();
      };
      meet.onclick = () => {
        if (!busy && !meet.hidden && !details.open && story.hidden) showStory(true);
      };
      find('.back').onclick = () => showStory(false);
      const clearArt = () => {
        preview?.destroy();
        preview = undefined;
        discardPet(previewPet);
        previewPet = undefined;
        art.replaceChildren();
      };
      const display = () => {
        if (!story.hidden) showStory(false);
        clearArt();
        art.hidden = false;
        const pet = candidate ?? this.#active;
        const profile = profileFor(pet);
        meet.hidden = find('.trait').hidden = !profile;
        find('.trait').textContent = profile?.title ?? '';
        find('.intro').textContent = profile?.intro ?? '';
        find('.anecdote').textContent = profile?.story ?? '';
        const source = find('.profile-source');
        if (profile) {
          source.href = 'https://github.com/senyo888/codex-pets/blob/7ec8850648ff506ac433c1e3d33bbe8d8a10fdc6/pets/' +
            profile.id + '/README.md#personality';
        } else source.removeAttribute('href');
        find('#pet-name').textContent = pet?.name ?? (adoption ? 'Built-in pet' : 'Sprout');
        const label = this.#source === 'visitor' ? 'Visiting' : this.#adopted ? 'Adopted' : this.#source === 'default' ? 'Default' :
          this.#source === 'temporary' ? 'Temporary' : adoption ? 'Included with Taplin' : 'Current pet';
        find('small').textContent = candidate ? 'Preview' : label;
        const options = find('.motion-options');
        options.hidden = !pet && (!adoption?.catalogue || !prefs.available);
        options.disabled = !pet;
        if (!pet) {
          pose.replaceChildren(new Option('Idle', 'idle'));
          pace.value = 'normal';
          art.replaceChildren(sprout.cloneNode(true));
          return;
        }
        const labels = { right: 'Run right', left: 'Run left', wave: 'Wave', jump: 'Jump',
          failed: 'Oops', waiting: 'Waiting', running: 'Thinking', review: 'Attentive', rest: 'At rest' };
        pose.replaceChildren(new Option('Idle', 'idle'));
        for (const [key] of extraPoses) {
          if (pet.motions[key]) pose.add(new Option(labels[key] ?? 'Look ' + (Number(key.slice(4)) * 22.5) + '°', key));
        }
        pose.disabled = pose.length === 1;
        pace.value = pet.pace;
        const count = Object.values(pet.motions).reduce((sum, a) => sum + a.length / (cellWidth * cellHeight * 4), idleFrames);
        find('small').textContent += ' · ' + count + ' poses';
        try {
          const strip = idleStrip();
          strip.getContext('2d').drawImage(pet.strip, 0, 0);
          previewPet = { ...pet, strip };
          preview = new PetMotion(art, null, true);
          if (dialog.hidden || details.open) preview.pause(true);
          preview.use(previewPet);
        } catch {
          clearArt();
          art.hidden = true;
          find('.motion-options').hidden = true;
        }
      };
      const close = () => {
        if (this.#close !== close) return;
        this.#close = undefined;
        operation.abort();
        this.#fileVisibility = undefined;
        button.style.display = '';
        this.#next = undefined;
        clearAddress();
        clearArt();
        discardPet(candidate);
        candidate = undefined;
        if (!signal.aborted) motion.pause(false);
        input.value = '';
        if (dialog.open) dialog.close();
        host.remove();
        if (!signal.aborted) {
          if (prefs?.friend && (dirty || !prefs.loaded)) queueMicrotask(reconcile);
          else if (prefs && !prefs.loaded) returnToPet();
          placement.resume();
        }
      };
      this.#close = close;
      const select = files => {
        if (this.#close !== close || busy || !active()) return;
        discardPet(candidate);
        candidate = catalogueChoice = undefined;
        rejected = true;
        display();
        changed();
        status.classList.remove('error');
        status.textContent = 'Checking the file pair…';
        this.#next = {
          files, active,
          ready(pet) {
            candidate = pet;
            display();
            if (!preview) {
              discardPet(candidate);
              candidate = undefined;
              display();
              status.classList.add('error');
              status.textContent = 'Could not preview the new pet. Your current pet is unchanged.';
              return;
            }
            rejected = false;
            changed();
            const label = document.createElement('bdi');
            label.textContent = pet.name;
            status.replaceChildren(label, !adoption ? ' is ready. Choose Use pet to apply.' :
              !prefs.available || prefs.deferred ? ' can be used temporarily. Reload to check storage.' :
                ' is ready. Adopting replaces the saved pet for this account and view.');
          },
          fail(message) {
            status.classList.add('error');
            status.textContent = message + ' Your current pet is unchanged.';
          }
        };
        this.#drain();
      };
      // Opening a system file provider can hide the page before the input
      // returns. Suspend only this modal and defer reading until visible.
      // Navigation, sign-out and pagehide still abort the entire mount.
      let returned = false;
      const finish = () => {
        if (this.#close !== close) return;
        if (dialog.hidden) { returned = true; return; }
        if (!active()) return;
        this.#fileVisibility = undefined;
        // Two files are valid. A third is enough to detect extra selections.
        const files = Array.prototype.slice.call(input.files, 0, 3);
        input.value = '';
        if (files.length) select(files);
      };
      input.onchange = finish;
      input.oncancel = event => { event.stopPropagation(); finish(); };
      const choose = find('.choose');
      // Leaving again supersedes an unfinished read. Its result may arrive
      // while this dialog is suspended, even if the next chooser is cancelled.
      const cancelRead = () => {
        if (!this.#next) return;
        this.#next = undefined;
        rejected = false;
        status.textContent = '';
        changed();
      };
      const leavingForDownload = (returnTo = choose) => {
        cancelRead();
        clearAddress();
        find('details').open = false;
        returnTo.focus();
        this.#fileVisibility = hidden => {
          dialog.hidden = hidden;
          preview?.pause(hidden || details.open);
          button.style.display = hidden ? 'none' : '';
          if (!hidden) {
            this.#fileVisibility = undefined;
            returnTo.focus();
          }
        };
      };
      openLink.onclick = () => {
        const url = checkAddress();
        if (!url || this.#close !== close || busy) return;
        const link = document.createElement('a');
        link.href = url.href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        leavingForDownload();
        link.click();
      };
      choose.onclick = () => {
        if (!active()) return;
        cancelRead();
        find('details').open = false;
        clearAddress();
        returned = false;
        this.#fileVisibility = hidden => {
          dialog.hidden = hidden;
          preview?.pause(hidden || details.open);
          button.style.display = hidden ? 'none' : '';
          if (!hidden) {
            choose.focus();
            if (returned) finish();
          }
        };
        input.click();
      };
      find('.sample').hidden = !sample;
      find('.sample').onclick = () => select(sample());
      restore.hidden = !this.#active;
      const apply = async action => {
        if (this.#close !== close || busy) return;
        const chosen = action === 'use' ? candidate ?? this.#active : undefined;
        const next = chosen ? { ...chosen, pace: pace.value } : undefined;
        const remove = action === 'forget';
        const mode = remove ? defaultMovement :
          action === 'use' ? selectedMode() : this.movement;
        if (choice && action === 'use' && (mode !== this.movement || retry)) {
          // Returning to the configured movement clears just this key.
          if (!temporary) {
            const result = choice.write(mode === (adoption?.movement ?? defaultMovement) ? null : mode, recorded);
            if (signal.aborted || this.#close !== close) return;
            if (result !== 'saved') {
              status.classList.add('error');
              if (result === 'conflict') {
                status.textContent = 'This choice or session changed. Reopen the picker before applying movement.';
              } else {
                temporary = true;
                find('#privacy').textContent = 'Movement changes are temporary on this browser.';
                use.textContent = 'Use for now';
                status.textContent = 'Could not save movement. Choose Use for now to apply it only in this view.';
              }
              return;
            }
          }
          this.#temporaryMode = temporary ? { baseline: recorded } : undefined;
        }
        if (!adoption && (remove || saved || (action === 'use' && remember.checked))) {
          busy = true;
          find('details').inert = true;
          this.#next = undefined;
          const controls = [...root.querySelectorAll('button:not(.cancel),input,select')].filter(el => !el.disabled);
          for (const control of controls) control.disabled = true;
          status.textContent = remove ? 'Removing saved choices…' : 'Saving on this browser…';
          try {
            const problem = remove ? await prefs.forget(operation.signal)
              : await prefs.save(next, placement.current(), operation.signal, placement.keepPosition, mode);
            if (problem && !signal.aborted) button.getRootNode().querySelector('[role=status]').textContent = problem;
          } catch {
            if (this.#close !== close) return;
            busy = false;
            find('details').inert = false;
            for (const control of controls) control.disabled = false;
            status.classList.add('error');
            status.textContent = remove ? 'Could not remove saved choices. Allow browser storage and retry.' :
              saved ? 'Could not update saved choices. Reload to check or try again.' :
                'Could not save. Uncheck Remember to use this pet temporarily.';
            (remove ? forget : saved ? action === 'restore' ? restore : use : remember).focus();
            return;
          }
          if (this.#close !== close) return;
        }
        if (remove) placement.clear();
        this.movement = mode;
        if (adoption && (candidate || next?.pace !== this.#active?.pace || action === 'restore')) {
          this.#source = 'temporary';
        }
        if (chosen !== this.#active) discardPet(this.#active);
        this.#active = next;
        if (chosen === candidate) candidate = undefined;
        motion.play('idle');
        render();
        close();
      };
      // Fetch only after a trusted choice. Keep the live pet and both preference
      // stores untouched while the user compares previews or changes the pace.
      const previewEntry = async (control, entry) => {
        if (busy || this.#close !== close || shelf.hidden || control.disabled) return;
        const current = () => !signal.aborted && this.#close === close && !operation.signal.aborted;
        busy = true;
        this.#next = undefined;
        // Keep the previous preview painted until the new one is verified.
        // Native disabled buttons lose focus. Leave the catalogue focusable
        // and guard repeat activation with busy instead.
        control.focus({ preventScroll: true });
        control.setAttribute('aria-busy', 'true');
        for (const item of shelf.querySelectorAll('button')) {
          item.setAttribute('aria-disabled', 'true');
          if (item.hasAttribute('data-pet')) item.setAttribute('aria-pressed', 'false');
        }
        const controls = [...root.querySelectorAll('button:not(.cancel,[data-pet]),input,select')].filter(el => !el.disabled);
        for (const el of controls) el.disabled = true;
        details.inert = true;
        status.classList.remove('error');
        status.textContent = 'Checking ' + entry.name + '…';
        let decoded;
        try {
          adoption.session();
          const files = await cataloguePet(entry, operation.signal);
          if (!current()) return;
          adoption.session();
          decoded = await this.#decode(files, current);
          if (!current()) return;
          adoption.session();
          if (decoded?.name !== entry.name) throw new Error('Unexpected pet');
          discardPet(candidate);
          candidate = decoded;
          display();
          if (!preview) throw new Error('Preview unavailable');
          catalogueChoice = control;
          rejected = false;
          status.textContent = prefs.saved ? 'Use pet replaces your saved pet on this browser.' :
            'Use pet saves ' + entry.name + ' for this account and view on this browser.';
        } catch {
          if (!current()) return;
          if (candidate !== decoded) discardPet(candidate);
          candidate = catalogueChoice = undefined;
          rejected = true;
          display();
          status.classList.add('error');
          status.textContent = 'Could not verify this pet. Check the local catalogue or pick both files.';
        } finally {
          if (decoded !== candidate) discardPet(decoded);
          if (current()) {
            busy = false;
            control.removeAttribute('aria-busy');
            for (const item of shelf.querySelectorAll('button')) item.removeAttribute('aria-disabled');
            for (const el of controls) el.disabled = false;
            details.inert = false;
            changed();
            if (rejected) status.scrollIntoView({ block: 'nearest' });
          }
        }
      };
      // Keep the original drawing live until the scoped write has committed.
      const saveArtwork = async control => {
        if (!adoption || busy || this.#close !== close || control.hidden || control.disabled) return;
        const remove = control === forget;
        const updateMode = control === use && choice && (retry || selectedMode() !== this.movement);
        const mode = selectedMode();
        if (updateMode && !temporary && choice.read() !== recorded) {
          status.classList.add('error');
          status.textContent = 'Movement changed elsewhere. Reopen the picker to try again. Your pet is unchanged.';
          status.scrollIntoView({ block: 'nearest' });
          return;
        }
        const current = () => !signal.aborted && this.#close === close && !operation.signal.aborted;
        busy = true;
        this.#next = undefined;
        const controls = [...root.querySelectorAll('button:not(.cancel),input,select')].filter(el => !el.disabled);
        for (const el of controls) el.disabled = true;
        details.inert = true;
        status.classList.remove('error');
        let next;
        try {
          adoption.session();
          if (!remove) next = { ...(candidate ?? this.#active), pace: pace.value };
          status.textContent = remove ? 'Removing pet…' : 'Saving on this browser…';
          if (remove) await prefs.forget(operation.signal);
          else await prefs.save(next, null, operation.signal);
          if (!current()) return;
        } catch {
          if (!current()) return;
          busy = false;
          for (const el of controls) el.disabled = false;
          details.inert = false;
          status.classList.add('error');
          status.textContent = 'Could not update the saved pet. Check browser storage and reload before retrying.';
          control.focus({ preventScroll: true });
          status.scrollIntoView({ block: 'nearest' });
          return;
        }
        if (next?.strip !== this.#active?.strip) discardPet(this.#active);
        if (next?.strip === candidate?.strip && next) candidate = undefined;
        this.#active = next;
        this.#source = next ? 'adoption' : undefined;
        if (updateMode) {
          if (!temporary && choice.write(mode === (adoption?.movement ?? defaultMovement) ? null : mode, recorded) !== 'saved') {
            // Artwork committed, but never overwrite a newer movement choice.
            catalogueChoice = undefined;
            busy = false;
            for (const el of controls) el.disabled = false;
            details.inert = false;
            find('.memory').hidden = restore.hidden = false;
            find('#scope-note').textContent = 'Saved for this account and view on this browser.';
            render();
            display();
            changed();
            status.classList.add('error');
            status.textContent = 'Pet saved. Movement could not be saved. Reopen the picker to try again.';
            status.scrollIntoView({ block: 'nearest' });
            find('.cancel').focus({ preventScroll: true });
            return;
          }
          this.movement = mode;
          this.#temporaryMode = temporary ? { baseline: recorded } : undefined;
        }
        motion.play('idle');
        render();
        close();
        button.getRootNode().querySelector('[role=status]').textContent = next ?
          next.name + ' adopted on this browser.' + (updateMode && temporary ? ' Movement is temporary.' : '') :
          'Saved pet removed.';
      };
      for (const entry of launchPets) {
        const link = document.createElement('a');
        link.href = 'https://senyo888.github.io/codex-pets/install/' + entry.id + '/';
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = entry.name + ' ↗';
        find('.installers').append(link);
        if (adoption?.catalogue) {
          const control = document.createElement('button');
          control.type = 'button';
          control.dataset.pet = entry.id;
          control.setAttribute('aria-describedby', 'install-note');
          const title = document.createElement('strong');
          title.textContent = entry.name;
          control.append(title, 'Preview');
          control.onkeydown = event => {
            if (event.key === 'Enter' && event.repeat) event.preventDefault();
          };
          control.onclick = event => {
            if (event.isTrusted) previewEntry(control, entry);
          };
          shelf.querySelector('.row').append(control);
        }
      }
      const visitor = prefs?.friend && prefs.available && visitorPicker({
        dialog, root, slot:prefs.friend, parent:operation.signal, invitation:adoption.invitation,
        decode:(pair, current) => this.#decode(pair, () => current() && active()),
        local:() => ({...candidate, pace:pace.value}),
        pause:value => preview?.pause(value || dialog.hidden || details.open),
        apply:async (next, wasHere, gift) => {
          if (operation.signal.aborted) return discardPet(next);
          if (next) {
            discardPet(this.#active);
            this.#active = next;
            this.#source = 'visitor';
            if (gift) motion.play('jump', 'idle');
            else motion.play('idle');
            render();
          } else if (wasHere || this.#source === 'visitor') {
            await returnToPet();
            // The writer will not receive its own change notification.
            if (!prefs.available) dirty = true;
          }
          close();
        }
      });
      for (const link of root.querySelectorAll('a')) link.onclick = event => {
        if (busy || this.#close !== close) return event.preventDefault();
        leavingForDownload(story.contains(link) ? link : choose);
      };
      adopt.onclick = () => saveArtwork(adopt);
      restore.onclick = () => apply('restore');
      forget.onclick = () => adoption ? saveArtwork(forget) : apply('forget');
      use.onclick = event => {
        if (!catalogueChoice) return apply('use');
        if (event.isTrusted && !details.open && candidate) saveArtwork(use);
      };
      // Rapid native dismissals can issue a non-cancelable dialog cancel.
      // Handle story navigation first, including key repeats after focus returns.
      dialog.onkeydown = event => {
        if (event.key !== 'Escape' || event.isComposing) return;
        if (visitor?.open) {
          event.preventDefault();
          event.stopPropagation();
          if (!event.repeat) visitor.back();
          return;
        }
        if (story.hidden && !(event.repeat && (event.target === meet ||
            event.target.closest?.('.visitor,.invite-local,.browse,.manage-visit')))) return;
        event.preventDefault();
        event.stopPropagation();
        if (!story.hidden) showStory(false);
      };
      dialog.oncancel = event => {
        event.preventDefault();
        if (visitor?.open) visitor.back();
        else if (!story.hidden) showStory(false);
        else close();
      };
      dialog.onclose = close;
      find('.cancel').onclick = close;
      try {
        motion.pause(true);
        display();
        changed();
        button.getRootNode().append(host);
        // Adding the centring rule after mount gives this shadow root its
        // own stylesheet. WebKit otherwise reuses a closed picker's viewport
        // units and media queries after rotation.
        find('style').sheet?.insertRule('dialog { margin: auto }');
        dialog.showModal();
        if (seasonal === doorRequest && visitor) visitor.answer();
      } catch {
        close();
        button.getRootNode().querySelector('[role=status]').textContent = 'Could not open the pet picker. Try again.';
      }
    };
  }
}
