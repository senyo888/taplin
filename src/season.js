// The device calendar is enough. Never ask a host for the date, the user's
// location, account data or a notification permission.
const pocketSanta = visitingPets.find(entry => entry.season === 'christmas');
const heardKnocks = new Set();
const doorRequest = Symbol('Taplin door');

function winterVisit(now = new Date()) {
  const month = now.getMonth();
  if (month === 11) return 'christmas-' + now.getFullYear();
  if (month === 0 && now.getDate() <= 5) return 'christmas-' + (now.getFullYear() - 1);
}

function invitationFor(account, session, ready, explain) {
  const choice = browserChoice('invitation', ['ha', account], session);
  const key = () => JSON.stringify([account, winterVisit()]);
  let quiet, cancelTip, replaySeason, play, notice;
  // Replay is confined to this mounted invitation. Never clear the dismissal
  // or the shared once-per-page hint while another dashboard is open.
  function connect(button, signal, position) {
    play = () => {
      const season = winterVisit();
      if (!season || signal.aborted) return;
      cancelTip?.();
      replaySeason = season;
      // If the pet has no space beside it, keep the door in the open menu.
      position();
      const rect = button.getBoundingClientRect();
      if (!button.dataset.tip || !rect.width || rect.bottom <= 0 || rect.top >= innerHeight) return false;
      hint(button, signal, position, true);
      return true;
    };
    signal.addEventListener('abort', () => {
      replaySeason = play = undefined;
    }, {once:true});
  }
  const replaying = () => Boolean(replaySeason && replaySeason === winterVisit());
  function pending() {
    const season = winterVisit();
    if (!season || quiet === season) return false;
    const previous = choice.read();
    return previous !== undefined && previous !== season;
  }
  function acknowledge() {
    replaySeason = undefined;
    const season = winterVisit();
    if (!season) return;
    const previous = choice.read();
    if (previous !== season) choice.write(season, previous);
    quiet = season;
  }
  // A press can start just before the hint times out. Only the launcher's
  // normal activation checks may run the captured action.
  function takeNotice() {
    const action = notice;
    cancelTip?.();
    return action;
  }
  function hint(button, signal, position, replay = false) {
    const eligible = () => replay ? replaying() : pending() && !heardKnocks.has(key());
    if (signal.aborted || !eligible()) return;
    let end, label, title;
    const dismissedElsewhere = () => { if (!pending()) stop(); };
    const stop = () => {
      clearTimeout(timer);
      clearTimeout(end);
      window.removeEventListener('storage', dismissedElsewhere);
      signal.removeEventListener('abort',stop);
      if (cancelTip !== stop) return;
      cancelTip = notice = undefined;
      if (button.hasAttribute('data-knock')) {
        delete button.dataset.knock;
        button.title = title;
        button.setAttribute('aria-describedby','help');
        if (button.getAttribute('aria-label') === knockLabel) button.setAttribute('aria-label',label);
      }
    };
    const knockLabel = 'Knock knock. Tap to open the clue';
    const timer = setTimeout(() => {
      if (signal.aborted || !eligible()) return;
      try { session(); } catch { return; }
      if (!button.isConnected || button.hidden || button.matches('[data-waiting],[data-yield]') || button.closest('[inert]') ||
          button.getRootNode().querySelector('dialog[open]')) return;
      const rect = button.getBoundingClientRect();
      if (!rect.width || rect.bottom <= 0 || rect.top >= innerHeight) return;
      position();
      if (!button.dataset.tip) return;
      if (!replay) {
        heardKnocks.add(key());
        window.addEventListener('storage', dismissedElsewhere);
      }
      label = button.getAttribute('aria-label');
      title = button.title;
      button.title = knockLabel;
      button.setAttribute('aria-label',knockLabel);
      button.removeAttribute('aria-describedby');
      button.dataset.knock = '';
      notice = () => {
        if (signal.aborted || !button.isConnected || (!pending() && !replaying())) return;
        try { session(); } catch { return; }
        explain(button);
      };
      end = setTimeout(stop, 60_000);
    }, 1200);
    cancelTip = stop;
    signal.addEventListener('abort',stop,{once:true});
  }
  return {pending, acknowledge, hint, ready, connect, takeNotice, replaying, replay:() => play?.(), stopHint:() => cancelTip?.()};
}

