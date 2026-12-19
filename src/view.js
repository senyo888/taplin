function taplinViewType(type) {
  return type === 'custom:taplin-view' || type === 'custom:tapling-view';
}

function viewOptions(config) {
  // Internal cards and overlays omit the type. Never accept a different view.
  if (config?.type !== undefined && !taplinViewType(config.type)) return;
  // A mixed config could silently enable the wrong conversation policy.
  const options = config && Object.hasOwn(config, 'taplin')
    ? (Object.hasOwn(config, 'tapling') ? undefined : config.taplin)
    : config?.tapling;
  const pipeline = options?.pipeline_id === undefined ? 'preferred' : options.pipeline_id;
  // Updating a two-question dashboard must not enable arbitrary commands.
  const conversation = options?.conversation === undefined ? 'trial' : options.conversation;
  const picker = options?.assistant_picker;
  const catalogue = options?.pet_catalogue ?? false;
  if (!options || typeof config.path !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(config.path) ||
      typeof catalogue !== 'boolean' || options.pet_catalogue === null ||
      !['card', 'floating'].includes(options.placement) ||
      !['trial', 'full'].includes(conversation) ||
      (picker !== undefined && (!['built_in', 'all'].includes(picker) ||
        conversation !== 'full' || pipeline !== 'preferred')) ||
      !validSelection(pipeline) || pipeline === 'last_used' ||
      Object.keys(options).some(key => !['placement', 'pipeline_id', 'conversation', 'assistant_picker', 'pet_catalogue'].includes(key))) {
    return;
  }
  return { placement: options.placement, pipeline, path: config.path, conversation, picker, catalogue };
}

// Opt-in Home Assistant custom view. Home Assistant owns its cards and badges.
// Layout, controls and the floating surface stay entirely inside this view.
// One fixed description for this document. Never hold a URL, identity or error.
let floatingStatus = 'No dashboard check yet in this window. Open your floating view first, then return without reloading.';

