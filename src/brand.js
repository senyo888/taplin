// The builder supplies only the reviewed project SVG. Pet files never provide markup.
// Use one full mark per shadow root so its paint and shape references stay local.
const atHomeLogo = `TAPLIN_MASTER_SVG`.replace('<svg ', '<svg class="at-home" aria-hidden="true" focusable="false" ');

// The dashboard needs the actual toe and speech-pad geometry at small sizes.
// Omit the enclosing group ID, gradients, house and shadow from the compact icon.
const speechPaw = `<svg class="speech-paw" aria-hidden="true" focusable="false" viewBox="46 58 164 164" fill="currentColor">
  ${atHomeLogo.match(/<g id="paw">([\s\S]*?)<\/g>\s*<\/defs>/)[1]}
</svg>`;

// Home Assistant's custom icon registry accepts a single path. Keep the
// speech pad from the master, with each rotated toe expressed as two arcs.
function registerSpeechPaw() {
  const icons = window.customIcons;
  if (!icons || !Object.isExtensible(icons)) return;
  const toes = Array.from(speechPaw.matchAll(/<ellipse cx="([\d.]+)" cy="([\d.]+)" rx="([\d.]+)" ry="([\d.]+)" transform="rotate\((-?\d+) /g),
    ([, cx, cy, rx, ry, angle]) => {
      const radians = Number(angle) * Math.PI / 180;
      const dx = rx * Math.cos(radians), dy = rx * Math.sin(radians);
      const point = sign => `${(+cx + sign * dx).toFixed(3)} ${(cy - 6 + sign * dy).toFixed(3)}`;
      const arc = `A${rx} ${ry} ${angle} 0 1 `;
      return `M${point(-1)}${arc}${point(1)}${arc}${point(-1)}Z`;
    });
  const pad = speechPaw.match(/<path d="([^"]+)"/)?.[1];
  if (toes.length !== 4 || !pad) return;
  const path = toes.join('') + pad;
  const provider = {
    getIcon: name => name === 'speech-paw' ? { path, viewBox: '46 58 164 164' } : { path: '' }
  };
  for (const key of ['taplin','tapling']) {
    if (!(key in icons)) icons[key] = provider;
  }
  // A sidebar failure must never prevent a dashboard or overlay from starting.
  queueMicrotask(() => refreshSidebarPaw(provider).catch(() => {}));
}

// On a cold start the sidebar may have rendered our icon before registration.
// The tested frontend then leaves an empty legacy element. Ask that one icon
// to resolve its public name again, without modifying any other sidebar item.
async function refreshSidebarPaw(provider) {
  const sidebar = document.querySelector('home-assistant')?.shadowRoot
    ?.querySelector('home-assistant-main')?.shadowRoot?.querySelector('ha-sidebar')?.shadowRoot;
  if (!sidebar) return;
  const icon = Array.from(sidebar.querySelectorAll('ha-icon')).find(node =>
    ['taplin','tapling'].some(key => node.icon === key + ':speech-paw' && window.customIcons[key] === provider));
  if (!icon?.shadowRoot?.querySelector('iron-icon') || !icon.updateComplete) return;
  const name = icon.icon;
  icon.icon = 'mdi:paw';
  try { await icon.updateComplete; }
  finally {
    if (icon.icon === 'mdi:paw') icon.icon = name;
  }
}
