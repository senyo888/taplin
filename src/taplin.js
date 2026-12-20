// An explicit view surface for the disconnected prototype. No host discovery.
const tag = 'taplin-launcher';
const basePetSize = 72;
let owner;
const available = new EventTarget();
// Only a signed-in view supplies the preference. Permission requests
// are restricted to a trusted tap in the settings dialog.
const tiltChoices = new WeakMap();
const tiltControls = new WeakMap();

const template = document.createElement('template');
template.innerHTML = `
  <style>
    ${petStyles}
    :host {
      position: absolute;
      inset: max(12px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right))
             max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left));
      pointer-events: none;
    }
    .pet {
      position: absolute;
      width: ${basePetSize}px;
      height: ${basePetSize}px;
      appearance: none;
      padding: 0;
      border: none;
      border-radius: 50%;
      background: transparent;
      box-shadow: none;
      cursor: grab;
      touch-action: none;
      pointer-events: auto;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
      -webkit-tap-highlight-color: transparent;
    }
    .pet:active { cursor: grabbing }
    /* Scrolling releases the hit target without hiding the artwork.
       Only a settled Panel without any safe space needs to hide it. */
    :host([data-intro]) .pet[data-tip]:not([data-restoring])::before {
      content:"Tap to chat  →"; position:absolute; right:100%; top:50%; transform:translateY(-50%);
      color:var(--blue); white-space:pre; font:650 .9rem/1.3 system-ui; pointer-events:none;
    }
    :host([data-intro]) .pet[data-tip=right]:not([data-restoring])::before {
      content:"←  Tap to chat"; left:100%; right:auto;
    }
    :host .pet[data-knock][data-tip]:not(:has(.portrait))::before,
    .pet[data-knock][data-tip] .portrait::before {
      content:"Knock knock\\A Tap to open →"; position:absolute; right:100%; left:auto; top:50%;
      transform:translateY(-50%); box-sizing:border-box; width:108px; white-space:pre-line;
      background:#124942; color:#fff3cd; border:1px solid #f4d296; border-radius:14px 14px 3px 14px;
      text-align:center; padding:7px 2px; font:650 13px/1.3 system-ui; pointer-events:none;
    }
    :host .pet[data-knock][data-tip=right]:not(:has(.portrait))::before,
    .pet[data-knock][data-tip=right] .portrait::before {
      content:"Knock knock\\A ← Tap to open"; left:100%; right:auto; border-radius:14px 14px 14px 3px;
    }
    svg { display: block; width: 100%; pointer-events: none }
    @media (forced-colors: active) {
      svg { forced-color-adjust: none }
    }
    span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%) }
    span[data-checking] {
      top: 50%; left: 50%; transform: translate(-50%, -50%); width: max-content;
      max-width: 90%; height: auto; clip-path: none; pointer-events: none;
      background: var(--paper, #141e2c); color: var(--ink, #f4f7ff);
      border-radius: 12px; padding: 8px 12px; font: 600 .9rem/1.4 system-ui;
    }
    ${panelStyles}
    dialog {
      pointer-events: auto; box-sizing: border-box; width: min(22rem, 92vw); max-height: 85dvh;
      color: var(--ink); background: var(--paper); border: 1px solid var(--line); border-radius: 20px;
      padding: 22px; font: 1rem/1.5 system-ui, sans-serif;
      box-shadow: 0 14px 52px #15133535; overflow-wrap: anywhere;
    }
    dialog h2 { font-size: 1.2rem; line-height: 1.2; margin: 0 0 12px }
    dialog button {
      display: block; margin-top: 18px; min-height: 48px; width: 100%; font: inherit;
      font-weight: 600; background: var(--accent); color: var(--on); border: 1px solid transparent;
      border-radius: 14px; cursor: pointer;
    }
    dialog button:focus-visible { outline: 2px solid currentColor; outline-offset: -5px }
  </style>
  <button class="pet" type="button" hidden aria-label="Open text Assist with Taplin" aria-describedby="help"
          title="Open text Assist · Drag or use arrow keys to move · Home to reset">
    <svg aria-hidden="true" viewBox="0 0 72 72" fill="none">
      <path fill="#ffe496" d="M14 15q0 5 5 5-5 0-5 5 0-5-5-5 5 0 5-5M58 23q0 4 4 4-4 0-4 4 0-4-4-4 4 0 4-4"/>
      <g class="sprout" stroke="#2b2256" stroke-width="2" stroke-linejoin="round">
        <path class="leaves" fill="#81e9bd" d="M36 24Q21 22 23 11q12 0 13 10Q36 8 50 9q0 13-14 15Z"/>
        <path fill="#a2f1d8" d="M20 40Q4 33 8 46q3 7 13 6"/>
        <path class="arm" fill="#a2f1d8" d="M52 40q16-7 12 6-3 7-13 6"/>
        <path fill="#a2f1d8" d="M16 40a20 19 0 0 1 40 0q0 16-9 17-6 0-8-3-3 7-11 2-12 3-12-16Z"/>
        <path fill="#fffdf3" stroke="none" d="M18 39q0-16 18-16t18 16q0 12-18 12T18 39"/>
        <g fill="#30214d" stroke="none">
          <g class="eyes"><ellipse cx="28" cy="37" rx="2.6" ry="3.6"/><ellipse cx="44" cy="37" rx="2.6" ry="3.6"/></g>
          <path stroke="#ffa080" stroke-width="3.5" stroke-linecap="round" d="M23 42h2m22 0h2"/>
        </g>
        <path class="smile" d="M33 41q3 4 6 0" stroke-linecap="round"/>
      </g>
    </svg>
  </button>
  <span id="help">Drag or use arrow keys to move. Hold Shift for small steps. Home resets position.</span>
  <span role="status"></span>
  <dialog role="alertdialog" aria-labelledby="error" aria-describedby="recovery">
    <h2 id="error"></h2>
    <div id="recovery"></div>
    <button type="button" autofocus>Close</button>
  </dialog>
`;

