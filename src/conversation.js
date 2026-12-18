// Keep existing keys across the Taplin rename.
function browserChoice(category, scope, session) {
  return storedChoice('tapling:' + category + ':v1:' + JSON.stringify(scope), session);
}

function storedChoice(key, session) {
  function read() {
    try { return localStorage.getItem(key); } catch { return undefined; }
  }
  function write(value, expected) {
    try { session?.(); } catch { return 'conflict'; }
    if (read() !== expected) return 'conflict';
    if (expected === undefined) return 'unavailable';
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch { /* Browser storage can be disabled or full. */ }
    const actual = read();
    if (actual === value) return 'saved';
    return actual === expected ? 'unavailable' : 'conflict';
  }
  return Object.freeze({ read, write });
}

// Compare the entire record with a fresh host listing before use.
function assistantDefaults(scope, session) {
  return browserChoice('assistant', scope, session);
}

function assistantRecord(choice) {
  return JSON.stringify([choice.id, choice.engine, choice.name]);
}

function matchesSavedAssistant(choice, saved) {
  // D50 is a display-only change for the built-in assistant. The current
  // list has already passed the resident filter. Keep the stored record
  // unchanged for rollback and compare the live name again on every Send.
  return assistantRecord(choice) === saved ||
    (choice.builtIn && choice.name === 'Taplin' &&
     JSON.stringify([choice.id, choice.engine, 'Tapling']) === saved);
}

// Use the layout viewport so a soft keyboard alone doesn't change the scale.
function touchLayout() {
  return navigator.maxTouchPoints > 0 || matchMedia('(any-pointer: coarse)').matches;
}

function tabletLayout(height = innerHeight) {
  return touchLayout() && Math.min(innerWidth, height) >= 700;
}

// A phone Return can arrive as a key, an editing action, or both. After
// dictation some keyboards label even a deliberate Enter as key code 229.
// Wait for the editing action in that case. Never infer Send from draft text.
function bindChatReturn(input, submit, options) {
  let composing = false, suppressUntil = 0, returnUntil = 0, pendingBreak;
  const reset = () => {
    suppressUntil = returnUntil = 0;
    pendingBreak = undefined;
  };
  const guard = () => {
    reset();
    suppressUntil = performance.now() + 150;
  };
  input.addEventListener('compositionstart', () => { reset(); composing = true; }, options);
  input.addEventListener('compositionend', () => {
    // Confirming an IME candidate can produce one trailing paragraph action.
    composing = false;
    guard();
  }, options);
  input.addEventListener('blur', () => { reset(); composing = false; }, options);
  // Some keyboards report keyup before the final composition edit.
  input.addEventListener('keyup', () => { returnUntil = 0; pendingBreak = undefined; }, options);
  for (const type of ['paste', 'drop']) input.addEventListener(type, guard, options);
  input.addEventListener('keydown', event => {
    returnUntil = 0;
    pendingBreak = undefined;
    if (event.key !== 'Enter' && event.code !== 'NumpadEnter' && event.keyCode !== 13) return;
    if (composing || event.isComposing || event.shiftKey || event.altKey ||
        event.ctrlKey || event.metaKey || event.defaultPrevented) return guard();
    if (event.repeat) {
      event.preventDefault();
      return guard();
    }
    if (event.keyCode === 229 || !event.cancelable) {
      returnUntil = performance.now() + 150;
      return;
    }
    event.preventDefault();
    guard();
    submit();
  }, options);
  const lineBreak = event => event.inputType === 'insertLineBreak' || event.inputType === 'insertParagraph' ||
    (performance.now() < returnUntil && event.inputType === 'insertText' && /^\r?\n$/.test(event.data));
  input.addEventListener('beforeinput', event => {
    pendingBreak = undefined;
    if (event.defaultPrevented || composing || event.isComposing ||
        performance.now() < suppressUntil || !lineBreak(event)) return;
    if (!event.cancelable) {
      // Only undo the exact edit the keypad announced, including a selection.
      const { value, selectionStart: start, selectionEnd: end } = input;
      pendingBreak = { value, start, end };
      return;
    }
    event.preventDefault();
    guard();
    submit();
  }, options);
  input.addEventListener('input', event => {
    const prior = pendingBreak;
    pendingBreak = undefined;
    if (!prior || composing || event.isComposing || !lineBreak(event)) return;
    const { value, start, end } = prior;
    if (input.value !== value.slice(0, start) + '\n' + value.slice(end)) return;
    input.value = value;
    input.setSelectionRange(start, end);
    guard();
    submit();
  }, options);
}

// The modal makes the original launcher inert. Give the same artwork a
// button inside it and consume the closing click before releasing the modal.
function bindPetDismissal(button, close, options) {
  let press, accepted = false;
  const cancel = () => { press = undefined; accepted = false; };
  button.addEventListener('pointerdown', event => {
    cancel();
    if (!event.isPrimary || event.button !== 0) return;
    press = { id: event.pointerId, x: event.clientX, y: event.clientY,
      time: event.timeStamp, bounds: button.getBoundingClientRect() };
    // Keep the keyboard and viewport in place until the click is resolved.
    event.preventDefault();
  }, options);
  const moved = event => Math.hypot(event.clientX - press.x, event.clientY - press.y) >= 7;
  button.addEventListener('pointermove', event => {
    if (press?.id === event.pointerId && moved(event)) cancel();
  }, options);
  button.addEventListener('pointerup', event => {
    if (press?.id !== event.pointerId) return;
    // Touch capture can deliver the release after a viewport change has
    // moved the pet to the header, even if the finger never moved.
    const bounds = button.getBoundingClientRect();
    if (['x', 'y', 'width', 'height'].some(key => press.bounds[key] !== bounds[key])) return cancel();
    accepted = !moved(event) && event.timeStamp - press.time < 550;
    press = undefined;
  }, options);
  button.addEventListener('pointerleave', () => { if (press) cancel(); }, options);
  button.addEventListener('lostpointercapture', event => {
    if (press?.id === event.pointerId) cancel();
  }, options);
  window.addEventListener('blur', cancel, options);
  button.addEventListener('pointercancel', cancel, options);
  button.addEventListener('contextmenu', cancel, options);
  button.addEventListener('keydown', event => {
    if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
  }, options);
  button.addEventListener('click', event => {
    event.stopPropagation();
    const dismiss = event.detail === 0 || accepted;
    cancel();
    if (dismiss) close(event);
  }, options);
}