// The door is drawn locally. Even its small illustration needs no request.
const winterDoor = `
  <svg viewBox="0 0 80 86" fill="none" aria-hidden="true">
    <path fill="#ffedc9" d="M12 78V32a28 28 0 0 1 56 0v46Z"/>
    <path fill="#8a2534" d="M16 78V33a24 24 0 0 1 48 0v45Z"/>
    <path fill="#bd4141" d="M19 75V33a21 21 0 0 1 42 0v42Z"/>
    <path d="M25 33a15 15 0 0 1 30 0Z" fill="#ffda83" stroke="#f9f3da" stroke-width="2"/>
    <path d="M40 18v15m-10-11 10 11 10-11" stroke="#fffae4" stroke-width="2"/>
    <path d="M25 48h12v22H25zM43 48h12v22H43z" stroke="#832d32" stroke-width="2"/>
    <circle cx="56" cy="54" r="3.4" fill="#ffda83"/>
    <g class="wreath">
      <circle cx="40" cy="41" r="11" stroke="#114e42" stroke-width="8"/>
      <circle cx="40" cy="41" r="12" stroke="#419465" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 5"/>
      <path d="M32 21 40 26 48 21v11l-8-4-8 4Z" fill="#ffc367"/>
      <path d="M30 41h1m17-4h1M39 52h1" stroke="#ffdb91" stroke-width="3" stroke-linecap="round"/>
    </g>
    <path d="M8 29Q21-2 47 5q19 5 23 22-18-24-42-10Q16 19 8 29M3 80q9-7 25-4t32-1q14 0 17 5Z" fill="#fff"/>
    <path d="M5 49h7m-3.5-4v8M68 11h8m-4-4v8" stroke="#ffda83" stroke-width="2" stroke-linecap="round"/>
  </svg>`;

const doorStyles = `
  :host > dialog.knock-note[open] { display:block; padding:16px; width:min(22rem,94vw) }
  .knock-note .winter { display:flex; align-items:center; justify-content:center; border-radius:16px;
    padding:12px; background:radial-gradient(circle at 50% 60%,#27645a,#123548); color:#fff }
  .knock-note .winter svg { width:74px; max-height:24dvh }
  :host > dialog.knock-note h2 { margin:16px 0 6px; justify-content:center; font-size:1.25rem }
  .knock-note p { margin:0 0 18px; text-align:center; font-size:.96rem; line-height:1.45; color:var(--secondary) }
  .knock-note p:first-child { margin-bottom:8px; color:var(--ink) }
  @media (max-height:440px) {
    :host > dialog.knock-note[open] { width:min(29rem,94vw) }
    .knock-note .winter { display:none }
    :host > dialog.knock-note h2 { margin-top:0 }
  }
  .knock-note strong { color:var(--ink) }
  .knock-note footer { display:flex; gap:8px; flex-wrap:wrap }
  :host > dialog.knock-note button { flex:1; padding:6px; justify-content:center; background:var(--tile);
    font-size:.93rem; font-weight:650; gap:7px }
  :host > dialog.knock-note .open-paw { flex:1.6; background:var(--accent); color:var(--on) }
  .knock-note .speech-paw { width:21px; height:21px; flex:none }
  @media (max-height:450px) { .knock-note .winter { display:none } }
  @media (forced-colors:active) { :host > dialog.knock-note button { border:1px solid ButtonText } }
  .knock-invite:not([hidden]) { display:flex; align-items:center; grid-column:1 / -1; border-radius:16px;
    background:linear-gradient(120deg,#124f4d,#123747); color:white; margin:0 0 10px; padding:4px }
  :host > dialog .knock-invite button { color:inherit; padding:0; justify-content:center }
  :host > dialog .knock-invite .door { padding:2px 4px; flex:1; gap:10px; justify-content:flex-start; text-align:start }
  .door svg { width:58px; flex:none }
  .door strong,.door small { display:block }
  .door strong { font-size:1rem; line-height:1.25 }
  .door small { margin-top:4px; font-size:.87rem; font-weight:650; color:#ffdb96 }
  .knock-invite .quiet { font-size:1.3rem }
  @media (max-width:370px), (max-height:720px) {
    :host > dialog:has(.knock-invite:not([hidden])) { width:min(23rem,96vw); max-height:96dvh; padding:10px 12px }
    .door svg { width:46px }
    .door strong { font-size:.92rem }
    .door small { font-size:.81rem }
    :host > dialog .knock-invite .door { gap:7px }
  }
  @media (max-height:720px) and (max-width:539px) {
    .knock-invite:not([hidden]) + nav .scene span { flex:none; white-space:nowrap }
    :host > dialog:has(.knock-invite:not([hidden])) nav[aria-label=Taplin] {
      grid-template-columns:repeat(2,minmax(0,1fr)); gap:6px }
    :host > dialog:has(.knock-invite:not([hidden])) nav[aria-label=Taplin] button {
      padding:4px; font-size:.875rem; line-height:1.2; gap:3px; justify-content:center; text-align:center }
    :host > dialog:has(.knock-invite:not([hidden])) nav[aria-label=Taplin] button::after { display:none }
  }
  @media(prefers-reduced-motion:no-preference) {
    .door .wreath { transform-origin:40px 27px; animation:knock .55s ease-out 2 }
    @keyframes knock { 25% {transform:rotate(12deg)} 65% {transform:rotate(-10deg)} }
  }
  @media(forced-colors:active) { .knock-invite,.door small { color:ButtonText; outline:1px solid ButtonText } }
`;