const clamp = (value, max) => Math.max(0, Math.min(value, max));

// Keep one stable, scrollable tap target. Only the portrait travels in the
// inset area. The view reserves the left edge for its settings light.
function cardFace(root, button) {
  const style = document.createElement('style');
  style.textContent = `
    :host { position: static; display: block; inset: auto; min-width: 0 }
    .pet {
      position: relative; display: block; overflow: hidden; width: 100%;
      height: var(--taplin-card-height, var(--tapling-card-height, clamp(144px, 22dvh, 210px))); min-height: 96px;
      background: transparent;
      color: inherit;
      border: 1px solid #84869488;
      border-color: color-mix(in srgb, currentColor 32%, transparent);
      border-radius: var(--ha-card-border-radius, 22px);
      cursor: pointer; touch-action: pan-y pinch-zoom;
    }
    .pet:active { cursor: pointer; filter: brightness(.96) }
    .pet:focus-visible { outline: 3px solid currentColor; outline-offset: -5px; box-shadow: none }
    .range { position: absolute; inset: 10px; left: var(--taplin-reserve, 10px) }
    .portrait { position: absolute; width: ${basePetSize}px; height: ${basePetSize}px }
    @media (forced-colors: active) {
      .pet { border-color: ButtonText }
      .pet:focus-visible { outline-color: Highlight }
    }
  `;
  root.append(style);
  const range = document.createElement('div');
  range.className = 'range';
  const portrait = document.createElement('div');
  portrait.className = 'portrait';
  portrait.append(button.querySelector('svg'));
  range.append(portrait);
  button.append(range);
  button.hidden = false;
  button.title = 'Open text Assist';
  root.querySelector('#help').textContent = 'Opens a text conversation. Type a question and choose Send.';
  return portrait;
}