// Shared only by Taplin dialogs. The host can override the device scheme
// without leaking colours to dashboard cards or changing the user's theme.
const panelStyles = `
  :host > dialog {
    color-scheme: var(--taplin-scheme, light dark);
    --paper: Canvas; --ink: CanvasText; --secondary: CanvasText; --line: GrayText;
    --tile: ButtonFace; --accent: LinkText; --tint: ButtonFace; --on: Canvas; --warn: CanvasText;
    --field: GrayText;
  }
  @supports (color: light-dark(white, black)) {
    :host > dialog {
      --paper: light-dark(#ffffff, #141b26); --ink: light-dark(#17243b, #f2f6ff);
      --secondary: light-dark(#50617a, #b3c3db); --line: light-dark(#d2ddea, #38495e);
      --tile: light-dark(#f2f6fb, #202c3c); --field: light-dark(#79889e, #758aa5);
      --accent: light-dark(#2355b8, #95c4ff); --tint: light-dark(#e9f2ff, #233c59);
      --on: light-dark(white, #0c203a); --warn: light-dark(#ac322d, #ffada5);
    }
  }
  :host > dialog::backdrop { background: #07142766; backdrop-filter: blur(4px) }
`;

// The transport belongs to one immutable host context. Only a checked
// snapshot can cross mounts. Only the current request can finish a turn.
function showConversation(parent, anchor, adapter, { pipeline, signal, opened, title = 'Text Assist' }, motion, card = false) {
  if (signal.aborted) return;
  adapter.chat?.begin();
  const container = document.createElement('div');
  const root = container.attachShadow({ mode: 'open' });
  root.innerHTML = `
    <style>
      ${petStyles}
      ${panelStyles}
      * { box-sizing: border-box }
      [hidden] { display: none !important }
      /* Resolve both Companion and OS insets, even when supplied as calc(). */
      .safe {
        position: fixed; visibility: hidden; pointer-events: none;
        top: max(var(--safe-area-inset-top, 0px), env(safe-area-inset-top, 0px));
        right: max(var(--safe-area-inset-right, 0px), env(safe-area-inset-right, 0px));
        bottom: max(var(--safe-area-inset-bottom, 0px), env(safe-area-inset-bottom, 0px));
        left: max(var(--safe-area-inset-left, 0px), env(safe-area-inset-left, 0px));
      }
      dialog {
        pointer-events: auto; position: fixed; inset: auto; margin: 0; padding: 0;
        max-width: none; max-height: none; border: 1px solid var(--line); border-radius: 24px;
        background: var(--paper); color: var(--ink); font: 1rem/1.42 system-ui, sans-serif;
        box-shadow: 0 22px 64px -12px #0a162c52, 0 4px 12px #0a162c0d; overflow: visible;
      }
      .panel {
        display: grid; height: 100%; grid-template-columns: minmax(0,1fr);
        grid-template-rows: auto minmax(4.5rem,1fr) auto auto;
        overflow: auto; overscroll-behavior: contain; border-radius: inherit;
      }
      dialog[data-side]::after {
        content: ''; position: absolute; left: var(--tip); width: 14px; height: 14px;
        background: var(--paper); transform: translateX(-50%) rotate(45deg);
        border: 1px solid var(--line);
      }
      dialog[data-side=above]::after { bottom: -8px; border-top: none; border-left: none }
      dialog[data-side=below]::after { top: -8px; border-bottom: none; border-right: none }
      :host > dialog::backdrop { background: #0d1e361c; backdrop-filter: none }
      :host > dialog.center::backdrop { background: #0d1e365c; backdrop-filter: blur(4px) }
      header, footer, .composer { display: flex; gap: 8px; align-items: center }
      header { justify-content: space-between; padding: 12px 14px 12px 20px; gap: 3px; border-bottom: 1px solid var(--line) }
      .pin header { position: sticky; top: 0; z-index: 1; background: var(--paper) }
      header:has(.companion) { padding-inline-start: 12px }
      dialog[data-side] header { padding-inline-start: 20px }
      .companion {
        position: relative; margin-inline-end: 5px; -webkit-tap-highlight-color: transparent;
        width: 48px; height: 48px; flex: none; border: none; padding: 0;
        background: transparent; border-radius: 50%; touch-action: manipulation;
      }
      dialog > .companion {
        position: absolute; left: var(--pet-left);
        width: var(--pet-size); height: var(--pet-size); margin: 0;
        min-width: 0; min-height: 0; z-index: 2;
      }
      dialog[data-side=above] > .companion { top: calc(100% + 13px) }
      dialog[data-side=below] > .companion { bottom: calc(100% + 13px) }
      .full header .companion { width: clamp(48px, 12vw, 60px); height: clamp(48px, 12vw, 60px) }
      .compact header .companion { width: 48px; height: 48px }
      .companion:empty { display: none }
      .identity { flex: 1; min-width: 0; overflow-wrap: anywhere }
      #identity { max-height: 3em; overflow: auto; font-size: max(12px,.82rem) }
      h2 { font-size: 1.08rem; letter-spacing: -.02em; margin: 0 }
      small { display: block; color: var(--secondary); font-size: .8rem; overflow-wrap: anywhere }
      button {
        min-height: 44px; min-width: 44px; border: 1px solid transparent; border-radius: 14px;
        background: var(--tint); color: var(--accent); padding: 8px 12px; font: 600 .9rem/1.3 system-ui;
        cursor: pointer; overflow-wrap: anywhere;
      }
      button:hover { border-color: currentColor }
      button:focus-visible, .feed:focus-visible { outline: 3px solid var(--accent); outline-offset: -3px }
      header button { color: var(--secondary); background: transparent; border-radius: 50%; padding: 0 }
      header button:not(.companion):is(:hover,:focus-visible) { background: var(--tile); color: var(--ink); border-color: transparent }
      header button:disabled { opacity: .45; cursor: default }
      header svg, .send svg { display: block; margin: auto }
      .close { background: var(--tile) }
      @media (max-width: 365px) {
        header, dialog[data-side] header, header:has(.companion) { padding-inline: 8px; gap: 0 }
        h2 { font-size: 1rem }
        .companion { margin-inline-end: 0 }
      }
      /* The selector is a compact sheet. Scroll only its contents on short screens. */
      dialog.choosing { transform: translateY(-50%) }
      .choosing .panel {
        height: auto; max-height: calc(var(--available) - 2px);
        grid-template-rows: auto minmax(72px,auto);
      }
      .choosing h2 { font-size: max(17px,1.12rem) }
      .choosing #identity { font-size: max(13px,.85rem) }
      .picker {
        min-width: 0; padding: 16px 18px 18px; display: flex; flex-direction: column;
        gap: 12px; overflow: auto; overflow-wrap: anywhere; overscroll-behavior: contain;
      }
      .picker > * { flex: none }
      .picker [role=status]:empty { display: none }
      .picker [role=status], .picker .current { font-size: max(13px,.9rem); line-height: 1.4 }
      .picker .current { color: var(--accent); font-weight: 600 }
      .selection { position: relative; display: block }
      .selection::after {
        content: ''; position: absolute; pointer-events: none; inset-inline-end: 18px; top: 42%;
        width: 8px; height: 8px; border: solid var(--secondary); border-width: 0 2px 2px 0;
        transform: translateY(-50%) rotate(45deg);
      }
      .picker select {
        appearance: none; box-sizing: border-box; display: block; width: 100%; min-width: 0;
        font: 550 max(16px,1rem)/1.35 system-ui,sans-serif; min-height: 48px;
        color: inherit; background: var(--tile); cursor: pointer;
        border: 1px solid var(--field); border-radius: 14px; padding: 10px 14px; padding-inline-end: 40px;
      }
      .picker :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px }
      .picker select:focus-visible { border-color: var(--accent); outline-offset: -2px }
      .provider {
        padding: 13px 14px; border: 1px solid var(--line); border-radius: 14px;
        background: var(--tile); font-size: max(14px,.925rem); line-height: 1.42;
      }
      .provider b { display: block; color: var(--accent) }
      .provider small { margin: 2px 0 9px; font-size: max(12px,.8rem); unicode-bidi: plaintext }
      .consent {
        display: flex; gap: 12px; align-items: center; min-height: 44px;
        font-size: max(14px,.925rem); font-weight: 550; cursor: pointer;
      }
      .consent input { flex: none; margin: 0; margin-inline-start: 2px; width: 22px; height: 22px; accent-color: var(--accent) }
      .scope { font-size: max(13px,.86rem); line-height: 1.4 }
      .actions { display: flex; gap: 8px }
      .actions button { flex: 1; min-width: 0; padding: 6px; font-size: max(13px,.86rem) }
      .actions .forget { background: transparent; border-color: var(--line); color: var(--secondary) }
      .actions .forget:hover { color: var(--ink); border-color: var(--secondary) }
      .use { color: var(--on); background: var(--accent); min-height: 48px; font-size: max(15px,.96rem) }
      .use:focus-visible { outline-color: var(--on); outline-offset: -5px }
      .use:disabled { color: var(--secondary); background: var(--tile); cursor: default; border-color: transparent }
      @media (max-width: 420px), (max-height: 650px) {
        .picker { padding: 13px 15px 15px; gap: 10px }
        .provider { padding: 11px 12px }
        .provider small { margin-bottom: 6px }
      }
      @media (max-height: 620px) {
        .choosing header { padding-block: 5px }
        .picker { padding: 9px 12px 11px; gap: 6px }
        .provider { padding: 8px 10px; line-height: 1.32 }
        .provider small { margin-block: 0 4px }
        .scope { line-height: 1.3 }
      }
      @media (forced-colors: active) {
        .picker select { appearance: auto }
        .selection::after { display: none }
      }
      .feed { overflow: auto; padding: 16px; overscroll-behavior: contain }
      .start { display: grid; gap: 8px; align-content: center; min-height: 100% }
      h3 { margin: 0 0 6px; font-size: 1.13rem; line-height: 1.28; letter-spacing: -.035em }
      .start button { display:flex; align-items:center; justify-content:space-between; gap:8px;
        background:var(--tile); color:var(--ink); font-weight:500; padding-inline:15px 18px; text-align:start }
      .start button::after { content:''; width:7px; height:7px; flex:none; border:solid var(--accent);
        border-width:2px 2px 0 0; transform:rotate(45deg) }
      .start button:dir(rtl)::after { transform:rotate(-135deg) }
      .start button:hover { color:var(--accent); background:var(--tint); border-color:transparent }
      [role=log] { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr) }
      article { width: fit-content; max-width: 92%; padding: 10px 14px; border-radius: 16px; background: var(--tile) }
      article.user { justify-self: end; background: var(--accent); color: var(--on); border-end-end-radius: 4px }
      article.reply, article.hint { border-end-start-radius: 4px }
      article.hint { background: var(--tint) }
      article b { display: block; font-size: .76rem; margin-bottom: 3px; overflow-wrap: anywhere }
      article.reply b, article.hint b { color: var(--accent) }
      article div { white-space: pre-wrap; overflow-wrap: anywhere; unicode-bidi: plaintext }
      [role=status]:not(:empty) { padding: 8px 16px; color: var(--ink); background: var(--tint); font-size: .9rem }
      footer { padding: 10px 14px 14px; flex-wrap: wrap }
      #privacy { width:100%; text-align:center; font-size:max(12px,.78rem); line-height:1.35 }
      .composer { flex: 1 1 100%; min-width: 0; align-items: end; background: var(--tile);
        border-radius: 26px; padding: 4px; border: 1px solid var(--line) }
      .composer:focus-within { border-color: var(--accent); box-shadow: 0 0 0 3px var(--tint) }
      textarea {
        flex: 1; min-width: 0; resize: none; border: 0; color: inherit;
        background: transparent; padding: 11px 0; padding-inline-start: 12px; border-radius: 20px;
        font: inherit; font-size: max(16px, 1rem);
      }
      textarea:focus { outline: none }
      textarea::placeholder { color: var(--secondary) }
      .full textarea { field-sizing: content; min-height: 44px; max-height: 6rem }
      .send { width: 44px; height: 44px; padding: 0; border-radius: 50%; background: var(--accent); color: var(--on) }
      .send:focus-visible { outline-color: var(--on); outline-offset: -5px }
      .send:disabled { color: var(--secondary); background: var(--line); cursor: default; border-color: transparent }
      .stop { margin-inline-end: auto }
      @media (max-height: 430px) {
        header, footer, .feed { padding: 6px 10px }
        dialog:not(.full) footer small { display: none }
        .full textarea { max-height: 48px }
      }
      /* Keep touch controls the same size through intermediate keyboard
         heights. Let a long draft and transcript scroll inside the bubble. */
      .touch:not(.compact) header { padding-block: 6px }
      /* Reserve the portrait height when the pet sits outside the bubble. */
      .touch:not(.compact) .identity {
        min-height: clamp(48px, 12vw, 60px); display: flex; flex-direction: column; justify-content: center;
      }
      .touch.compact .identity { min-height: 48px }
      .touch:not(.compact) footer { padding: 6px 14px 10px; gap: 6px }
      .touch:not(.compact) textarea { max-height: 4rem }
      /* A software keyboard can shrink the visual viewport alone. */
      .touch .panel, .compact .panel { grid-template-rows: auto minmax(44px,1fr) auto auto }
      .compact header, .compact footer, .compact .feed { padding: 4px 8px }
      .compact footer { gap: 4px }
      .compact textarea { max-height: max(48px, 2.4rem); padding-block: 5px }
      .compact .turn:not(:empty) { padding: 4px 8px }
      .compact h2 { font-size: 1rem }
      .compose .panel { grid-template-rows:auto 1px auto auto; align-content:start }
      .compose .feed { padding:0 }
      @media (forced-colors: active) {
        button, textarea, article { border: 1px solid ButtonText }
        textarea:focus { outline: 2px solid Highlight }
      }
    </style>
    <div class="safe" aria-hidden="true"></div>
    <dialog aria-labelledby="title" aria-describedby="identity"><div class="panel">
      <header>
        <button type="button" class="companion" aria-label="Dismiss text Assist" title="Tap to close Assist"></button>
        <div class="identity"><h2 id="title">Text Assist</h2><small id="identity"></small></div>
        <button type="button" class="change" aria-label="Change assistant" title="Change assistant" hidden>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 8h16l-4-4m4 12H4l4 4"/>
          </svg>
        </button>
        <button type="button" class="new" aria-label="New chat" title="New chat" hidden>
          <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 4H6a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3v-3M17 3a2.8 2.8 0 0 1 4 4L12 16l-5 1 1-5zM15 5l4 4"/>
          </svg>
        </button>
        <button type="button" class="close" aria-label="Close" title="Close">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M6 18 18 6"/></svg>
        </button>
      </header>
      <div class="picker" hidden>
        <div role="status"></div>
        <small class="current" hidden></small>
        <button type="button" class="retry" hidden>Try again</button>
        <div class="selection">
          <select id="assistant" aria-label="Choose an assistant" autocomplete="off"></select>
        </div>
        <div class="provider" id="details" hidden>
          <b></b><small dir="auto"></small><span></span>
        </div>
        <label class="consent" hidden>
          <input type="checkbox" autocomplete="off" aria-describedby="details">
          Allow this agent for this Taplin
        </label>
        <small class="scope">Saved for your account on this view in this browser.</small>
        <button type="button" class="use" disabled>Use as default</button>
        <div class="actions" hidden>
          <button type="button" class="back">Back to chat</button>
          <button type="button" class="forget">Forget default</button>
        </div>
      </div>
      <div class="feed" tabindex="0" role="region" aria-label="Conversation">
        <div class="start">
          <h3>What would you like to know?</h3>
          <button type="button">Which lights are on?</button>
          <button type="button">How warm is it?</button>
          <button type="button">Are the blinds open?</button>
        </div>
        <div role="log" aria-label="Messages" aria-live="polite"></div>
      </div>
      <div role="status" class="turn"></div>
      <footer>
        <div class="composer">
          <textarea aria-label="Question" placeholder="Ask a question…" rows="1" maxlength="500"
            autocomplete="off" autocorrect="off" spellcheck="false" autofocus></textarea>
          <button type="button" class="send" aria-label="Send" title="Send" disabled>
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11l7-7 7 7M12 4v16"/></svg>
          </button>
        </div>
        <button type="button" class="stop" hidden>Stop waiting</button>
        <small id="limit" role="alert" hidden>Shorten your message to 500 characters or fewer.</small>
        <small id="privacy">Simulated replies · Closing clears this chat</small>
      </footer>
    </div></dialog>`;

  const find = selector => root.querySelector(selector);
  const dialog = find('dialog');
  const safe = find('.safe');
  const header = find('header');
  const companion = find('.companion');
  if (!motion) companion.remove();
  const log = find('[role=log]');
  const starters = find('.start');
  const feed = find('.feed');
  const status = find('.turn');
  const input = find('textarea');
  const send = find('.send');
  const stop = find('.stop');
  const reset = find('.new');
  const limit = find('#limit');
  const events = new AbortController();
  const options = { signal: events.signal };
  adapter.watchSession?.(events.signal);
  const viewport = window.visualViewport;
  let layoutWidth = innerWidth, layoutHeight = innerHeight;
  let keyboardFrame;
  let label = adapter.label;
  find('#title').textContent = title;
  find('#identity').textContent = label + (anchor ? ' · Offline bubble' : ' · Mock host');
  let selection = {};
  const picker = find('.picker');
  const choose = typeof adapter.listAssistants === 'function';
  const change = find('.change');
  const defaults = adapter.defaults;
  const prompts = adapter.questions;
  const live = Boolean(adapter.conversation);
  const full = adapter.conversation === 'full';
  const chat = adapter.chat;
  function describeDismissal() {
    companion.title = selection.temporary ? 'Close and clear this temporary chat' : 'Pause chat for 5 minutes';
    companion.setAttribute('aria-description', companion.title);
  }
  if (chat) {
    describeDismissal();
    find('.close').title = 'Close and clear chat';
    find('.close').setAttribute('aria-description', 'Clears this chat immediately');
  }
  if (live) {
    find('#identity').textContent = label + ' · Home Assistant';
    find('#privacy').textContent = full ? 'Assist can control devices and may keep history.' :
      'Closing clears this view. Assist may keep history.';
    input.setAttribute('aria-describedby', 'privacy');
    find('.start h3').textContent = 'How can I help?';
  }
  if (full) {
    dialog.classList.add('full');
    // Keep an over-limit paste intact so Send cannot run a truncated command.
    input.removeAttribute('maxlength');
    input.setAttribute('aria-label', 'Message');
    // Request the keyboard's writing tools, keeping saved form autofill off.
    if (!adapter.demo) {
      input.spellcheck = true;
      input.setAttribute('autocorrect', 'on');
      input.setAttribute('autocapitalize', 'sentences');
      input.setAttribute('writingsuggestions', 'true');
    }
    input.setAttribute('enterkeyhint', 'send');
    input.setAttribute('aria-keyshortcuts', 'Enter');
    input.title = 'Enter to send · Shift+Enter for a new line';
    input.placeholder = 'Message Assist…';
    starters.remove();
    if (choose) {
      feed.hidden = find('footer').hidden = true;
      picker.hidden = false;
    }
  } else if (prompts) {
    root.querySelectorAll('.start button').forEach((button, index) => {
      if (prompts[index]) button.textContent = prompts[index];
      else button.remove();
    });
    const note = document.createElement('small');
    note.textContent = 'Live trial · Choose one of these two questions. Tap Send to ask your local assistant.';
    find('.start').append(note);
    input.placeholder = 'Time or day question';
  }
  let pending, conversationId, timer;

  const menu = find('#assistant');
  const consent = find('.consent input');
  const start = find('.use');
  const retry = find('.retry');
  const notice = find('.picker [role=status]');
  const details = find('#details');
  const duplicateNames = new Set();
  const back = find('.back');
  const forget = find('.forget');
  const savedLabel = find('.current');
  let lookup, choices = [], reviewed, saved;

  function reviewChoice() {
    const choice = choices[menu.selectedIndex - 1];
    reviewed = choice;
    consent.checked = false;
    details.hidden = !choice;
    find('.consent').hidden = !choice || choice.builtIn;
    start.disabled = !choice?.builtIn;
    // Hidden descriptions are still announced when referenced by a control.
    if (!choice) {
      menu.removeAttribute('aria-describedby');
      return;
    }
    menu.setAttribute('aria-describedby', 'details');
    find('.provider b').textContent = choice.builtIn ? 'Built-in Home Assistant' : 'Other conversation agent';
    find('.provider small').textContent = duplicateNames.has(choice.name) ?
      choice.engine + ' · Pipeline ' + choice.id : choice.engine;
    find('.provider span').textContent = choice.builtIn
      ? 'Assist can control devices and may keep history.'
      : 'Even a simple question can make this agent read personal notes or use tools. It can control devices. Your provider may receive and keep messages and home data or charge fees.';
  }

  function resumeChat(target) {
    const paused = chat.take(target);
    if (!paused) return;
    conversationId = paused.conversationId;
    for (const [kind, text] of paused.messages) addMessage(kind, text);
    input.value = paused.draft;
    status.textContent = paused.status;
    update();
    if (log.childElementCount) showLatest();
  }

  async function checkConfiguredChat() {
    input.disabled = true;
    status.textContent = 'Checking assistant…';
    const current = lookup = new AbortController();
    const timeout = setTimeout(() => current.abort(), 5000);
    try {
      const target = await chat.resolve(current.signal);
      if (events.signal.aborted || current.signal.aborted) return;
      status.textContent = target ? '' : 'Check the dashboard assistant before sending.';
      if (target) selection.target = assistantRecord(target);
      resumeChat(target);
    } catch {
      if (!events.signal.aborted) status.textContent = 'Couldn’t verify the assistant. Check the dashboard assistant.';
    } finally {
      clearTimeout(timeout);
      if (!events.signal.aborted) {
        if (current.signal.aborted) status.textContent = 'Assistant check timed out. Check the dashboard assistant.';
        chat.clear();
        lookup = undefined;
        input.disabled = false;
        update();
        input.focus({ preventScroll: true });
      }
    }
  }

  function pauseChat() {
    if (!log.childElementCount && !input.value) return;
    // A submitted command may still execute. Never replay it, treat a late
    // result as authoritative, or continue from an uncertain follow-up ID.
    const oversize = input.value.length > 4096;
    chat.pause(selection, {
      messages: Array.from(log.children, item => [item.className, item.lastElementChild.textContent]),
      draft: oversize ? '' : input.value,
      conversationId: pending ? undefined : conversationId,
      status: pending ? 'Reply interrupted. Check the result before trying again.' :
        oversize ? 'The draft was too long to keep.' : status.textContent
    });
  }

  function privacyNotice(builtIn) {
    return adapter.demo ? 'Simulated replies · No request to Assist' : builtIn ?
      'Assist can control devices and may keep history.' :
      'This agent may read personal notes or control devices. Your provider may keep data and charge fees.';
  }

  function showChat(restore = false) {
    const choice = selection.choice;
    label = choice.name;
    find('#identity').textContent = label + (adapter.demo ? ' · Offline demo' : choice.builtIn ? ' · Built-in' : ' · Other agent');
    if (chat) describeDismissal();
    const identity = selection.ambiguous ? choice.engine + ' · Pipeline ' + choice.id + '. ' : '';
    find('#privacy').textContent = identity + privacyNotice(choice.builtIn) +
      (selection.temporary ? ' Unsaved choice until you close this window. An earlier default may return.' : '');
    picker.hidden = true;
    input.disabled = false;
    feed.hidden = status.hidden = find('footer').hidden = false;
    choices = [];
    duplicateNames.clear();
    menu.replaceChildren();
    reviewChoice();
    update();
    if (restore && chat?.has()) resumeChat(choice);
    input.focus({ preventScroll: true });
  }

  function pickerActions(ready = false) {
    back.hidden = !ready || !selection.choice;
    forget.hidden = !ready || typeof saved !== 'string';
    find('.actions').hidden = back.hidden && forget.hidden;
    const scope = saved === undefined ? 'Storage unavailable. This choice lasts until you close Text Assist.' :
      'Your default applies to this account and view in this browser.';
    find('.scope').textContent = !selection.choice ? scope : saved === undefined ?
      scope + ' Confirming clears this chat.' : 'Confirming or forgetting a default clears this chat.';
    start.textContent = saved === undefined ? 'Use until close' : 'Use as default';
  }

  async function loadAssistants(restore = false, reason = '') {
    if (!choose || lookup || pending || events.signal.aborted) return;
    choices = [];
    saved = defaults.read();
    // A saved assistant still needs a fresh permission check. Don't flash
    // the larger centred chooser before the anchored chat on every tap.
    const checking = restore && retry.hidden && !selection.choice && typeof saved === 'string';
    function showPicker() {
      feed.hidden = status.hidden = find('footer').hidden = reset.hidden = change.hidden = true;
      picker.hidden = false;
      input.disabled = false;
      find('#identity').textContent = adapter.demo ? 'Offline demo · Simulated agents' : 'Home Assistant';
      position();
    }
    if (checking) {
      // Reserve the expected notice height without displaying any saved
      // identity, choosing a pipeline or restoring a draft from storage.
      let engine;
      try { engine = JSON.parse(saved)?.[1]; } catch { /* Unverified default. */ }
      find('#privacy').textContent = privacyNotice(engine === 'conversation.home_assistant' || engine === 'homeassistant');
      picker.hidden = true;
      feed.hidden = status.hidden = find('footer').hidden = false;
      input.disabled = send.disabled = true;
      find('#identity').textContent = 'Checking assistant…';
      position();
    } else showPicker();
    savedLabel.textContent = '';
    savedLabel.hidden = true;
    pickerActions();
    duplicateNames.clear();
    menu.replaceChildren(new Option('Select an assistant', ''));
    menu.disabled = true;
    retry.hidden = true;
    reviewChoice();
    notice.textContent = reason || 'Loading assistants…';
    picker.scrollTop = 0;
    const current = lookup = new AbortController();
    const timeout = setTimeout(() => {
      current.abort();
      failed();
    }, 5000);
    current.signal.addEventListener('abort', () => clearTimeout(timeout), { once: true });
    function failed(error) {
      lookup = undefined;
      if (checking) showPicker();
      if (error?.name === 'AssistDeniedError') revokeChat();
      pickerActions(true);
      if (!forget.hidden) {
        savedLabel.hidden = false;
        savedLabel.textContent = 'A saved default exists for this view. Its identity could not be checked.';
      }
      notice.textContent = (reason ? reason + ' ' : '') + (error?.name === 'AssistDeniedError' ?
        'Access denied. Ask an administrator to check assistant permissions.' :
        'No assistants available. Check the dashboard or try again.');
      retry.hidden = false;
      retry.focus({ preventScroll: true });
    }
    try {
      const list = await adapter.listAssistants(current.signal);
      if (current.signal.aborted) return;
      if (selection.choice && !list.some(item => assistantRecord(item) === assistantRecord(selection.choice))) {
        revokeChat();
        reason = 'Your previous assistant is no longer available. Choose again.';
      }
      if (!list.length) {
        chat?.clear();
        return failed();
      }
      const actual = defaults.read();
      if (actual !== saved) {
        restore = false;
        reason = 'Default changed elsewhere. Check the selection.';
        saved = actual;
      }
      pickerActions(true);
      choices = list;
      const names = new Set();
      for (const item of list) {
        if (names.has(item.name)) duplicateNames.add(item.name);
        names.add(item.name);
      }
      const match = list.find(item => matchesSavedAssistant(item, saved));
      if (restore && match) {
        selection = { choice: match, consent: !match.builtIn, expected: saved, ambiguous: duplicateNames.has(match.name) };
        showChat(true);
        return;
      }
      if (checking) showPicker();
      chat?.clear();
      if (match) {
        savedLabel.hidden = false;
        savedLabel.textContent = 'Default · ' + match.name + (duplicateNames.has(match.name) ? ' · ' + match.id : '');
      }
      for (const [index, item] of list.entries()) {
        const name = item.name + (duplicateNames.has(item.name) ? ' · ' + item.id : '') +
          (item.preferred ? ' · Preferred' : '');
        menu.add(new Option(name, String(index)));
        if (item === match || (saved === null && item.preferred && item.builtIn)) menu.selectedIndex = index + 1;
      }
      notice.textContent = reason || (typeof saved === 'string' && !match ? 'Saved assistant unavailable or changed. Choose again.' : '');
      menu.disabled = false;
      reviewChoice();
      menu.focus({ preventScroll: true });
    } catch (error) {
      if (!current.signal.aborted) failed(error);
    } finally {
      clearTimeout(timeout);
      if (lookup === current) lookup = undefined;
    }
  }

  if (choose) {
    change.addEventListener('click', () => loadAssistants(), options);
    menu.addEventListener('change', reviewChoice, options);
    consent.addEventListener('change', () => { start.disabled = !consent.checked; }, options);
    retry.addEventListener('click', () => loadAssistants(!selection.choice), options);
    back.addEventListener('click', () => {
      if (!selection.choice || picker.hidden) return;
      lookup?.abort();
      lookup = undefined;
      showChat();
    }, options);
    forget.addEventListener('click', () => {
      if (picker.hidden || lookup || forget.hidden) return;
      const result = defaults.write(null, saved);
      if (result === 'conflict') return loadAssistants(false, 'Default changed elsewhere. Check the selection.');
      if (result !== 'saved') {
        notice.textContent = 'Could not remove the saved default. Try Forget default again.';
        picker.scrollTop = 0;
        return;
      }
      clearChat();
      selection = {};
      loadAssistants(false, 'Default removed.');
    }, options);
    start.addEventListener('click', () => {
      const choice = choices[menu.selectedIndex - 1];
      if (picker.hidden || lookup || !choice || reviewed !== choice || (!choice.builtIn && !consent.checked)) return;
      const record = assistantRecord(choice);
      const result = defaults.write(record, saved);
      if (result === 'conflict') return loadAssistants(false, 'Default changed elsewhere. Check the selection.');
      clearChat();
      selection = { choice, consent: consent.checked, ambiguous: duplicateNames.has(choice.name),
        temporary: result !== 'saved', expected: result === 'saved' ? record : saved };
      showChat();
    }, options);
  }

  function position() {
    const inset = 12;
    // A phone keyboard can pan the visual viewport, then briefly report a
    // negative offset on release. Keep the header clear of the status area.
    const edges = getComputedStyle(safe);
    const gap = side => Math.max(inset, parseFloat(edges[side]) || 0);
    const vx = viewport?.offsetLeft ?? 0;
    const x = Math.max(0, vx) + gap('left');
    const right = Math.min(innerWidth - gap('right'), vx + (viewport?.width ?? innerWidth) - inset);
    // On iOS, innerHeight can already be the reduced height while the
    // visible rectangle still has a positive offset in layout coordinates.
    // Clamping its bottom to innerHeight subtracts the keyboard pan twice.
    const visibleHeight = viewport?.height || innerHeight;
    if (layoutWidth !== innerWidth) keyboardFrame = undefined;
    layoutHeight = Math.max(innerHeight, document.documentElement.clientHeight,
      layoutWidth === innerWidth ? layoutHeight : 0);
    layoutWidth = innerWidth;
    // Height can recover before the keyboard's last pan clears. Limit
    // that offset to the space actually missing in this orientation.
    const vy = Math.min(viewport?.offsetTop ?? 0, Math.max(0, layoutHeight - visibleHeight));
    const y = Math.max(0, vy) + gap('top');
    const choosing = !picker.hidden;
    dialog.classList.toggle('choosing', choosing);
    dialog.classList.toggle('center', choosing || !anchor || card);
    const keyboardTravel = Math.max(0, layoutHeight - visibleHeight - 80);
    const keyboard = full && !choosing && (keyboardTravel > 0 || vy > 0);
    const bottom = vy + visibleHeight - (keyboard ? inset : gap('bottom'));
    const width = Math.max(1, right - x);
    const height = Math.max(1, bottom - y);
    const tablet = full && tabletLayout(layoutHeight);
    if (!keyboard || !tablet || (keyboardFrame && keyboardFrame.width !== width)) keyboardFrame = undefined;
    const w = Math.min(choosing ? 440 : tablet ? 520 : full ? 440 : anchor ? 372 : 480, width);
    // Choose the resting side in the layout viewport. A rising keyboard
    // reduces the available room. Keep the same edge facing the pet.
    const restingTop = full ? gap('top') : y;
    const restingBottom = full ? layoutHeight - gap('bottom') : bottom;
    const room = Math.max(1, restingBottom - restingTop);
    let h = choosing ? height : Math.min(tablet ? 580 : full ? 488 : anchor ? 414 : 494, room);
    let left = x + (width - w) / 2;
    let side, edge, preferAbove;
    if (anchor && !card && !choosing) {
      const r = anchor.getBoundingClientRect();
      const above = r.top - restingTop - inset;
      const below = restingBottom - r.bottom - inset;
      const required = full ? h * .86 : 334;
      if (r.width >= 44 && r.height >= 44 && r.top >= restingTop && r.bottom <= restingBottom &&
          r.left >= x && r.right <= right && Math.max(above, below) >= required) {
        h = Math.min(h, Math.max(above, below));
        preferAbove = above >= below;
        edge = preferAbove ? r.top - inset : r.bottom + inset;
        left = Math.min(x + width - w, Math.max(x, r.left + r.width / 2 - w / 2));
        if (!keyboard && r.top >= y && r.bottom <= bottom &&
            (preferAbove ? edge - h >= y : edge + h <= bottom)) {
          side = preferAbove ? 'above' : 'below';
        }
        dialog.style.setProperty('--pet-left', r.left - left - 1 + 'px');
        dialog.style.setProperty('--pet-size', r.width + 'px');
        dialog.style.setProperty('--tip', Math.max(30, Math.min(w - 30, r.left + r.width / 2 - left)) + 'px');
      }
    }
    // A fixed descendant of a scrolling, sticky header can disappear when
    // the keyboard resizes the page. Keep one live pet outside that clip,
    // or move it back into the header when the full bubble needs the space.
    if (side) dialog.dataset.side = side;
    else delete dialog.dataset.side;
    if (motion && companion.parentNode !== (side ? dialog : header)) {
      const focused = root.activeElement === companion;
      (side ? dialog : header).prepend(companion);
      if (focused) companion.focus({ preventScroll: true });
    }
    // Keep a new chat as small as its controls. Preserve the pet-facing
    // edge of a floating dialog when the first message expands the feed.
    const composing = full && picker.hidden && !log.childElementCount;
    // Keep padding stable as the keyboard passes compact breakpoints.
    const touch = full && !choosing && touchLayout();
    dialog.classList.toggle('touch', touch);
    const compact = touch ? room < 340 || Boolean(status.textContent) : Math.min(h, height) < 340;
    dialog.classList.toggle('compact', compact);
    dialog.classList.toggle('compose', composing);
    feed.tabIndex = composing ? -1 : 0;
    let controls;
    if (dialog.open && (composing || (tablet && keyboard))) {
      dialog.style.width = w + 'px';
      controls = header.offsetHeight + status.offsetHeight + find('footer').offsetHeight + 3;
    }
    if (composing && dialog.open) h = Math.min(h, controls);
    let top = edge === undefined ? restingTop + (room - h) / 2 : preferAbove ? edge - h : edge;
    h = Math.min(h, height);
    if (keyboard) {
      // A WebView may pan to reveal the caret. Moving it back down on
      // every scroll can provoke another pan. Stay in the shared area
      // while the actual controls fit. The transcript can scroll inside
      // the panel, so its minimum row must not displace the editor.
      if (tablet && dialog.open) {
        // Preserve as much overlap as possible. Once the overlap becomes
        // too short, extend only the edge needed to keep the controls in view.
        const needed = Math.min(controls, height);
        // Release the remembered pan progressively as the keyboard closes.
        const retainedTop = Math.min(keyboardFrame?.top ?? y, gap('top') + keyboardTravel);
        const start = Math.max(y, Math.min(retainedTop, bottom - needed));
        // Keep the old lower edge while it fits. If the keyboard recedes,
        // reclaim the new height without also reapplying the browser pan.
        const unpanned = visibleHeight - inset;
        const previous = keyboardFrame?.bottom ?? bottom;
        const recovered = unpanned > previous + 4 ? unpanned : previous;
        const end = Math.min(bottom, Math.max(recovered, start + needed));
        keyboardFrame = { width, top: start, bottom: end };
      }
      const available = (keyboardFrame?.bottom ?? bottom) - (keyboardFrame?.top ?? y);
      const padded = available - Math.min(24, Math.max(0, available - 340));
      h = Math.min(h, available, Math.max(padded, controls ?? 0));
    }
    top = Math.max(keyboardFrame?.top ?? y, Math.min(top, (keyboardFrame?.bottom ?? bottom) - h));
    if (choosing) {
      dialog.style.setProperty('--available', height + 'px');
      top = y + height / 2;
    }
    Object.assign(dialog.style, { width: w + 'px', height: choosing ? 'auto' : h + 'px',
      left: left + 'px', top: top + 'px' });
    // A wrapped warning can make the panel scroll even when the dialog
    // itself fits. Leave room for a focused control at very large text sizes.
    dialog.classList.toggle('pin', dialog.open && h >= header.offsetHeight + 68);
    revealFocus();
  }

  // Keep scrolling inside this dialog, even at enlarged type sizes.
  function revealFocus() {
    const focus = root.activeElement;
    if (!dialog.open || !focus || focus === dialog) return;
    const target = focus === input ? find('.composer') : focus;
    for (const area of [picker, feed, find('.panel')]) {
      if (!area.contains(target) || area.scrollHeight <= area.clientHeight) continue;
      const rect = target.getBoundingClientRect(), visible = area.getBoundingClientRect();
      const top = area === find('.panel') && dialog.classList.contains('pin') && !header.contains(target)
        ? header.getBoundingClientRect().bottom : visible.top;
      if (rect.top < top) {
        // When the suggestion bar retracts, recover the original padding
        // too, provided the whole composer still fits below the header.
        if (focus === input && dialog.classList.contains('compose') &&
            rect.bottom + area.scrollTop <= visible.bottom) area.scrollTop = 0;
        else area.scrollTop -= Math.ceil(top - rect.top);
      } else if (rect.bottom > visible.bottom) area.scrollTop += Math.ceil(rect.bottom - visible.bottom);
    }
  }

  function addMessage(kind, text) {
    const message = document.createElement('article');
    const author = document.createElement('b');
    const body = document.createElement('div');
    message.className = kind;
    author.textContent = kind === 'user' ? 'You' : kind === 'hint' ? 'Taplin tip' : label;
    body.dir = 'auto';
    body.textContent = text;
    message.append(author, body);
    log.append(message);
    while (log.childElementCount > 24) log.firstElementChild.remove();
  }

  function showLatest() {
    // Measure after swapping the composer and Stop button. Their heights differ.
    // Keep the start of a long reply readable without scrolling the dashboard.
    const start = log.lastElementChild.getBoundingClientRect().top - feed.getBoundingClientRect().top;
    feed.scrollTop += start - 16;
  }

  function update() {
    const busy = Boolean(pending);
    stop.hidden = !busy;
    find('.composer').hidden = busy;
    change.hidden = !choose || !selection.choice || !picker.hidden;
    change.disabled = busy;
    reset.hidden = !log.childElementCount || !picker.hidden;
    reset.disabled = busy;
    limit.hidden = input.value.length <= 500;
    input.setAttribute('aria-invalid', String(!limit.hidden));
    send.disabled = busy || (choose && !selection.choice) || !input.value.trim() || !limit.hidden ||
      Boolean(prompts && !prompts.includes(input.value.trim()));
    if (dialog.open && (full || dialog.classList.contains('choosing'))) position();
  }

  function endRun() {
    const previous = pending;
    pending = undefined;
    clearTimeout(timer);
    previous?.abort();
  }

  function interrupt(message, stopped = false) {
    if (!pending) return;
    endRun();
    conversationId = undefined;
    motion?.play(stopped ? 'rest' : 'failed', 'rest');
    status.textContent = message + ' Check the result before trying again.';
    resumeEditing();
  }

  function resumeEditing() {
    const restore = root.activeElement === stop || !root.activeElement;
    update();
    if (restore) input.focus({ preventScroll: true });
  }

  function clearChat() {
    chat?.clear();
    conversationId = undefined;
    input.value = '';
    status.textContent = '';
    log.replaceChildren();
    starters.hidden = false;
    feed.scrollTop = 0;
    motion?.play('rest', 'rest');
  }

  function revokeChat() {
    clearChat();
    // Without a picker, keep the bound target so the next Send cannot
    // silently follow a preferred-pipeline change after a refusal.
    if (choose) selection = {};
    update();
  }

  function newChat() {
    if (pending || !picker.hidden) return;
    clearChat();
    update();
    input.focus({ preventScroll: true });
  }

  function submit() {
    const text = input.value.trim();
    if (!text || input.disabled || input.value.length > 500 || pending || signal.aborted || !dialog.open ||
        (choose && (!selection.choice || !picker.hidden)) ||
        (prompts && !prompts.includes(text))) return;
    const current = new AbortController();
    pending = current;
    input.value = '';
    starters.hidden = true;
    addMessage('user', text);
    status.textContent = 'Waiting for a reply…';
    motion?.play('running', 'waiting');
    update();
    showLatest();
    stop.focus({ preventScroll: true });
    timer = setTimeout(() => {
      if (pending === current) interrupt('Timed out.');
    }, full ? 20000 : 5000);
    const request = {
      pipeline, startStage: 'intent', endStage: 'intent', input: { text },
      signal: current.signal
    };
    if (conversationId) request.conversationId = conversationId;
    if (live) request.selection = selection;
    async function receive() {
      try {
        const answer = await adapter.runText(request);
        if (current !== pending) return;
        if (answer?.unmatched) {
          endRun();
          conversationId = undefined;
          motion?.play('rest', 'rest');
          status.textContent = '';
          const tip = answer.unmatched === 'no_valid_targets'
            ? 'Assist couldn’t find a match. Try naming a room or device.'
            : 'Assist didn’t recognise that request. Try rephrasing it.';
          addMessage('hint', prompts
            ? 'Assist couldn’t answer that. Select New chat to choose another trial question.'
            : tip);
          resumeEditing();
          showLatest();
          return;
        }
        if (typeof answer?.text !== 'string' || !answer.text.trim()) return interrupt('No reply received.');
        if (answer.text.length > 4096) return interrupt('Reply too long.');
        const id = answer.conversationId;
        conversationId = typeof id === 'string' && id.trim() && id.length <= 256 ? id : undefined;
        endRun();
        status.textContent = '';
        if (full && !conversationId) status.textContent = 'No context returned. Send a complete request next.';
        else if (full && answer.followUp) status.textContent = 'Assist is waiting for your reply.';
        addMessage('reply', answer.text);
        motion?.play('jump', 'rest');
        resumeEditing();
        showLatest();
      } catch (error) {
        if (current === pending) {
          if (live && error?.name === 'AssistantUnavailableError') {
            endRun();
            conversationId = undefined;
            motion?.play('failed', 'rest');
            if (choose) {
              clearChat();
              selection = {};
              loadAssistants(false, 'Assistant unavailable or changed. Nothing sent. Choose again.');
              return;
            }
            status.textContent = 'Local assistant unavailable or changed. Nothing sent. Close this chat and check the dashboard assistant.';
            resumeEditing();
          } else if (error?.name === 'AssistDeniedError') {
            endRun();
            revokeChat();
            const reason = 'Access denied. Check assistant permissions and the result before trying again.';
            if (choose) return loadAssistants(false, reason);
            status.textContent = reason;
            resumeEditing();
          } else interrupt(error?.name === 'NetworkError' ? 'Disconnected.' : 'Assist failed.');
        }
      }
    }
    receive();
  }

  return new Promise(resolve => {
    const resize = new ResizeObserver(position);
    // A tap on an already-focused editor can reopen the keyboard without
    // another focus event. Recheck after the pan and suggestion bar settle.
    let frame, settled;
    function reposition() {
      position();
      if (!full) return;
      cancelAnimationFrame(frame);
      clearTimeout(settled);
      frame = requestAnimationFrame(position);
      settled = setTimeout(position, 420);
    }
    function close(event) {
      const pet = event?.currentTarget === companion;
      try {
        if (chat && (pet || (signal.aborted && chat.leaving()))) pauseChat();
        else chat?.clear();
      } finally {
        dispose();
        resolve(pet && event.detail > 0);
      }
    }
    function dispose() {
      events.abort();
      lookup?.abort();
      signal.removeEventListener('abort', close);
      endRun();
      resize.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(settled);
      motion?.dock(null);
      conversationId = undefined;
      input.value = '';
      log.replaceChildren();
      dialog.close();
      container.remove();
    }
    function edit() {
      if (prompts && !pending) {
        status.textContent = input.value.trim() && !prompts.includes(input.value.trim())
          ? 'Only “What time is it?” and “What day is it?” are available in this trial.' : '';
      }
      if (!pending) motion?.play(input.value ? 'review' : 'rest', 'rest');
      update();
    }
    if (full) bindChatReturn(input, submit, options);
    input.addEventListener('input', edit, options);
    reset.addEventListener('click', () => newChat(), options);
    for (const suggestion of root.querySelectorAll('.start button')) {
      suggestion.addEventListener('click', () => {
        input.value = suggestion.textContent;
        edit();
        input.focus({ preventScroll: true });
      }, options);
    }
    send.addEventListener('click', submit, options);
    dialog.addEventListener('focusin', revealFocus, options);
    input.addEventListener('input', revealFocus, options);
    // Send transfers focus here. A held Enter must not activate both buttons.
    stop.addEventListener('keydown', event => {
      if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
    }, options);
    stop.addEventListener('click', () => interrupt('Stopped waiting.', true), options);
    if (motion) bindPetDismissal(companion, close, options);
    find('.close').addEventListener('click', close, options);
    dialog.addEventListener('cancel', event => { event.preventDefault(); close(); }, options);
    dialog.addEventListener('close', close, options);
    signal.addEventListener('abort', close, { once: true });
    window.addEventListener('resize', reposition, options);
    viewport?.addEventListener('resize', reposition, options);
    viewport?.addEventListener('scroll', reposition, options);
    if (anchor) resize.observe(parent.host);
    resize.observe(safe);
    if (full) {
      window.addEventListener('scroll', reposition, options);
      input.addEventListener('focus', reposition, options);
      input.addEventListener('blur', reposition, options);
      input.addEventListener('pointerup', reposition, options);
      resize.observe(find('header'));
      resize.observe(find('footer'));
    }
    try {
      parent.append(container);
      motion?.dock(companion);
      position();
      dialog.showModal();
      if (full) position();
      opened?.();
      if (choose) loadAssistants(true);
      else if (chat) checkConfiguredChat();
    } catch (error) {
      dispose();
      throw error;
    }
  });
}
