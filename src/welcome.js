// Only an empty dedicated Floating view owns a welcome page. The artwork
// has its own shadow root so the master logo can keep its original SVG IDs.
function welcomePage(admin, full, setup, hide) {
  const host = document.createElement('div');
  host.className = 'welcome';
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `
    <style>
      :host { display:block; position:absolute; inset:0; overflow:auto; overscroll-behavior:contain;
        font:1rem/1.48 system-ui,sans-serif; color:var(--ink); overflow-wrap:anywhere }
      section { display:flex; flex-direction:column; box-sizing:border-box; align-items:center;
        justify-content:center; min-height:100%; padding:16px 22px }
      h1,h2,p,ol { margin:0 }
      h1 { display:flex; align-items:center; justify-content:center; gap:.2em;
        font-size:clamp(2.65rem,7vw,4.4rem); line-height:1; letter-spacing:-.055em; font-weight:780 }
      .at-home { width:1.36em; height:1.36em; filter:drop-shadow(0 6px 12px #046dda22) }
      .tag { font-size:clamp(1rem,2.2vw,1.26rem); font-weight:500; color:var(--sub); text-align:center; margin:10px 0 0 }
      ol { display:grid; gap:22px; width:min(100%,25rem); list-style:none; padding:0;
        margin-block:clamp(24px,5dvh,54px) clamp(22px,4dvh,40px) }
      li { display:grid; gap:3px 14px; grid-template-columns:44px 1fr; align-content:start }
      h2 { font-size:1.06rem; letter-spacing:-.02em; line-height:1.3 }
      li p { grid-column:2; font-size:.95rem; color:var(--sub) }
      .icon { display:grid; place-items:center; grid-row:span 2; align-self:start;
        width:44px; height:44px; border-radius:15px; background:var(--chip); color:var(--blue) }
      .icon svg { width:23px; height:23px }
      .icon .speech-paw { width:26px; height:26px }
      .actions { display:flex; align-items:center; gap:12px; flex-wrap:wrap; justify-content:center }
      button { font:inherit; font-size:.94rem; font-weight:650; border:0; background:transparent; color:var(--sub);
        cursor:pointer; border-radius:24px; min-height:46px; padding:8px 14px; touch-action:manipulation }
      .start { color:var(--button-ink); background:var(--button); padding-inline:22px; box-shadow:0 5px 18px #0064ab24 }
      .manage { background:var(--chip); color:var(--blue) }
      button:focus-visible { outline:3px solid var(--blue); outline-offset:4px }
      button:hover { text-decoration:underline; text-underline-offset:3px }
      @media (max-height:720px), (max-width:360px) {
        section { padding:6px 15px }
        h1 { font-size:2.4rem }
        .tag { font-size:.94rem; margin-top:6px }
        ol { gap:12px; margin-block:16px 14px }
        li { gap:2px 12px; grid-template-columns:36px 1fr }
        .icon { width:36px; height:36px; border-radius:12px }
        h2 { font-size:1rem }
        li p { font-size:.875rem }
        .actions { gap:4px }
        .actions button { padding-inline:8px; font-size:.83rem; min-height:44px }
        button { font-size:.89rem }
      }
      @container (min-width: 760px) {
        ol { grid-template-columns:repeat(3,1fr); width:min(100%,55rem); gap:0; margin-block:50px 44px }
        li { display:flex; flex-direction:column; align-items:center; text-align:center; gap:7px; padding-inline:22px }
        li + li { border-inline-start:1px solid var(--divider) }
        h2 { font-size:1.125rem }
        .icon { align-self:center; margin-bottom:9px; width:50px; height:50px; border-radius:17px }
      }
      @media (max-height:480px) {
        section { min-height:auto; padding-top:4px }
        h1 { font-size:1.9rem }
        ol { margin-block:16px }
      }
      @media (max-height:480px) and (min-width:560px) {
        section { min-height:100%; padding:4px 12px }
        .tag { margin-top:2px; font-size:.87rem }
        ol { grid-template-columns:1fr; max-width:28rem; margin-block:10px; gap:7px }
        li { display:grid; grid-template-columns:32px 1fr; padding:0; text-align:start; gap:1px 10px }
        li + li { border:0 }
        .icon { margin:0; width:32px; height:32px; border-radius:10px }
        h2 { font-size:.93rem }
        li p { font-size:.85rem; line-height:1.25 }
      }
      @media (max-height:370px) and (min-width:560px) {
        .tag { display:none }
        ol { margin-block:6px; gap:4px }
      }
      @media (max-width:380px) and (min-height:481px) {
        section { padding-inline:9px }
        .actions button { padding-inline:4px; font-size:.8rem }
        .start span { display:none }
      }
      @media (max-width:380px) and (max-height:600px) {
        section { padding-block:2px }
        .tag { display:none }
        ol { gap:6px; margin-block:8px }
        li p { line-height:1.32 }
      }
      @media (forced-colors:active) { button { border:1px solid ButtonText } }
    </style>
    <section aria-labelledby="intro-title">
      <h1 id="intro-title">${atHomeLogo}Taplin</h1>
      <p class="tag">Home Assistant AI companion</p>
      <ol>
        <li><div class="icon">${speechPaw}</div>
          <h2>Make it yours</h2><p>Tap the paw to choose a pet, its size and how it moves.</p></li>
        <li><div class="icon"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
          <path d="M7 3h10a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4h-6l-6 4v-4.5A4 4 0 0 1 3 14V7a4 4 0 0 1 4-4Z"/>
          <path stroke-linecap="round" d="M8 10.5h.1m3.9 0h.1m3.9 0h.1"/></svg></div>
          <h2>Tap your pet</h2><p>${full ? 'Ask Assist. With a saved assistant, tap again to pause.' :
            'Open Assist and try one of the two sample questions.'}</p></li>
        <li><div class="icon"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <rect x="3" y="3" width="18" height="18" rx="4"/><path d="M3 10h18M11 10v11"/></svg></div>
          <h2>${admin ? 'Pick a dashboard' : 'Take your pet along'}</h2>
          <p>${admin ? 'Choose a tab and who sees your pet. Review before saving.' :
            'Ask an administrator to add a floating pet to another dashboard.'}</p></li>
      </ol>
      <div class="actions" role="group" aria-label="Guide actions">
        ${admin ? '<button type="button" class="start" aria-haspopup="dialog">Start setup <span aria-hidden="true"> →</span></button><button type="button" class="manage" aria-haspopup="dialog">Manage Taplins</button>' : ''}
        <button type="button" class="quiet">Hide guide</button>
      </div>
    </section>`;
  if (admin) root.querySelector('.manage').onclick = root.querySelector('.start').onclick = setup;
  root.querySelector('.quiet').onclick = hide;
  return host;
}