function mount(surface, adapter, pets, card) {
  const root = surface.shadowRoot;
  root.replaceChildren(template.content.cloneNode(true));
  const button = root.querySelector('button');
  const failure = root.querySelector('dialog');
  const status = root.querySelector('[role=status]');
  const lifetime = new AbortController();
  const { signal } = lifetime;
  const portrait = card ? cardFace(root, button) : button;
  const bounds = card ? portrait.parentElement : surface;
  const overlay = surface.getRootNode().host?.overlayTarget;
  const motion = new PetMotion(portrait, portrait.querySelector('svg'));
  let position, gesture, run, width, height, flight, size;
  let anchor = pets.preferences?.position ?? null;
  let moved = false;
  let allowClick = false, clickGuard, pressNotice;
  let spaceHeld = false;

  // Only a user move commits a position. Each trip borrows the same button,
  // so a touch can still catch it and there is no second activation target.
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let departure, hostDialog, dashboardPress, caughtFrom;
  const plan = travelPlanner();
  let away = false, hovering = false, clipped = Boolean(card && window.IntersectionObserver);
  let landing, rest, lastMode = pets.movement;
  let paw;
  const panel = overlay?.localName === 'hui-panel-view';
  // Keep the whole target clear of the overlay control. Ease the boundary
  // into the free area so a trip slides past the corner without jumping.
  const pawBlocksTravel = (side = size) => paw && (paw.top > 0 || height - side < paw.bottom);
  function clearPaw(point, side = size) {
    if (!paw || point.y >= paw.bottom) return point;
    if (pawBlocksTravel(side)) {
      if (point.y + side <= paw.top || point.x + side <= paw.left - 4 || point.x >= paw.right + 4) return point;
      // An interior paw blocks a small rectangle, never its whole row or column.
      const candidates = [
        { x:paw.left - side - 4, y:point.y }, { x:paw.right + 4, y:point.y },
        { x:point.x, y:paw.top - side }, { x:point.x, y:paw.bottom }
      ];
      const distance = q => Math.abs(q.x - point.x) + Math.abs(q.y - point.y);
      return candidates.filter(q => q.x >= 0 && q.x <= width - side && q.y >= 0 && q.y <= height - side)
        .sort((a,b) => distance(a) - distance(b))[0] || point;
    }
    const gap = Math.max(paw.left - point.x - side, point.x - paw.right);
    if (gap >= 36) return point;
    const t = clamp((gap - 4) / 32, 1);
    const floor = paw.bottom * (1 - t * t * (3 - 2 * t));
    return { x: point.x, y: Math.max(point.y, Math.min(height - side, floor)) };
  }

  function clearDeparture() {
    clearTimeout(departure);
    departure = undefined;
  }

  function ready() {
    return !signal.aborted && !clipped && !run && !hostDialog && dashboardPress == null &&
      !gesture && !spaceHeld && !button.hidden &&
      !document.hidden && !reduce.matches && !pets.open && !failure.open && width > size && height >= size;
  }

  function canWander() {
    return ready() && !flight && !away && !hovering && !button.matches(':focus-visible') &&
      pets.movement !== 'stay' && (!pets.preferences || pets.preferences.loaded);
  }

  function modalOpen() {
    const viewRoot = surface.getRootNode();
    return document.querySelector(':modal') || (viewRoot !== document && viewRoot.querySelector(':modal'));
  }

  function schedule() {
    clearDeparture();
    if (!canWander()) return;
    const delay = rest ?? (pets.movement === 'playful' ? 4000 : 10000);
    departure = setTimeout(() => {
      departure = undefined;
      if (!canWander()) return;
      if (!motion.idle || modalOpen()) {
        schedule();
        return;
      }
      startFloat(true);
    }, delay);
  }

  function stopFloat(result = 'cancel') {
    if (!flight) return;
    const { frame, finish, from, automatic, flick } = flight;
    flight = undefined;
    cancelAnimationFrame(frame);
    // A focus change, interrupted catch or moving paw must
    // never send a Panel pet back to its departure point.
    if (result === 'land' || result === 'park' || flick || (panel && automatic)) {
      // Keep a transient fraction for resize. Never write an automatic
      // landing to the user's saved drag/keyboard preference.
      landing = relativePosition();
      rest = restInterval();
    } else if (result === 'catch') caughtFrom = from;
    else position = from;
    portrait.style.transform = '';
    portrait.style.left = position.x + 'px';
    portrait.style.top = position.y + 'px';
    if (button.hasAttribute('data-knock')) chatTip();

    if (panel && (width !== bounds.clientWidth || height !== bounds.clientHeight)) place(position);
    if (result === 'land' && !flick) motion.play('wave', 'idle');
    else motion.play('idle');
    finish();
    if (automatic) surface.dispatchEvent(new Event('taplin-return'));
    schedule();
  }

  function releaseCatch() {
    if (!caughtFrom) return;
    place(caughtFrom);
    caughtFrom = undefined;
  }

  function clearPress() {
    clearTimeout(clickGuard);
    clickGuard = undefined;
    allowClick = false;
    pressNotice = undefined;
  }

  function previewFloat() {
    if (flight) return stopFloat();
    if (card || !ready() || modalOpen()) return;
    pets.cancelPending();
    return startFloat(false);
  }

  function startFloat(automatic, velocity) {
    releaseCatch();
    clearDeparture();
    const from = position;
    const trip = velocity ? flickTrip(from, width - size, height - size, velocity) :
      plan(from, width - size, height - size, pets.movement, clearPaw);
    const start = performance.now();
    function step(now) {
      if (reduce.matches || document.hidden) return stopFloat();
      const elapsed = Math.max(0, now - start);
      if (elapsed >= trip.duration) {
        position = clearPaw(trip.end);
        return stopFloat('land');
      }
      const { point, pose } = trip.frame(elapsed);
      const next = clearPaw(point);
      // At a user-placed obstacle, land on the approach side. Projecting
      // successive frames to the nearest edge can jump across the paw.
      if (pawBlocksTravel() && next !== point) {
        position = next;
        return stopFloat('land');
      }
      position = next;
      if (button.hasAttribute('data-knock')) chatTip();
      portrait.style.transform = `translate(${position.x - from.x}px, ${position.y - from.y}px)`;
      motion.play(pose);
      flight.frame = requestAnimationFrame(step);
    }
    return new Promise(finish => {
      flight = { from, finish, automatic, flick: trip.flick, frame: requestAnimationFrame(step) };
      if (automatic) surface.dispatchEvent(new Event('taplin-depart'));
    });
  }

  function cancelPending(until) {
    if (until instanceof AbortSignal && !until.aborted) {
      hostDialog = until;
      clearDeparture();
      AbortSignal.any([until, signal]).addEventListener('abort', () => {
        if (hostDialog !== until) return;
        hostDialog = undefined;
        schedule();
      }, { once: true });
    }
    stopFloat();
    pets.cancelPending();
    if (!openingNative.has(run?.signal)) return;
    const request = run;
    run = undefined;
    tilt.resume();
    button.removeAttribute('aria-busy');
    status.textContent = '';
    motion.play('idle');
    request.abort();
    schedule();
  }

  function cancel() {
    stopFloat();
    spaceHeld = false;
    const id = gesture?.id;
    if (gesture?.moved && !card) {
      place(gesture.from);
      motion.play('idle');
    }
    if (gesture) tilt.resume();
    gesture = undefined;
    releaseCatch();
    clearPress();
    if (id != null && button.hasPointerCapture(id)) button.releasePointerCapture(id);
    schedule();
  }

  function chatTip() {
    if (position.x >= 112) {
      if (button.dataset.tip !== 'left') button.dataset.tip = 'left';
    } else if (width - size - position.x >= 112) {
      if (button.dataset.tip !== 'right') button.dataset.tip = 'right';
    } else {
      delete button.dataset.tip;
      if (button.hasAttribute('data-knock')) pets.takeNotice();
    }
  }

  function place(next) {
    width = bounds.clientWidth;
    height = bounds.clientHeight;
    // Size the hit target and artwork together. Do not grow a card, or
    // consume the last route around a paw on a very narrow overlay.
    const room = overlay && width < 2 * surface.requestedSize + 56
      ? height - 52 : height;
    const fitted = Math.min(surface.requestedSize, Math.max(card ? 48 : basePetSize, Math.min(width, room)));
    if (size !== fitted) {
      size = fitted;
      portrait.style.width = portrait.style.height = size + 'px';
    }
    const right = width - size;
    const bottom = height - size;
    if (!card) button.hidden = right < 0 || bottom < 0;
    // Only the default and Reset are inset. Keep the full safe drag area.
    const inset = Math.min(32, right / 2);
    const start = getComputedStyle(surface).direction === 'rtl' ? inset : right - inset;
    const centered = card ? (button.clientWidth - size) / 2 - bounds.offsetLeft : 0;
    const homeX = landing ? landing.x * right : card ? centered : anchor ? Math.round(anchor.x * right) : start;
    const homeY = landing ? landing.y * bottom : card ? bottom / 2 : anchor ? Math.round(anchor.y * bottom) :
      bottom - Math.min(48, bottom / 2);
    position = clearPaw({ x: clamp(next?.x ?? homeX, right), y: clamp(next?.y ?? homeY, bottom) });
    portrait.style.left = position.x + 'px';
    portrait.style.top = position.y + 'px';
    if (surface.hasAttribute('data-intro') || button.hasAttribute('data-knock')) chatTip();
  }

  function relativePosition() {
    return {
      x: width > size ? position.x / (width - size) : (anchor?.x ?? 1),
      y: height > size ? position.y / (height - size) : (anchor?.y ?? 1)
    };
  }

  function commitMove(home = false) {
    caughtFrom = undefined;
    landing = undefined;
    moved = true;
    anchor = home ? null : relativePosition();
    return pets.preferences?.move(anchor);
  }

  function reset() {
    if (card) return;
    cancel();
    motion.play('idle');
    const problem = commitMove(true);
    place();
    status.textContent = problem || 'Taplin returned to its starting position.';
  }

  place();
  const choosePet = pets.bind(button, signal, motion, {
    chatTip,
    keepPosition: card,
    current: () => anchor,
    canChoose: () => !run && !failure.open && !document.hidden,
    resume() {
      tilt.resume();
      tilt.refresh();
      if (lastMode !== pets.movement) rest = undefined;
      lastMode = pets.movement;
      schedule();
    },
    restore(value) {
      if (moved) {
        const problem = pets.preferences.move(anchor);
        if (problem) status.textContent = problem;
        return;
      }
      if (card || gesture || run) return;
      stopFloat();
      anchor = value;
      place();
    },
    clear() {
      cancel();
      anchor = null;
      landing = undefined;
      place();
    }
  });
  schedule();
  // A scrolling card can leave the visible part of an otherwise active view.
  // Watch the artwork itself so a centred conversation can still animate it.
  if (card && window.IntersectionObserver) {
    const visibility = new IntersectionObserver(entries => {
      if (signal.aborted) return;
      clipped = !entries.at(-1).isIntersecting;
      if (clipped) stopFloat();
      motion.pause(clipped, 'clipped');
      tilt.refresh();
      schedule();
    });
    visibility.observe(portrait.querySelector('.pet-visual'));
    signal.addEventListener('abort', () => visibility.disconnect(), { once: true });
  }
  function resizeSurface() {
    if (width === bounds.clientWidth && height === bounds.clientHeight) return;
    if (panel && flight) {
      // Minor visual viewport rounding must not abort a trip. Keep its
      // original coordinate system and reconcile the bounds on landing.
      if (Math.abs(width-bounds.clientWidth) <= 2 && Math.abs(height-bounds.clientHeight) <= 2) return;
      stopFloat('park');
    }
    cancel();
    place();
    tilt.refresh();
    schedule();
  }
  const resize = new ResizeObserver(resizeSurface);
  resize.observe(bounds);
  window.addEventListener('blur', () => {
    away = true;
    dashboardPress = undefined;
    hovering = false;
    cancel();
  }, { signal });
  window.addEventListener('focus', () => { away = false; schedule(); }, { signal });
  reduce.addEventListener('change', () => { stopFloat(); schedule(); }, { signal });
  // A pointer press need not focus a button in WebKit. Leave any open
  // host dialog's own keyboard handling intact.
  window.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (gesture) cancel();
    cancelPending();
    schedule();
  }, { signal, capture: true });
  // A card moves with its enclosing scroller. A scroll during a press is
  // cancellation even if the pointer itself stays over the button.
  const scroller = card ? surface.getRootNode() : overlay ? window : surface.parentElement;
  function onScroll() {
    // Keep the last rendered point when a native dashboard starts scrolling.
    // A cancelled drag still returns to the user's previous anchor.
    if (overlay && flight) stopFloat('park');
    cancel();
  }
  scroller.addEventListener('scroll', onScroll, { capture:true, passive:true, signal });
  if (overlay) {
    // Scroll does not cross shadow boundaries. Observe the native layout and
    // the roots enclosing it without listening inside individual cards.
    const roots = new Set();
    if (overlay.shadowRoot) roots.add(overlay.shadowRoot);
    for (let node = overlay; node; node = node.assignedSlot || node.parentElement || node.getRootNode().host) {
      if (node.getRootNode() !== document) roots.add(node.getRootNode());
    }
    for (const root of roots) root.addEventListener('scroll', onScroll, { capture:true, passive:true, signal });
    if (panel) observePanelScroll(roots);
  }
  function observePanelScroll(roots) {
    // A Panel card can scroll inside another shadow tree. Follow only
    // roots on the current interaction path and release them on the next one.
    let nested;
    const track = event => {
      nested?.abort();
      nested = new AbortController();
      for (const node of event.composedPath()) {
        if (node === overlay) break;
        if (node instanceof ShadowRoot && !roots.has(node)) {
          node.addEventListener('scroll', onScroll, {capture:true, passive:true, signal:nested.signal});
        }
      }
    };
    for (const type of ['pointerdown','wheel','focusin']) {
      overlay.addEventListener(type,track,{capture:true,passive:true,signal});
    }
    signal.addEventListener('abort', () => nested?.abort(), {once:true});
  }
  // Track only the current view. Convert the angle to a cell immediately.
  // No coordinates leave this event handler or get saved with the pet.
  const view = overlay ?? surface.parentElement;
  // Dialog focus crosses open shadow roots. Hosts can also signal cancelPending.
  window.addEventListener('focusin', event => {
    if (flight && event.composedPath().some(node => node instanceof HTMLDialogElement && node.open)) stopFloat('cancel');
  }, { signal });
  if (!card) {
    // A control under the starting spot becomes reachable during a trip.
    // Keep the pet away until the browser has dispatched the entire click.
    view.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.composedPath().includes(button) || gesture) return;
      dashboardPress = event.pointerId;
      clearDeparture();
      if (flight) cancelAnimationFrame(flight.frame);
    }, { capture: true, signal });
    const release = event => {
      if (event.pointerId !== dashboardPress) return;
      dashboardPress = undefined;
      if (flight) {
        const action = overlay && event.type === 'pointercancel' ? 'park' : 'cancel';
        flight.frame = requestAnimationFrame(() => {
          stopFloat(action);
        });
      }
      schedule();
    };
    window.addEventListener('pointerup', release, { capture: true, signal });
    window.addEventListener('pointercancel', release, { capture: true, signal });
    button.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch') return;
      hovering = true;
      clearDeparture();
    }, { signal });
    button.addEventListener('pointerleave', () => { hovering = false; schedule(); }, { signal });
  }
  let tiltLooking = false;
  const releaseLook = () => {
    tiltLooking = false;
    if (motion.looking && !run && !gesture) motion.play('idle');
  };
  const tilt = tiltFollower(signal, reduce, tiltChoices.get(surface),
    () => !button.hidden && !clipped && (!pets.preferences || pets.preferences.loaded),
    () => motion.gazeAvailable, () => away || run || gesture || pets.open || failure.open, pose => {
    if (!pose) {
      if (tiltLooking) releaseLook();
      return;
    }
    if (away || !ready() || flight || !motion.idle || modalOpen()) return false;
    tiltLooking = true;
    motion.play(pose);
  }, () => surface.dispatchEvent(new Event('taplin-tilt')));
  tiltControls.set(surface, tilt);
  tilt.refresh();
  signal.addEventListener('abort', () => tiltControls.delete(surface), { once: true });
  window.addEventListener('blur', releaseLook, { signal });
  view.addEventListener('pointermove', event => {
    if (gesture || run || flight || event.pointerType === 'touch' || event.buttons || button.hidden ||
        !motion.idle || root.querySelector('dialog[open]')) return;
    const rect = portrait.getBoundingClientRect();
    const dx = event.clientX - rect.left - rect.width / 2;
    const dy = event.clientY - rect.top - rect.height / 2;
    const distance = Math.hypot(dx, dy);
    if (distance < 10 || distance > 170) return releaseLook();
    tiltLooking = false;
    motion.play(gazePose(dx, dy));
  }, { passive: true, signal });
  view.addEventListener('pointerleave', releaseLook, { signal });

  button.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || run) return cancel();
    if (gesture) cancel();
    stopFloat('catch');
    clearPress();
    spaceHeld = false;
    clearDeparture();
    pressNotice = pets.takeNotice();
    button.setPointerCapture(event.pointerId);
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY,
      tracker: card || reduce.matches ? null : flickTracker(event),
      bounds: card ? button.getBoundingClientRect() : null,
      from: position, time: event.timeStamp, moved: false };
  }, { signal });

  function move(event) {
    if (event.pointerId !== gesture?.id) return;
    // Layout can change between input events before ResizeObserver runs.
    if (bounds.clientWidth !== width || bounds.clientHeight !== height) {
      resizeSurface();
      return;
    }
    gesture.tracker?.sample(event);
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (Math.hypot(dx, dy) >= 7) gesture.moved = true;
    if (gesture.moved && !card) {
      const next = { x: gesture.from.x + dx, y: gesture.from.y + dy };
      const travel = next.x - position.x;
      if (travel || next.y !== position.y) {
        motion.play(Math.abs(travel) < Math.abs(next.y - position.y) ? 'running' : travel > 0 ? 'right' : 'left');
      }
      place(next);
    }
  }

  button.addEventListener('pointermove', move, { signal });
  button.addEventListener('pointerup', event => {
    if (gesture?.id !== event.pointerId) return;
    move(event);
    if (!gesture) return;
    // An outer scroller may move the entire host without dispatching a
    // scroll event inside its shadow root. A shifted card cancels the press.
    if (card) {
      const bounds = button.getBoundingClientRect();
      if (['x', 'y', 'width', 'height'].some(key => bounds[key] !== gesture.bounds[key])) {
        return cancel();
      }
    }
    allowClick = !gesture.moved && event.timeStamp - gesture.time < 550;
    let velocity;
    if (gesture.moved && !card) {
      status.textContent = commitMove() || '';
      motion.play('idle');
      velocity = gesture.tracker?.release(event.timeStamp);
    }
    // Browsers can hit-test again between pointerup and click, even for a
    // rejected hold or drag. Defer detours until the click is consumed.
    // Bound the hold in case the browser suppresses the synthetic click.
    if (overlay || pressNotice) clickGuard = setTimeout(() => {
      clearPress();
      releaseCatch();
    }, 500);
    else if (!allowClick) releaseCatch();
    gesture = undefined;
    tilt.resume();
    if (velocity && ready() && height > size && !away && !modalOpen()) startFloat(true, velocity);
    else schedule();
  }, { signal });
  button.addEventListener('pointercancel', cancel, { signal });
  button.addEventListener('lostpointercapture', event => {
    if (gesture?.id === event.pointerId) cancel();
  }, { signal });
  button.addEventListener('contextmenu', event => {
    event.preventDefault();
    cancel();
  }, { signal });

  button.addEventListener('focus', () => { stopFloat(); clearDeparture(); }, { signal });
  button.addEventListener('keydown', event => {
    stopFloat();
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key !== 'Enter' && event.key !== ' ') pets.takeNotice();
    if (event.key === 'Escape') {
      cancel();
      status.textContent = '';
      return;
    }
    if (event.key === ' ') {
      // Own the full Space press so movement can cancel its key-up activation.
      event.preventDefault();
      if (!event.repeat && !gesture && !run) {
        clearPress();
        spaceHeld = true;
        pressNotice = pets.takeNotice();
      }
      return;
    }
    if (event.repeat && event.key === 'Enter') event.preventDefault();
    if (card) return;
    const step = event.shiftKey ? 4 : 24;
    const delta = { ArrowLeft: [-step, 0], ArrowRight: [step, 0],
      ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
    if (!delta && event.key !== 'Home') return;
    event.preventDefault();
    event.stopPropagation();
    if (!delta) return reset();
    cancel();
    motion.play(delta[0] ? (delta[0] > 0 ? 'right' : 'left') : 'running', 'idle');
    place({ x: position.x + delta[0], y: position.y + delta[1] });
    const problem = commitMove();
    status.textContent = problem || `Taplin moved to ${Math.round(position.x)} pixels from left, ${Math.round(position.y)} from top.`;
  }, { signal });

  button.addEventListener('blur', () => { spaceHeld = false; schedule(); }, { signal });
  button.addEventListener('keyup', event => {
    if (event.key !== ' ') return;
    event.preventDefault();
    if (spaceHeld) button.click();
    spaceHeld = false;
  }, { signal });

  failure.querySelector('button').addEventListener('click', () => failure.close(), { signal });
  failure.addEventListener('close', () => {
    if (!failure.open && !run) {
      tilt.resume();
      motion.play('idle');
      button.focus({ preventScroll: true });
      schedule();
    }
  }, { signal });

  // Native button clicks include keyboard and assistive technology (detail 0).
  button.addEventListener('click', async event => {
    event.stopPropagation();
    // Enter can fire a second click while a pointer still owns this press.
    if (gesture) return;
    const activate = event.detail === 0 || allowClick;
    const notice = allowClick || spaceHeld ? pressNotice : event.detail === 0 ? pets.takeNotice() : undefined;
    clearPress();
    if (run || hostDialog || failure.open || button.hidden || signal.aborted) return;
    if (!activate) {
      releaseCatch();
      return;
    }
    stopFloat();
    releaseCatch();
    clearDeparture();
    pets.cancelPending();
    spaceHeld = false;
    if (notice) {
      notice();
      schedule();
      return;
    }
    const request = new AbortController();
    run = request;
    let tappedToClose = false;
    status.textContent = '';
    try {
      const options = {
        pipeline: adapter.pipeline ?? 'preferred', startListening: false, signal: request.signal
      };
      motion.greet('rest', event.detail > 0);
      if (adapter.runText) {
        tappedToClose = await showConversation(root, button, adapter, options, motion, card);
      } else {
        button.setAttribute('aria-busy', 'true');
        status.textContent = 'Opening text Assist…';
        await adapter.openText(options);
      }
    } catch (error) {
      if (!signal.aborted && run === request) {
        motion.play('failed', 'rest');
        let title = 'Assist unavailable from Taplin';
        let advice = 'Close this message and use the Assist button on your dashboard.';
        if (error instanceof HandoffError) {
          title = error.shown ? 'Lost contact with Assist' : 'Couldn’t confirm Assist opened';
          advice = error.shown
            ? 'If you sent a request, check the result before trying again.'
            : 'Check for an open Assist window first. If you don’t see one, use the Assist button on your dashboard.';
        }
        root.querySelector('#error').textContent = title;
        root.querySelector('#recovery').textContent = advice;
        failure.showModal();
      }
    } finally {
      if (!signal.aborted && run === request) {
        run = undefined;
        tilt.resume();
        button.removeAttribute('aria-busy');
        status.textContent = adapter.chat?.has() ? 'Chat paused. Tap the pet within 5 minutes to resume.' : '';
        if (!failure.open) {
          motion.greet('idle', tappedToClose);
          button.focus({ preventScroll: true });
          schedule();
        }
      }
    }
  }, { signal });

  return {
    reset, chatTip,
    get diameter() { return size; },
    refit() { cancel(); place(); schedule(); },
    previewFloat,
    cancelPending,
    get chatOpen() { return Boolean(run && adapter.runText); },
    get interacting() { return Boolean(run || failure.open || pets.open); },
    reservePaw(rect) {
      if (card) return;
      if (!rect) { paw = undefined; return; }
      const box = bounds.getBoundingClientRect();
      const top = rect.top - box.top - 4;
      const left = rect.left - box.left, right = rect.right - box.left;
      const bottom = rect.bottom - box.top + 4;
      if (paw && paw.left === left && paw.right === right && paw.top === top && paw.bottom === bottom) return;
      paw = { left, right, top, bottom };
      const blocked = point => {
        const next = clearPaw(point);
        return point.x !== next.x || point.y !== next.y;
      };
      if (blocked(position) || (!panel && flight && blocked(flight.from))) {
        cancel();
        place(position);
      }
    },
    choosePet(sample, seasonal) {
      cancelPending();
      clearDeparture();
      if (!run && !failure.open) choosePet(sample, seasonal);
    },
    stop() {
      lifetime.abort();
      cancel();
      resize.disconnect();
      run?.abort();
      motion.destroy();
      if (failure.open) failure.close();
      root.replaceChildren();
    }
  };
}

