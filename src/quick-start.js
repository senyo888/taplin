// An optional guide on the active launcher. No first-visit flags, automatic
// checks or sign-in prompts. Keep the settings dialog under it for Back.
function quickStart(parent, { signal, card, catalogue, hidden, full, active, choose, admin }) {
  const host = document.createElement('div');
  const root = host.attachShadow({ mode:'open' });
  root.innerHTML = `<style>
    ${panelStyles}
    ${companionStyles}
    dialog { width:min(93vw,25rem); max-width:100%; max-height:90dvh; padding:0; color:var(--ink);
      background:var(--paper); border:1px solid var(--line); border-radius:24px; overflow-wrap:anywhere;
      box-shadow:0 18px 58px #0c15253d; font:1rem/1.38 system-ui,sans-serif; pointer-events:auto }
    dialog[open] { display:flex; flex-direction:column }
    header, footer { display:flex; align-items:center; gap:10px; flex:none; padding:16px 18px }
    header { padding-bottom:8px }
    header svg { width:36px; height:36px; flex:none }
    footer { border-top:1px solid var(--line) }
    footer button { flex:1; min-height:48px }
    button.primary { color:var(--on); background:var(--accent); border-color:transparent }
    main { min-height:0; overflow:auto; overscroll-behavior:contain; padding:6px 18px 16px }
    main:focus-visible { outline:2px solid var(--accent); outline-offset:-2px }
    section, ol, dl, aside { display:grid; gap:12px; margin:0 }
    ol { padding:0; counter-reset:step; list-style:none }
    li { display:grid; gap:2px 10px; grid-template-columns:auto 1fr }
    li::before { counter-increment:step; content:counter(step); grid-row:span 2; text-align:center;
      border-radius:50%; color:var(--accent); background:var(--tint); font-weight:700;
      width:30px; height:30px; line-height:30px }
    aside, dl div { background:var(--tile); border-radius:16px; padding:12px }
    aside { gap:6px }
    aside button { color:var(--accent); background:var(--tint) }
    dl { gap:8px }
    dt { font-weight:650 }
    dd { margin:3px 0 0; font-size:.9rem; color:var(--secondary) }
    [data-result=ok] dd { color:var(--accent) }
    [data-result=issue] dd { color:var(--warn) }
    [role=status] { font-weight:600; color:var(--ink) }
    h2:focus { outline:none }
    [data-result=ok] { display:flex; justify-content:space-between; gap:6px; align-items:center; flex-wrap:wrap }
    [data-result=ok] dd { margin:0; font-weight:600 }
    @media (max-height:720px) {
      header, footer { padding:10px 14px }
      main { padding:4px 14px 12px }
      ol, section, dl { gap:8px }
      aside, dl div { padding:8px }
      li { gap:1px 8px }
      h3, dt { font-size:.95rem }
      p, dd { font-size:.86rem }
      #next { flex:1.6 }
    }
    @media (max-height:460px) { header, footer { padding-block:6px } }
  </style>
  <dialog aria-labelledby="guide-title">
    <header>${atHomeLogo}<h2 id="guide-title" tabindex="-1">Welcome to Taplin</h2></header>
    <main tabindex="0" aria-labelledby="guide-title">
      <section id="intro">
        <ol>
          <li><h3>Make it yours</h3><p id="pet-tip"></p></li>
          <li><h3 id="place-title"></h3><p id="place-tip"></p></li>
          <li><h3>Start a chat</h3><p id="chat-tip"></p></li>
        </ol>
        <p>Assist can control devices, use external services and keep history.</p>
        <aside hidden>
          <button id="check">Check installation</button>
          <p id="disclosure"></p>
        </aside>
      </section>
      <section id="results" hidden>
        <p role="status"></p>
        <dl></dl>
        <p>These checks don’t send a message or change settings.</p>
      </section>
    </main>
    <footer><button id="back">Back</button><button id="next" class="primary">Choose a pet</button></footer>
  </dialog>`;
  parent.append(host);
  const find = selector => root.querySelector(selector);
  const dialog = find('dialog');
  const title = find('h2');
  const next = find('#next');
  const check = find('#check');
  find('#pet-tip').textContent = hidden ? 'Choose Show pet in settings first.' : catalogue
    ? 'Preview a pet. Use pet saves it for this account and view on this browser.'
    : 'Open Pet and movement to preview a local pet. Choose Use for now to try it.';
  find('#place-title').textContent = card ? 'Find the settings light' : 'Move your companion';
  find('#place-tip').textContent = card
    ? 'Tap the light at the bottom left for settings. Your pet moves inside the card. Choose Stay to keep it in place.'
    : 'Drag or use the arrow keys. Tap the paw for settings or hold to move it.';
  find('#chat-tip').textContent = 'Tap the pet to open Assist. ' + (full
    ? 'Send or Enter submits. With a saved assistant, tap the pet to pause for up to 5 minutes. Temporary chats clear on close. × or Escape clears any open chat.'
    : 'Choose a trial question and press Send. Tap again to close.');
  find('aside').hidden = !admin;
  find('#disclosure').textContent = catalogue
    ? 'Checks registration, assistants and local artwork (5 MB).'
    : 'Checks the module registration and assistant list. This view has the catalogue off.';
  next.hidden = hidden;
  let job;
  function cancel() {
    job?.abort();
    job = undefined;
  }
  function leave() {
    cancel();
    signal.removeEventListener('abort', leave);
    dialog.close();
    host.remove();
  }
  signal.addEventListener('abort', leave, { once:true });
  function back() {
    if (find('#results').hidden) {
      leave();
      if (active()) parent.querySelector('.quick').focus({ preventScroll:true });
      return;
    }
    cancel();
    find('#results').hidden = true;
    find('#intro').hidden = false;
    title.textContent = 'Welcome to Taplin';
    next.hidden = hidden;
    next.textContent = 'Choose a pet';
    check.focus();
  }
  dialog.oncancel = event => { event.preventDefault(); back(); };
  find('#back').onclick = back;
  next.onclick = event => {
    if (!event.isTrusted || !active()) return;
    if (!find('#results').hidden) return inspect();
    if (!hidden) { leave(); choose(); }
  };
  check.onclick = event => { if (event.isTrusted && active() && admin) inspect(); };

  function inspect() {
    if (!admin || !admin.current() || job) return;
    find('#intro').hidden = true;
    find('#results').hidden = false;
    title.textContent = 'Installation check';
    title.focus({ preventScroll:true });
    find('main').scrollTop = 0;
    const status = find('[role=status]');
    status.textContent = 'Checking this installation…';
    next.hidden = true;
    const list = find('dl');
    list.replaceChildren();
    const current = job = new AbortController();
    const stillHere = () => job === current && !signal.aborted && active() && admin.current();
    const rows = [];
    function row(label, task) {
      const item = document.createElement('div');
      const key = document.createElement('dt');
      const value = document.createElement('dd');
      key.textContent = label;
      value.textContent = 'Checking…';
      item.append(key, value);
      list.append(item);
      rows.push(item);
      Promise.resolve().then(() => {
        if (!stillHere()) return;
        return task(current.signal);
      }).then(problem => {
        if (!stillHere()) return;
        item.dataset.result = problem ? 'issue' : 'ok';
        value.textContent = problem || 'Verified';
      }).catch(() => {
        if (!stillHere()) return;
        item.dataset.result = 'issue';
        value.textContent = 'Couldn’t check. Check the connection and try again.';
      }).finally(() => {
        if (job === current && rows.every(el => el.dataset.result)) finish();
      });
    }
    function finish() {
      if (job !== current) return;
      const allowed = stillHere();
      cancel();
      if (!allowed) return leave();
      for (const el of rows) {
        if (el.dataset.result) continue;
        el.dataset.result = 'issue';
        el.querySelector('dd').textContent = 'Timed out. Check the connection and try again.';
      }
      const good = rows.filter(el => el.dataset.result === 'ok').length;
      status.textContent = good + ' of ' + rows.length + ' checks passed' +
        (good === rows.length ? '.' : '. Review the items below.');
      next.textContent = 'Check again';
      next.hidden = false;
    }
    const deadline = setTimeout(finish, 18000);
    current.signal.addEventListener('abort', () => clearTimeout(deadline), { once:true });
    row('Module registration', async () => {
      const item = registeredModule(await admin.read('lovelace/resources'));
      if (!item) return 'Check Dashboard resources for a single local Taplin JavaScript module with valid settings.';
      if (new URL(item.url, location.origin).href !== import.meta.url) return 'The settings have changed. Reload Home Assistant before checking again.';
    });
    row('Text assistant listed', async () => {
      const available = assistantChoices(await admin.read('assist_pipeline/pipeline/list'),admin.picker);
      if (!available.some(choice => admin.picker || (admin.pipeline === 'preferred' ? choice.preferred : choice.id === admin.pipeline))) {
        return admin.picker === 'built_in' ? 'No built-in assistant listed. Check Home Assistant’s voice assistant settings.'
          : 'No matching assistant listed for this view. Check the configured pipeline.';
      }
    });
    if (catalogue) for (const pet of launchPets) {
      row(pet.name + ' artwork', async signal => {
        try { await cataloguePet(pet,signal,'no-store'); }
        catch { return 'File missing or unreadable. Restore the matching WebP beside taplin.js and try again.'; }
      });
    }
  }
  dialog.showModal();
  title.focus({ preventScroll:true });
}
