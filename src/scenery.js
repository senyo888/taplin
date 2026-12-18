// A local, decorative landscape. Stretch only distant layers across the card.
// Trees and cabin keep their proportions. The centre belongs to the live pet.
const lakeside = document.createElement('template');
lakeside.innerHTML = `
  <style>
    .lake {
      color-scheme:var(--taplin-scheme,light dark);
      position:absolute; inset:1px; container-type:size; pointer-events:none;
      overflow:hidden; border-radius:calc(var(--ha-card-border-radius,22px) - 1px);
      background:linear-gradient(#62b9ec,#ffe4ae 52%,#70cbbc 64%,#37684f);
      --sky:light-dark(#358fdc,#090e34); --haze:light-dark(#a8e2fc,#394280);
      --dawn:light-dark(#fff0ba,#d093ac); --shine:light-dark(#fff9ce,#cdefff);
      --mist:light-dark(#fff7de,#dbc4ff); --snow:light-dark(#fffefa,#d4dafa);
      --ice:light-dark(#a1c9ed,#7785cb); --shadow:light-dark(#678ac3,#3b4278);
      --rock:light-dark(#96b8df,#575993); --far:light-dark(#77a1bf,#313d75);
      --mid:light-dark(#447b94,#182d55); --deep:light-dark(#245b70,#0f2248);
      --lake:light-dark(#6dc7db,#485795); --water:light-dark(#2a969f,#1b386f);
      --wood:light-dark(#257769,#173c53); --fir:light-dark(#124c4b,#0c1e3f);
      --needles:light-dark(#56a471,#30647a); --grass:light-dark(#bada66,#446b83);
      --hill:light-dark(#65b562,#264d64); --near:light-dark(#2a7e5b,#16364e);
      --leaf:light-dark(#91c64b,#32726f); --pine:light-dark(#103e41,#071735);
      --gold:light-dark(#ffe7a2,#e7a16c); --trail:light-dark(#d99e62,#445379);
      --night:light-dark(transparent,white); --cloud:light-dark(#ffffffde,#efcaff35);
    }
    .lake svg { display:block; position:absolute; inset:0; height:100%; width:100% }
    .lake .edge { width:clamp(174cqh,100%,234cqh) }
    .lake .east { left:auto }
    .lake .orb { position:absolute; height:13%; aspect-ratio:1; left:67%; top:22%; translate:-50% -50%;
      border-radius:50%; background:radial-gradient(circle at 55% 36%,white 28%,var(--shine) 77%);
      box-shadow:0 0 4px #fffb,0 0 12px 4px #fff6d78a,0 0 38px 20px #ffe7bf55 }
    [data-clear] > .lake { display:none }
    @supports not (color:light-dark(white,black)) { .lake svg, .lake .orb { display:none } }
    @media (forced-colors:active) { .lake { display:none } }
  </style>
  <div class="lake" aria-hidden="true">
    <svg viewBox="0 0 800 360" preserveAspectRatio="none">
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stop-color="var(--sky)"/><stop offset=".57" stop-color="var(--haze)"/><stop offset="1" stop-color="var(--dawn)"/>
        </linearGradient>
        <linearGradient id="water" x2="0" y2="1">
          <stop stop-color="var(--lake)"/><stop offset=".18" stop-color="var(--water)"/><stop offset="1" stop-color="var(--lake)"/>
        </linearGradient>
        <linearGradient id="grass" x2=".14" y2="1">
          <stop stop-color="var(--grass)"/><stop offset=".47" stop-color="var(--hill)"/><stop offset="1" stop-color="var(--near)"/>
        </linearGradient>
        <linearGradient id="trail" x2="0" y2="1">
          <stop stop-color="var(--gold)"/><stop offset="1" stop-color="var(--trail)"/>
        </linearGradient>
        <linearGradient id="snow" x2=".18" y2="1">
          <stop stop-color="var(--snow)"/><stop offset="1" stop-color="var(--ice)"/>
        </linearGradient>
        <radialGradient id="light">
          <stop stop-color="#fffab4"/><stop offset=".24" stop-color="#ffb93c" stop-opacity=".8"/><stop offset="1" stop-color="#ff8e2e" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="glow">
          <stop stop-color="var(--shine)" stop-opacity=".68"/><stop offset="1" stop-color="var(--shine)" stop-opacity="0"/>
        </radialGradient>
        <path id="star" d="M0-6Q1-1 5 0Q1 1 0 6Q-1 1-5 0Q-1-1 0-6" fill="var(--night)"/>
        <g id="stars" fill="var(--night)">
          <use href="#star" x="38" y="11"/><use href="#star" transform="translate(110 50) scale(.51)"/>
          <path stroke="var(--night)" stroke-linecap="round" stroke-width="2.5" d="M10 39h.3M53 68h.3M72 12h.2M91 43h.1M128 6h.3M136 37h.3"/>
          <path stroke="var(--night)" stroke-linecap="round" stroke-width="1.2" d="M6 17h.4M31 35h.1M65 37h.2M76 55h.1M90 4h.1M104 24h.3M124 63h.2M154 20h.1M49 50h.1"/>
        </g>
        <g id="tree">
          <path fill="var(--pine)" d="M-2 97L0 30l3 67Z"/>
          <path fill="currentColor" d="M0 0q-4 18-11 23l6-1q-3 10-12 15l9-1q-3 9-12 14l9-1q-4 10-14 16l11-2q-5 12-16 17l13-1-3 5 16-3 5 4 12-3 13 2-5-6 10 2q-13-7-17-17l10 1q-10-5-14-15l10 2q-8-6-12-15l8 2q-7-7-11-16l6 2Z"/>
          <path fill="var(--needles)" opacity=".56" d="M0 1l10 22-5-2 10 16-13-9 2 9-8-5 3 12 8-4 10 9-9-3 15 17-11-3 12 18-16-9-4 4 1-10-10 2 7-12-6-4 2-22-3 1Z"/>
        </g>
        <g id="woods">
          <use href="#tree" transform="translate(8 24) scale(.55)"/><use href="#tree" transform="translate(23 1) scale(.84)"/>
          <use href="#tree" transform="translate(44 20) scale(.67)"/><use href="#tree" transform="translate(56 36) scale(.46)"/>
          <use href="#tree" transform="translate(72 8) scale(.78)"/><use href="#tree" transform="translate(90 26) scale(.55)"/>
        </g>
        <g id="flowers">
          <path d="M0 0q-3-18-13-23Q1-20 4-6l3-24 4 25q2-11 14-13L15 0ZM28 0l-2-10 7 6 4-17 4 16 10-7-8 12Z" fill="var(--leaf)"/>
          <path d="M7-7l5-24M27-3l-6-14M37-9l6-18" fill="none" stroke="var(--wood)" stroke-width="2"/>
          <g fill="#fff4c0"><circle cx="12" cy="-31" r="4"/><circle cx="21" cy="-17" r="3"/><circle cx="43" cy="-27" r="3"/></g>
          <circle cx="12" cy="-31" r="2" fill="#ffae31"/><circle cx="4" cy="-19" r="3" fill="#ff967c"/>
        </g>
      </defs>
      <path fill="url(#sky)" d="M0 0h800v200H0Z"/>
      <ellipse cx="536" cy="109" rx="203" ry="140" fill="url(#glow)"/>
      <use href="#stars" x="16" y="16"/><use href="#stars" x="178" y="5"/>
      <use href="#stars" x="325" y="27"/><use href="#stars" x="484" y="4"/><use href="#stars" x="637" y="15"/>
      <g fill="var(--cloud)">
        <path d="M0 51Q30 35 51 46Q61 20 95 36Q119 30 131 51Q163 48 179 57L0 61Z"/>
        <path d="M14 71l105-6 51 4-83 4ZM293 97q17-10 29-8 13-17 36-8 18-3 26 7 46 0 63 10Z" opacity=".64"/>
        <path d="M583 61q17-11 44-12 14-18 34-16 31-31 62 0 10-4 26 9 31-2 51 19Z"/>
        <path d="M566 70l84-5 65 6-112 2Z" opacity=".8"/>
      </g>
      <path fill="var(--far)" d="M0 100l51-23 11 13 24-7 81 53 91-24 31 7 71-17 32 22 31-7 25 12 51-28 31 14 21-6 29 13 87-45 77 41 56-7v96H0Z"/>
      <path fill="var(--shadow)" d="M63 160l53-35 33-9 29-34 15 1 40-39 21 18 21 30 13-2 28 30 19-4 55 61Z"/>
      <path fill="var(--rock)" d="M233 44l-28 62 5 9-42 28-105 17 53-35 33-9 29-34 15 1Z"/>
      <path fill="url(#snow)" d="M136 121l42-39 15 1 40-39 21 18 21 30 13-2 28 30-31-15-5 3-17-9-8 2-15-16-6 12-10-15-15 26-9-7-13 9-6-11-22 17Z"/>
      <path fill="var(--ice)" d="M233 44l21 18 21 30 13-2 17 20-28-14-15 3-22-24 1 12-11-9 5-13Z"/>
      <path fill="var(--rock)" d="M490 155l80-53 9 4 27-24 16 4 59-29 119 67v59Z"/>
      <path fill="url(#snow)" d="M550 116l20-14 9 4 27-24 16 4 59-29 61 35-48-10-15 9-8-9-23 20-10-7-19 11-12-8-15 16-13-3Z"/>
      <path fill="var(--mist)" opacity=".18" d="M0 108Q153 84 293 128T552 114Q664 84 800 96V202H0Z"/>
      <path fill="var(--mid)" d="M0 95Q96 100 216 151Q294 119 399 166Q505 131 552 151Q696 94 800 97V207H0Z"/>
      <path fill="var(--deep)" d="M0 116Q131 111 232 178L353 198H0ZM800 130Q665 108 574 170L459 201H800Z"/>
      <path fill="url(#water)" d="M0 193h800v113H0Z"/>
      <path fill="var(--deep)" opacity=".38" d="M0 193h356l-98 8 43 2-126 10 61 3L0 248Zm800 0H452l55 5-22 3 79 7-16 3 252 19Z"/>
      <ellipse cx="536" cy="219" rx="64" ry="60" fill="url(#glow)" opacity=".65"/>
      <path fill="none" stroke="var(--shine)" stroke-linecap="round" stroke-width="2" opacity=".77"
        d="M486 196h91m-75 5h48m-33 5h49m-69 5h42m-33 6h55m-41 7h30m-14 6h27m-46 5h26m-89-9h21m-237-12h37m9-11h47m-153 26h34m93 2h40"/>
      <path fill="url(#grass)" d="M0 213Q95 200 240 247T563 242Q707 192 800 203V360H0Z"/>
      <path fill="var(--grass)" opacity=".38" d="M0 228Q75 217 262 255T527 250Q690 211 800 215V234Q717 212 529 267T211 254Q77 217 0 248Z"/>
      <path fill="var(--near)" opacity=".57" d="M0 254Q184 246 354 360H0ZM800 254Q638 261 389 360H800Z"/>
    </svg>
    <div class="orb"></div>
    <svg class="edge" viewBox="0 0 800 360" preserveAspectRatio="none">
      <g color="var(--mid)"><use href="#woods" transform="translate(115 137) scale(.76)"/><use href="#woods" transform="translate(183 154) scale(.54)"/></g>
      <path fill="var(--wood)" d="M0 193q105-10 220 18l-68 7L0 252Z"/>
      <use href="#woods" transform="translate(42 99) scale(1.55)" color="var(--fir)"/>
      <path fill="var(--near)" d="M0 207Q88 196 192 251L0 273Z"/>
      <use href="#tree" transform="translate(94 112) scale(1.51)" color="var(--wood)"/>
      <use href="#tree" transform="translate(44 46) scale(2.46)" color="var(--pine)"/>
      <path fill="var(--fir)" d="M0 237Q72 233 141 276L0 303Z"/>
      <path fill="var(--pine)" d="M0 280q97-10 204 63l109 17H0Z"/>
      <use href="#flowers" x="79" y="323"/><use href="#flowers" transform="translate(148 342) scale(.72)"/>
      <use href="#flowers" transform="translate(167 263) scale(.52)"/>
      <use href="#flowers" transform="translate(228 301) scale(.45)"/>
      <path fill="var(--leaf)" d="M7 261l13 5 4-14 3 17 14-8-11 16H13Zm76 13 10 6 5-16 2 14 10-5-8 13H88Z"/>
    </svg>
    <svg class="edge east" viewBox="0 0 800 360" preserveAspectRatio="none">
      <path fill="var(--hill)" d="M800 201q-135-12-228 38l228 51Z"/>
      <use href="#woods" transform="translate(594 161) scale(.78)" color="var(--fir)"/>
      <use href="#woods" transform="translate(718 89) scale(1.58)" color="var(--pine)"/>
      <path fill="url(#trail)" d="M661 230q-8 16-77 25-144 20-18 49t-149 56h245q62-48-67-67t-4-34q73-11 77-29Z"/>
      <path fill="var(--pine)" opacity=".25" d="M628 233l36 5 87-9-73-15Z"/>
      <g transform="translate(624 153)">
        <path d="M60 13C58-15 88 3 88-28s20-14 30-32" stroke="var(--mist)" stroke-width="6" opacity=".37" fill="none" stroke-linecap="round"/>
        <path fill="#713f42" d="M53 4h14v30H53Z"/><path fill="#bb6250" d="M50 2h20v7H50Z"/>
        <path fill="#8d5442" d="M33 28h66v45H33Z"/>
        <path fill="#d99657" d="M7 37L34 9l25 27v40H7Z"/>
        <path fill="#392541" d="M-3 43L30 5h44l36 34-48 6-30-27L3 47Z"/>
        <path fill="#b74a37" d="M30 5h44l33 32H61Z"/>
        <path stroke="#f48542" stroke-width="2.8" fill="none" d="M0 41L30 6l32 32 44-1M41 14h42m-34 9h42"/>
        <path stroke="#7f442f" stroke-width="2" opacity=".6" d="M7 46h52M7 54h52M7 62h52M7 70h52"/>
        <path fill="#492e3c" d="M28 47h15v29H28Zm40-2h24v21H68ZM14 48h10v14H14Z"/>
        <path fill="#ffdb77" d="M71 48h8v7h-8Zm10 0h8v7h-8Zm-10 9h8v6h-8Zm10 0h8v6h-8ZM31 50h9v11h-9ZM16 50h6v10h-6Z"/>
        <circle cx="32" cy="33" r="6" fill="#613033"/><circle cx="32" cy="33" r="4" fill="#ffe876"/>
        <circle fill="url(#light)" cx="80" cy="56" r="28" opacity=".68"/>
        <circle fill="url(#light)" cx="33" cy="53" r="25" opacity=".5"/>
      </g>
      <use href="#tree" color="var(--fir)" transform="translate(770 103) scale(1.85)"/>
      <path fill="var(--pine)" d="M800 249q-71 0-112 63l-96 48h208Z"/>
      <use href="#flowers" transform="translate(758 308) scale(.95)"/><use href="#flowers" x="689" y="342"/>
      <use href="#flowers" transform="translate(596 288) scale(.5)"/>
      <use href="#flowers" transform="translate(651 255) scale(.47)"/>
      <use href="#flowers" transform="translate(493 332) scale(.63)"/>
      <g fill="#ffe68c"><circle cx="714" cy="285" r="2"/><circle cx="671" cy="322" r="3"/><circle cx="748" cy="261" r="3"/></g>
    </svg>
  </div>`;