class TaplinView extends HTMLElement {
  #overlay;
  #card;
  #look;
  #options;
  #dashboard;
  #preview = false;
  #editing = false;
  #hidden = false;
  #context;
  #interrupted = false;
  #binding;
  #lifetime;
  #panel;
  #paw;
  #base;
  #welcome;
  #quiet = false;
  #controls = new Map();
  #launcher = document.createElement('taplin-launcher');

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `
      <style>
        ${doorStyles}
        :host { display:block; color:var(--primary-text-color, CanvasText); font:inherit }
        :host > [hidden], :host > dialog [hidden], [data-taplin="beacon"][hidden] { display:none !important }
        [data-taplin="page"] { height:calc(100dvh - var(--header-height,56px) - 16px); min-height:236px;
          display:flex; flex-direction:column }
        [data-taplin="head"] { display:flex; align-items:center; justify-content:space-between; gap:8px; padding-inline:12px }
        [data-taplin="surface"] { position:relative; overflow:hidden; min-height:180px; flex:1 }
        [data-taplin="slot"] { position:relative; isolation:isolate; --taplin-reserve:52px }
        button[data-taplin="beacon"], :host > dialog button { display:flex; align-items:center; gap:12px; min-height:48px; min-width:48px;
          border:0; border-radius:16px; color:inherit; background:none; padding:0;
          font:inherit; cursor:pointer; touch-action:manipulation; -webkit-tap-highlight-color:transparent }
        button[data-taplin="beacon"]:focus-visible, :host > dialog button:focus-visible { outline:3px solid currentColor; outline-offset:-4px }
        [data-taplin="slot"] button[data-taplin="beacon"]:hover, :host > dialog button:hover { background:color-mix(in srgb, currentColor 7%, transparent) }
        [data-taplin="beacon"] { position:relative; flex:none; border-radius:50%; justify-content:center }
        [data-taplin="beacon"] .speech-paw {
          color-scheme:var(--taplin-scheme, light dark);
          color:var(--secondary-text-color,GrayText); color:light-dark(#5e6977,#bdc7d2);
          width:27px; height:27px; pointer-events:none }
        @media (forced-colors:active) { [data-taplin="beacon"] .speech-paw { color:ButtonText } }
        [data-taplin="slot"] [data-taplin="beacon"] { position:absolute; bottom:2px; left:2px; z-index:1 }
        [data-taplin="slot"] [data-taplin="beacon"] svg { display:none }
        [data-taplin="beacon"]::after {
          content:''; border-radius:50%; width:5px; height:5px;
          --glow:#28efad; --rim:#008162;
          background:radial-gradient(circle, #f1fffc 5%, var(--glow) 42%, var(--rim) 78%);
          box-shadow:0 0 0 .5px var(--rim), 0 0 2px color-mix(in srgb, var(--glow) 45%, transparent) }
        [data-taplin="beacon"][data-state=moving]::after { --glow:#5dc6ff; --rim:#1965dd }
        /* Keep the native button semantics without platform button chrome. */
        [data-taplin="head"] [data-taplin="beacon"] {
          margin-inline-start:auto; -webkit-appearance:none; appearance:none;
          background:transparent; box-shadow:none }
        [data-taplin="head"] [data-taplin="beacon"]::after { position:absolute; bottom:8px; inset-inline-start:var(--lamp-inset,5px) }
        [data-taplin="head"] [data-taplin="beacon"][data-state=hidden]::after {
          bottom:4.5px; --lamp-inset:1.5px; width:8px; height:8px;
          border:2px solid var(--card-background-color,Canvas);
          background:transparent; box-shadow:inset 0 0 0 3px #ca8217,0 0 0 4px #ca821722 }
        @media (forced-colors:active) { [data-taplin="beacon"]::after { outline:3px solid ButtonText } }
        ${panelStyles}
        :host > dialog { box-sizing:border-box; width:min(21rem,92vw); max-height:90dvh;
          border:1px solid var(--line); color:var(--ink);
          background:var(--paper); padding:18px; border-radius:24px;
          font:1rem/1.35 system-ui,sans-serif; box-shadow:0 20px 60px #15193c38; overflow-wrap:anywhere }
        :host > dialog .heading { display:flex; align-items:center; justify-content:space-between }
        :host > dialog h2 { display:flex; align-items:center; gap:8px; margin:0; font-size:1.2rem; letter-spacing:-.025em }
        :host > dialog h2 .at-home { flex:none; width:28px; height:28px }
        .intro-row { display:flex; align-items:center; justify-content:space-between; gap:6px; margin-bottom:8px }
        :host > dialog .intro-row button { padding-inline:6px; color:var(--accent); font-size:.9rem; font-weight:600 }
        :host > dialog .summary { margin:0; color:var(--secondary); font-size:.9rem }
        :host > dialog .done {
          justify-content:center; flex:none; min-width:44px; min-height:44px; border-radius:50%;
          color:var(--secondary); background:var(--tile); font-size:1.45rem; line-height:1 }
        :host > dialog .done:focus-visible { outline:2px solid var(--accent); outline-offset:2px }
        :host > dialog .done:hover { color:var(--ink); background:var(--tint) }
        :host > dialog nav { display:grid; gap:8px }
        :host > dialog nav + nav { margin-top:8px; grid-template-columns:1fr !important }
        :host > dialog nav button { padding:8px 14px; font-weight:550; background:var(--tile) }
        :host > dialog nav button:hover { background:var(--tint) }
        :host > dialog nav button::after { content:''; margin-inline-start:auto; width:7px; height:7px;
          border:solid currentColor; border-width:2px 2px 0 0; transform:rotate(45deg) }
        :host > dialog nav button:dir(rtl)::after { transform:rotate(-135deg) }
        :host > dialog nav .scene::after { display:none }
        .scene span { margin-inline-start:auto; color:var(--secondary); font-size:.9rem }
        .scene[aria-pressed=true] span { color:var(--accent) }
        #scene-hint:empty { display:none }
        :host > dialog nav .choose, :host > dialog nav .choose:hover { color:var(--on); background:var(--accent) }
        :host > dialog nav .choose:hover { box-shadow:inset 0 0 0 2px var(--ink) }
        :host > dialog .tilt { margin-top:12px; border-top:1px solid var(--line); padding-top:6px }
        :host > dialog .tilt button { width:100%; justify-content:space-between; font-weight:550; padding:0 8px }
        :host > dialog .tilt .retry-tilt { color:var(--accent); justify-content:center; grid-column:1 / -1 }
        :host > dialog .tilt button[role=switch]::after {
          content:''; width:40px; height:24px; flex:none; border-radius:16px;
          background:radial-gradient(circle at 12px, var(--paper) 8px, transparent 9px), var(--secondary) }
        :host > dialog .tilt button[aria-checked=true]::after {
          background:radial-gradient(circle at 28px, var(--on) 8px, transparent 9px), var(--accent) }
        :host > dialog .tilt button:disabled { color:var(--secondary); cursor:default }
        :host > dialog .tilt p { margin:0 8px 2px; font-size:.875rem; color:var(--secondary) }
        .floating-check { grid-column:1 / -1; padding-inline:8px; margin-top:6px }
        .floating-check summary { color:var(--accent); cursor:pointer; font-size:.94rem;
          font-weight:600; line-height:1.4; padding-block:12px }
        .floating-check p { color:var(--secondary); font-size:.9rem; line-height:1.4; margin:0 0 6px }
        .sizing { margin-top:12px; padding:10px 8px 0; border-top:1px solid var(--line) }
        .size-row { display:grid; grid-template-columns:auto minmax(58px,1fr) auto; align-items:center; gap:12px }
        .size-row label { font-weight:600; font-size:.94rem }
        .size-row span { display:block; font-size:.85rem; color:var(--secondary); font-variant-numeric:tabular-nums }
        .size-row input { margin:0; width:100%; height:48px; min-width:0; accent-color:var(--accent); cursor:pointer }
        :host > dialog .size-row button { min-width:54px; justify-content:center; color:var(--accent); font-size:.875rem; font-weight:600 }
        :host > dialog .size-row button[aria-pressed=true] { background:var(--tint) }
        .sizing small { color:var(--secondary); font-size:.82rem }
        @media (max-height:450px) and (min-width:540px) {
          :host > dialog { width:min(32rem,92vw); padding:10px 16px }
          :host > dialog[open] { display:grid; grid-template-columns:auto 1fr auto; align-items:center }
          :host > dialog .heading { display:contents }
          :host > dialog .done { grid-column:3; grid-row:1 }
          :host > dialog .intro-row { display:contents }
          :host > dialog .intro-row button { grid-column:1 / -1; justify-content:center }
          :host > dialog .summary { grid-column:2; grid-row:1; text-align:center; margin:0 }
          :host > dialog nav, .sizing, .tilt { grid-column:1 / -1 }
          :host > dialog nav { grid-template-columns:repeat(2,minmax(0,1fr)); gap:6px; margin-top:4px }
          :host > dialog nav:has(.reset:not([hidden])), :host > dialog nav:has(.move[hidden]) {
            grid-template-columns:repeat(3,minmax(0,1fr)) }
          :host > dialog nav + nav { margin-top:8px; grid-template-columns:1fr !important }
          :host > dialog nav button { padding-inline:10px; font-size:.9rem; gap:6px }
          :host > dialog:has(.scene:not([hidden])) { width:min(40rem,96vw) }
          :host > dialog nav:has(.scene:not([hidden])) { grid-template-columns:repeat(4,minmax(0,1fr)) }
          :host > dialog nav:has(.scene:not([hidden])) button {
            padding:3px 6px; justify-content:center; font-size:.875rem; line-height:1.25
          }
          :host > dialog nav:has(.scene:not([hidden])) button::after { display:none }
          :host > dialog .tilt:not([hidden]) { display:grid; grid-template-columns:40% 1fr; align-items:center;
            margin-top:4px; padding-top:0 }
          .sizing { margin-top:4px; padding-top:2px }
        }
        :host > dialog nav + nav:has(.replay:not([hidden])) {
          grid-template-columns:repeat(2,minmax(0,1fr)) !important }
        :host > dialog nav:has(.replay:not([hidden])) button {
          padding:5px; justify-content:center; font-size:.88rem }
        :host > dialog nav:has(.replay:not([hidden])) button::after { display:none }
        @media (forced-colors:active) {
          :host > dialog .tilt button[role=switch]::after { content:'Off' }
          :host > dialog .tilt button[aria-checked=true]::after { content:'On' }
        }
        [data-taplin="scroll"] { box-sizing:border-box; height:100%; overflow:auto; padding:8px 12px 36px }
        [data-taplin="inner"] { max-width:960px; margin:auto; display:grid; gap:12px; grid-template-columns:minmax(0,1fr) }
        [data-taplin="cards"] { display:grid; gap:12px; grid-template-columns:repeat(auto-fit,minmax(min(310px,100%),1fr));
          align-items:start }
        [data-taplin="badges"] { display:flex; flex-wrap:wrap; gap:8px; min-width:0 }
        [data-taplin="badges"]:empty, [data-taplin="slot"]:empty { display:none }
        :host > [role=status] { margin:0; padding:12px }
        :host([data-overlay]) { position:fixed; z-index:5; pointer-events:none; bottom:0 }
        :host([data-overlay]) .page { height:100%; min-height:0 }
        :host([data-overlay]) .surface { min-height:0 }
        :host([data-overlay]) .scroll, :host([data-overlay]) > [role=status] { display:none }
        :host([data-overlay]) dialog, :host([data-overlay]) .beacon { pointer-events:auto }
        /* Only the paw needs this corner. Leave the rest of the row free. */
        :host([data-overlay]) .head { position:absolute; inset:4px 0 auto; z-index:1; pointer-events:none }
        :host([data-overlay]) taplin-launcher { inset:4px 12px max(12px, var(--taplin-bottom,0px), env(safe-area-inset-bottom)) }
        :host .page { position:relative }
        .page[data-welcome] {
          color-scheme:var(--taplin-scheme, light dark);
          --ink:CanvasText; --sub:CanvasText; --blue:LinkText; --chip:ButtonFace;
          --button:ButtonFace; --button-ink:ButtonText; --divider:GrayText;
          background:Canvas; border-radius:22px; isolation:isolate }
        @supports (color:light-dark(white,black)) {
          .page[data-welcome] {
            --ink:light-dark(#152b49,#f0f6ff); --sub:light-dark(#415a76,#b6cbe3);
            --blue:light-dark(#165caa,#8fd7ff); --chip:light-dark(#dceeff,#1a3855);
            --button:light-dark(#135fb9,#93d6ff); --button-ink:light-dark(white,#082442);
            --divider:light-dark(#c6d8eb,#2c4864);
            background:radial-gradient(ellipse at 50% 0%,light-dark(#cfedff,#123251), transparent 62%),
              linear-gradient(165deg,light-dark(#f6fbff,#0c1d31) 40%,light-dark(#e2f6ff,#102940)) }
        }
        .page[data-welcome] .surface { container-type:inline-size;
          --pet-space:clamp(122px,19dvh,186px); --edge:max(6px,env(safe-area-inset-bottom)) }
        .page[data-welcome] taplin-launcher { top:auto; height:var(--pet-space); bottom:var(--edge) }
        .page[data-welcome] .welcome { bottom:calc(var(--pet-space) + var(--edge)) }
        @media (max-height:480px) and (min-width:560px) {
          .page[data-welcome] .welcome { bottom:0; right:36% }
          .page[data-welcome] taplin-launcher { left:65%; top:6px; height:auto }
        }
        .page[data-welcome] .scroll { display:none }
        .page[data-welcome] .beacon .speech-paw { color:var(--sub) }
        .page:not([data-welcome]) .landscape { display:none }
        .landscape { position:absolute; bottom:0; width:100%; height:clamp(90px,22%,210px); z-index:-1;
          border-radius:0 0 22px 22px; color:var(--blue); pointer-events:none }
        .guide-tip { display:none }
        .guide-back:not([hidden]) {
          position:absolute; inset-inline-start:12px; display:flex; align-items:center; gap:6px;
          color:var(--primary-text-color,CanvasText); background:none; border:none; height:44px;
          padding:0 8px; font:600 .9rem/1.2 system-ui; touch-action:manipulation; cursor:pointer
        }
        .head:has(.beacon[data-lamp=right]) .guide-back { left:auto; right:12px }
        .head:has(.beacon[data-lamp=left]) .guide-back { right:auto; left:12px }
        .page[data-placing] .guide-back { visibility:hidden }
        .guide-back:focus-visible { outline:2px solid currentColor; border-radius:12px }
        .page[data-welcome]:not([data-placing]) .beacon:not([data-lamp]) .guide-tip {
          display:flex; align-items:center; gap:7px; pointer-events:none; position:absolute;
          inset-inline-end:100%; font:600 .87rem/1 system-ui; color:var(--blue) }
        .guide-tip svg { width:35px; height:19px }
        .guide-tip:dir(rtl) svg { scale:-1 1 }
        @media (prefers-reduced-motion:no-preference) {
          .guide-tip svg { animation:point-to-paw 1.05s ease-in-out 2 }
          @keyframes point-to-paw { 50% { translate:5px 0 } }
        }
        @media (forced-colors:active) { .landscape { display:none } }
        :host([data-card]) { height:100%; --taplin-card-height:100% }
        :host([data-card]) :is(.page,.surface,.scroll,.inner,.slot,taplin-launcher) {
          height:100%; min-height:0; margin:0; padding:0; max-width:none; overflow:visible; display:block }
        :host([data-card]) :is(.head,.cards) { display:none }
        .head .beacon { z-index:2; user-select:none; -webkit-user-select:none; -webkit-touch-callout:none }
        [data-taplin="head"] button[data-taplin="beacon"] { touch-action:none }
        [data-taplin="head"] .beacon[data-lamp=right]::after { left:auto; right:var(--lamp-inset,5px) }
        [data-taplin="head"] .beacon[data-lamp=left]::after { right:auto; left:var(--lamp-inset,5px) }
        .placement { box-sizing:border-box; position:absolute; pointer-events:auto; z-index:3; inset-inline:6px;
          bottom:max(12px,var(--taplin-bottom,0px),env(safe-area-inset-bottom)); max-height:calc(100% - 80px);
          max-width:23rem; margin:auto; overflow:auto; padding:10px; border-radius:20px;
          color-scheme:var(--taplin-scheme, light dark); color:CanvasText; background:Canvas;
          color:light-dark(#17243b,#f2f6ff); background:light-dark(#fff,#141b26);
          border:1px solid GrayText; border-color:light-dark(#d2ddea,#38495e);
          box-shadow:0 6px 22px #08173433; font:500 .875rem/1.3 system-ui,sans-serif; text-align:center }
        .placement[hidden] { display:none }
        .placement div { display:flex; gap:8px; margin-top:8px }
        .placement button { border:0; border-radius:12px; font:inherit; font-weight:650; min-height:46px;
          padding:6px 12px; cursor:pointer; color:inherit; background:light-dark(#f2f6fb,#202c3c) }
        .placement .save { flex:1; color:light-dark(#fff,#0a2440); background:light-dark(#2355b8,#95c4ff) }
        .placement[data-compact] { padding:2px; border-radius:14px }
        .placement[data-compact] div { margin:0; gap:2px }
        .placement[data-compact] button { padding:4px; min-height:34px }
        .placement[data-compact]:not([data-error]) span { position:absolute; clip-path:inset(50%); width:1px; height:1px; overflow:hidden }
        .placement[data-compact] .save span { display:none }
        .page[data-placing] .badges { pointer-events:none }
        .page[data-placing]::before { content:''; position:absolute; inset:0; z-index:1;
          pointer-events:auto; touch-action:none; background:#09192b25 }
        .page[data-placing] .head { z-index:2 }
        .page[data-placing] .beacon { cursor:grabbing; outline:2px dashed currentColor; outline-offset:-1px }
      </style>
      <p role="status"></p>
      <div class="page" data-taplin="page">
        <div class="head" data-taplin="head">
          <div class="badges" data-taplin="badges"></div>
          <button type="button" class="beacon" data-taplin="beacon" hidden aria-haspopup="dialog" aria-expanded="false">
            ${speechPaw}
            <span class="guide-tip" aria-hidden="true">Settings
              <svg viewBox="0 0 36 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path d="M2 14Q15 4 33 10M26 3L33 10L24 15"/></svg>
            </span>
          </button>
          <button type="button" class="guide-back" hidden><span aria-hidden="true">‹</span> Show guide</button>
        </div>
        <div class="surface" data-taplin="surface"><div class="scroll" data-taplin="scroll"><div class="inner" data-taplin="inner">
          <div class="slot" data-taplin="slot"></div><div class="cards" data-taplin="cards"></div>
        </div></div></div>
        <svg class="landscape" viewBox="0 0 800 170" preserveAspectRatio="none" aria-hidden="true" fill="currentColor">
          <path opacity=".07" d="M0 24Q150 0 356 92T800 55V170H0Z"/>
          <path opacity=".10" d="M0 136Q166 160 436 75T800 41V170H0Z"/>
          <path opacity=".12" d="M0 88Q110 46 325 110T800 91V170H0Z"/>
        </svg>
        <div class="placement" role="group" aria-label="Move paw" hidden>
          <span id="move-tip" role="status"></span>
          <div><button type="button" class="cancel">Cancel</button>
            <button type="button" class="save" aria-label="Save new paw location">Save<span> new paw location</span></button></div>
        </div>
      </div>
      <dialog aria-labelledby="controls-title" aria-describedby="summary">
        <div class="heading"><h2 id="controls-title">${atHomeLogo}Taplin settings</h2>
          <button type="button" class="done" aria-label="Close settings" autofocus>×</button></div>
        <div class="intro-row"><p id="summary" class="summary"></p>
          <button type="button" class="quick" aria-haspopup="dialog">Quick start</button>
        </div>
        <div class="knock-invite" hidden>
          <button type="button" class="door" aria-label="Open the door" aria-describedby="knock-note">
            ${winterDoor}
            <span><strong id="knock-note">Someone’s at the door…</strong><small>Open the door →</small></span>
          </button>
          <button type="button" class="quiet" aria-label="Dismiss seasonal invitation" title="Dismiss seasonal invitation">×</button>
        </div>
        <nav aria-label="Taplin">
          <button type="button" class="choose">Pet and movement</button>
          <button type="button" class="locate"></button>
          <button type="button" class="toggle"></button>
          <button type="button" class="move" hidden>Move paw</button>
          <button type="button" class="reset" hidden>Reset paw</button>
          <button type="button" class="scene" hidden aria-pressed="true" aria-describedby="scene-hint">Lake background<span aria-hidden="true"></span></button>
          <button type="button" class="show-welcome" hidden>Show guide</button>
        </nav>
        <nav aria-label="Administrator" hidden>
          <button type="button" class="setup">Set up Taplin</button>
          <button type="button" class="replay" hidden>Replay knock</button>
        </nav>
        <small id="scene-hint" role="status"></small>
        <details class="floating-check" hidden>
          <summary>Floating pet status</summary>
          <p></p>
        </details>
        <div class="tilt" hidden>
          <button type="button" role="switch" aria-checked="false" aria-describedby="tilt-hint">Follow tilt</button>
          <p id="tilt-hint" role="status"></p>
          <button type="button" class="retry-tilt" hidden>Retry tilt</button>
        </div>
        <div class="sizing" hidden>
          <div class="size-row">
            <div><label for="pet-size">Pet size</label><span class="percent"></span></div>
            <input type="range" id="pet-size" min="75" max="150" step="5" aria-describedby="size-hint">
            <button type="button" class="auto-size" title="Use the device default" aria-pressed="true">Auto</button>
          </div>
          <small id="size-hint" role="status"></small>
        </div>
      </dialog>`;
    // Bind only our own elements before the host supplies badges and cards.
    for (const name of ['.page','.move','.reset','.placement','.head','.badges','.slot','.cards','.surface','.beacon','.toggle','.done',
      '.choose','.locate','.summary','dialog','[role=status]','.tilt','.tilt button','#tilt-hint','.retry-tilt',
      '.sizing','#pet-size','.auto-size','.percent','#size-hint','.floating-check','.setup','.replay','.knock-invite','.quick','#scene-hint','.scene','.guide-back','.show-welcome']) {
      this.#controls.set(name, root.querySelector(name));
    }
    const panel = this.#find('dialog');
    const beacon = this.#find('.beacon');
    const ignoreHeldEnter = event => {
      if (event.key === 'Enter' && event.repeat) event.preventDefault();
    };
    const invitation = root.querySelector('.knock-invite');
    const replay = this.#find('.replay');
    replay.onclick = event => {
      if (!event.isTrusted || !panel.open || replay.hidden || !this.#canReplayKnock()) return;
      const knock = this.#binding.adoption.invitation;
      if (knock.replay()) this.#dismiss();
      else {
        this.#syncDoor();
        invitation.querySelector('.door').focus();
      }
    };
    const answer = (event, open) => {
      const knock = this.#binding?.adoption.invitation;
      if (!event.isTrusted || !panel.open || invitation.hidden || !knock || !this.#canControl() || this.#hidden) return;
      invitation.hidden = true;
      this.#find('.choose').focus({preventScroll:true});
      if (!winterVisit()) return;
      if (open) {
        this.#dismiss();
        this.#launcher.choosePet(undefined, doorRequest);
      } else knock.acknowledge();
    };
    invitation.querySelector('.door').onclick = event => answer(event, true);
    invitation.querySelector('.quiet').onclick = event => answer(event, false);
    beacon.onkeydown = panel.onkeydown = ignoreHeldEnter;
    beacon.onclick = () => {
      if (!this.#canControl() || this.#panel || panel.open || this.#paw?.editing) return;
      const knock = this.#binding?.adoption.invitation;
      knock?.stopHint();
      this.#syncDoor();
      this.#panel = new AbortController();
      this.#launcher.cancelPending(this.#panel.signal);
      const check = this.#find('.floating-check');
      check.open = false;
      check.hidden = Boolean(this.#overlay) || this.#context.admin !== true;
      this.#find('.setup').parentElement.hidden = check.hidden;
      check.querySelector('p').textContent = check.hidden ? '' : floatingStatus;
      this.#showTilt();
      this.#showSize();
      this.#find('#scene-hint').textContent = '';
      panel.showModal();
      this.#find('.beacon').setAttribute('aria-expanded', 'true');
    };
    this.#find('.scene').onclick = () => {
      const binding = this.#binding;
      if (!panel.open || !binding?.scene || !this.#canControl() || this.#hidden) return;
      const result = binding.scene.write(binding.background === 'clear' ? null : 'clear', binding.background);
      if (binding !== this.#binding) return;
      this.#showScene();
      this.#find('#scene-hint').textContent = result === 'saved' ? '' : result === 'conflict'
        ? 'Background changed elsewhere. Try again.' : 'Couldn’t save the background on this device.';
    };
    this.#find('.quick').onclick = event => {
      if (!event.isTrusted || !panel.open || !this.#canControl()) return;
      const context = this.#context;
      const signal = this.#panel.signal;
      const active = () => !signal.aborted && panel.open && this.#context === context &&
        !document.hidden && this.#canControl() && context.connection.connected !== false;
      const current = () => active() && !this.#overlay && context.admin === true && context.currentAdmin();
      quickStart(root, {
        signal, active, card:this.#options.placement === 'card', hidden:this.#hidden,
        catalogue:this.#options.catalogue, full:this.#options.conversation === 'full',
        choose:() => { if (active()) this.#find('.choose').click(); },
        admin:current() ? { current, picker:this.#options.picker, pipeline:this.#options.pipeline,
          read:type => {
            if (!current() || !['lovelace/resources','assist_pipeline/pipeline/list'].includes(type)) {
              throw new Error('Check unavailable');
            }
            return context.callWS({ type });
          }
        } : undefined
      });
    };
    this.#find('.guide-back').onclick = this.#find('.show-welcome').onclick = () => {
      if (!this.#canControl() || this.#paw?.editing) return;
      this.#dismiss();
      this.#quiet = false;
      this.#syncWelcome();
      beacon.focus({preventScroll:true});
    };
    this.#find('.setup').onclick = event => {
      if (!event.isTrusted || this.#overlay || !this.#canControl() || !this.#context.admin || !this.#context.currentAdmin() || this.#paw?.editing) return;
      if (!panel.open) {
        if (!this.#welcome || this.interacting || event.currentTarget.getRootNode().host !== this.#welcome) return;
        this.#panel = new AbortController();
        this.#launcher.cancelPending(this.#panel.signal);
      }
      const context = this.#context;
      const signal = this.#panel.signal;
      const trigger = event.currentTarget;
      const app = document.querySelector('home-assistant');
      const stillAdmin = () => this.#context === context && context.admin === true &&
        context.connection.connected !== false && (!app || document.querySelector('home-assistant') === app) &&
        context.currentAdmin();
      // A retained view can lag the root during a user change. Discard an
      // idle roster too, without polling the server or retaining user data.
      const timer = setInterval(() => { if (!stillAdmin()) this.#dismiss(); }, 300);
      signal.addEventListener('abort',() => clearInterval(timer),{once:true});
      panel.close();
      showSetup(root, signal, () => {
        if (signal.aborted || !this.#canControl() || document.hidden || !stillAdmin()) {
          if (!signal.aborted) this.#dismiss();
          throw new Error('Setup session ended');
        }
        return context;
      }, () => {
        this.#dismiss();
        if (this.#canControl()) (trigger.isConnected && trigger.closest('.actions') ? trigger : beacon).focus({ preventScroll:true });
      },trigger.classList.contains('manage'));
    };
    panel.oncancel = event => { event.preventDefault(); this.#dismiss(); };
    panel.onclick = event => {
      if (event.target !== panel) return;
      const r = panel.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) {
        this.#dismiss();
      }
    };
    this.#find('.done').onclick = () => this.#dismiss();
    const slider = this.#find('#pet-size');
    slider.oninput = () => {
      if (this.#panel && !this.#hidden && this.#canControl()) this.#applySize(slider.valueAsNumber);
    };
    slider.onchange = () => this.#saveSize(slider.value);
    this.#find('.auto-size').onclick = () => this.#saveSize(null);
    this.#find('.tilt button').onclick = this.#find('.retry-tilt').onclick = event => {
      if (event.isTrusted && panel.open && this.#canControl() && !this.#hidden) {
        const retry = event.currentTarget === this.#find('.retry-tilt');
        tiltControls.get(this.#launcher)?.toggle(retry);
        if (retry) this.#find('.tilt button').focus({ preventScroll: true });
      }
    };
    this.#launcher.addEventListener('taplin-tilt', () => { if (panel.open) this.#showTilt(); });
    this.#find('.toggle').onclick = () => {
      this.#dismiss();
      this.#binding?.adapter.chat?.clear();
      this.#hidden = !this.#hidden;
      this.#render();
      this.#find('.beacon').focus({ preventScroll: true });
    };
    this.#find('.choose').onclick = () => {
      if (!this.#canControl()) return this.#render();
      this.#dismiss();
      this.#launcher.choosePet();
    };
    this.#find('.locate').onclick = () => {
      this.#dismiss();
      if (this.#options?.placement === 'card') this.#launcher.focusCard();
      else this.#launcher.resetPosition();
    };
    const endHint = () => this.#launcher.removeAttribute('data-intro');
    this.#launcher.addEventListener('pointerdown', endHint);
    this.#launcher.addEventListener('keydown', endHint);
    this.#launcher.addEventListener('taplin-depart', () => { endHint(); this.#indicator(true); });
    this.#launcher.addEventListener('taplin-return', () => this.#indicator(false));
    this.#launcher.addEventListener('taplin-clearance', () => this.#indicator(false));
  }

  #showScene() {
    const binding = this.#binding;
    const scene = this.#find('.scene');
    scene.hidden = !binding?.scene || this.#hidden;
    if (scene.hidden) { this.#find('.slot').setAttribute('data-clear',''); return; }
    const slot = this.#find('.slot');
    if (!slot.querySelector('.lake')) slot.prepend(lakeside.content.cloneNode(true));
    binding.background = binding.scene.read();
    slot.toggleAttribute('data-clear', binding.background === 'clear');
    scene.setAttribute('aria-pressed',String(binding.background !== 'clear'));
    scene.querySelector('span').textContent = binding.background === 'clear' ? 'Off' : 'On';
  }

  #applySize(value) {
    const scale = value ?? this.#look?.size ?? (tabletLayout() ? 115 : 100);
    const slider = this.#find('#pet-size');
    slider.value = String(scale);
    slider.setAttribute('aria-valuetext', scale + '%');
    this.#find('.percent').textContent = scale + '%';
    this.#find('.auto-size').setAttribute('aria-pressed', String(value == null));
    this.#launcher.setPetScale(scale);
    this.#paw?.layout();
  }

  #showSize() {
    this.#find('.sizing').hidden = this.#hidden;
    const binding = this.#binding;
    const saved = binding.sizeChoice.read();
    binding.expectedSize = saved;
    const n = Number(saved);
    binding.scale = n >= 75 && n <= 150 && n % 5 === 0 && String(n) === saved ? n : null;
    this.#applySize(binding.scale);
    this.#find('#size-hint').textContent = this.#look?.size ? 'Auto uses the configured size.' : '';
  }

  #saveSize(value) {
    if (!this.#panel || this.#hidden || !this.#canControl()) return;
    const binding = this.#binding;
    const result = binding.sizeChoice.write(value, binding.expectedSize);
    if (this.#binding !== binding) return;
    this.#showSize();
    if (result !== 'saved') this.#find('#size-hint').textContent = result === 'conflict'
      ? 'Size changed elsewhere. Adjust it again.' : 'Couldn’t save this size. Check browser storage.';
  }

  #showTilt() {
    const section = this.#find('.tilt');
    const state = tiltControls.get(this.#launcher)?.state();
    section.hidden = this.#hidden || !state ||
      !(navigator.maxTouchPoints || matchMedia('(any-pointer: coarse)').matches);
    if (section.hidden) return;
    const control = this.#find('.tilt button');
    control.disabled = state.blocked;
    control.setAttribute('aria-checked', String(state.enabled));
    control.setAttribute('aria-busy', String(state.waiting));
    this.#find('.retry-tilt').hidden = !state.retry;
    this.#find('.retry-tilt').textContent = state.clearing ? 'Retry saving Off' : 'Retry tilt';
    this.#find('#tilt-hint').textContent = state.hint;
  }

  #dismiss() {
    if (!this.#panel) return;
    this.#find('dialog').close();
    if (this.#binding) this.#applySize(this.#binding.scale);
    this.#find('.beacon').setAttribute('aria-expanded', 'false');
    this.#panel.abort();
    this.#panel = undefined;
  }

  #explainKnock(pet) {
    if (this.#panel || this.#hidden || !this.#canControl() || this.#paw?.editing ||
        !this.#launcher.canShowKnock || this.#launcher.interacting) return;
    const notice = document.createElement('dialog');
    notice.className = 'knock-note';
    notice.setAttribute('aria-labelledby','visitor-heading');
    notice.setAttribute('aria-describedby','visitor-message');
    notice.innerHTML = `
      <div class="winter">${winterDoor}</div>
      <h2 id="visitor-heading">Knock, knock!</h2>
      <div id="visitor-message">${this.#launcher.canInvite ?
        '<p>I asked who was there. “Ho, ho, ho!” Three hints and still no name.</p>' +
        '<p>Choose <strong>Open the door</strong> in settings to meet our special guest.</p>' :
        '<p>Pocket Santa is visiting and he’s practising his grand entrance. I’ll act surprised if you will.</p>' +
        '<p>Choose <strong>Open the door</strong> in settings to see his gift again.</p>'}</div>
      <footer>
        <button type="button" autofocus>Close</button>
        <button type="button" class="open-paw">${speechPaw}Open paw</button>
      </footer>`;
    const panel = this.#panel = new AbortController();
    this.#launcher.cancelPending(panel.signal);
    this.shadowRoot.append(notice);
    panel.signal.addEventListener('abort', () => {
      notice.close();
      notice.remove();
    }, {once:true});
    const finish = settings => {
      if (panel !== this.#panel) return;
      this.#dismiss();
      if (!this.#canControl() || this.#hidden || document.hidden) return;
      if (!settings) return pet.focus({preventScroll:true});
      this.#find('.beacon').click();
      const invitation = this.#find('.knock-invite');
      if (!invitation.hidden) invitation.querySelector('.door').focus();
    };
    notice.onkeydown = event => { if (event.key === 'Enter' && event.repeat) event.preventDefault(); };
    notice.oncancel = event => { event.preventDefault(); finish(false); };
    notice.onclose = () => finish(false);
    notice.querySelector('button').onclick = () => finish(false);
    notice.querySelector('.open-paw').onclick = event => { if (event.isTrusted) finish(true); };
    notice.showModal();
  }

  #canReplayKnock() {
    return !this.#overlay && !this.#hidden && !document.hidden && this.#canControl() &&
      this.#context.admin === true && this.#context.currentAdmin() &&
      this.#context.connection.connected !== false && this.#launcher.canShowKnock &&
      Boolean(this.#binding?.adoption.invitation && winterVisit());
  }

  #syncDoor() {
    const knock = this.#binding?.adoption.invitation;
    const replay = this.#canReplayKnock();
    this.#find('.replay').hidden = !replay;
    this.#find('.knock-invite').hidden = this.#hidden ||
      !(replay && knock.replaying() || this.#launcher.canInvite && knock?.pending());
  }

  #canControl() {
    // Another cached view may own the only active launcher.
    return this.#eligible() && owner === this.#launcher;
  }

  #indicator(moving) {
    const button = this.#find('.beacon');
    button.hidden = !this.#canControl();
    const layout = this.#options?.placement === 'card' ? 'Card' : 'Floating';
    button.dataset.state = this.#hidden ? 'hidden' : moving ? 'moving' : 'visible';
    const text = this.#hidden ? 'Pet hidden' :
      moving ? 'Pet moving' : 'Pet visible';
    button.title = 'Taplin settings · ' + text;
    button.setAttribute('aria-label', button.title);
    this.#find('.summary').textContent = layout + ' · ' + text;
  }

  #find(selector) { return this.#controls.get(selector); }

  // Only the overlay adapter supplies a second, read-only input surface.
  bindCard(active, defaults, allow) {
    if (this.isConnected || this.#overlay || this.#card) throw new Error('Bind before connecting');
    this.#card = { address:location.pathname, active, allow, defaultPet:catalogueEntry(defaults.pet) };
    this.#look = defaults;
    this.setAttribute('data-card', '');
  }

  bindOverlay(target, active, defaultPet, allow, look) {
    this.#look = look;
    if (this.isConnected || this.#overlay) throw new Error('Bind before connecting');
    this.#overlay = { address:location.pathname, target, active, defaultPet, allow };
    this.setAttribute('data-overlay', '');
  }

  deferOverlayResume(waiting) {
    if (this.#overlay) this.#launcher.deferResume(waiting);
  }
  get overlayTarget() { return this.#overlay?.target; }
  get overlayStatus() {
    if (this.#find('.beacon').hidden) return 'Another view is active or the connection is still loading.';
    if (this.#hidden) return 'The pet is hidden. Open the paw and choose Show pet.';
    return this.#launcher.shadowRoot?.querySelector('button.pet:not([data-restoring])')
      ? 'The pet and paw were added to the last floating view.'
      : 'The paw was added. The pet is still loading.';
  }
  get chatOpen() { return this.#launcher.chatOpen; }
  get interacting() { return Boolean(this.#paw?.editing || this.#panel || this.#launcher.interacting); }

  fitPaw(controlBottom) {
    if (!this.#overlay || !controlBottom) return;
    this.#overlay.controlBottom = controlBottom;
    const paw = this.#find('.beacon');
    if (paw.hidden || this.#paw?.layout() || this.interacting) return;
    const box = this.getBoundingClientRect();
    const target = paw.getBoundingClientRect();
    if (!target.width) return;
    const top = box.top + 4;
    const head = this.#find('.head');
    const right = getComputedStyle(head).direction !== 'rtl';
    const bottom = this.#launcher.getBoundingClientRect().bottom;
    const limit = bottom - this.#launcher.petSize - 4 - target.height;
    // Probe a bounded set of positions. Never push the paw off screen.
    // If all are occupied the user can still move the paw.
    let shift = 0, inward = 0;
    search: for (const offset of [0, 56, 112]) {
      if (offset + target.width + 12 > box.width / 2) break;
      const x = right ? box.right - 36 - offset : box.left + 36 + offset;
      for (let y = top, i = 0; i < 4 && y <= limit; i++) {
        const blocked = Math.max(controlBottom(x, y + 24), controlBottom(x - 20, y + 5),
          controlBottom(x + 20, y + 5), controlBottom(x - 20, y + 43), controlBottom(x + 20, y + 43));
        if (blocked <= y) {
          shift = y - top;
          inward = right ? -offset : offset;
          break search;
        }
        y = Math.ceil(blocked + 4);
      }
    }
    paw.style.left = inward + 'px';
    paw.style.top = shift + 'px';
    this.#launcher.reservePaw(paw.getBoundingClientRect());
  }

  // Never replace a host's cards, badges, a native overlay or a card preview.
  #syncWelcome() {
    const page = this.#find('.page');
    const previous = this.#welcome;
    const eligible = this.#binding && !this.#overlay && !this.#card && this.#canControl() &&
      this.#options.placement === 'floating' && !this.#find('.cards').childElementCount &&
      !this.#find('.badges').childElementCount;
    this.#find('.guide-back').hidden = this.#find('.show-welcome').hidden = !eligible || !this.#quiet || this.#hidden;
    if (eligible && !this.#quiet && !this.#hidden) {
      if (!this.#welcome) {
        this.#welcome = welcomePage(this.#context.admin === true, this.#options.conversation === 'full',
          this.#find('.setup').onclick, () => {
            this.#quiet = true;
            this.#syncWelcome();
            this.#find('.guide-back').focus({preventScroll:true});
          });
        this.#find('.surface').prepend(this.#welcome);
        page.setAttribute('data-welcome','');
        this.#launcher.showChatTip();
      }
    } else if (this.#welcome) {
      this.#welcome.remove();
      this.#welcome = undefined;
      page.removeAttribute('data-welcome');
      this.#launcher.removeAttribute('data-intro');
    }
    // The stage changes height without resizing the header or page. Update
    // the paw rectangle in launcher coordinates before the next frame.
    if (previous !== this.#welcome) this.#paw?.layout();
  }

  set cards(nodes) { this.#find('.cards').replaceChildren(...(nodes ?? [])); this.#syncWelcome(); }
  set badges(nodes) { this.#find('.badges').replaceChildren(...(nodes ?? [])); this.#syncWelcome(); }
  set lovelace(value) { this.#dashboard = value; this.#render(); }
  set preview(value) { this.#preview = value !== false; this.#render(); }
  set editMode(value) { this.#editing = value !== false; this.#render(); }

  setConfig(config) {
    const options = viewOptions(config);
    if (!options) {
      this.#options = undefined;
      this.#stop();
      this.#render();
      throw new Error('Check Taplin type, path, placement, pipeline_id, conversation, assistant_picker and pet_catalogue');
    }
    if (!this.#options || Object.keys(options).some(key => this.#options[key] !== options[key])) {
      this.#stop();
      this.#options = options;
    }
    this.#render();
  }

  set hass(value) {
    const dark = value?.themes?.darkMode;
    const scheme = typeof dark === 'boolean' ? (dark ? 'dark' : 'light') : '';
    if (this.style.getPropertyValue('--taplin-scheme') !== scheme) {
      this.style.setProperty('--taplin-scheme', scheme);
    }
    const { user, connection, connected } = value ?? {};
    const valid = connected === true && user?.is_active !== false && connection?.connected !== false && validSelection(user?.id) &&
      typeof value.callWS === 'function' && typeof connection?.subscribeMessage === 'function';
    const old = this.#context;
    if (valid) this.#interrupted = false;
    else if (old) this.#interrupted = true;
    if (!valid || old?.id !== user.id || old?.admin !== user.is_admin ||
        old?.owner !== user.is_owner || old?.connection !== connection) {
      this.#stop();
      if (old) forgetSessionChats(old);
      this.#hidden = false;
      this.#quiet = false;
      this.#context = valid ? { id: user.id, admin: user.is_admin, owner: user.is_owner, connection } : undefined;
    }
    if (valid) {
      this.#context.callWS = message => value.callWS(message);
      this.#context.currentAdmin = () => (!document.querySelector('home-assistant') || currentSettingsAdmin(this.#context)) &&
        value.user?.is_admin === true && value.user?.id === this.#context.id &&
        value.connected === true && value.user?.is_active !== false && value.connection === this.#context.connection;
    }
    this.#render();
  }

  connectedCallback() {
    this.#base = '/' + location.pathname.split('/')[1] + '/';
    this.#lifetime = new AbortController();
    const options = { signal: this.#lifetime.signal };
    window.addEventListener('pagehide', () => this.#dismiss(), options);
    window.addEventListener('resize', () => {
      if (this.#binding && this.#binding.scale === null) this.#applySize(null);
    }, options);
    document.addEventListener('visibilitychange', () => {
      if (this.#binding && !sameAppSession(this.#context)) return this.#render();
      if (document.hidden) this.#dismiss();
    }, options);
    const navigate = () => this.#render();
    window.addEventListener('popstate', navigate, options);
    if (window.navigation) window.navigation.addEventListener('currententrychange', navigate, options);
    else {
      // pushState does not fire popstate. Older clients may keep this element
      // connected while the route changes. Never patch the host's history.
      let last = location.pathname;
      const timer = setInterval(() => {
        if (last !== location.pathname) {
          last = location.pathname;
          navigate();
        }
      }, 250);
      options.signal.addEventListener('abort', () => clearInterval(timer), { once: true });
    }
    available.addEventListener('available', () => {
      if (!owner && this.#binding && this.#eligible()) this.#update();
    }, options);
    this.#render();
  }

  disconnectedCallback() {
    this.#lifetime?.abort();
    this.#stop();
    // Home Assistant can reattach this view without reassigning lovelace.
    // Keep its live edit flag alongside config, but require a fresh session.
    this.#context = undefined;
    this.#interrupted = false;
    this.#hidden = false;
  }

  #stop() {
    this.#dismiss();
    this.#paw?.destroy();
    this.#paw = undefined;
    this.#find('.slot').setAttribute('data-clear','');
    this.#find('.guide-back').hidden = true;
    this.#binding?.dispose();
    this.#binding = undefined;
    this.#syncWelcome();
    this.#launcher.remove();
  }

  #eligible() {
    return this.isConnected && this.#options && this.#context && !this.#preview &&
      !this.#editing && this.#dashboard?.editMode === false && sameAppSession(this.#context) && ((this.#overlay || this.#card)
        ? location.pathname === (this.#overlay ?? this.#card).address
        : dedicatedViewAddress(this, this.#dashboard, this.#base, this.#options)) &&
      (!this.#card || this.#card.active(this.#context)) && (!this.#overlay || this.#overlay.active(this.#context));
  }

  #render() {
    if (!this.isConnected) return;
    // A wake or host check can beat the pending Assist turn's disconnect
    // listener. Preserve its warning before releasing the old session.
    const current = this.#context;
    const app = current && document.querySelector('home-assistant')?.hass;
    if (current && (current.connection.connected === false ||
        (app?.connected === false && app.connection === current.connection && app.user?.id === current.id))) {
      this.hass = null;
      return;
    }
    const eligible = this.#eligible();
    const card = this.#options?.placement === 'card';
    const status = this.#find('[role=status]');
    const beacon = this.#find('.beacon');
    beacon.hidden = !this.#canControl();
    status.hidden = eligible === true;
    if (!eligible) {
      this.#stop();
      if (this.#context && !sameAppSession(this.#context)) forgetSessionChats(this.#context);
      status.textContent = this.#interrupted ?
        'Taplin lost its connection. Check the result before trying again. Reload if it stays offline.' :
        !this.#context ? 'Taplin needs a signed-in connection.' :
        'Taplin is paused. Return to the active dashboard outside edit mode.';
      return;
    }
    if (this.#binding?.hidden === this.#hidden) {
      if (!this.#hidden) this.#launcher.resumeDashboard();
      return;
    }
    this.#find('.choose').hidden = this.#hidden;
    this.#find('.locate').hidden = this.#hidden;
    this.#find('.locate').textContent = card ? 'Focus card' : 'Reset position';
    this.#find('.toggle').textContent = this.#hidden ? 'Show pet' : 'Hide pet';
    this.#find(card && (!this.#hidden || this.#card) ? '.slot' : '.head').append(beacon);
    if (!this.#binding) {
      const context = this.#context;
      const { placement, pipeline } = this.#options;
      const disconnected = () => { if (this.#context === context) this.hass = null; };
      const scope = ['ha', context.id, this.#base, this.#options.path];
      if (this.#card) scope.push('card');
      const session = () => {
        if (context.connection.connected === false) disconnected();
        if (this.#binding !== binding || this.#context !== context || this.#hidden ||
            !this.#eligible() || document.hidden) {
          if (this.#binding === binding && !this.#eligible()) this.#render();
          throw new DOMException('Disconnected', 'NetworkError');
        }
        return context;
      };
      // HA can mutate a retained tab or switch accounts without calling a
      // setter. Cards and overlays already monitor their own host.
      const monitor = this.#card || this.#overlay ? undefined : setInterval(() => {
        if (!this.#eligible()) this.#render();
      }, 250);
      const binding = this.#binding = {
        adapter: assistAdapter(this.#options, scope, session, disconnected, (this.#overlay ?? this.#card)?.allow, context,
          this.#card ? 'card' : this.#overlay ? 'overlay' : 'view'),
        adoption: { key: JSON.stringify(scope), session, catalogue: this.#options.catalogue,
          invitation: this.#options.catalogue ? invitationFor(context.id, session, () => {
            const panel = this.#find('dialog');
            if (panel.open && this.#binding === binding && this.#canControl()) {
              this.#syncDoor();
              return true;
            }
            return false;
          }, pet => this.#explainKnock(pet)) : undefined,
          movement:this.#look?.movement, defaultPet: this.#overlay?.defaultPet ?? this.#card?.defaultPet },
        movementChoice: browserChoice('movement', scope, session),
        sizeChoice: browserChoice('size', scope, session),
        scene: card ? browserChoice('scene', scope, session) : undefined,
        dispose: () => {
          clearInterval(monitor);
          tiltChoices.delete(this.#launcher);
          context.connection.removeEventListener?.('disconnected', disconnected);
        }
      };
      // One device preference across this account's opted-in views.
      const key = 'taplin:tilt:v1:' + JSON.stringify(['ha', context.id]);
      tiltChoices.set(this.#launcher, { key, session, ...storedChoice(key, session) });
      context.connection.addEventListener?.('disconnected', disconnected);
      this.#launcher.placeIn(this.#find(card ? '.slot' : '.surface'));
      this.#showSize();
      this.#launcher.setConfig({ type: 'custom:taplin-launcher', placement, pipeline_id: pipeline });
    }
    this.#find('.move').hidden = card;
    if (!card && !this.#paw) {
      const binding = this.#binding;
      const context = this.#context;
      const active = () => this.#binding === binding && this.#context === context &&
        context.connection.connected !== false && !document.hidden && this.#canControl();
      const choice = browserChoice('paw', ['ha', context.id, this.#base, this.#options.path], () => {
        if (!active()) throw new DOMException('Inactive view', 'InvalidStateError');
      });
      this.#paw = pawPlacement({
        page:this.#find('.page'), button:beacon, bar:this.#find('.placement'),
        move:this.#find('.move'), reset:this.#find('.reset'), launcher:this.#launcher,
        active, choice, dismiss:() => this.#dismiss(), fit:() => this.fitPaw(this.#overlay?.controlBottom)
      });
    }
    this.#binding.hidden = this.#hidden;
    this.#showScene();
    this.#update();
  }

  #update() {
    this.#launcher.updateDashboard({
      enabled: !this.#hidden, active: true, editing: false, blocked: false, preview: false,
      petScope: this.#context, movementChoice: this.#binding.movementChoice, adoption: this.#binding.adoption
    }, this.#binding.adapter);
    // A hidden pet still owns its Show button. Keep the slot before the
    // queued availability signal can wake a cached copy of this view.
    // Removing the launcher on navigation releases the slot as usual.
    if (this.#hidden && !owner) owner = this.#launcher;
    this.#indicator(false);
    this.#syncWelcome();
    this.#paw?.layout();
  }
}

if (!customElements.get('taplin-view')) customElements.define('taplin-view', TaplinView);
if (!customElements.get('tapling-view')) customElements.define('tapling-view', class extends TaplinView {});