class TaplinLauncher extends HTMLElement {
  // This version identifies the local fixture contract only.
  static get dashboardApi() { return 1; }
  static nativeAdapter(options) { return nativeAdapter(options); }

  #config;
  #pets = new PetSelection();
  #card = false;
  #destination;
  #adapter;
  #page;
  #deferred = false;
  #mounted;
  #scale = 100;

  get requestedSize() { return Math.round(basePetSize * this.#scale / 100); }
  get petSize() { return this.#mounted?.diameter ?? this.requestedSize; }
  setPetScale(scale) {
    if (this.#scale === scale || !Number.isInteger(scale) || scale < 75 || scale > 150) return;
    this.#scale = scale;
    this.#mounted?.refit();
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  // A serializable layout and pipeline are separate from host capabilities.
  // Configuring a card alone must never create an active session.
  setConfig(config) {
    const keys = ['type', 'placement', 'pipeline_id'];
    const valid = config && Object.getPrototypeOf(config) === Object.prototype &&
      Object.keys(config).every(key => keys.includes(key)) &&
      ['custom:taplin-launcher','custom:tapling-launcher'].includes(config.type) && ['card', 'floating'].includes(config.placement) &&
      (config.pipeline_id === undefined || validSelection(config.pipeline_id));
    if (!valid) {
      this.#config = undefined;
      this.configure(null, null);
      throw new TypeError('Invalid Taplin dashboard configuration');
    }
    const pipeline = config.pipeline_id ?? 'preferred';
    if (this.#config?.placement !== config.placement || this.#config.pipeline !== pipeline) {
      this.#stop();
      this.#adapter = undefined;
      this.#config = { placement: config.placement, pipeline };
    }
  }

  updateDashboard(state, adapter) {
    const pipeline = adapter?.pipeline === undefined ? 'preferred' : adapter.pipeline;
    if (!this.#config || !this.isConnected || !(this.parentElement instanceof HTMLElement) ||
        (adapter && pipeline !== this.#config.pipeline)) {
      this.configure(null, null);
      throw new TypeError('Check the Taplin container, configuration and assistant');
    }
    this.configure({ ...state, placement: this.#config.placement }, adapter);
  }

  configure(state, adapter) {
    const card = state?.placement === 'card';
    const eligible = state?.enabled === true && state.active === true &&
      state.editing === false && state.preview === false && state.blocked === false &&
      (card || state.placement === undefined || state.placement === 'floating');
    const pipeline = adapter?.pipeline;
    const validPipeline = pipeline === undefined ||
      (typeof pipeline === 'string' && pipeline.trim() && pipeline.length <= 128);
    const native = typeof adapter?.openText === 'function' && adapter.runText === undefined;
    const bubble = typeof adapter?.runText === 'function' && adapter.openText === undefined &&
      typeof adapter.label === 'string' && adapter.label.trim() && adapter.label.length <= 80;
    const next = eligible && validPipeline && (native || bubble) ? adapter : null;
    const key = adapter ? preferenceKey(state) : undefined;
    const scopeChanged = this.#pets.setScope(adapter ? (state?.petScope ?? adapter) : null,
      key, adapter && !key ? state?.movementChoice : undefined,
      adapter && !key ? state?.adoption : undefined);
    if (scopeChanged || this.#adapter !== next || this.#card !== card) this.#stop();
    this.#card = card;
    this.#adapter = next;
    if (this.isConnected) this.connectedCallback();
  }

  connectedCallback() {
    if (!this.#adapter || this.#page || !this.parentElement || (owner && owner !== this)) return;
    owner = this;
    this.#page = new AbortController();
    const { signal } = this.#page;
    const refresh = () => {
      if (this.#deferred || this.#pets.handleFileVisibility()) return;
      if (document.hidden) this.#hide();
      else this.resumeDashboard();
    };
    document.addEventListener('visibilitychange', refresh, { signal });
    window.addEventListener('pagehide', () => this.#hide(), { signal });
    window.addEventListener('pageshow', refresh, { signal });
    refresh();
  }

  // A foreground host check may arrive without a visibilitychange. Reuse
  // this launcher's session and selection, including a pending local import.
  // The managed overlay needs a fresh policy read before a system file
  // picker may return. Nothing selected is decoded during that interval.
  deferResume(waiting) {
    if (this.#deferred === waiting) return;
    this.#deferred = waiting;
    if (this.#pets.handleFileVisibility(waiting)) return;
    if (waiting) this.#hide();
    else this.resumeDashboard();
  }

  resumeDashboard() {
    if (this.#deferred) return;
    if (this.#page && this.#adapter && owner === this && !document.hidden && this.isConnected) {
      if (!this.#mounted) {
        this.#mounted = mount(this, this.#adapter, this.#pets, this.#card);
        this.dispatchEvent(new Event('taplin-clearance'));
      }
    }
  }

  showChatTip() {
    this.setAttribute('data-intro', '');
    this.#mounted?.chatTip();
  }

  resetPosition() {
    this.#mounted?.reset();
  }

  get chatOpen() { return this.#mounted?.chatOpen; }
  get interacting() { return this.#mounted?.interacting; }
  get canShowKnock() {
    const prefs = this.#pets.preferences;
    return Boolean(this.#mounted && prefs?.friend && prefs.loaded && prefs.available && !prefs.friend.damaged);
  }
  get canInvite() { return this.canShowKnock && !this.#pets.preferences.friend.seasonal; }

  reservePaw(rect) {
    this.#mounted?.reservePaw(rect);
  }

  previewFloat() {
    return this.#mounted?.previewFloat();
  }

  cancelPending(until) {
    this.#mounted?.cancelPending(until);
  }

  focusCard() {
    if (!this.#card || !this.#mounted) return;
    const button = this.shadowRoot.querySelector('.pet');
    button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    button.focus({ preventScroll: true });
  }

  choosePet(sample, seasonal) {
    this.#mounted?.choosePet(sample, seasonal);
  }

  // Only an explicit synchronous move between two host-supplied slots may
  // keep temporary artwork. The destination still requires a fresh configure.
  placeIn(parent) {
    if (parent === this.parentElement) return;
    if (!(parent instanceof HTMLElement) || !parent.isConnected || this.contains(parent) ||
        parent.ownerDocument !== this.ownerDocument) throw new Error('Invalid Taplin container');
    this.#stop();
    this.#adapter = undefined;
    this.#destination = parent;
    try {
      parent.append(this);
    } finally {
      this.#destination = undefined;
    }
  }

  #hide() {
    this.#mounted?.stop();
    this.#mounted = undefined;
  }

  #stop() {
    this.#page?.abort();
    this.#page = undefined;
    this.#hide();
    if (owner === this) {
      owner = undefined;
      queueMicrotask(() => { if (!owner) available.dispatchEvent(new Event('available')); });
    }
  }

  disconnectedCallback() {
    this.#stop();
    this.#config = undefined;
    if (!this.#destination || this.parentElement !== this.#destination) this.#pets.setScope(null);
    // A reparented element needs fresh opt-in from its new view.
    this.#adapter = undefined;
  }
}

if (!customElements.get(tag)) customElements.define(tag, TaplinLauncher);
// One implementation for installed dashboards and new configurations.
if (!customElements.get('tapling-launcher')) customElements.define('tapling-launcher', class extends TaplinLauncher {});
