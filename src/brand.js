// The builder supplies only the reviewed project SVG. Pet files never provide markup.
// Use one full mark per shadow root so its paint and shape references stay local.
const atHomeLogo = `TAPLIN_MASTER_SVG`.replace('<svg ', '<svg class="at-home" aria-hidden="true" focusable="false" ');

// The dashboard needs the actual toe and speech-pad geometry at small sizes.
// Omit the enclosing group ID, gradients, house and shadow from the compact icon.
const speechPaw = `<svg class="speech-paw" aria-hidden="true" focusable="false" viewBox="46 58 164 164" fill="currentColor">
  ${atHomeLogo.match(/<g id="paw">([\s\S]*?)<\/g>\s*<\/defs>/)[1]}
</svg>`;

// HA paints each icon as a single path. Wind the toes in the same direction
// as the pad, opposite the house, so the paw cuts through the solid house.
function registerTaplinIcons() {
  const icons = window.customIcons;
  // On a cold start HA may still be loading its icon component. The component
  // imports the registry before it is defined. Retry once, without polling.
  if (!icons && !customElements.get('ha-icon')) {
    customElements.whenDefined('ha-icon').then(registerTaplinIcons).catch(() => {});
    return;
  }
  if (!icons || !Object.isExtensible(icons)) return;
  const house = atHomeLogo.match(/<path id="house" d="([^"]+)"/)?.[1];
  const toes = Array.from(speechPaw.matchAll(/<ellipse cx="([\d.]+)" cy="([\d.]+)" rx="([\d.]+)" ry="([\d.]+)" transform="rotate\((-?\d+) /g),
    ([, cx, cy, rx, ry, angle]) => {
      const radians = Number(angle) * Math.PI / 180;
      const dx = rx * Math.cos(radians), dy = rx * Math.sin(radians);
      const point = sign => `${(+cx + sign * dx).toFixed(3)} ${(cy - 6 + sign * dy).toFixed(3)}`;
      const arc = `A${rx} ${ry} ${angle} 0 0 `;
      return `M${point(-1)}${arc}${point(1)}${arc}${point(-1)}Z`;
    });
  const pad = speechPaw.match(/<path d="([^"]+)"/)?.[1];
  if (toes.length !== 4 || !pad || !house) return;
  const paw = toes.join('') + pad;
  const getPaw = name => name === 'speech-paw' ? { path:paw, viewBox:'46 58 164 164' } : { path:'' };
  const provider = {
    getIcon: name => name === 'home' ? { path:house + paw, viewBox:'0 0 256 256' } : getPaw(name),
    getIconList: () => [
      { name:'speech-paw', keywords:['taplin','pet','chat','companion'] },
      { name:'home', keywords:['taplin','house','paw','pet','settings'] }
    ]
  };
  // Existing dashboards can still resolve the old name without a duplicate
  // picker entry. Never replace a registry entry owned by another module.
  const legacy = { getIcon:getPaw };
  if (!('taplin' in icons)) icons.taplin = provider;
  if (!('tapling' in icons)) icons.tapling = legacy;
  queueMicrotask(() => refreshSidebarIcons(provider, legacy).catch(() => {}));
}

// On a cold start the sidebar may have rendered our icon before registration.
// Only retry our own unresolved entries. Never change a saved dashboard.
async function refreshSidebarIcons(provider, legacy) {
  const sidebar = document.querySelector('home-assistant')?.shadowRoot
    ?.querySelector('home-assistant-main')?.shadowRoot?.querySelector('ha-sidebar')?.shadowRoot;
  if (!sidebar) return;
  await Promise.allSettled(Array.from(sidebar.querySelectorAll('ha-icon'), async icon => {
    const name = icon.icon;
    const ours = (name === 'taplin:speech-paw' || name === 'taplin:home') && window.customIcons.taplin === provider;
    if (!ours && !(name === 'tapling:speech-paw' && window.customIcons.tapling === legacy)) return;
    if (!icon.shadowRoot?.querySelector('iron-icon') || !icon.updateComplete) return;
    const fallback = name === 'taplin:home' ? 'mdi:home' : 'mdi:paw';
    icon.icon = fallback;
    try { await icon.updateComplete; }
    finally {
      if (icon.icon === fallback) icon.icon = name;
    }
  }));
}
