const marketplaceDigest = '1ef570c43f86c59e55c007521bb29f2addaa9944d21a4f79cdc9c1b4770240da';
const marketplaceVersion = '1.0.0-rc.3';
/*!
MIT License

Copyright (c) 2026 Taplin contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

# Taplin credits

The MIT licence covers original Taplin software. The following pet material
carries its own [CC BY 4.0 licence](https://creativecommons.org/licenses/by/4.0/).

Bubble, Sprout and Ember by Senyo, via [Codex Pets](https://github.com/senyo888/codex-pets).
Taplin embeds the manifests and reproduces the personality text by
Codex Pets. For pet 010 the display name and profile use Bubble. The original
package ID and installer path stay unchanged. Optional sheets have digest-based filenames and unchanged
image bytes. Taplin crops frames for display and local storage. The standalone
Ember example uses the same artwork and a shorter sample manifest without the
published ID and description.

- [Bubble](https://github.com/senyo888/codex-pets/tree/7f054fcbae7c85fcfa0fea74cd02d89962e47215/pets/floaty) · [Profile](https://github.com/senyo888/codex-pets/blob/7ec8850648ff506ac433c1e3d33bbe8d8a10fdc6/pets/floaty/README.md#personality)
- [Sprout](https://github.com/senyo888/codex-pets/tree/7f054fcbae7c85fcfa0fea74cd02d89962e47215/pets/sprout) · [Profile](https://github.com/senyo888/codex-pets/blob/7ec8850648ff506ac433c1e3d33bbe8d8a10fdc6/pets/sprout/README.md#personality)
- [Ember](https://github.com/senyo888/codex-pets/tree/7f054fcbae7c85fcfa0fea74cd02d89962e47215/pets/ember) · [Profile](https://github.com/senyo888/codex-pets/blob/7ec8850648ff506ac433c1e3d33bbe8d8a10fdc6/pets/ember/README.md#personality)

Visiting friends from the [Codex Pets catalogue](https://github.com/senyo888/codex-pets/blob/7ec8850648ff506ac433c1e3d33bbe8d8a10fdc6/catalog.json) include the original manifests, WebP sheets, PNG previews, roles and traits.
Taplin scales the previews and crops frames for playback and local storage.
The following works are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

- [Bella](https://github.com/senyo888/codex-pets/tree/7ec8850648ff506ac433c1e3d33bbe8d8a10fdc6/pets/bella) by Senyo
- [AetherWing](https://github.com/senyo888/codex-pets/tree/7ec8850648ff506ac433c1e3d33bbe8d8a10fdc6/pets/aetherwing) by Senyo
- [AetherCore](https://github.com/senyo888/codex-pets/tree/7ec8850648ff506ac433c1e3d33bbe8d8a10fdc6/pets/aethercore) by Senyo
- [AetherMite](https://github.com/senyo888/codex-pets/tree/7ec8850648ff506ac433c1e3d33bbe8d8a10fdc6/pets/aethermite) by Senyo
- [Aetherbite](https://github.com/senyo888/codex-pets/tree/7ec8850648ff506ac433c1e3d33bbe8d8a10fdc6/pets/aetherbite) by Senyo
- [Calian](https://github.com/senyo888/codex-pets/tree/7ec8850648ff506ac433c1e3d33bbe8d8a10fdc6/pets/calian) by Senyo
- [Scarlet](https://github.com/senyo888/codex-pets/tree/7ec8850648ff506ac433c1e3d33bbe8d8a10fdc6/pets/scarlet) by Senyo

These credits apply to the named packages and profiles. Custom imports retain
their respective terms. Taplin bundles no third-party JavaScript libraries.

## Seasonal visitor

[Pocket Santa by Senyo](https://github.com/senyo888/codex-pets/tree/ce401e3dd447569191a588c76644cba5ecec8600/pets/pocket-santa)
from Codex Pets, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Created with an original 3D rig and AI-assisted animation poses using Codex.
The original manifest and WebP are unchanged. Taplin crops and scales the frames for playback.
The seasonal invitation and door illustration are original to Taplin.
*/
// The builder supplies only the reviewed project SVG. Pet files never provide markup.
// Use one full mark per shadow root so its paint and shape references stay local.
const atHomeLogo = `<svg width="256" height="256" viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg">
 <defs>
  <linearGradient id="a" x1=".18" y1=".05" x2=".7" y2="1">
   <stop stop-color="#97ffed"/><stop offset=".28" stop-color="#33e1e4"/><stop offset=".55" stop-color="#23afff"/><stop offset="1" stop-color="#3361f6"/>
  </linearGradient>
  <linearGradient id="b" x2=".25" y2="1">
   <stop stop-color="#defff8"/><stop offset=".39" stop-color="#94eeff"/><stop offset=".89" stop-color="#5584ff"/><stop offset="1" stop-color="#7ca8ff"/>
  </linearGradient>
  <linearGradient id="c" x2=".5" y2=".9"><stop stop-color="#127cc8"/><stop offset="1" stop-color="#1d39af"/></linearGradient>
  <linearGradient id="d" x2=".36" y2="1"><stop stop-color="white"/><stop offset=".78" stop-color="#f8feff"/><stop offset="1" stop-color="#cfefff"/></linearGradient>
  <path id="house" d="M20 126Q20 102 38 87L102 29Q128 6 154 29L218 87Q236 102 236 126V192Q236 233 194 233H62Q20 233 20 192Z"/>
  <g id="paw">
   <g transform="translate(0 -6)"><ellipse cx="77" cy="128" rx="13.5" ry="18.7" transform="rotate(-29 77 128)"/>
   <ellipse cx="108.5" cy="99" rx="14.8" ry="20" transform="rotate(-13 108.5 99)"/>
   <ellipse cx="147.5" cy="99" rx="14.8" ry="20" transform="rotate(13 147.5 99)"/>
   <ellipse cx="179" cy="128" rx="13.5" ry="18.7" transform="rotate(29 179 128)"/>
   </g>
   <path d="M128 128C104 128 80 149 80 167C80 178 87 186 98 191C96 198 91 204 85 209C82 212 84 215 88 215C103 214 119 207 129 196C157 196 176 184 176 167C176 149 152 128 128 128Z"/>
  </g>
 </defs>
 <use href="#house" fill="url(#c)" y="8"/>
 <use href="#house" fill="url(#a)" stroke="url(#b)" stroke-width="4"/>
 <path d="M24 161V124Q25 106 41 91L104 34Q127 12 151 33L197 74C132 73 104 151 24 161Z" fill="#fff" opacity=".095"/>
 <use href="#paw" fill="#1048ab" opacity=".38" y="5"/>
 <use href="#paw" fill="url(#d)"/>
</svg>`.replace('<svg ', '<svg class="at-home" aria-hidden="true" focusable="false" ');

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

// Only an explicitly supplied host callback can receive this action. This
// module never discovers a dashboard, dispatches a DOM event or opens a URL.
class HandoffError extends Error {
  constructor(shown) {
    super();
    this.shown = shown;
  }
}

// A pending open can be cancelled with Escape even when tapping did not
// focus the launcher. Once the dialog opens, the host owns its keyboard.
const openingNative = new WeakSet();

function validSelection(pipeline) {
  return typeof pipeline === 'string' && pipeline.length > 0 && pipeline.length <= 128 &&
    pipeline === pipeline.trim() && !/[\p{Cc}\p{Cf}]/u.test(pipeline);
}

function nativeAdapter({ pipeline = 'preferred', dispatch } = {}) {
  if (!validSelection(pipeline)) throw new TypeError('Invalid assistant selection');
  const action = Object.freeze({ action: 'assist', pipeline_id: pipeline, start_listening: false });
  return Object.freeze({
    pipeline,
    openText(request) {
      const { signal } = request;
      if (request.pipeline !== pipeline || request.startListening !== false ||
          !(signal instanceof AbortSignal) || typeof dispatch !== 'function') {
        throw new Error('Text handoff unavailable');
      }
      signal.throwIfAborted();
      return new Promise((resolve, reject) => {
        const lifetime = new AbortController();
        openingNative.add(signal);
        let shown = false, settled = false;
        function finish(error) {
          if (settled) return;
          settled = true;
          openingNative.delete(signal);
          clearTimeout(timer);
          signal.removeEventListener('abort', cancel);
          lifetime.abort();
          if (error) reject(error);
          else resolve();
        }
        const cancel = () => finish(new DOMException('Stopped', 'AbortError'));
        const failed = () => finish(new HandoffError(shown));
        // Bound only the wait for opening. A confirmed dialog stays open
        // until the host reports dismissal or the owning view is cancelled.
        const timer = setTimeout(failed, 2500);
        signal.addEventListener('abort', cancel, { once: true });
        const lifecycle = Object.freeze({
          signal: lifetime.signal,
          opened() {
            if (settled || shown) return;
            shown = true;
            openingNative.delete(signal);
            clearTimeout(timer);
          }
        });
        try {
          const dismissed = dispatch(action, lifecycle);
          if (typeof dismissed?.then !== 'function') return failed();
          // Ignore any returned data. Only an observed dismissal completes
          // this handoff. Rejections never cause a second dispatch.
          Promise.resolve(dismissed).then(() => shown ? finish() : failed(), failed);
        } catch {
          failed();
        }
      });
    }
  });
}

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

// Narrow, offline two-file contract. All messages are local constants.
class PetInputError extends Error {}

function requirePet(ok, message) {
  if (!ok) throw new PetInputError(message);
}

function readPetName(buffer) {
  let text, data;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(buffer);
    data = JSON.parse(text);
  } catch {
    throw new PetInputError('pet.json must contain valid UTF-8 JSON.');
  }
  requirePet(data && typeof data === 'object' && !Array.isArray(data), 'Expected one JSON object.');

  // JSON.parse checks syntax but silently replaces repeated keys. Walk only
  // string and structural tokens in the validated text, including nested data.
  const stack = [];
  let previous;
  for (const [token] of text.matchAll(/"(?:[^"\\]|\\.)*"|[{}:]/g)) {
    if (token === '{') stack.push(new Set());
    if (token === '}') stack.pop();
    if (token === ':') {
      const key = JSON.parse(previous);
      const keys = stack.at(-1);
      requirePet(!keys.has(key), 'Remove duplicate keys from pet.json.');
      keys.add(key);
    }
    previous = token;
  }

  requirePet(data.spriteVersionNumber === 2, 'Choose a version 2 pet.');
  requirePet(data.spritesheetPath === 'spritesheet.webp', 'The pet must reference spritesheet.webp directly.');
  return checkedPetName(data.displayName);
}

function checkedPetName(value) {
  const raw = typeof value === 'string' ? value : '';
  const name = raw.trim();
  requirePet([...name].length <= 64 && /[^\p{White_Space}\p{Default_Ignorable_Code_Point}\u2800]/u.test(name) &&
    !/[\p{Cc}\p{Cs}\p{Bidi_Control}\p{Zl}\p{Zp}]/u.test(raw),
    'Use a visible display name of 1–64 characters.');
  return name;
}

const cellWidth = 192;
const cellHeight = 208;
// Desktop v2 frame lengths in milliseconds. The neutral cell and the
// clockwise look cells are single poses, not extensions of the idle loop.
const petRows = {
  idle: [1680, 660, 660, 840, 840, 1920],
  right: [120, 120, 120, 120, 120, 120, 120, 220],
  left: [120, 120, 120, 120, 120, 120, 120, 220],
  wave: [140, 140, 140, 280],
  jump: [140, 140, 140, 140, 280],
  failed: [140, 140, 140, 140, 140, 140, 140, 240],
  waiting: [150, 150, 150, 150, 150, 260],
  running: [120, 120, 120, 120, 120, 220],
  review: [150, 150, 150, 150, 150, 280]
};
const extraPoses = [
  ...Object.entries(petRows).slice(1).map(([name, times], i) => [name, i + 1, 0, times.length]),
  ['rest', 0, 6, 1],
  ...Array.from({ length: 16 }, (_, i) => ['look' + i, 9 + Math.floor(i / 8), i % 8, 1])
];
const idleFrames = petRows.idle.length;
const stripWidth = cellWidth * idleFrames;
function idleStrip() {
  const strip = document.createElement('canvas');
  strip.width = stripWidth;
  strip.height = cellHeight;
  strip.setAttribute('aria-hidden', 'true');
  return strip;
}

function usableFrames(data, count) {
  if (!(data instanceof Uint8ClampedArray) || data.length !== count * cellWidth * cellHeight * 4 ||
      data.buffer.byteLength !== data.length) return false;
  for (let frame = 0; frame < count; frame++) {
    let visible = 0, transparent = 0;
    for (let y = 0; y < cellHeight; y++) {
      const start = (y * count + frame) * cellWidth * 4;
      for (let i = start + 3; i < start + cellWidth * 4; i += 4) {
        if (data[i] >= 32) visible++;
        if (data[i] === 0) transparent++;
      }
      if (visible >= 32 && transparent) break;
    }
    if (visible < 32 || !transparent) return false;
  }
  return true;
}

// Display hints only. Older adoptions contain pixels but no catalogue ID.
// FNV-1a over the alpha channel is independent of canvas colour conversions.
function silhouette(pixels) {
  let hash = 2166136261;
  for (let i = 3; i < pixels.length; i += 4) hash = Math.imul(hash ^ pixels[i], 16777619);
  return hash >>> 0;
}

// Match the original idle colours too. A recolour can have the same outline.
// Use only opaque pixels to avoid rounding from premultiplied alpha.
function originalBubble(pixels) {
  if (silhouette(pixels) !== 0xc7d0fb81) return false;
  let hash = 2166136261;
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] !== 255) continue;
    for (let j = i; j < i + 3; ++j) hash = Math.imul(hash ^ pixels[j], 16777619);
  }
  return (hash >>> 0) === 0x7ba68779;
}

function checkedIdleName(ctx, name) {
  const pixels = ctx.getImageData(0, 0, stripWidth, cellHeight).data;
  requirePet(usableFrames(pixels, idleFrames),
    'Each of the six idle frames needs artwork and transparency.');
  // Recognise pet 010 across all six frames, including idle-only saves.
  return name === 'Floaty' && originalBubble(pixels) ? 'Bubble' : name;
}

// Copy only complete, recognised rows and individual looks. Each pass
// reuses the same one-row scratch surface, including partially filled atlases.
function readMotions(bitmap) {
  const scratch = document.createElement('canvas');
  scratch.width = 8 * cellWidth;
  scratch.height = cellHeight;
  const ctx = scratch.getContext('2d', { willReadFrequently: true });
  const motions = {};
  try {
    for (const [name, row, column, count] of extraPoses) {
      const width = count * cellWidth;
      ctx.clearRect(0, 0, width, cellHeight);
      ctx.drawImage(bitmap, column * cellWidth, row * cellHeight, width, cellHeight, 0, 0, width, cellHeight);
      const pixels = ctx.getImageData(0, 0, width, cellHeight).data;
      if (usableFrames(pixels, count)) motions[name] = pixels;
    }
    return motions;
  } finally {
    scratch.width = 0;
  }
}

const dimensions = 'Use a 1536 × 2288 sprite sheet.';
const invalidImage = 'Select pet.json together with a static WebP sprite sheet.';

function checkSize(width, height) {
  requirePet(width === 8 * cellWidth && height === 11 * cellHeight, dimensions);
}

function checkWebP(buffer) {
  const view = new DataView(buffer);
  const byte = i => view.getUint8(i);
  const uint = i => view.getUint32(i, true);
  const tagAt = i => String.fromCharCode(...new Uint8Array(buffer, i, 4));
  const check = ok => requirePet(ok, invalidImage);
  check(buffer.byteLength >= 20 && tagAt(0) === 'RIFF' && tagAt(8) === 'WEBP' &&
    uint(4) === buffer.byteLength - 8);

  // Check both the optional extended canvas and the actual compressed image.
  // A small declared canvas cannot make a larger inner payload acceptable.
  let extended = false, alpha = false, image = false;
  const metadata = new Set();
  for (let i = 12; i < buffer.byteLength;) {
    check(i + 8 <= buffer.byteLength);
    const type = tagAt(i);
    const length = uint(i + 4);
    const start = i + 8;
    const end = start + length + (length % 2);
    check(length && end <= buffer.byteLength);
    if (type === 'VP8X') {
      check(i === 12 && length === 10 && (uint(start) & ~0x3c) === 0);
      checkSize(1 + (uint(start + 4) & 0xffffff), 1 + (uint(start + 6) >>> 8));
      extended = true;
    } else if (type === 'ALPH') {
      check(extended && !alpha && !image);
      alpha = true;
    } else if (type === 'VP8L') {
      check(!image && !alpha && length >= 5 && byte(start) === 0x2f);
      const bits = uint(start + 1);
      check((bits >>> 29) === 0);
      checkSize(1 + (bits & 0x3fff), 1 + ((bits >>> 14) & 0x3fff));
      image = true;
    } else if (type === 'VP8 ') {
      check(!image && length >= 10 && !(byte(start) & 1) && (uint(start + 2) >>> 8) === 0x2a019d);
      checkSize(view.getUint16(start + 6, true), view.getUint16(start + 8, true));
      image = true;
    } else {
      check(extended && ['ICCP', 'EXIF', 'XMP '].includes(type) && !metadata.has(type));
      metadata.add(type);
    }
    i = end;
  }
  check(image);
}

async function decodePet(files, current) {
  const manifest = files.find(file => file.name === 'pet.json');
  const sheet = files.find(file => file.name === 'spritesheet.webp');
  requirePet(files.length === 2 && manifest && sheet, 'Select pet.json and spritesheet.webp together.');
  requirePet(manifest.size > 0 && manifest.size <= 65536, 'pet.json must be nonempty and at most 64 KiB.');
  requirePet(sheet.size > 0 && sheet.size <= 12 * 1024 * 1024, 'The image must be nonempty and at most 12 MiB.');
  const name = readPetName(await manifest.arrayBuffer());
  if (!current()) return;
  const bytes = await sheet.arrayBuffer();
  if (!current()) return;
  checkWebP(bytes);
  const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/webp' }));
  try {
    if (!current()) return;
    checkSize(bitmap.width, bitmap.height);
    const strip = idleStrip();
    const ctx = strip.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(bitmap, 0, 0, strip.width, strip.height, 0, 0, strip.width, strip.height);
    return { name: checkedIdleName(ctx, name), strip, motions: readMotions(bitmap), pace: 'normal' };
  } finally {
    bitmap.close();
  }
}

// Motion is presentation only. No assistant, identity, draft or reply data
// enters this player. One visible strip, one browser clock, no polling.
const petStyles = `
  .pet-visual { display: grid; place-items: center; width: 100%; height: 100%; pointer-events: none }
  .pet-visual svg { width: 100%; display: block; overflow: visible }
  /* A slow read still leaves a visible Assist target. On a quick restore
     the first thing that appears is the selected artwork. */
  .pet-visual:empty::before {
    content: '•••'; color: var(--primary-text-color, CanvasText);
    font: bold 18px/1 system-ui; letter-spacing: 2px;
  }
  /* Anchor the delay to the mount. Moving the artwork into chat and
     back must never restart it or hide the target receiving focus. */
  button.pet[data-restoring]:not(:has(.portrait)),
  button.pet[data-restoring] .portrait { animation: wait-for-pet 240ms step-end }
  @keyframes wait-for-pet { from { visibility: hidden } to { visibility: visible } }
  .frames { display: block; overflow: hidden; width: 88%; aspect-ratio: 192 / 208; direction: ltr }
  .frames canvas { display: block; height: 100%; max-width: none }
  /* Only the floating launcher and chat pet hold the artwork directly.
     Keep the card's own focus border around its full rectangular target. */
  button:is(.pet,.companion):focus-visible:has(> .pet-visual) { outline:none }
  button:is(.pet,.companion):focus-visible:has(> .pet-visual)::after {
    content:''; position:absolute; bottom:-5px; left:20%; width:60%; height:4px;
    border-radius:2px; background:#24345e; box-shadow:0 0 0 2px white; pointer-events:none;
  }
  @media (forced-colors: active) {
    button:is(.pet,.companion):focus-visible:has(> .pet-visual)::after {
      forced-color-adjust:none; background:Highlight; box-shadow:0 0 0 2px Canvas;
    }
  }
`;
const petPaces = { calm: 1.35, normal: 1, lively: .8 };

function discardPet(pet) {
  if (pet) pet.strip.width = 0;
}

// Each step holds one whole cell for its authored duration. Duplicate the
// last cell at 100% so a completed row never exposes padding or the next row.
function frameSequence(times) {
  const total = times.reduce((sum, value) => sum + value, 0);
  let elapsed = 0;
  const frames = times.map((duration, i) => {
    const offset = elapsed / total;
    elapsed += duration;
    return { offset, easing: 'steps(1, end)', transform: 'translateX(' + (-100 * i / times.length) + '%)' };
  });
  frames.push({ ...frames.at(-1), offset: 1 });
  return { frames, total };
}

// Original vector fallback. Move the leaves, flipper and eyes independently.
function vectorPose(svg, state) {
  const eyes = svg.querySelector('.eyes');
  const smile = svg.querySelector('.smile');
  const body = svg.querySelector('.sprout');
  const arm = svg.querySelector('.arm');
  const leaves = svg.querySelector('.leaves');
  const looking = state.startsWith('look');
  const angle = Number(state.slice(4)) * Math.PI / 8;
  eyes.setAttribute('transform', looking
    ? 'translate(' + (Math.sin(angle) * 3.3) + ' ' + (-Math.cos(angle) * 2.8) + ')'
    : state === 'review' ? 'translate(0 2)' : 'translate(0 0)');
  smile.setAttribute('d', state === 'failed' ? 'M33 44q3-4 6 0' : 'M33 41q3 4 6 0');
  for (const part of [body, arm, leaves]) part.style.transformOrigin = '36px 38px';
  const turns = values => values.map(n => 'rotate(' + n + 'deg)');
  switch (state) {
    case 'wave':
      arm.style.transformOrigin = '53px 42px';
      return [arm, turns([0, -78, -38, -78, 0])];
    case 'jump': return [body, ['translateY(0)', 'translateY(3px)', 'translateY(-8px)', 'translateY(-5px)', 'translateY(0)']];
    case 'failed': return [body, ['translateY(0)', 'translateY(3px) rotate(-7deg)', 'translateY(2px)', 'translateY(0)']];
    case 'left': case 'right': {
      const sign = state === 'left' ? -1 : 1;
      return [body, turns([0, 12 * sign, 6 * sign, 12 * sign, 0])];
    }
    case 'running': return [body, turns([0, -9, 0, 9, 0])];
    case 'waiting': return [leaves, turns([0, -6, 7, 0])];
    case 'review': return [body, turns([0, 8, 8, 0])];
    case 'idle': return [body, ['translateY(0)', 'translateY(-3px)', 'translateY(0)']];
    default: return [];
  }
}

class PetMotion {
  #home;
  #art = document.createElement('div');
  #svg;
  #pet;
  #gaze = true;
  #media = matchMedia('(prefers-reduced-motion: reduce)');
  #animation;
  #greeting;
  #nextGreeting = shuffledChoices(['jump', 'tilt', 'wave'], Math.random);
  #row;
  #paused = new Set();
  #requested = 'idle';
  #after;
  #preview;
  #changed = () => this.#draw();

  constructor(home, svg, preview = false) {
    this.#home = home;
    this.#svg = svg;
    this.#preview = preview;
    this.#art.className = 'pet-visual';
    this.#art.setAttribute('aria-hidden', 'true');
    this.#media.addEventListener('change', this.#changed);
  }

  use(pet) {
    if (this.#row) this.#row.width = 0;
    this.#pet = pet;
    this.#gaze = !pet || Object.keys(pet.motions).some(name => name.startsWith('look'));
    if (!this.#art.parentNode) this.#home.replaceChildren(this.#art);
    this.#draw();
  }

  // Move the same artwork into the modal while its launcher is inert.
  dock(slot) {
    const parent = slot ?? this.#home;
    if (parent && this.#art.parentNode !== parent) parent.append(this.#art);
  }

  greet(after, tapped) {
    const reaction = tapped ? this.#nextGreeting() : 'wave';
    const jump = reaction === 'jump' && (!this.#pet || this.#pet.motions.jump);
    this.play(jump ? 'jump' : 'wave', after);
    if (this.#media.matches || this.#paused.size || !Element.prototype.animate) return;
    // Only the artwork reacts. Its hit area and the Assist anchor stay put.
    if (jump || (reaction === 'wave' && (!this.#pet || this.#pet.motions.wave))) return;
    const transform = reaction === 'tilt'
      ? ['rotate(0)', 'rotate(-13deg)', 'rotate(6deg)', 'rotate(0)']
      : reaction === 'jump' ? ['translateY(0)', 'translateY(-7%)', 'translateY(0)']
        : ['translateX(0)', 'translateX(-5%)', 'translateX(5%)', 'translateX(0)'];
    try {
      this.#greeting = this.#art.animate({ transform }, { duration: 460, easing: 'ease-in-out' });
    } catch {
      // A missing animation must never block activation.
    }
  }

  play(state, after) {
    if (!this.#home || (state === this.#requested && this.#after === after)) return;
    this.#requested = state;
    this.#after = after;
    this.#draw();
  }

  get looking() { return this.#requested.startsWith('look'); }
  get gazeAvailable() { return this.#gaze; }
  get idle() {
    return !this.#paused.size && !this.#media.matches &&
      (this.#requested === 'idle' || this.#requested === 'rest' || this.looking);
  }

  pause(paused, reason = 'picker') {
    const wasPaused = this.#paused.size > 0;
    if (paused) this.#paused.add(reason);
    else this.#paused.delete(reason);
    if (wasPaused && !this.#paused.size) this.#draw();
    if (!wasPaused && this.#paused.size) this.#stop();
  }

  #stop() {
    this.#greeting?.cancel();
    this.#greeting = undefined;
    if (this.#animation) {
      this.#animation.onfinish = null;
      this.#animation.cancel();
      this.#animation = undefined;
    }
  }

  #draw() {
    if (this.#paused.size || !this.#home) return;
    this.#stop();
    const pet = this.#pet;
    const quiet = this.#media.matches || !Element.prototype.animate;
    if (quiet && !this.#preview) {
      this.#requested = 'idle';
      this.#after = undefined;
    }
    let state = this.#requested;
    if (pet && state !== 'idle' && !pet.motions[state]) {
      if (this.#after === 'waiting' && pet.motions.waiting) return this.play('waiting');
      // An absent reaction has no finish event. Settle the logical pose
      // immediately so the next departure can use the chosen rest time.
      if (this.#after === 'idle') return this.play('idle');
      if (this.#after === 'rest') return this.play('rest');
      state = 'rest';
    }
    const times = petRows[state];
    let target, frames, total;
    this.#art.dataset.pose = state;
    if (pet) {
      const pixels = pet.motions[state];
      const count = pixels ? times?.length ?? 1 : idleFrames;
      let strip = pet.strip;
      if (pixels) {
        this.#row ??= document.createElement('canvas');
        strip = this.#row;
        if (strip.width !== count * cellWidth) strip.width = count * cellWidth;
        if (strip.height !== cellHeight) strip.height = cellHeight;
        try {
          strip.getContext('2d').putImageData(new ImageData(pixels, strip.width, cellHeight), 0, 0);
        } catch {
          // A graphics allocation failure must never interrupt the user action.
          strip = pet.strip;
          this.#art.dataset.pose = 'rest';
          this.#requested = 'rest';
          this.#after = undefined;
        }
      }
      strip.style.width = strip.width / cellWidth * 100 + '%';
      const viewport = this.#art.firstElementChild?.classList.contains('frames')
        ? this.#art.firstElementChild : document.createElement('div');
      viewport.className = 'frames';
      if (viewport.firstChild !== strip) viewport.replaceChildren(strip);
      if (viewport.parentNode !== this.#art) this.#art.replaceChildren(viewport);
      if (!times || quiet || this.#art.dataset.pose === 'rest') return;
      target = strip;
      ({ frames, total } = frameSequence(times));
    } else {
      if (this.#svg.parentNode !== this.#art) this.#art.replaceChildren(this.#svg);
      const [part, transform] = vectorPose(this.#svg, state);
      if (!part || quiet) return;
      target = part;
      frames = { transform };
      total = state === 'idle' ? 3600 : times.reduce((sum, value) => sum + value, 0);
    }
    const iterations = state === 'idle' ? (pet ? 5 : 9) : this.#after ? 1 : 4;
    let animation;
    try {
      animation = target.animate(frames, {
        duration: total * (petPaces[pet?.pace] ?? 1), iterations, easing: pet ? 'linear' : 'ease-in-out'
      });
    } catch {
      // A rejected wave must not leave an otherwise idle launcher busy.
      if (this.#after) this.play('rest');
      return;
    }
    this.#animation = animation;
    animation.onfinish = () => {
      if (animation === this.#animation) this.play(state === 'idle' ? 'rest' : this.#after ?? 'rest');
    };
  }

  destroy() {
    this.#stop();
    this.#media.removeEventListener('change', this.#changed);
    if (this.#row) this.#row.width = 0;
    this.#art.replaceChildren();
    this.#art.remove();
    this.#home = this.#pet = undefined;
  }
}

// Interior waypoints in the unit square. Reflect the whole route towards
// the pet's starting corner. The final resting spot is chosen separately.
const travelPaths = {
  sweep: [[.18,.55], [.72,.08]],
  fountain: [[.48,.02], [.8,.04], [.96,.56]],
  valley: [[.06,.88], [.5,.96], [.94,.86]],
  slalom: [[.94,.15], [.05,.48], [.94,.83]],
  staircase: [[.09,.42], [.51,.41], [.51,.87], [.95,.87]],
  orbit: [[.52,.04], [.95,.08], [.98,.86], [.13,.95], [.05,.35], [.56,.06]],
  eight: [[.52,.5], [.97,.99], [.97,.01], [.5,.5], [.02,.98], [.02,.02], [.5,.5]],
  ribbon: [[.96,.55], [.5,.96], [.08,.53], [.98,.09]],
  spiral: [[.97,.03], [.98,.97], [.05,.96], [.06,.28], [.72,.28], [.7,.7], [.38,.65]],
  kite: [[.5,.92], [.97,.46], [.52,.02], [.08,.47], [.52,.92]],
  switchback: [[.97,.12], [.98,.5], [.06,.52], [.06,.87], [.82,.92]],
  dive: [[.63,.12], [.68,.96], [.96,.88], [.82,.25]],
  wave: [[.25,.94], [.5,.03], [.72,.96], [.93,.08]],
  corkscrew: [[.91,.22], [.46,.56], [.14,.28], [.86,.66], [.46,.97], [.13,.69]],
  pendulum: [[.48,.98], [.95,.06], [.47,.79], [.19,.13]]
};

// Draw without replacement. Exclude the last draw at a cycle boundary.
function shuffledChoices(items, random) {
  let remaining = [], last;
  return (avoid = last) => {
    if (!remaining.length) remaining = items.slice();
    const choices = remaining.length > 1 ? remaining.filter(item => item !== avoid) : remaining;
    last = choices[Math.floor(random() * choices.length)];
    remaining.splice(remaining.indexOf(last), 1);
    return last;
  };
}

function travelPlanner(random = Math.random) {
  const route = shuffledChoices(Object.keys(travelPaths), random);
  const wall = shuffledChoices(['left', 'right', 'top', 'bottom'], random);
  const play = shuffledChoices(['bounce', 'glide'], random);
  const zone = shuffledChoices([0,1,2,3,4,5,6,7,8], random);
  // Keep destinations well apart, including on a narrow phone.
  const within = index => .04 + index * .38 + random() * .16;
  const third = (position, limit) => limit ? Math.min(2, Math.floor(3 * position / limit)) : 0;
  return (from, right, bottom, mode, constrain = point => point) => {
    // Draw one of each in random order per pair. Allow a repeat across
    // pairs so Play varies naturally without ever chaining three bounces.
    const bounce = mode === 'playful' && play(null) === 'bounce';
    const name = bounce ? null : route();
    let end = from;
    if (mode !== 'stay') {
      const current = third(from.x, right) + 3 * third(from.y, bottom);
      const cell = zone(current);
      end = { x: within(cell % 3) * right, y: within(Math.floor(cell / 3)) * bottom };
      // A manual move can occupy the last undrawn zone. Very thin views
      // can also collapse two different destinations into the same spot.
      if (Math.hypot(end.x - from.x, end.y - from.y) < Math.min(40, Math.max(right, bottom) * .1)) {
        if (right >= bottom) end.x = (from.x > right / 2 ? .1 : .9) * right;
        else end.y = (from.y > bottom / 2 ? .1 : .9) * bottom;
      }
    }
    if (bounce) return playTrip(from, constrain(end), right, bottom, wall, constrain);
    const points = travelPaths[name].map(([x,y]) => ({
      x: (from.x > right / 2 ? 1 - x : x) * right,
      y: (from.y > bottom / 2 ? 1 - y : y) * bottom
    }));
    return roundedTrip([from, ...points, end], name);
  };
}

// Approximate quadratic corners once per departure. Following distance along
// the curve avoids sudden changes in speed at unevenly spaced waypoints.
function roundedTrip(points, name) {
  const mix = (a,b,t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  const path = [{ ...points[0], distance: 0 }];
  let length = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const start = path.at(-1);
    const bend = points[i];
    const end = i === points.length - 2 ? points[i + 1] : mix(bend, points[i + 1], .5);
    for (let j = 1; j <= 24; j++) {
      const t = j / 24;
      const point = mix(mix(start, bend, t), mix(bend, end, t), t);
      const previous = path.at(-1);
      const step = Math.hypot(point.x - previous.x, point.y - previous.y);
      if (!step) continue;
      length += step;
      path.push({ ...point, distance: length });
    }
  }
  const duration = Math.min(12000, 2200 + length * 3.4);
  let index = 1;
  function frame(elapsed) {
    const t = Math.min(1, elapsed / duration);
    const distance = length * t * t * (3 - 2 * t);
    while (index < path.length - 1 && path[index].distance < distance) index++;
    const a = path[index - 1], b = path[index];
    const point = mix(a, b, (distance - a.distance) / (b.distance - a.distance));
    const dx = b.x - a.x, dy = b.y - a.y;
    const pose = travelPose(dx, dy);
    return { point, pose };
  }
  return { name, duration, end: points.at(-1), frame };
}

function travelPose(dx, dy) {
  return Math.abs(dy) > 2 * Math.abs(dx) ? 'running' : dx < 0 ? 'left' : 'right';
}

// A push and a self-started Play trip lose the same speed at a wall.
const rebound = .68;

// Reflect the landing point across the chosen wall. The straight line to
// that image gives an exact contact point with equal angles on both legs.
function playTrip(from, end, right, bottom, drawWall, constrain) {
  let contact, wall, best = -Infinity;
  const clearance = Math.min(32, Math.max(right, bottom) * .18);
  // A partial shuffle plus one whole shuffle covers every edge. Prefer a
  // visible run on both sides of the hit, even on very shallow cards.
  for (let i = 0; i < 7; i++) {
    const side = drawWall();
    const axis = side === 'left' || side === 'right' ? 'x' : 'y';
    const edge = side === 'right' ? right : side === 'bottom' ? bottom : 0;
    const approach = Math.abs(edge - from[axis]), exit = Math.abs(edge - end[axis]);
    if (!approach || !exit) continue;
    const t = approach / (approach + exit);
    const hit = { x: from.x + (end.x - from.x) * t, y: from.y + (end.y - from.y) * t };
    hit[axis] = edge;
    const room = Math.min(approach, exit);
    const safe = constrain(hit);
    const score = safe.x === hit.x && safe.y === hit.y ? room : -1;
    if (score > best) {
      best = score;
      contact = hit;
      wall = side;
    }
    if (best >= clearance) break;
  }
  // Opposite corners share no wall with a nonzero approach and exit.
  // Glide to the chosen clear spot and keep the normal rest and next trip.
  if (!contact) return roundedTrip([from, end, end], 'glide');
  const first = Math.hypot(contact.x - from.x, contact.y - from.y);
  const second = Math.hypot(end.x - contact.x, end.y - contact.y);
  const duration = Math.min(4600, 1650 + 1.35 * (first + second));
  // Ease into the sprint and coast to rest. The outgoing speed at contact
  // is rebound times the incoming speed, independent of the frame rate.
  const impact = duration * first / (first + 2 * second / rebound);
  function frame(elapsed) {
    const outbound = elapsed < impact;
    const a = outbound ? from : contact, b = outbound ? contact : end;
    const t = outbound ? Math.max(0,elapsed) / impact : Math.min(1,(elapsed - impact) / (duration - impact));
    const distance = outbound ? t * t * (2 - t) : t * (2 - t);
    const dx = b.x - a.x, dy = b.y - a.y;
    const point = { x:a.x + dx * distance, y:a.y + dy * distance };
    const pose = elapsed >= impact - 140 && elapsed < impact + 360 ? 'jump' : travelPose(dx,dy);
    return { point, pose };
  }
  return { name: wall, impact, duration, frame, end };
}

function restInterval(random = Math.random) {
  return (15 + Math.floor(random() * 106)) * 1000;
}

// Keep a short tail of the current drag only. A pause before lifting the
// finger is a precise drop. A late change of direction wins over the drag.
function flickTracker(down) {
  const points = [];
  function sample({ clientX: x, clientY: y, timeStamp: time }) {
    if (points.length && time - points.at(-1).time > 65) points.length = 0;
    while (points.length && (time - points[0].time > 90 || points.length >= 16)) points.shift();
    const last = points.at(-1);
    if (!last || x !== last.x || y !== last.y) points.push({ x, y, time });
  }
  sample(down);
  return {
    sample,
    release(time) {
      const end = points.at(-1);
      if (!end || time - end.time > 65) return;
      let start = end;
      for (let i = points.length - 2; i >= 0; i--) {
        const p = points[i];
        const vx = end.x - start.x, vy = end.y - start.y;
        if (Math.hypot(vx, vy) >= 6 && (time - p.time > 60 ||
            (start.x - p.x) * vx + (start.y - p.y) * vy < 0)) break;
        start = p;
      }
      const dx = end.x - start.x, dy = end.y - start.y;
      const elapsed = Math.max(16, time - start.time);
      if (Math.hypot(dx, dy) < Math.max(16, .35 * elapsed)) return;
      return { x: dx / elapsed, y: dy / elapsed };
    }
  };
}

// Resolve each collision along the release vector. Reflect the normal,
// retain the angle and lose some speed. Compute from elapsed time so
// dropped frames cannot carry the button through an edge.
function flickTrip(from, right, bottom, velocity) {
  const speed = Math.hypot(velocity.x, velocity.y);
  const duration = 1000 + Math.min(650, speed * 400);
  const range = Math.min(.88, speed * .72) * duration / 3;
  function frame(elapsed) {
    let remaining = range * (1 - (1 - Math.min(1, elapsed / duration)) ** 3);
    let { x, y } = from;
    let dx = velocity.x / speed, dy = velocity.y / speed;
    while (remaining > 0) {
      const tx = dx ? ((dx > 0 ? right : 0) - x) / dx : Infinity;
      const ty = dy ? ((dy > 0 ? bottom : 0) - y) / dy : Infinity;
      const step = Math.min(tx, ty, remaining);
      x = Math.max(0, Math.min(right, x + dx * step));
      y = Math.max(0, Math.min(bottom, y + dy * step));
      if (step === tx) dx = -dx;
      if (step === ty) dy = -dy;
      remaining = (remaining - step) * rebound;
      if (remaining < .01) break;
    }
    return { point: { x, y }, pose: travelPose(dx,dy) };
  }
  return { duration, frame, end: frame(duration).point, flick: true };
}

// Clockwise from straight up, shared by the nearby pointer and optional tilt.
function gazePose(x, y) {
  return 'look' + (Math.round(Math.atan2(x, -y) * 8 / Math.PI) + 16) % 16;
}

// If storage cannot clear a previous opt-in, honour Off across remounts
// in this document. Keep the failure visible until a successful retry.
const tiltOff = new Set();

// Restore only a confirmed preference. A passive resume never requests
// permission. The browser may still require a new tap after a reload.
function tiltFollower(signal, reduce, choice, visible, supported, paused, show, changed) {
  const touch = navigator.maxTouchPoints || matchMedia('(any-pointer: coarse)').matches;
  let session, message, lastReading, active = false, failed = false;
  let expected = touch && choice ? choice.read() : undefined;
  const clearing = () => tiltOff.has(choice?.key);
  const saved = () => expected === 'on' && !clearing();

  function blocked() {
    if (reduce.matches) return 'Paused for reduced motion.';
    if (!supported()) return 'This pet has no gaze poses.';
    if (!window.isSecureContext) return 'Open the dashboard over HTTPS to try tilt.';
    if (!window.DeviceOrientationEvent) return 'This app or device can’t share tilt.';
    if (!visible()) return 'Waiting for the pet to be visible.';
  }

  function state() {
    const reason = blocked();
    if (clearing()) return {
      enabled: false, waiting: false, blocked: true, retry: true, clearing: true,
      hint: 'Off here. Couldn’t save Off for the next reload.'
    };
    return {
      enabled: saved() || active, waiting: Boolean(session && !active),
      blocked: Boolean(reason && !saved()), retry: saved() && failed && !reason,
      hint: reason || message || 'Remember on this device for this account.'
    };
  }

  function current() {
    if (!choice || !touch || signal.aborted || document.hidden) return false;
    try { choice.session(); return true; } catch { return false; }
  }

  function stop(reason) {
    session?.abort();
    session = undefined;
    active = false;
    message = reason;
    show(null);
    if (!signal.aborted) changed();
  }

  function fail(reason) {
    failed = true;
    stop(reason);
  }

  function refresh() {
    if (!touch || !choice || signal.aborted) return;
    if (blocked() || clearing() || !current()) {
      failed = false;
      return stop();
    }
    if (saved() && !session && !failed) start(false);
    else changed();
  }

  function toggle(retry) {
    if (!current()) return;
    if (clearing() || (!retry && (session || saved()))) {
      failed = false;
      stop();
      if (saved() || clearing()) {
        choice.write(null, 'on');
        expected = choice.read();
        if (expected === 'on' || expected === undefined) tiltOff.add(choice.key);
        else tiltOff.delete(choice.key);
        changed();
      }
      return;
    }
    if (retry && failed && saved()) stop();
    if (!blocked() && !session && (!retry || (failed && saved()))) start(true);
  }

  async function start(manual) {
    const request = session = new AbortController();
    failed = false;
    message = 'Hold your device normally to set the centre.';
    changed();
    try {
      const api = window.DeviceOrientationEvent;
      if (manual && typeof api.requestPermission === 'function') {
        const answer = await api.requestPermission();
        if (request.signal.aborted) return;
        if (answer !== 'granted') return fail('Motion access declined. Tilt is inactive.');
      }
      if (blocked() || !current()) return stop();
      listen(request.signal, manual);
    } catch {
      if (!request.signal.aborted) fail('Motion access unavailable. Tilt is inactive.');
    }
  }

  function resume() {
    if (session) lastReading = performance.now();
  }

  function listen(lifetime, manual) {
    // Ignore time spent in chat or away from the app. Once calibrated,
    // a stationary device may fall silent. Keep listening for its return.
    resume();
    let timeout = setTimeout(check, 4500);
    function check() {
      if (!current()) return stop();
      if (away || paused()) lastReading = performance.now();
      const remaining = 4500 - (performance.now() - lastReading);
      if (remaining > 0) timeout = setTimeout(check, remaining);
      else if (!active) fail(saved()
        ? 'No readings. Retry tilt to check motion access.'
        : 'No tilt readings. Check motion access and try again.');
      else {
        failed = true;
        message = 'Waiting for motion. Tilt gently or retry.';
        changed();
      }
    }
    let neutral, angle, x = 0, y = 0, previous, settle, last = -Infinity;
    const reset = () => {
      lastReading = performance.now();
      neutral = previous = undefined;
      x = y = 0;
      last = -Infinity;
      clearTimeout(settle);
      show(null);
    };
    lifetime.addEventListener('abort', () => {
      clearTimeout(timeout);
      clearTimeout(settle);
    }, { once: true });
    const options = { signal: lifetime, passive: true };
    let away = false;
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); }, options);
    window.addEventListener('blur', () => { away = true; reset(); }, options);
    window.addEventListener('focus', () => { away = false; reset(); }, options);
    window.addEventListener('orientationchange', reset, options);
    screen.orientation?.addEventListener?.('change', reset, options);
    window.addEventListener('deviceorientation', event => {
      if (!current() || reduce.matches || !visible() || !supported()) return stop();
      if (away || paused()) {
        lastReading = performance.now();
        return;
      }
      const { beta, gamma } = event;
      if (!Number.isFinite(beta) || !Number.isFinite(gamma) ||
          Math.abs(beta) > 180 || Math.abs(gamma) > 90) return;
      lastReading = performance.now();
      if (failed) {
        failed = false;
        timeout = setTimeout(check, 4500);
        message = saved() ? 'On · Tilt gently while your pet rests.' : 'On for this visit only.';
        changed();
      }
      const rotation = screen.orientation?.angle ?? window.orientation ?? 0;
      if (rotation !== angle) {
        reset();
        angle = rotation;
      }
      if (!neutral) {
        if (!active) {
          if (manual && !saved()) {
            const result = choice.write('on', expected);
            if (result === 'conflict') return sync();
            if (result === 'saved') expected = 'on';
          } else if (choice.read() !== 'on') return sync();
        }
        neutral = { beta, gamma };
        active = true;
        message = saved() ? 'On · Close settings and tilt gently while your pet rests.'
          : 'On for this visit. Couldn’t save on this device.';
        changed();
        return;
      }
      const now = performance.now();
      if (now - last < 32) return;
      last = now;
      const radians = angle * Math.PI / 180;
      // Wrap pitch across ±180°, then map the device axes to the screen.
      const dx = gamma - neutral.gamma;
      const dy = (beta - neutral.beta + 540) % 360 - 180;
      x += .35 * (dx * Math.cos(radians) + dy * Math.sin(radians) - x);
      y += .35 * (dy * Math.cos(radians) - dx * Math.sin(radians) - y);
      const threshold = Math.min(innerWidth, innerHeight) >= 600 ? 6 : 4;
      const pose = Math.hypot(x, y) >= threshold ? gazePose(x, y) : null;
      // A modal or a moving pet can temporarily reject the look. Accept
      // the same direction once it becomes possible to show it.
      if (previous === pose || show(pose) === false) return;
      previous = pose;
      clearTimeout(settle);
      // A device left on a stand should not hold a stare indefinitely.
      if (pose) settle = setTimeout(() => show(null), 2400);
    }, options);
  }

  function sync() {
    if (!current()) return stop();
    expected = choice.read();
    if (expected === null) tiltOff.delete(choice.key);
    failed = false;
    stop();
    refresh();
  }

  if (choice && touch) {
    window.addEventListener('storage', event => {
      if (event.key === choice.key || event.key === null) sync();
    }, { signal });
  }
  signal.addEventListener('abort', () => stop(), { once: true });
  reduce.addEventListener('change', refresh, { signal });
  return { state, toggle, refresh, resume };
}

// Bubble, Sprout and Ember by Senyo · https://creativecommons.org/licenses/by/4.0/
// https://github.com/senyo888/codex-pets/tree/7f054fcbae7c85fcfa0fea74cd02d89962e47215/pets
// Pet 010 carries its updated display name. Its original ID keeps old links working.
// Original sheets are unchanged. Playback uses cropped frames.
// These exact manifests and sheet digests are verified by scripts/prepare_pets.py.
const launchPets = [
  {
    "id": "floaty",
    "name": "Bubble",
    "file": "floaty-2f58c7e74aec.webp",
    "size": 2466556,
    "integrity": "sha256-L1jH50rsMf8+n3YRcC+BiTV8BHhrz1WNUsKxwvVS/ig=",
    "manifest": "{\n  \"id\": \"floaty\",\n  \"displayName\": \"Bubble\",\n  \"description\": \"A tiny sky-blue house spirit with a windswept crest, a golden glint and a chat-bubble tail drifts along beside you.\",\n  \"spriteVersionNumber\": 2,\n  \"spritesheetPath\": \"spritesheet.webp\"\n}\n"
  },
  {
    "id": "sprout",
    "name": "Sprout",
    "file": "sprout-1afe0cd9d765.webp",
    "size": 1322262,
    "integrity": "sha256-Gv4M2ddlg0/7HvIyDz0Vuue086vmBzoRZsxiP7Qi18I=",
    "manifest": "{\n  \"id\": \"sprout\",\n  \"displayName\": \"Sprout\",\n  \"description\": \"A mint-green seedling that greets you with a curious tilt of its leaves.\",\n  \"spriteVersionNumber\": 2,\n  \"spritesheetPath\": \"spritesheet.webp\"\n}\n"
  },
  {
    "id": "ember",
    "name": "Ember",
    "file": "ember-8ce0e3d81524.webp",
    "size": 1424416,
    "integrity": "sha256-jODj2BUktuRh0yExm6Uda8+iRpZDnsyeZpkG3KTVKh4=",
    "manifest": "{\n  \"id\": \"ember\",\n  \"displayName\": \"Ember\",\n  \"description\": \"A little orange fox in a teal scarf keeps you company, with a fluffy tail curled close.\",\n  \"spriteVersionNumber\": 2,\n  \"spritesheetPath\": \"spritesheet.webp\"\n}\n"
  }
];

// Codex Pets 7ec88506. Display copy and unchanged packages credited in THIRD_PARTY_NOTICES.
const visitingPets = [
  {
    "id": "bella",
    "name": "Bella",
    "manifest": "{\n  \"id\": \"bella\",\n  \"displayName\": \"Bella\",\n  \"description\": \"The 1 True Source, a luminous crystalline coherence guardian with layered dimensional detail and deterministic grace.\",\n  \"spriteVersionNumber\": 2,\n  \"spritesheetPath\": \"spritesheet.webp\"\n}\n",
    "file": "bella-548cb72d381f.webp",
    "integrity": "sha256-VIy3LTgfzIYfUBfwITw9eUziIQ1Ll4GljuUzMapDNE0=",
    "size": 2579582,
    "preview": {
      "file": "bella-8436cb663c60.png",
      "integrity": "sha256-hDbLZjxgOehSTaY9/4zzmJaz6Le5tAgeP1N/WWjkU4Q=",
      "size": 75880
    },
    "role": "Dimensional crystalline guardian",
    "traits": [
      "Dimensional",
      "Precise",
      "Graceful"
    ]
  },
  {
    "id": "aetherwing",
    "name": "AetherWing",
    "manifest": "{\n  \"id\": \"aetherwing\",\n  \"displayName\": \"AetherWing\",\n  \"description\": \"A calm guardian companion for Humidity Intelligence, protecting deterministic runtime control, architectural discipline, and truth-backed dashboard behaviour.\",\n  \"spriteVersionNumber\": 2,\n  \"spritesheetPath\": \"spritesheet.webp\"\n}\n",
    "file": "aetherwing-c5b03756e270.webp",
    "integrity": "sha256-xbA3VuJwUWuCALdc74EeCU92hjhjMnPq3DzgxvpQAvo=",
    "size": 2461128,
    "preview": {
      "file": "aetherwing-94accc12b55a.png",
      "integrity": "sha256-lKzMErVaNNFNQrTo4d8UwfrgK5kKTItsd4RpBqCU/6s=",
      "size": 80476
    },
    "role": "Flight-first runtime sentinel",
    "traits": [
      "Flight-first",
      "Sceptical",
      "Disciplined"
    ]
  },
  {
    "id": "aethercore",
    "name": "AetherCore",
    "manifest": "{\n  \"id\": \"aethercore\",\n  \"displayName\": \"AetherCore\",\n  \"description\": \"A calm governance-engine pet for Humidity Intelligence continuity and coherence.\",\n  \"spriteVersionNumber\": 2,\n  \"spritesheetPath\": \"spritesheet.webp\"\n}\n",
    "file": "aethercore-5ad38c56af28.webp",
    "integrity": "sha256-WtOMVq8oc3XzLjcG8RlyCmyRIui1SQp/19bgewX8RN0=",
    "size": 2645626,
    "preview": {
      "file": "aethercore-2ba4756aab0f.png",
      "integrity": "sha256-K6R1aqsPhyyiHcF2anXgRoqvnoo0K/l3XHAE6Keos8w=",
      "size": 99988
    },
    "role": "Governance engine",
    "traits": [
      "Measured",
      "Dependable",
      "Quietly vigilant"
    ]
  },
  {
    "id": "aethermite",
    "name": "AetherMite",
    "manifest": "{\n  \"id\": \"aethermite\",\n  \"displayName\": \"AetherMite\",\n  \"description\": \"A premium dimensional bio-digital systems champion for Humidity Intelligence, with a layered bronze-and-silver shell and luminous environmental core.\",\n  \"spriteVersionNumber\": 2,\n  \"spritesheetPath\": \"spritesheet.webp\"\n}\n",
    "file": "aethermite-13869434db6f.webp",
    "integrity": "sha256-E4aUNNtvWPB8DSVx3vnY2mJLx3QWrcSWRycITSOEA4Q=",
    "size": 3343250,
    "preview": {
      "file": "aethermite-18a454e86080.png",
      "integrity": "sha256-GKRU6GCAmAXd1WM4mxxKV/dWToIVgPJJRR0pQFPTG7k=",
      "size": 104518
    },
    "role": "Dimensional systems tinkerer",
    "traits": [
      "Curious",
      "Inventive",
      "Keen-eyed"
    ]
  },
  {
    "id": "aetherbite",
    "name": "Aetherbite",
    "manifest": "{\n  \"id\": \"aetherbite\",\n  \"displayName\": \"Aetherbite\",\n  \"description\": \"Aetherbite is Humidity Intelligence's bio-digital systems tinkerer, shaped through cinematic dimensional spritework with crystalline wings, layered articulated armour, and expressive motion.\",\n  \"spriteVersionNumber\": 2,\n  \"spritesheetPath\": \"spritesheet.webp\"\n}\n",
    "file": "aetherbite-18ce2adf6e4b.webp",
    "integrity": "sha256-GM4q325LMMQrGUPNMjmHVwFNJscpt/OmPk2Wmr7UA0Y=",
    "size": 3802836,
    "preview": {
      "file": "aetherbite-4583419284ec.png",
      "integrity": "sha256-RYNBkoTs73Z+wfrmzL6DKtGFIjmo7JoDY04pjjhfjTo=",
      "size": 139910
    },
    "role": "Cinematic systems tinkerer",
    "traits": [
      "Energetic",
      "Resolute",
      "Inventive"
    ]
  },
  {
    "id": "calian",
    "name": "Calian",
    "manifest": "{\n  \"id\": \"calian\",\n  \"displayName\": \"Calian\",\n  \"description\": \"One half of a sister act of unmatched diligence, Calian is a calm tactical guardian who isolates decisive faults and restores deliberate control.\",\n  \"spriteVersionNumber\": 2,\n  \"spritesheetPath\": \"spritesheet.webp\"\n}\n",
    "file": "calian-4b9ac6125a42.webp",
    "integrity": "sha256-S5rGElpCIqXiORugTuO/CgtsL82YqgfI8rIyLdYUkzs=",
    "size": 1621946,
    "preview": {
      "file": "calian-a571bedbe0e0.png",
      "integrity": "sha256-pXG+2+DgK+ZB8T2gsSVAkg7NBriUffsXV+VYFN05CAk=",
      "size": 45170
    },
    "role": "Tactical systems sentinel",
    "traits": [
      "Composed",
      "Tactical",
      "Methodical"
    ]
  },
  {
    "id": "scarlet",
    "name": "Scarlet",
    "manifest": "{\n  \"id\": \"scarlet\",\n  \"displayName\": \"Scarlet\",\n  \"description\": \"One half of a sister act of unmatched diligence, Scarlet is a poised CGI guardian who traces drift, protects execution integrity, and drives every correction to verified closure.\",\n  \"spriteVersionNumber\": 2,\n  \"spritesheetPath\": \"spritesheet.webp\"\n}\n",
    "file": "scarlet-f94405dc1339.webp",
    "integrity": "sha256-+UQF3BM5b3A7YA9EYjQtWSjsdxZGHIatllUf7GO1SEA=",
    "size": 2243316,
    "preview": {
      "file": "scarlet-86c46b80845a.png",
      "integrity": "sha256-hsRrgIRa5upw9LGeYLip97Z807+NIxXSZCsJP65TIpI=",
      "size": 89568
    },
    "role": "Propulsive execution guardian",
    "traits": [
      "Poised",
      "Vigilant",
      "Diligent"
    ]
  },
  {
    "id": "pocket-santa",
    "name": "Pocket Santa",
    "file": "pocket-santa-ee6397c56d8d.webp",
    "size": 2249314,
    "integrity": "sha256-7mOXxW2NBb2+nTlwF4kwMQnjPkz7hO2ilahV/WdNO0g=",
    "manifest": "{\n  \"id\": \"pocket-santa\",\n  \"displayName\": \"Pocket Santa\",\n  \"description\": \"A little vinyl Santa with a heavy gift sack, a cheerful wave and a determined waddle.\",\n  \"spriteVersionNumber\": 2,\n  \"spritesheetPath\": \"spritesheet.webp\"\n}\n",
    "season": "christmas",
    "role": "Midnight courier",
    "traits": [
      "The last parcel"
    ]
  }
];

// Only a catalogued choice may request bytes. Use the browser's integrity
// check even on local HTTP installations where SubtleCrypto is unavailable.
async function cataloguePet(pet, signal, cache) {
  const bytes = await catalogueAsset(pet, signal, false, cache);
  return [new File([pet.manifest], 'pet.json'), new File([bytes], 'spritesheet.webp')];
}

// A missing file can leave a cacheable 404 even after a successful repair.
// An integrity mismatch can instead reject fetch before it returns a response.
async function fetchManagedArtwork(url, options) {
  if (options.cache !== 'default') return fetch(url, options);
  try {
    const response = await fetch(url, options);
    if (response.status !== 404) return response;
  } catch (error) {
    if (!(error instanceof TypeError)) throw error;
  }
  // Replace that one cached entry. Share the original deadline, cancellation,
  // integrity pin, origin and credential restrictions across both attempts.
  options.signal.throwIfAborted();
  return fetch(url, { ...options, cache: 'reload' });
}

async function catalogueAsset(entry, signal, thumbnail, cache = 'default') {
  if (!visitingPets.includes(entry) && (thumbnail || !launchPets.includes(entry))) throw new Error('Unknown pet');
  const pet = thumbnail ? entry.preview : entry;
  const url = new URL(pet.file, import.meta.url);
  if (!/^https?:$/.test(url.protocol) ||
      url.origin !== location.origin || !('integrity' in Request.prototype)) {
    throw new Error('Local catalogue unavailable');
  }
  const controller = new AbortController();
  const cancel = () => controller.abort();
  signal.throwIfAborted();
  signal.addEventListener('abort', cancel, { once: true });
  const timeout = setTimeout(cancel, 15000);
  try {
    const response = await fetchManagedArtwork(url, {
      mode: 'same-origin', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
      integrity: pet.integrity, cache, signal: controller.signal
    });
    if (response.status !== 200 || response.url !== url.href ||
        response.headers.get('content-type')?.split(';')[0] !== (thumbnail ? 'image/png' : 'image/webp')) {
      throw new Error('Unexpected local artwork');
    }
    const bytes = await response.blob();
    if (bytes.size !== pet.size) throw new Error('Incomplete artwork');
    return bytes;
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener('abort', cancel);
  }
}

// Only an opted-in host with stable identifiers can offer browser preferences.
// A session object still owns all transient state, including unfinished imports.
function preferenceKey(state) {
  const scope = state?.preferences;
  if (!state?.petScope || typeof state.petScope !== 'object' || !scope) return;
  const key = [scope.instance, scope.account, scope.dashboard];
  if (key.every(id => typeof id === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(id))) {
    return JSON.stringify(key);
  }
}

const preferenceDB = 'tapling-preferences';
const unavailable = 'Could not read saved choices. Changes are temporary.';
const defaultMovement = 'wander';

function movementMode(value) {
  return ['stay', 'wander', 'playful'].includes(value) ? value : defaultMovement;
}

// Enumerating is read-only even on a clean profile. Bound it on resume as
// well as startup so one stalled request cannot hold the visit queue open.
async function preferenceStoreExists(signal) {
  signal.throwIfAborted();
  let timer, cancel;
  try {
    const list = await Promise.race([indexedDB.databases(), new Promise((_, reject) => {
      cancel = () => reject(new Error('Preferences unavailable'));
      timer = setTimeout(cancel, 2500);
      signal.addEventListener('abort', cancel, { once: true });
    })]);
    signal.throwIfAborted();
    return list.some(db => db.name === preferenceDB);
  } finally {
    clearTimeout(timer);
    if (cancel) signal.removeEventListener('abort', cancel);
  }
}

// Close every connection after scheduling its one transaction. Cancel late
// opens and upgrades when the picker closes or the session changes.
function withStore(signal, write, task, interrupted) {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const request = indexedDB.open(preferenceDB, 1);
    let tx, done = false;
    const finish = (success, result) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      signal.removeEventListener('abort', cancel);
      if (success) resolve(result);
      else reject(new Error('Preferences unavailable'));
    };
    const cancel = () => {
      try { tx?.abort(); } catch (error) {
        // A write past its commit point cannot be cancelled. Its completion
        // or abort event is authoritative even if delivery was delayed.
        if (write && error.name === 'InvalidStateError') {
          clearTimeout(timer);
          if (signal.aborted) interrupted?.();
          return;
        }
      }
      finish(false);
    };
    const timer = setTimeout(cancel, 3000);
    signal.addEventListener('abort', cancel, { once: true });
    request.onblocked = request.onerror = cancel;
    request.onupgradeneeded = () => {
      if (done || !write) request.transaction.abort();
      else request.result.createObjectStore('choices');
    };
    request.onsuccess = () => {
      const db = request.result;
      try {
        if (done) return;
        tx = db.transaction('choices', write ? 'readwrite' : 'readonly');
        tx.onabort = () => finish(false);
        const result = task(tx.objectStore('choices'));
        tx.oncomplete = () => finish(true, result);
      } catch {
        cancel();
      } finally {
        db.close();
      }
    };
  });
}

function restoredPet({ name, pixels, motions, pace, version }) {
  if (name === null && pixels === undefined) return;
  if (typeof name !== 'string' || name.length > 128 || checkedPetName(name) !== name ||
      !(pixels instanceof Uint8ClampedArray) || pixels.byteLength !== stripWidth * cellHeight * 4) {
    throw new Error('Invalid saved artwork');
  }
  const strip = idleStrip();
  const ctx = strip.getContext('2d', { willReadFrequently: true });
  ctx.putImageData(new ImageData(pixels, stripWidth, cellHeight), 0, 0);
  const displayName = checkedIdleName(ctx, name);
  const rows = {};
  if (version === 2) {
    for (const [key, , , count] of extraPoses) {
      if (usableFrames(motions?.[key], count)) rows[key] = motions[key];
    }
  }
  return { name: displayName, strip, motions: rows,
    pace: version === 2 && typeof pace === 'string' && Object.hasOwn(petPaces, pace) ? pace : 'normal' };
}

function validPosition(value) {
  const unit = n => Number.isFinite(n) && n >= 0 && n <= 1;
  return value === null || (unit(value?.x) && unit(value?.y) && Object.keys(value).length === 2);
}

function validChoice(value) {
  return (value?.version === 1 || value?.version === 2) &&
    typeof value.token === 'string' && /^[a-f0-9]{32}$/.test(value.token) &&
    validPosition(value.position);
}

// The image and its initial position commit together. Subsequent moves must
// survive an immediate reload. Only two fractions and a random generation
// token go into synchronous storage, never pixels, labels or session data.
class PetPreferences {
  #key;
  #session;
  #readConfirmed = false;
  #deferred;
  #token;
  #unreadable;
  #placement;
  friend;
  loaded = false;
  position = null;
  movement = defaultMovement;
  problem = '';

  constructor(key, session, visitors = false) {
    if (visitors) this.friend = new VisitingFriend(key, session, this.#invalidate);
    this.#key = key;
    this.#session = session;
    this.#placement = 'tapling:position:' + key;
  }

  // Closing a picker after commit but before delivery can suppress painting
  // the result. Make the next active mount read disk before accepting edits.
  #invalidate = () => {
    this.loaded = this.#readConfirmed = false;
    this.#deferred = undefined;
  };

  get deferred() { return Boolean(this.#deferred); }
  get saved() { return Boolean(this.#token); }
  get available() { return !this.#session || this.#readConfirmed; }

  #latestPosition() {
    if (!this.saved) return;
    try {
      const latest = JSON.parse(localStorage.getItem(this.#placement));
      if (latest?.token === this.#token && validPosition(latest.position)) return latest.position;
    } catch { /* Use the last known position. */ }
  }

  async load(signal) {
    this.loaded = false;
    this.#readConfirmed = false;
    this.#token = this.#unreadable = undefined;
    this.problem = '';
    this.#deferred = undefined;
    try {
      const exists = await preferenceStoreExists(signal);
      let record;
      if (this.friend) {
        const {visitor, regular, fallback} = await this.friend.restore(signal, exists);
        if (signal.aborted) return discardPet(visitor);
        if (visitor) {
          this.#deferred = {};
          this.#readConfirmed = true;
          return visitor;
        }
        if (fallback) this.problem = 'Could not read the visiting friend. Your regular pet is still saved.';
        record = regular;
      } else if (exists) {
        const request = await withStore(signal, false, store => { this.#session?.(); return store.get(this.#key); });
        signal.throwIfAborted();
        this.#session?.();
        record = request.result;
      }
      this.#readConfirmed = true;
      if (record === undefined) {
        if (this.#session) return;
        // The artwork store confirmed removal. A leftover or inaccessible
        // position must not prevent the preview from resetting as well.
        this.position = null;
        this.movement = defaultMovement;
        try {
          if (exists && localStorage.getItem(this.#placement) !== null) {
            this.problem = 'A saved position remains. Choose Forget and reset to remove it.';
          }
        } catch {
          this.problem = 'Allow browser storage to check the last position.';
        }
        return null;
      }
      if (!validChoice(record)) throw new Error('Invalid saved choice');
      this.#unreadable = record.token;
      const pet = restoredPet(record);
      if (this.#session && !pet) throw new Error('Missing adopted pet');
      this.movement = movementMode(record.movement);
      this.#token = record.token;
      this.#unreadable = undefined;
      if (this.#session) return pet;
      this.position = this.#latestPosition();
      if (this.position === undefined) {
        this.position = record.position;
        this.problem = 'Last position unavailable. Using the original saved position.';
      }
      return pet;
    } catch {
      if (!signal.aborted) this.problem = unavailable;
    } finally {
      if (!signal.aborted) this.loaded = true;
    }
  }

  // Only the picker can replace an adoption. Capture its generation before
  // showing those controls. Never decode or retain the underlying artwork.
  async preparePicker(signal) {
    const pending = this.#deferred;
    if (!pending) return;
    try {
      this.#session();
      const request = await withStore(signal, false, store => { this.#session?.(); return store.get(this.#key); });
      signal.throwIfAborted();
      this.#session();
      if (pending !== this.#deferred) return;
      const record = request.result;
      if (record !== undefined && !validChoice(record)) throw new Error('Invalid saved choice');
      this.#token = record?.token;
      this.#deferred = undefined;
      this.problem = '';
    } catch {
      if (!signal.aborted && pending === this.#deferred) {
        this.problem = 'Could not check your regular pet. Reopen the picker before replacing it.';
      }
    }
  }

  // Check the previous generation inside the write transaction. A stale tab
  // cannot replace or remove a different saved pet without reloading first.
  async #replace(next, signal) {
    if (!this.available || this.#deferred) throw new Error('Reload to check saved choices');
    this.#session?.();
    const previous = this.#token ?? this.#unreadable;
    let visit;
    await withStore(signal, true, store => {
      this.#session?.();
      visit = this.friend?.standDown(store);
      const current = store.get(this.#key);
      current.onsuccess = () => {
        try { this.#session?.(); } catch {
          // Session invalidation can synchronously close the picker and
          // abort this same transaction through the signal listener.
          if (!signal.aborted) store.transaction.abort();
          return;
        }
        const value = current.result;
        const matches = value === undefined ? previous === undefined :
          validChoice(value) ? value.token === previous : !next;
        if (!matches) {
          store.transaction.abort();
          return;
        }
        if (next) store.put(next, this.#key);
        else store.delete(this.#key);
      };
    }, this.#invalidate);
    this.friend?.commit(visit, signal);
    signal.throwIfAborted();
  }

  // A second tab can commit a newer pet before our completion event arrives.
  // Only update synchronous storage during a read transaction that still
  // sees our generation. A competing IDB writer must wait for that read.
  async #publishPosition(signal, token, publish) {
    // The artwork transaction has already committed. Closing the picker
    // during this final read must trigger a reload before another edit.
    signal.addEventListener('abort', this.#invalidate, { once: true });
    try {
      let published = false;
      await withStore(signal, false, store => {
        const current = store.get(this.#key);
        current.onsuccess = () => {
          if (signal.aborted || (token ? current.result?.token !== token : current.result !== undefined)) return;
          try {
            publish();
            published = true;
          } catch { /* Storage may be disabled or full. */ }
        };
      });
      if (!published) throw new Error('Position unavailable');
    } finally {
      signal.removeEventListener('abort', this.#invalidate);
    }
  }

  async save(pet, position, signal, keepPosition, movement) {
    const token = Array.from(crypto.getRandomValues(new Uint8Array(16)),
      n => n.toString(16).padStart(2, '0')).join('');
    const pixels = pet?.strip.getContext('2d').getImageData(0, 0, stripWidth, cellHeight).data;
    // A dashboard adoption has its own four-part key. Never copy a position,
    // movement setting or assistant into it, including when changing layout.
    if (this.#session) {
      await this.#replace({ version: 2, token, name: pet.name, position: null, pixels,
        motions: pet.motions, pace: pet.pace }, signal);
      this.#token = token;
      this.problem = '';
      return;
    }
    // A card cannot move. Keep the most recent floating position for this
    // generation, including a move in a second tab during the async write.
    // A stored null intentionally resets the position to its starting corner.
    const current = () => {
      const latest = this.#latestPosition();
      return latest === undefined ? this.position : latest;
    };
    if (keepPosition) position = current();
    await this.#replace({ version: 2, token, name: pet?.name ?? null, position, pixels,
      motions: pet?.motions, pace: pet?.pace, movement }, signal);
    if (keepPosition) position = current();
    this.#token = token;
    this.movement = movement;
    this.position = position;
    this.problem = '';
    try {
      await this.#publishPosition(signal, token, () => {
        localStorage.setItem(this.#placement, JSON.stringify({ token, position }));
      });
    } catch {
      signal.throwIfAborted();
      this.problem = 'Pet saved. New moves will only last for this session.';
    }
    return this.problem;
  }

  async forget(signal) {
    await this.#replace(undefined, signal);
    this.#token = undefined;
    this.#unreadable = undefined;
    this.position = null;
    this.movement = defaultMovement;
    this.problem = '';
    if (this.#session) return;
    try {
      await this.#publishPosition(signal, undefined, () => localStorage.removeItem(this.#placement));
    } catch {
      signal.throwIfAborted();
      this.problem = 'Pet removed. Allow browser storage to clear the last position.';
    }
    return this.problem;
  }

  move(position) {
    if (this.#session || !this.saved) return;
    this.position = position;
    try {
      const token = this.#token;
      if (JSON.parse(localStorage.getItem(this.#placement))?.token !== token) throw new Error();
      localStorage.setItem(this.#placement, JSON.stringify({ token, position }));
      this.problem = '';
    } catch {
      this.problem = 'Position not saved. Reload to check your saved choices.';
      return this.problem;
    }
  }
}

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

// A visitor is one account-local slot. Only the views which explicitly host
// this generation use it. Their regular adoptions remain intact underneath.
class VisitingFriend {
  #meta;
  #infoKey;
  #account;
  #artKey;
  #scope;
  #session;
  #invalidate;
  #channel;
  #damaged = false;
  get damaged() { return this.#damaged; }
  // A pulse carries no identity or pet data. It can only request a scoped
  // reread. A hidden or editing view reconciles on its next active mount.
  watch(signal, refresh) {
    const notify = () => { if (!document.hidden) refresh(); };
    try {
      const channel = this.#channel = new BroadcastChannel('taplin:visit:1');
      channel.onmessage = notify;
      signal.addEventListener('abort', () => channel.close(), {once:true});
    } catch { /* Check on return even in browsers without channels. */ }
    document.addEventListener('visibilitychange', notify, {signal});
    window.addEventListener('pageshow', notify, {signal});
  }
  async changed(signal, blocked) {
    this.#session();
    const initial = this.#meta;
    const exists = await preferenceStoreExists(signal);
    const info = exists && await withStore(signal, false, store => { this.#session(); return store.get(this.#infoKey); });
    signal.throwIfAborted();
    this.#session();
    if (initial !== this.#meta) return false;
    if (blocked()) return true;
    const current = info.result;
    let valid = false;
    try { valid = VisitingFriend.#valid(current,this.#account); } catch { /* Treat as damaged. */ }
    const incoming = valid && current.views.includes(this.#scope);
    if (this.here || incoming) return this.here !== incoming || current.token !== initial.token;
    // A visit elsewhere updates the invitation tile only. Keep a temporary
    // local pet (and its motion) untouched on this view.
    this.#meta = valid ? current : undefined;
    this.#damaged = current !== undefined && !valid;
    return false;
  }
  constructor(key, session, invalidate) {
    this.#invalidate = invalidate;
    this.#scope = key;
    this.#session = session;
    const [, account] = JSON.parse(key);
    this.#account = account;
    this.#infoKey = VisitingFriend.#headerKey(account);
    this.#artKey = JSON.stringify(['taplin:friend-art:1', account]);
  }
  get name() { return this.#meta?.name; }
  // Only a verified invitation records the edition. Never infer an edition
  // from a local import's display name.
  get seasonal() { return this.#meta?.edition === pocketSanta.integrity; }
  get here() { return this.#meta?.views.includes(this.#scope) ?? false; }

  static #headerKey(account) { return JSON.stringify(['taplin:friend:1', account]); }

  // Only the signed-in administrator's local header. Never load a guest
  // sheet, inspect other accounts or turn a visit into a shared rule.
  static async overview(session, signal) {
    const account = session().id;
    if (!await preferenceStoreExists(signal)) return;
    signal.throwIfAborted();
    if (session().id !== account) return;
    const info = await withStore(signal, false, store => {
      // Opening IndexedDB yields to the host. Recheck at the actual read.
      signal.throwIfAborted();
      if (session().id !== account) throw new Error('Account changed');
      return store.get(VisitingFriend.#headerKey(account));
    });
    signal.throwIfAborted();
    if (session().id !== account || info.result === undefined) return;
    if (!VisitingFriend.#valid(info.result,account)) throw new Error('Invalid visit');
    const { name, views } = info.result;
    return { name, count:views.length, hosts(route) {
      const [,dashboard,tab] = route.split('/');
      return views.includes(JSON.stringify(['ha',account,'/'+dashboard+'/',tab]));
    }};
  }

  static #valid(meta, account) {
    return typeof meta?.token === 'string' && /^[a-f0-9]{32}$/.test(meta.token) &&
      Array.isArray(meta.views) && meta.views.length <= 256 &&
      new Set(meta.views).size === meta.views.length &&
      meta.views.every(v => {
        if (typeof v !== 'string' || v.length > 512) return false;
        const key = JSON.parse(v);
        return Array.isArray(key) && key[0] === 'ha' && key[1] === account &&
          typeof key[2] === 'string' && /^\/[\w-]+\/$/.test(key[2]) && setupPath(key[3]) &&
          (key.length === 4 || (key.length === 5 && key[4] === 'card')) && JSON.stringify(key) === v;
      }) && (meta.edition === undefined || meta.edition === pocketSanta.integrity) &&
      typeof meta.name === 'string' && meta.name.length <= 128 && checkedPetName(meta.name) === meta.name;
  }

  // Choose one artwork in the same transaction as the header. If reading
  // that guest fails, take a fresh snapshot, bypassing only that generation.
  // The verified header still lets the user end the visit.
  async restore(signal, exists) {
    let attempted, reading;
    const snapshot = async skip => {
      signal.throwIfAborted();
      this.#session();
      let meta, art, damaged = false;
      if (exists) await withStore(signal, false, store => {
        this.#session();
        const info = store.get(this.#infoKey);
        info.onsuccess = () => {
          try {
            if (VisitingFriend.#valid(info.result,this.#account)) meta = info.result;
          } catch { /* Invalid names are rejected by the normal validator. */ }
          // A host switch can occur between the two IndexedDB callbacks.
          try { this.#session(); } catch {
            if (!signal.aborted) store.transaction.abort();
            return;
          }
          damaged = info.result !== undefined && !meta;
          if (meta?.views.includes(this.#scope) && meta.token !== skip) {
            attempted = meta.token;
            reading = true;
            art = store.get(this.#artKey);
          } else art = store.get(this.#scope);
        };
      });
      reading = false;
      signal.throwIfAborted();
      this.#session();
      this.#meta = meta;
      this.#damaged = damaged;
      if (this.here && meta.token !== skip) return {visitor:this.#decode(art.result)};
      return {regular:art?.result, fallback:this.here};
    };
    try {
      return await snapshot();
    } catch (error) {
      if (!attempted || signal.aborted) throw error;
      // A transient transaction abort does not mean the image is corrupt.
      // Retry once before falling back. Never retry a rejected decode.
      if (reading) {
        try { return await snapshot(); } catch { signal.throwIfAborted(); }
      }
      return snapshot(attempted);
    }
  }
  #decode(record) {
    if (!this.#meta || record?.token !== this.#meta.token || record.name !== this.name ||
        record.version !== 2 || record.edition !== this.#meta.edition ||
        (this.seasonal && record.name !== pocketSanta.name)) throw new Error('Visitor unavailable');
    return restoredPet(record);
  }
  async read(signal) {
    this.#session();
    const result = await withStore(signal, false, store => { this.#session(); return store.get(this.#artKey); });
    signal.throwIfAborted();
    this.#session();
    return this.#decode(result.result);
  }

  // A concurrent replacement invalidates any older confirmation. Changes to
  // other views on the same generation are merged inside the transaction.
  #update(store, operation, art) {
    this.#session();
    const info = store.get(this.#infoKey);
    const result = {};
    info.onsuccess = () => {
      try {
        this.#session();
        const current = info.result;
        if (this.#damaged && operation === 'leave') {
          let valid = false;
          try { valid = VisitingFriend.#valid(current,this.#account); } catch { /* Still unreadable. */ }
          if (valid || current === undefined) throw new Error();
          store.delete(this.#artKey);
          store.delete(this.#infoKey);
          return;
        }
        if (operation === 'regular' && !this.here) {
          if (current?.views?.includes?.(this.#scope)) throw new Error();
          return;
        }
        if (current !== undefined && (!VisitingFriend.#valid(current,this.#account) || current.token !== this.#meta?.token)) throw new Error();
        if (!current && this.#meta) throw new Error();
        if (Boolean(current?.views.includes(this.#scope)) !== this.here) throw new Error();
        if (operation === 'leave') {
          store.delete(this.#artKey);
          store.delete(this.#infoKey);
          return;
        }
        if (operation === 'invite') {
          store.put(art, this.#artKey);
          result.meta = {token:art.token, name:art.name, views:[this.#scope]};
          if (art.edition) result.meta.edition = art.edition;
        } else {
          const views = current.views.filter(v => v !== this.#scope);
          if (operation === 'host') {
            if (views.length >= 256) throw new Error();
            views.push(this.#scope);
          }
          result.meta = {token:current.token, name:current.name, views};
          if (current.edition) result.meta.edition = current.edition;
        }
        if (!VisitingFriend.#valid(result.meta,this.#account)) throw new Error();
        store.put(result.meta, this.#infoKey);
      } catch {
        // A disconnect during the session check may already have cancelled
        // this same transaction through the picker signal.
        try { store.transaction.abort(); } catch (error) {
          if (error.name !== 'InvalidStateError') throw error;
        }
      }
    };
    return result;
  }
  standDown(store) {
    return this.#update(store, 'regular');
  }
  commit(result, signal) {
    if (!result || (!Object.hasOwn(result,'meta') && !result.removed)) return;
    // A cancelled picker may belong to an earlier mount. The commit is
    // real but its callback must never overwrite a newer in-memory choice.
    if (!signal.aborted) {
      this.#meta = result.meta;
      this.#damaged = false;
    }
    try {
      if (signal.aborted) {
        const pulse = new BroadcastChannel('taplin:visit:1');
        try { pulse.postMessage('changed'); } finally { pulse.close(); }
      } else this.#channel?.postMessage('changed');
    } catch { /* A returning view also checks its own storage. */ }
  }
  async change(operation, pet, signal, gift = false) {
    this.#session();
    let art;
    if (operation === 'invite') {
      const token = Array.from(crypto.getRandomValues(new Uint8Array(16)),
        n => n.toString(16).padStart(2, '0')).join('');
      const pixels = pet.strip.getContext('2d').getImageData(0, 0, stripWidth, cellHeight).data;
      art = {token, name:pet.name, version:2, pixels, motions:pet.motions, pace:pet.pace};
      if (gift) art.edition = pocketSanta.integrity;
    }
    const result = await withStore(signal, true, store => this.#update(store, operation, art), this.#invalidate);
    if (operation === 'leave') result.removed = true;
    this.commit(result, signal);
  }
}

const friendStyles = `
  .catalogue:has(.visitor) .row { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)) minmax(0,1.08fr); gap:5px }
  .catalogue:has(.visitor) button { display:flex; flex-direction:column; align-items:center; justify-content:center; font-size:.8rem }
  .catalogue:has(.visitor) strong { font-size:.89rem }
  .catalogue .visitor:not(:disabled) { background:#124942; color:#ffedc2; border-color:#bd9c5e }
  .catalogue .visitor:not(:disabled) strong { color:inherit }
  .visiting .custom:not(:has(details[open])) {
    display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); align-items:stretch; padding:4px 0 6px }
  .visiting .custom:not(:has(details[open])) :is(.browse,.choose,summary) {
    display:flex; flex-direction:column; gap:5px; align-items:center; justify-content:center;
    border:0; padding:4px 1px; color:var(--accent); height:100%; min-height:48px;
    background:transparent; font-size:.82rem; border-radius:9px; text-align:center }
  .visiting .custom:not(:has(details[open])) :is(.browse,.choose,summary):hover { background:var(--tile) }
  .visiting .custom:not(:has(details[open])) :is(.choose,details) { border:0; border-inline-start:1px solid var(--line); border-radius:0 }
  .visiting .custom:not(:has(details[open])) summary::after { display:none }
  .visiting .custom:not(:has(details[open])) #pair {
    grid-column:1 / -1; font-size:.76rem; text-align:center; padding:4px 4px 0 }
  .manage-visit {
    display:grid; align-content:center; min-height:44px; max-width:7.5rem;
    padding:4px 8px; font-size:.81rem; color:var(--accent); background:var(--tint) }
  .manage-visit bdi { color:var(--ink); overflow:hidden; white-space:nowrap; text-overflow:ellipsis }
  .reading .manage-visit, header:has(.invite-local:not([hidden])) .manage-visit,
  .visiting:has(details[open]) :is(.invite-local,.manage-visit), .visiting .custom:has(details[open]) .browse,
  .visiting .custom:has(details[open]) > #pair { display:none }
  .visiting .custom:has(details[open]) .file-label { display:flex; flex-wrap:wrap; column-gap:5px }
  .visiting .custom:has(details[open]) .file-label::after { content:'· Pick both files' }
  @media (max-height:620px) {
    .visiting .custom:not(:has(details[open])) { padding:0 0 3px }
    .visiting .custom:not(:has(details[open])) :is(.browse,.choose,summary) { gap:2px; padding-block:1px; min-height:44px }
  }
  .visitor-open .layout, .reading .invite-local { display:none !important }
  .visitors,.visit-body,.visit-actions { display:grid; min-width:0; gap:12px }
  .visit-head { display:flex; align-items:center; justify-content:space-between; gap:6px }
  .visit-head button { flex:none; color:var(--accent) }
  .visitors h3 { margin:0; font-size:1rem }
  .visitors .primary { background:var(--accent); color:var(--on) }
  .visitors .danger { color:var(--warn) }
  .visitor-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:6px;
    overflow:auto; max-height:clamp(100px,100dvh - 244px,392px); overscroll-behavior:contain;
    padding:4px; margin:-4px; scroll-padding:5px }
  .visitor-grid button:focus-visible { outline-offset:-3px }
  .visitor-filter { min-width:0; width:100%; min-height:44px; border-radius:12px; font:1rem system-ui;
    color:var(--ink); padding:6px 12px; border:1px solid var(--line); background:var(--tile) }
  .visitor-filter::placeholder { color:var(--secondary); opacity:1 }
  .visitor-grid button { display:flex; align-items:center; gap:6px; text-align:left; padding:6px; font-size:.86rem }
  .visitor-grid canvas { flex:none; width:44px; height:48px; object-fit:contain }
  .visitors .portrait { width:116px; height:126px; margin:0 auto }
  .visit-status:empty { display:none }
  .visitor-profile { display:grid; justify-items:center; text-align:center; gap:7px;
    border-radius:18px; padding:14px; background:var(--tile) }
  .visitor-profile h3 { font-size:1.23rem }
  .visitor-profile strong { font-size:.93rem; color:var(--accent) }
  .visitors .row { flex-wrap:wrap }
  .visitors .winter-scene {
    background:radial-gradient(ellipse at 50% 31%,#28635b,#123548 87%); color:#fff;
    position:relative; isolation:isolate; overflow:hidden; border:1px solid #ceaf73 }
  .winter-scene::before { content:''; position:absolute; inset:0; z-index:-1; opacity:.6;
    background:radial-gradient(circle at 20% 20%,white 1px,transparent 1.7px) 0 0/43px 43px,
      radial-gradient(circle at 70% 40%,#ffe0a4 1.4px,transparent 2px) 0 0/69px 51px;
    mask-image:linear-gradient(black, transparent 82%) }
  .winter-scene .portrait { filter:drop-shadow(0 5px 5px #00192466) }
  .visitors .winter-scene strong { color:#ffda94 }
  .winter-scene p { max-width:29ch; color:white; font-size:.9rem }
  .visitors .winter-confirm { font-size:.85rem; line-height:1.25 }
  @media (forced-colors:active) { .visitors .winter-scene strong,.winter-scene p { color:CanvasText } }
  .visitors .row button { flex-basis:38%; font-size:.86rem }
  .visitor-byline { text-align:center; font-size:.79rem }
  .visitor-byline a { display:inline-block; padding:8px 2px }
  .invite-local { margin-inline-start:auto; color:var(--accent); flex:none; font-size:.8rem }
  .visiting:not(.reading):not(:has(details[open])) header:has(.manage-visit,.invite-local:not([hidden])) {
    display:grid; grid-template-columns:1fr auto; align-items:center; column-gap:5px }
  .visiting header :is(.invite-local,.manage-visit) { grid-column:2; grid-row:1 / span 2 }
  @media(max-width:370px) {
    .visitor-grid button { gap:3px; font-size:.77rem; padding:4px }
    .visitor-grid canvas { width:34px; height:38px }
    .catalogue:has(.visitor) strong { font-size:.8rem }
    .visiting .custom:not(:has(details[open])) :is(.browse,.choose,summary) { font-size:.78rem }
    .visiting header:has(.manage-visit,.invite-local:not([hidden])) h2 { font-size:1rem }
  }
  @media(max-height:680px) {
    .visitors,.visit-body { gap:7px }
    .visitors .portrait { height:100px; width:92px }
    .visitor-grid button { padding:2px }
    .visitor-grid canvas { height:42px }
  }
  @media(min-width:600px) and (max-height:535px) {
    .visitor-grid { grid-template-columns:repeat(4,minmax(0,1fr)) }
    .visitor-grid button { flex-direction:column }
    .visitors .portrait { height:70px; width:65px }
    .visitor-profile { padding:5px }
  }
`;

function visitorPicker({root, dialog, slot, parent, invitation, decode, apply, local, pause}) {
  const find = selector => root.querySelector(selector);
  const panel = find('.visitors');
  const content = find('.visit-body');
  const status = find('.visit-status');
  const heading = find('#visit-title');
  const back = find('.visit-back');
  const invite = find('.invite-local');
  const browse = find('.browse');
  dialog.classList.add('visiting');
  let step, animation, candidate, origin, saving = false;
  let search = '', scroll = 0, lastPet;
  const element = (tag, text, style) => {
    const node = document.createElement(tag);
    if (style) node.className = style;
    if (text) node.textContent = text;
    return node;
  };
  const action = (text, fn, style) => {
    const button = element('button', text, style);
    button.type = 'button';
    button.onclick = event => {
      if (!saving && event.isTrusted && !parent.aborted && !panel.hidden && content.contains(button)) fn();
    };
    return button;
  };
  const row = (...nodes) => {
    const box = element('div', '', 'row');
    box.append(...nodes);
    return box;
  };
  const report = (message, error = false) => {
    status.classList.toggle('error', error);
    status.textContent = message;
  };
  const reset = () => {
    step?.abort();
    animation?.destroy();
    animation = undefined;
    discardPet(candidate);
    candidate = undefined;
    content.replaceChildren();
    report('');
  };
  parent.addEventListener('abort', reset, {once:true});
  function exit() {
    if (saving || panel.hidden) return;
    reset();
    panel.hidden = true;
    dialog.classList.remove('visitor-open');
    dialog.setAttribute('aria-labelledby','pet-title');
    dialog.setAttribute('aria-describedby','privacy');
    pause(false);
    dialog.scrollTop = 0;
    origin.focus({preventScroll:true});
    const overflow = origin.getBoundingClientRect().bottom - dialog.getBoundingClientRect().bottom;
    if (overflow > 0) dialog.scrollTop = overflow + 8;
  }
  function screen(title, previous) {
    reset();
    heading.textContent = title;
    back.textContent = previous === exit ? 'Back to picker' : 'Back';
    back.onclick = () => { if (!saving) previous(); };
    step = new AbortController();
    dialog.scrollTop = 0;
    back.focus({preventScroll:true});
    return step.signal;
  }
  async function save(mode, gift = false) {
    const signal = step.signal;
    saving = true;
    content.inert = true;
    back.disabled = true;
    report('Saving in this browser…');
    try {
      const wasHere = slot.here;
      await slot.change(mode, candidate, signal, gift);
      if (signal.aborted) return;
      const next = mode === 'regular' ? undefined : candidate;
      if (next) candidate = undefined;
      animation?.destroy();
      animation = undefined;
      await apply(next, wasHere, gift);
    } catch {
      if (signal.aborted) return;
      saving = false;
      back.disabled = false;
      content.inert = false;
      report('Could not save. Reopen the dashboard to check storage and the current visitor.', true);
      back.focus();
    }
  }
  function credit(id) {
    const box = element('p', '', 'visitor-byline');
    const link = (name, href) => {
      const a = element('a', name);
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      return a;
    };
    const base = 'https://github.com/senyo888/codex-pets/tree/7ec8850648ff506ac433c1e3d33bbe8d8a10fdc6/pets/';
    const url = id === pocketSanta.id ?
      'https://github.com/senyo888/codex-pets/tree/ce401e3dd447569191a588c76644cba5ecec8600/pets/pocket-santa' :
      base + (id ?? '');
    box.append(link('Codex Pets ↗', url), ' · ',
      link('CC BY 4.0 ↗','https://creativecommons.org/licenses/by/4.0/'));
    return box;
  }
  function endVisit() {
    return action('End visit', () => {
      const keep = () => slot.damaged ? repair() : show();
      screen('End visit?',keep);
      const confirm = action('End visit', () => save('leave'),'danger');
      confirm.setAttribute('aria-describedby','visit-warning');
      const warning = element('p','Remove ' + (slot.name ?? 'the unreadable visitor') +
        ' from this account in this browser? Views hosting this friend return to their regular pets.');
      warning.id = 'visit-warning';
      content.append(warning,row(action('Keep friend', keep),confirm));
    }, 'danger');
  }
  async function show(entry, manual = false, retry = false) {
    const existing = !entry && !manual;
    const seasonal = entry === pocketSanta || (existing && slot.seasonal);
    const signal = screen(seasonal ? 'Special guest' : existing ? 'Visiting friend' : 'Meet your friend', entry && !seasonal ? gallery : exit);
    let pet;
    try {
      report('Preparing preview…');
      if (existing) pet = await slot.read(signal);
      else if (manual) {
        const source = local();
        const strip = idleStrip();
        strip.getContext('2d').drawImage(source.strip,0,0);
        pet = {...source,strip};
      } else {
        const pair = await cataloguePet(entry, signal, retry ? 'reload' : 'default');
        pet = await decode(pair, () => !signal.aborted);
        if (pet?.name !== entry.name) throw new Error();
      }
      if (signal.aborted) return;
      candidate = pet;
      const profile = element('div','','visitor-profile');
      const portrait = element('div','','portrait');
      profile.append(portrait, element('h3', pet.name));
      if (seasonal) {
        profile.classList.add('winter-scene');
        profile.append(element('strong', 'The last parcel'),
          element('p', 'One stop left, and the little green parcel has your name on it.'));
      } else if (entry) profile.append(element('strong',entry.role), element('p',entry.traits.join(' · ')));
      animation = new PetMotion(portrait,null,true);
      animation.use(pet);
      content.append(profile);
      if (seasonal) {
        if (pet.motions.wave && !matchMedia('(prefers-reduced-motion: reduce)').matches) animation.play('wave','idle');
        const story = profile.querySelector('p');
        story.setAttribute('aria-live','polite');
        if (pet.motions.jump) content.append(action('See the gift', () => {
          story.textContent = 'Santa reaches into his sack and offers you a little green parcel.';
          animation.play('jump','idle');
        }));
      } else if (pet.motions.wave) content.append(action('Say hello', () => animation.play('wave','idle')));
      if (existing) {
        if (!slot.here) content.append(action('Use on this view', () => save('host'), 'primary'));
        else content.append(action('Return to regular pet', () => save('regular')));
        content.append(endVisit());
      } else {
        const message = slot.name ?
          'Inviting ' + pet.name + ' ends ' + slot.name + '’s visit in this browser. Other views return to their regular pet.' :
          'Saved for your account in this browser at this Home Assistant address. Your regular pet is kept.';
        const warning = element('p',message);
        warning.id = 'visit-warning';
        const confirm = action(slot.name ? 'Replace friend' : seasonal ? 'Invite Pocket Santa' : 'Invite to stay',
          () => save('invite',seasonal),'primary');
        if (seasonal) {
          confirm.classList.add('winter-confirm');
          if (!slot.name) warning.textContent = 'Santa visits in this browser at this Home Assistant address. Your regular pet is kept.';
        }
        confirm.setAttribute('aria-describedby','visit-warning');
        content.append(warning,row(action('Maybe later',exit),confirm));
      }
      const source = seasonal ? pocketSanta : entry;
      if (source) content.append(element('p', source.name + ' by Senyo','visitor-byline'), credit(source.id));
      report('');
    } catch {
      if (existing && !signal.aborted) content.append(endVisit());
      if (!signal.aborted) {
        report('Could not open this friend. Try again or use local files. Your current pet is unchanged.', true);
        if (seasonal) content.append(action('Try again', () => existing ? show() : answerDoor(true)));
      }
    } finally {
      if (candidate !== pet) discardPet(pet);
    }
  }
  function answerDoor(retry = false) {
    if (!invitation || !winterVisit()) return exit();
    invitation.acknowledge();
    if (slot.seasonal) show();
    else show(pocketSanta, false, retry);
  }
  function repair() {
    screen('Visiting friend', exit);
    content.append(element('p','The visitor record is damaged. End the visit to clear it. Your regular pet will stay saved.'),endVisit());
  }
  function gallery() {
    const signal = screen('Codex Pets', exit);
    const entries = visitingPets.filter(entry => !entry.season);
    const grid = element('div','','visitor-grid');
    grid.setAttribute('role','region');
    grid.setAttribute('aria-label','Pet catalogue');
    grid.tabIndex = 0;
    const intro = 'Choose a friend to preview. One friend can stay at a time.';
    const help = element('p',intro);
    help.setAttribute('role','status');
    const normalise = text => text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
    let batch;
    signal.addEventListener('abort', () => batch?.abort(), {once:true});
    function draw() {
      batch?.abort();
      batch = new AbortController();
      const current = batch.signal;
      grid.replaceChildren();
      const query = normalise(search.trim());
      const entriesByButton = new Map();
      const paint = async button => {
        const entry = entriesByButton.get(button);
        if (!entry) return;
        entriesByButton.delete(button);
        const image = button.firstChild;
        try {
          const blob = await catalogueAsset(entry,current,true);
          if (current.aborted || !button.isConnected) return;
          const bitmap = await createImageBitmap(blob);
          try {
            if (current.aborted || !button.isConnected) return;
            image.width = bitmap.width;
            image.height = bitmap.height;
            image.getContext('2d').drawImage(bitmap,0,0);
          } finally { bitmap.close(); }
        } catch { image.hidden = true; }
      };
      let observer;
      if (typeof IntersectionObserver === 'function') {
        observer = new IntersectionObserver(items => {
          for (const item of items) if (item.isIntersecting && !current.aborted) {
            observer.unobserve(item.target);
            paint(item.target);
          }
        },{root:grid,rootMargin:'150px 0px'});
        current.addEventListener('abort', () => observer.disconnect(), {once:true});
      }
      let previous;
      for (const entry of entries) {
        if (!normalise(entry.name).includes(query)) continue;
        const button = action(entry.name, () => {
          scroll = grid.scrollTop;
          lastPet = entry;
          show(entry);
        });
        if (entry === lastPet) previous = button;
        const image = element('canvas');
        image.setAttribute('aria-hidden','true');
        image.width = 0;
        button.prepend(image);
        grid.append(button);
        entriesByButton.set(button,entry);
        if (observer) observer.observe(button);
      }
      const count = grid.childElementCount;
      help.textContent = !count ? 'No friends found. Try another name.' :
        query ? (count === 1 ? '1 friend found.' : count + ' friends found.') : intro;
      grid.hidden = !count;
      grid.scrollTop = scroll;
      if (previous) {
        previous.focus({preventScroll:true});
        const item = previous.getBoundingClientRect();
        const area = grid.getBoundingClientRect();
        if (item.bottom > area.bottom || item.top < area.top) grid.scrollTop += item.top - area.top;
      }
      if (!observer && count) {
        const nearby = () => {
          const area = grid.getBoundingClientRect();
          for (const button of entriesByButton.keys()) {
            const item = button.getBoundingClientRect();
            if (item.top > area.bottom + 150) break;
            if (item.bottom >= area.top - 150) paint(button);
          }
        };
        grid.addEventListener('scroll',nearby,{signal:current,passive:true});
        window.addEventListener('resize',nearby,{signal:current});
        nearby();
      }
    }
    if (entries.length > 8) {
      const filter = element('input','','visitor-filter');
      filter.type = 'search';
      filter.placeholder = 'Find a pet';
      filter.setAttribute('aria-label',filter.placeholder);
      filter.autocomplete = 'off';
      filter.spellcheck = false;
      filter.value = search;
      filter.oninput = () => {
        search = filter.value;
        scroll = 0;
        lastPet = undefined;
        draw();
      };
      content.append(filter);
    }
    content.append(help,grid,credit());
    draw();
  }
  function open(button, route) {
    if (parent.aborted || !panel.hidden || button.disabled || find('details').open) return;
    origin = button;
    pause(true);
    panel.hidden = false;
    dialog.classList.add('visitor-open');
    dialog.setAttribute('aria-labelledby','visit-title');
    dialog.removeAttribute('aria-describedby');
    route();
  }
  function bind(button, route) {
    button.onclick = e => { if (e.isTrusted) open(button,route); };
  }
  find('.custom legend').textContent = 'More pets';
  find('#local-pair').textContent = 'Local files';
  const pair = find('#pair');
  pair.prepend('Pick both files · ');
  find('.custom').append(pair);
  browse.hidden = false;
  bind(browse,slot.damaged ? repair : gallery);
  bind(invite,() => show(null,true));
  if (slot.name || slot.damaged) {
    const manage = element('button','','manage-visit');
    manage.type = 'button';
    manage.append(element('bdi',slot.name ?? 'Visiting friend'),element('span',slot.damaged ? 'Repair visit' : 'Manage visit'));
    find('header').append(manage);
    bind(manage,slot.damaged ? repair : () => show());
  }
  const tile = element('button','','visitor');
  if (invitation && winterVisit() && !slot.damaged) {
    tile.type = 'button';
    tile.append(element('strong','Special'),'guest');
    tile.setAttribute('aria-label','Special guest');
    find('.catalogue .row').append(tile);
    bind(tile,answerDoor);
  }
  return {
    get open() { return !panel.hidden; },
    answer: () => { if (tile.isConnected) open(tile,answerDoor); },
    back: () => back.click(),
  };
}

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

// Only Home Assistant supplies pipelines. Never treat an agent ID as a pipeline.
const trialQuestions = Object.freeze(['What time is it?', 'What day is it?']);

function assistantChoices(listing, picker) {
  const rows = Array.isArray(listing?.pipelines) ? listing.pipelines : [];
  const seen = new Set(), duplicates = new Set();
  for (const row of rows) {
    if (!row) continue;
    if (seen.has(row.id)) duplicates.add(row.id);
    seen.add(row.id);
  }
  const choices = [];
  for (const row of rows) {
    const id = row?.id;
    if (!validSelection(id) || duplicates.has(id) || id === 'preferred' || id === 'last_used') continue;
    const engine = row.conversation_engine;
    const builtIn = engine === 'conversation.home_assistant' || engine === 'homeassistant';
    if (!builtIn && (picker !== 'all' || !validSelection(engine) || !/^conversation\.[a-z0-9_]+$/.test(engine))) continue;
    if (picker && !validSelection(row.name)) continue;
    choices.push(Object.freeze({ id, name: row.name, engine, builtIn, preferred: id === listing.preferred_pipeline }));
  }
  return choices;
}

// Classify only a structured refusal. Never display provider text or infer a
// permission problem from a timeout, unmatched sentence or unknown error.
function assistFailure(error) {
  return error?.code === 'unauthorized' ?
    new DOMException('Access denied', 'AssistDeniedError') : new Error('Assist failed');
}

// A short, tab-local handoff between mounts. Keep no DOM, view, live request,
// consent flag or adapter. A return must pass a fresh signed-in lookup.
const pausedChats = new Map();
const pauseDuration = 5 * 60 * 1000;
let leavingPage = false;

function forgetChat(key) {
  const entry = pausedChats.get(key);
  if (!entry) return;
  pausedChats.delete(key);
  clearTimeout(entry.timer);
  entry.connection.removeEventListener?.('disconnected', entry.drop);
}

function checkChatSession(context) {
  for (const [key, entry] of pausedChats) {
    if (!context || entry.connection !== context.connection || context.connection.connected === false ||
        entry.id !== context.id || entry.admin !== context.admin || entry.owner !== context.owner ||
        Date.now() >= entry.until || performance.now() >= entry.deadline) forgetChat(key);
  }
}

// A stale view must only discard conversations owned by its outgoing login.
function forgetSessionChats(context) {
  for (const [key, entry] of pausedChats) {
    if (entry.connection === context.connection && entry.id === context.id &&
        entry.admin === context.admin && entry.owner === context.owner) forgetChat(key);
  }
}

// A WebView can suspend timers or put the entire page into the back-forward cache.
window.addEventListener('pagehide', () => { leavingPage = true; checkChatSession(); }, true);
window.addEventListener('storage', event => {
  for (const key of pausedChats.keys()) {
    if (event.key === null || event.key === 'tapling:assistant:v1:' + key) forgetChat(key);
  }
});

function rememberChat(key, { id, admin, owner, connection }, policy, data, overlay) {
  forgetChat(key);
  if (leavingPage || connection.connected === false) return;
  // Limit the number of recently visited views, even on a busy tablet.
  if (pausedChats.size >= 3) forgetChat(pausedChats.keys().next().value);
  const drop = () => forgetChat(key);
  const timer = setTimeout(drop, pauseDuration);
  pausedChats.set(key, { id, admin, owner, connection, policy, data, overlay, drop, timer,
    until: Date.now() + pauseDuration, deadline: performance.now() + pauseDuration });
  connection.addEventListener?.('disconnected', drop);
}

function assistAdapter({ pipeline, conversation, picker, placement }, scope, session, disconnected, allow, context, surface) {
  const questions = conversation === 'full' ? undefined : trialQuestions;
  const offered = new WeakSet();
  const defaults = picker ? assistantDefaults(scope, session) : undefined;

  const configured = choices => choices.find(item =>
    pipeline === 'preferred' ? item.preferred : item.id === pipeline);
  let chatAddress;
  const key = JSON.stringify(scope);
  const policy = JSON.stringify([surface, placement, pipeline, picker, conversation, allow?.policy]);
  const overlay = surface === 'overlay' ? {route:scope[2]+scope[3],picker,filter:allow?.policy} : undefined;
  checkChatSession(context);
  if (pausedChats.get(key)?.policy !== policy) forgetChat(key);
  const chat = conversation === 'full' ? {
    // A foreground WebView can miss pageshow. A fresh active tap is enough.
    begin() { session(); chatAddress = location.pathname; leavingPage = false; },
    leaving: () => document.hidden || location.pathname !== chatAddress,
    clear: () => forgetChat(key),
    has: () => pausedChats.has(key),
    pause(selection, content) {
      const verified = picker
        ? selection.choice && !selection.temporary && defaults.read() === selection.expected
        : selection.target;
      if (!verified) return forgetChat(key);
      rememberChat(key, context, policy, { ...content, expected: selection.expected,
        target: picker ? assistantRecord(selection.choice) : selection.target }, overlay);
    },
    take(choice) {
      checkChatSession(session());
      const entry = pausedChats.get(key);
      forgetChat(key);
      if (!entry || entry.policy !== policy || !choice) return;
      if (picker && defaults.read() !== entry.data.expected) return;
      if (entry.data.target !== assistantRecord(choice)) return;
      return entry.data;
    },
    // Bind even an unsent first draft to the exact configured assistant.
    resolve: signal => withConnection(signal, (_, choices) => configured(choices))
  } : undefined;

  // Watch both the initial menu lookup and each complete turn. An explicit
  // client close can change the connection flag without firing an event.
  async function withConnection(signal, work) {
    signal.throwIfAborted();
    const hass = session();
    const check = () => {
      if (!signal.aborted && hass.connection.connected === false) disconnected();
    };
    const timer = setInterval(check, 250);
    const stop = () => clearInterval(timer);
    signal.addEventListener('abort', stop, { once: true });
    try {
      // callWS has no cancellation API. Stop awaiting it when the dialog
      // closes or its lookup deadline expires, even if HA never responds.
      let listing, cancel;
      try {
        const interrupted = new Promise((_, reject) => {
          cancel = () => reject(signal.reason);
          signal.addEventListener('abort', cancel, { once: true });
        });
        listing = await Promise.race([hass.callWS({ type: 'assist_pipeline/pipeline/list' }), interrupted]);
      } catch (error) {
        throw assistFailure(error);
      } finally {
        signal.removeEventListener('abort', cancel);
      }
      signal.throwIfAborted();
      const current = session();
      if (current.connection !== hass.connection) throw new DOMException('Disconnected', 'NetworkError');
      // Apply the same resident rule to the picker, restored defaults and every Send.
      const eligible = assistantChoices(listing, picker);
      return await work(current.connection, allow ? eligible.filter(allow) : eligible);
    } finally {
      stop();
      signal.removeEventListener('abort', stop);
      check();
    }
  }

  function listAssistants(signal) {
    return withConnection(signal, (_, choices) => {
      for (const choice of choices) offered.add(choice);
      return choices;
    });
  }

  async function runText(request) {
    const { signal, input, conversationId, selection } = request;
    const choice = selection?.choice;
    if (request.pipeline !== pipeline || request.startStage !== 'intent' || request.endStage !== 'intent' ||
        typeof input?.text !== 'string' || !input.text.trim() || input.text.length > 500 ||
        (questions && !questions.includes(input.text)) ||
        (picker && (!offered.has(choice) || (!choice.builtIn && selection.consent !== true)))) {
      throw new Error('Invalid text request');
    }
    return withConnection(signal, async (connection, choices) => {
      // Recheck on every Send. A preferred assistant is only a hint in the
      // picker. A renamed, removed or reassigned pipeline needs a fresh choice.
      const target = picker ? choices.find(item => item.id === choice.id) :
        configured(choices);
      if (!target || (picker && (target.engine !== choice.engine || target.name !== choice.name ||
          defaults.read() !== selection.expected)) ||
          (selection.id && selection.id !== target.id) ||
          (selection.target && selection.target !== assistantRecord(target))) {
        throw new DOMException('Assistant changed', 'AssistantUnavailableError');
      }
      selection.id = target.id;
      if (chat && !picker) selection.target = assistantRecord(target);
      const message = {
        type: 'assist_pipeline/run', pipeline: target.id, start_stage: 'intent', end_stage: 'intent',
        input: { text: input.text }
      };
      if (conversationId) message.conversation_id = conversationId;
      const answer = await readAssistRun(connection, message, signal, target.builtIn);
      signal.throwIfAborted();
      session(); // Recheck route and identity before a late reply reaches the UI.
      return answer;
    });
  }

  return Object.freeze({ label: pipeline === 'preferred' ? 'Preferred' : 'Selected assistant',
    pipeline, conversation, questions, runText, defaults, chat, listAssistants: picker ? listAssistants : undefined });
}

function readAssistRun(connection, message, signal, builtIn) {
  return new Promise((resolve, reject) => {
    let done = false, started = false, result, unsubscribe;
    let simpleTurn = builtIn;
    function release() {
      if (!unsubscribe) return;
      const stop = unsubscribe;
      unsubscribe = undefined;
      // Core may have already retired the run.
      Promise.resolve().then(stop).catch(() => {});
    }
    function finish(error) {
      if (done) return;
      done = true;
      signal.removeEventListener('abort', cancel);
      release();
      if (error) reject(error);
      else resolve(result);
      result = undefined;
    }
    const cancel = () => finish(new DOMException('Stopped', 'AbortError'));
    const fail = error => finish(assistFailure(error));
    function receive(event) {
      if (done) return;
      switch (event?.type) {
        case 'run-start':
          if (started || event.data?.pipeline !== message.pipeline) return fail();
          started = true;
          return;
        case 'intent-start':
          return;
        case 'intent-progress':
          // Progress can include tool activity. Keep the uncertainty warning
          // on any subsequent error without inspecting or retaining deltas.
          simpleTurn = false;
          if (result?.unmatched) return fail();
          return;
        case 'intent-end': {
          if (!started || result) return fail();
          const output = event.data?.intent_output;
          const response = output?.response;
          if (response?.response_type === 'error') {
            const data = response.data;
            // Accept a no-match only on a completed turn with no action
            // results. Never surface raw provider speech from an error.
            if (!simpleTurn || !['no_intent_match', 'no_valid_targets'].includes(data?.code) ||
                [data.success, data.failed].some(list => list !== undefined &&
                  (!Array.isArray(list) || list.length))) return fail(data);
            result = { unmatched: data.code };
          } else {
            result = { text: response?.speech?.plain?.speech,
              conversationId: output?.conversation_id, followUp: output?.continue_conversation === true };
          }
          return;
        }
        case 'run-end':
          return result ? finish() : fail();
        case 'error':
          return fail(event.data);
        default:
          return fail();
      }
    }
    if (signal.aborted) return cancel();
    signal.addEventListener('abort', cancel, { once: true });
    try {
      // A completed or interrupted run can precede subscription acknowledgement.
      Promise.resolve(connection.subscribeMessage(receive, message, { resubscribe: false }))
        .then(stop => {
          if (typeof stop !== 'function') return fail();
          unsubscribe = stop;
          if (done) release();
        }, fail);
    } catch (error) {
      fail(error);
    }
  });
}

// One binding per floating view. Only explicit Save and Reset touch storage.
function pawPlacement({ button, page, bar, move, reset, choice, launcher, active, dismiss, fit }) {
  const life = new AbortController();
  const options = { signal: life.signal };
  const message = bar.querySelector('[role=status]');
  const save = bar.querySelector('.save');
  const cancel = bar.querySelector('.cancel');
  const offset = { x:0, y:0 };
  let expected, saved, edit, draft, press, suppress = false;

  function read() {
    expected = choice.read();
    saved = undefined;
    try {
      const p = JSON.parse(expected);
      if (p && [p.x, p.y].every(v => Number.isFinite(v) && v >= 0 && v <= 1)) saved = p;
    } catch { /* An unreadable record leaves automatic placement intact. */ }
    reset.hidden = expected == null;
  }

  // Measure the available rectangle again on rotation and host layout changes.
  // Keep the entire target and both sides of the lamp inside the safe edges.
  function area() {
    const box = page.getBoundingClientRect();
    const bottom = parseFloat(getComputedStyle(bar).bottom) || 12;
    const w = Math.max(0, box.width - 24 - button.offsetWidth);
    const room = Math.max(0, box.height - bottom - 4 - button.offsetHeight);
    const size = launcher.petSize;
    // If neither axis has room to pass on both sides, leave one pet lane open.
    const h = w < 2 * (size + 4) && room < 2 * (size + 4) ? Math.max(0, room - size - 4) : room;
    return { x:box.left + 12, y:box.top + 4, w, h, room };
  }
  function relative(x, y) {
    const a = area();
    return { x:clamp((x - a.x) / (a.w || 1), 1), y:clamp((y - a.y) / (a.h || 1), 1) };
  }
  function layout() {
    if (button.hidden) return;
    const p = draft || saved;
    if (!p) return false;
    const a = area();
    const rect = button.getBoundingClientRect();
    const left = a.x + p.x * a.w, top = a.y + p.y * a.h;
    // The button stays in its header so moving it never reflows the view.
    offset.x = Math.round(left - rect.left + offset.x);
    offset.y = Math.round(top - rect.top + offset.y);
    button.style.left = offset.x + 'px';
    button.style.top = offset.y + 'px';
    button.dataset.lamp = p.x < .5 ? 'right' : 'left';
    if (edit) {
      // Keep Save within reach even when the paw is at the bottom edge.
      const above = top - a.y, below = a.room - above;
      bar.toggleAttribute('data-compact', a.room < 212 || a.w < 185);
      bar.style.maxHeight = Math.max(0, Math.floor(Math.max(above, below) - 2)) + 'px';
      const up = above > below && below < bar.offsetHeight + 4;
      bar.style.translate = up ? '0 ' + Math.round(-below - rect.height - 2) + 'px' : '';
    } else launcher.reservePaw(button.getBoundingClientRect());
    return true;
  }
  function restore() {
    offset.x = offset.y = 0;
    button.style.left = button.style.top = '';
    delete button.dataset.lamp;
    launcher.reservePaw(null);
  }
  function release() {
    if (!press) return;
    const { id, timer } = press;
    press = undefined;
    clearTimeout(timer);
    if (button.hasPointerCapture(id)) button.releasePointerCapture(id);
  }
  function finish(focus = true) {
    release();
    if (!edit) return;
    draft = undefined;
    edit.abort();
    edit = undefined;
    bar.hidden = true;
    page.removeAttribute('data-placing');
    button.removeAttribute('aria-describedby');
    restore();
    if (!focus || !active()) return;
    read();
    if (!layout()) fit();
    button.focus({ preventScroll:true });
  }
  function begin() {
    if (edit || !active() || launcher.interacting) return;
    dismiss();
    suppress = true;
    const rect = button.getBoundingClientRect();
    draft = relative(rect.left, rect.top);
    offset.x = parseFloat(button.style.left) || 0;
    offset.y = parseFloat(button.style.top) || 0;
    edit = new AbortController();
    launcher.cancelPending(edit.signal);
    page.setAttribute('data-placing','');
    bar.hidden = false;
    bar.removeAttribute('data-error');
    message.textContent = 'Drag the paw or use the arrow keys.';
    button.setAttribute('aria-describedby', message.id);
    button.focus({ preventScroll:true });
    layout();
  }
  function commit(value) {
    if (!edit || press || !active()) return;
    const result = choice.write(value, expected);
    if (result === 'saved') return finish();
    bar.setAttribute('data-error','');
    message.textContent = result === 'conflict'
      ? 'Location changed elsewhere. Cancel and try again.'
      : 'Couldn’t save here. Check browser storage.';
    layout();
  }

  move.addEventListener('click', begin, options);
  reset.addEventListener('click', () => { begin(); commit(null); }, options);
  cancel.addEventListener('click', () => finish(), options);
  save.addEventListener('click', () => commit(JSON.stringify(draft)), options);
  button.addEventListener('contextmenu', e => e.preventDefault(), options);
  button.addEventListener('click', e => {
    if (edit || (suppress && e.detail)) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, { ...options, capture:true });
  button.addEventListener('pointerdown', e => {
    if (!e.isTrusted || !e.isPrimary || e.button !== 0 || press || !active()) return;
    suppress = !!edit;
    const rect = button.getBoundingClientRect();
    button.setPointerCapture(e.pointerId);
    press = { id:e.pointerId, x:e.clientX, y:e.clientY,
      dx:e.clientX - rect.left, dy:e.clientY - rect.top,
      timer:edit ? undefined : setTimeout(begin, 1200) };
  }, options);
  function drag(e) {
    if (press?.id !== e.pointerId) return;
    if (!edit) {
      if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 8) {
        suppress = true;
        clearTimeout(press.timer);
      }
      return;
    }
    draft = relative(e.clientX - press.dx, e.clientY - press.dy);
    layout();
  }
  button.addEventListener('pointermove', drag, options);
  button.addEventListener('pointerup', e => {
    if (press?.id !== e.pointerId) return;
    drag(e);
    release();
  }, options);
  for (const type of ['pointercancel','lostpointercapture']) {
    button.addEventListener(type, e => { if (press?.id === e.pointerId) finish(); }, options);
  }
  page.addEventListener('keydown', e => {
    if (!edit) return;
    if (e.key === 'Enter' && e.repeat) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    const step = e.shiftKey ? 2 : 12;
    const rect = button.getBoundingClientRect();
    const delta = { ArrowLeft:[-step,0], ArrowRight:[step,0], ArrowUp:[0,-step], ArrowDown:[0,step] }[e.key];
    if (e.key === 'Escape') finish();
    else if (e.key === 'Tab') {
      const order = [button,cancel,save];
      order[(order.indexOf(e.target) + (e.shiftKey ? 2 : 1)) % 3].focus({ preventScroll:true });
    } else if (e.target !== button) return;
    else if (delta) draft = relative(rect.left + delta[0], rect.top + delta[1]);
    else if (e.key === 'Home' || e.key === 'End') draft = { x:Number(e.key === 'End'), y:0 };
    else if (e.key === 'Enter') save.focus({ preventScroll:true });
    else return;
    e.preventDefault();
    e.stopPropagation();
    if (edit) layout();
  }, options);

  read();
  let frame;
  const resize = new ResizeObserver(() => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(layout);
  });
  // The overlay adapter already remeasures on every host transition.
  if (!page.getRootNode().host.hasAttribute('data-overlay')) {
    resize.observe(page);
    resize.observe(button.parentElement);
  }
  const interrupt = () => finish(false);
  window.addEventListener('pagehide', interrupt, options);
  window.addEventListener('blur', () => finish(), options);
  // The launcher remounts synchronously in its own visibility listener.
  const resume = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (!life.signal.aborted && active() && !layout()) fit();
    });
  };
  window.addEventListener('pageshow', resume, options);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) interrupt();
    else resume();
  }, options);
  return {
    layout, get editing() { return !!edit; },
    destroy() {
      life.abort();
      resize.disconnect();
      cancelAnimationFrame(frame);
      interrupt();
      restore();
      reset.hidden = true;
    }
  };
}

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
        admin:current() ? { current,
          settings:stillHere => readSettings((type,data) => {
            if (!stillHere()) throw new Error('Check stopped');
            return context.callWS({type,...data});
          }), picker:this.#options.picker, pipeline:this.#options.pipeline,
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
      this.#context.currentAdmin = () => currentSettingsAdmin(this.#context) &&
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
      if (document.hidden && !choosingBackup.has(this.#panel?.signal)) this.#dismiss();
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
        : dedicatedViewAddress(this, this.#dashboard, this.#base, this.#options, this.#context.admin)) &&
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

// Setup edits one explicit rule in the *already registered* local module.
// Presentation defaults are separate. A look on its own never grants a view.
const setupMotions = { stay:'Stay', wander:'Wander', playful:'Play' };
const setupPath = value => typeof value === 'string' && /^[a-zA-Z0-9_-]+$/.test(value);
const setupSize = value => Number.isInteger(value) && value >= 75 && value <= 150 && value % 5 === 0;
const setupPet = entry => entry.id === 'floaty' ? 'bubble' : entry.id;
const assistantTag = choice => displayTag('tapling:assistant:v1:' + assistantRecord(choice));

function assistantFilter(access) {
  if (typeof access !== 'string' || !/^only-[a-f0-9]{64}(?:\.[a-f0-9]{64}){0,15}$/.test(access)) return;
  const tags = access.slice(5).split('.');
  const permitted = new Set(tags);
  if (permitted.size === tags.length) {
    const filter = choice => permitted.has(assistantTag(choice));
    filter.policy = tags.sort().join('.');
    return filter;
  }
}

function setupLooks(params) {
  const looks = new Map();
  if (!params.has('look')) return looks;
  if (params.getAll('look').length !== 1) return;
  for (const spec of params.get('look').split(',')) {
    const parts = /^(\/[\w-]+\/[\w-]+:(?:admin|(?:admin-)?[a-f0-9]{64})):(stay|wander|playful):(auto|[1-9]\d{1,2})$/.exec(spec);
    if (!parts || looks.has(parts[1]) || (parts[3] !== 'auto' && !setupSize(+parts[3]))) return;
    looks.set(parts[1], { movement:parts[2], size:parts[3] === 'auto' ? null : +parts[3] });
  }
  return looks;
}

function setupResource(rows) {
  const item = registeredModule(rows);
  if (item && new URL(item.url, location.origin).pathname === new URL(import.meta.url).pathname) return item;
}

// A freshly upgraded path can be recognised by the read-only installation
// check. The setup editor above must still match the running module's path.
function registeredModule(rows, checkRules = true) {
  if (!Array.isArray(rows) || window !== window.top) return;
  const matching = rows.filter(row => typeof row?.url === 'string' &&
    /\/(taplin|tapling)\.js$/i.test(new URL(row.url, location.origin).pathname));
  const [item] = matching;
  if (matching.length !== 1 || item.type !== 'module' || !item.id ||
      rows.filter(row => row.id === item.id).length !== 1 || !/^\/(?!\/)/.test(item.url) ||
      /[\s\\#]/.test(item.url)) return;
  const url = new URL(item.url, location.origin);
  if (url.origin !== location.origin || !url.pathname.endsWith('/taplin.js')) return;
  if (!checkRules) return {id:item.id,url:item.url};
  const p = url.searchParams;
  if ((p.has('float') && !floatingViews(p).size) || (p.has('resident') && !residentViews(p).size) ||
      (p.has('admin_pet') && !residentViews(p, 'admin_pet').size) || !setupLooks(p)) return;
  return { id:item.id, url:item.url };
}

// Preserve unrelated parameters byte-for-byte, including cache keys and trial links.
function setupRule(route, who) {
  if (who === 'admin') return { key:'float', prefix:route + ':' };
  const key = who.startsWith('admin-') ? 'admin_pet' : 'resident';
  return { key, prefix:route + ':' + who.replace(/^admin-/, '') + ':' };
}

function setupChange(url, route, who, next) {
  const { key, prefix } = setupRule(route, who);
  const look = route + ':' + who + ':';
  const [path, ...query] = url.split('?');
  const parts = query.length ? query.join('?').split('&') : [];
  // Prefix the delimiter so a literal "?float" cannot turn into "float".
  const parse = part => new URLSearchParams('&' + part);
  function replace(name, start, spec) {
    const index = parts.findIndex(part => parse(part).has(name));
    if (index < 0) {
      if (spec) parts.push(name + '=' + start + spec);
      return;
    }
    const entries = parse(parts[index]).get(name).split(',');
    const at = entries.findIndex(e => e.startsWith(start));
    if (at < 0 && !spec) return;
    if (spec) entries[at < 0 ? entries.length : at] = start + spec;
    else entries.splice(at, 1);
    if (entries.length) parts[index] = name + '=' + entries.join(',');
    else parts.splice(index, 1);
  }
  replace(key, prefix, next && next.pet + (next.access ? ':' + next.access : ''));
  replace('look', look, next && (next.movement !== defaultMovement || next.size)
    ? next.movement + ':' + (next.size ?? 'auto') : null);
  const proposed = path + (parts.length ? '?' + parts.join('&') : '');
  // Reparse the complete URL independently. Only this one pair and its look
  // may differ, including when original keys or delimiters were encoded.
  function remaining(address) {
    const params = new URL(address,location.origin).searchParams;
    const rest = [];
    for (const [name,value] of params) {
      if (name !== key && name !== 'look') rest.push([name,value]);
      else for (const rule of value.split(',')) {
        if (!rule.startsWith(name === key ? prefix : look)) rest.push([name,rule]);
      }
    }
    return JSON.stringify(rest);
  }
  const result = setupCurrent(proposed, route, who);
  if (remaining(url) !== remaining(proposed) ||
      !setupResource([{ id:'check', type:'module', url:proposed }]) ||
      ['pet','access','movement','size'].some(field => result?.[field] !== next?.[field])) return;
  return proposed;
}

function setupCurrent(url, route, who) {
  const p = new URL(url, location.origin).searchParams;
  const { key, prefix:start } = setupRule(route, who);
  const rule = p.get(key)?.split(',').find(part => part.startsWith(start));
  if (!rule) return;
  const [id, access = ''] = rule.slice(start.length).split(':');
  return { pet:setupPet(catalogueEntry(id)), access, movement:defaultMovement, size:null,
    ...setupLooks(p)?.get(route + ':' + who) };
}

function setupDashboards(rows) {
  return rows.filter(d => d?.mode === 'storage' && setupPath(d.url_path) &&
    rows.filter(other => other?.url_path === d.url_path).length === 1)
    .map(d => ({ path:d.url_path, title:d.title || d.url_path, restricted:d.require_admin !== false }));
}

function containsTaplinCard(cards) {
  return Array.isArray(cards) && cards.some(card => card?.type === 'custom:taplin-card' ||
    containsTaplinCard(card?.cards) || (card?.card && containsTaplinCard([card.card])));
}

// A native Panel has one root card. A stack counts as one. Do not
// reinterpret legacy flags, custom renderers or nested navigation as Panel.
function nativePanel(view) {
  return view?.type === 'panel' && !view.subview && !view.panel &&
    Array.isArray(view.cards) && view.cards.length === 1 && typeof view.cards[0]?.type === 'string';
}

function setupViews(config) {
  const views = config?.views ?? [];
  return views.filter(v => setupPath(v?.path) && !v.subview && !v.panel &&
    ([undefined,'sections','masonry'].includes(v.type) || nativePanel(v)) &&
    views.filter(other => other?.path === v.path).length === 1)
    .map(v => ({ path:v.path, title:v.title || v.path, visible:v.visible,
      card:containsTaplinCard(v.cards) || containsTaplinCard(v.sections) }));
}

function currentSettingsAdmin(context) {
  const live = document.querySelector('home-assistant')?.hass;
  return live?.connected === true && live.connection === context.connection &&
    live.connection.connected !== false && live.user?.is_active !== false &&
    live.user?.id === context.id && live.user.is_admin === true && live.user.is_owner === context.owner;
}

function visibleToAccount(visible, id) {
  return visible === undefined || visible === true ||
    (Array.isArray(visible) && visible.some(entry => entry?.user === id));
}

// A previous role can have its own dormant assignment. Never add a second
// rule implicitly or turn the previous permissions into the new role's.
function oppositeAssignment(url, route, user) {
  if (!user) return false;
  const key = (user.admin ? '' : 'admin-') + residentTag(route,user.id);
  return Boolean(setupCurrent(url,route,key));
}

// Only project display and eligibility fields. Never expose service accounts,
// logins, IDs or authentication details to the account picker.
function setupAccounts(users, visible, restricted, route) {
  const people = users.filter(u => u?.system_generated === false);
  const name = u => typeof u.name === 'string' ? u.name.trim() : '';
  return people.map(u => {
    const groups = Array.isArray(u.group_ids) ? u.group_ids : [];
    const admin = u.is_owner === true || groups.includes('system-admin');
    const role = admin ? (u.is_owner ? 'Owner' : 'Administrator') : 'Resident';
    const shown = visibleToAccount(visible,u.id);
    let reason;
    if (!name(u)) reason = 'No display name';
    else if (u.is_active !== true) reason = 'Account disabled';
    else if (typeof u.id !== 'string' || !/^[a-f0-9]{32}$/.test(u.id) ||
        people.some(other => other !== u && (other.id === u.id ||
          name(other).toLowerCase() === name(u).toLowerCase()))) reason = 'Check for duplicate account names or IDs';
    else if (typeof u.is_owner !== 'boolean' || (u.is_admin !== undefined && u.is_admin !== admin) ||
        (!admin && (!groups.includes('system-users') || u.is_owner !== false))) reason = 'Unsupported account role';
    else if (restricted && !admin) reason = 'Administrators only on this dashboard';
    else if (!shown) reason = 'Hidden on this tab';
    // Optional one-view lookup for the admin overview, including disabled accounts.
    const label = route && typeof u.id === 'string' && /^[a-f0-9]{32}$/.test(u.id) ?
      residentTag(route,u.id) : undefined;
    return { label, name:name(u) || 'Unnamed account', role, admin, reason, id:reason ? undefined : u.id };
  });
}

// Resolve only configured floating assignments. A view-specific label never
// travels to a different route. Guest labels are resolved separately for the current account only.
async function floatingAssignments(address, dashboards, read, signal, account) {
  const params = new URL(address,location.origin).searchParams;
  const routes = new Map();
  function include(route, key) {
    if (!routes.has(route)) routes.set(route, []);
    routes.get(route).push(key);
  }
  for (const path of floatingViews(params).keys()) include(path,'admin');
  for (const type of ['admin_pet','resident']) {
    for (const [path, people] of residentViews(params,type)) {
      for (const tag of people.keys()) include(path, (type === 'admin_pet' ? 'admin-' : '') + tag);
    }
  }

  // One failing dashboard must not conceal unrelated assignments.
  const tabs = new Map();
  const pending = [...new Set([...routes.keys()].map(path => path.split('/')[1]))]
    .filter(path => dashboards.some(d => d.path === path));
  async function fetchTabs() {
    while (pending.length) {
      const path = pending.shift();
      signal.throwIfAborted();
      try {
        const config = await read('lovelace/config',{url_path:path,force:true});
        if (Array.isArray(config?.views)) tabs.set(path,setupViews(config));
      } catch { signal.throwIfAborted(); }
    }
  }
  await Promise.all(Array.from({length:Math.min(pending.length,3)},fetchTabs));
  // Failed lookups are distinct from a successful read with missing
  // entries. Keep unrelated rows usable, never guess a person or policy.
  async function optional(type) {
    signal.throwIfAborted();
    try { return await read(type); }
    catch { signal.throwIfAborted(); return null; }
  }
  let users, agents;
  const rows = [];
  for (const [route,keys] of routes) {
    const [,path,tab] = route.split('/');
    const dashboard = dashboards.find(d => d.path === path);
    const view = tabs.get(path)?.find(v => v.path === tab);
    const problem = !dashboard ? 'Dashboard missing or unsupported' :
      !tabs.has(path) ? 'Could not read dashboard' : !view ? 'Tab missing or unsupported' :
      view.card ? 'Tab already contains a Taplin card' : '';
    // A personal administrator rule takes precedence over the group.
    const personal = 'admin-' + residentTag(route,account);
    const mine = keys.includes(personal) ? personal : 'admin';
    let accounts;
    for (const key of keys) {
      const rule = setupCurrent(address,route,key);
      let target, issue = problem, editable = !problem;
      let name = 'All administrators', role;
      if (key !== 'admin') {
        if (users === undefined) users = await optional('config/auth/list') || null;
        accounts ??= Array.isArray(users) ? setupAccounts(users,view?.visible,dashboard?.restricted,route) : [];
        const matches = accounts.filter(a => a.label === key.replace(/^admin-/,''));
        const person = matches.length === 1 ? matches[0] : undefined;
        name = person?.name || 'Unavailable account';
        role = key.startsWith('admin-') ? 'Administrator' : 'Resident';
        if (!Array.isArray(users)) issue ||= 'Could not read accounts';
        else if (!person) issue ||= 'Account unavailable';
        else if (person.admin !== key.startsWith('admin-')) issue ||= 'Account role changed';
        else if (person.reason) issue ||= person.reason;
        else {
          const {label,...account} = person;
          target = account;
          role = target.role;
        }
        editable = editable && Boolean(target);
      }
      let access = 'All eligible assistants';
      if (key !== 'admin' && !key.startsWith('admin-') && !rule.access) access = 'Built-in only';
      if (rule.access.startsWith('only-')) {
        if (agents === undefined) {
          const result = await optional('assist_pipeline/pipeline/list');
          agents = Array.isArray(result?.pipelines) ? assistantChoices(result,'all') : null;
        }
        const tags = rule.access.slice(5).split('.');
        if (!agents) {
          issue ||= 'Could not read assistants';
          access = tags.length + ' selected · Names unavailable';
          editable = false;
        } else {
          access = tags.map(tag => {
            const choice = agents.find(a => assistantTag(a) === tag);
            if (!choice) {
              issue ||= 'Check unavailable assistants';
              return 'Unavailable';
            }
            if (agents.some(a => a !== choice && a.name === choice.name)) {
              issue ||= 'Duplicate assistant name. Check the selection in Edit.';
            }
            return choice.name;
          }).join(', ');
        }
      }
      const own = key === mine && editable && visibleToAccount(view.visible,account);
      rows.push({route,dashboard,view,rule,target,access,issue,editable,name,role,own});
    }
  }
  // Every resident editor needs the pipeline list, even for built-in only.
  // Apply a known failure after resolving all rows so order cannot affect it.
  if (agents === null) for (const row of rows) {
    if (!row.target || row.target.admin) continue;
    row.editable = false;
    row.issue ||= 'Could not read assistants';
  }
  return rows.sort((a,b) => String(a.dashboard?.title ?? a.route).localeCompare(b.dashboard?.title ?? b.route) ||
    a.route.localeCompare(b.route) || a.name.localeCompare(b.name));
}

const manageStyles = `
  dialog.overview { width:min(94vw,40rem) }
  .overview main { gap:12px; padding-top:5px }
  .overview h3 { font-size:1rem; outline:none }
  .overview .heading { gap:4px }
  .overview .guest:not([hidden]) { display:grid; gap:4px; padding:11px 15px;
    border:1px solid var(--line); border-radius:16px; background:var(--tint) }
  .guest .summary { display:flex; align-items:center; flex-wrap:wrap; gap:1px 9px }
  .guest bdi, .assignment .visit { font-weight:650; color:var(--accent) }
  .guest small { line-height:1.4 }
  .guest .summary small { border-radius:10px; padding:2px 8px; background:var(--paper) }
  .overview .results { font-size:.85rem }
  .overview .results:empty { display:none }
  .overview main { scroll-padding-block:10px }
  .filters input[type=search] { font-size:max(16px,1rem); appearance:none }
  .filters { display:flex; gap:8px; flex-wrap:wrap }
  .filters input { font:inherit; padding:10px 13px; background:var(--tile); color:var(--ink);
    border:1px solid var(--field); border-radius:14px; flex:1 1 10rem; min-height:46px }
  .filters input::placeholder { color:var(--secondary); opacity:1 }
  .filters button { font-size:.87rem }
  .filters button[aria-pressed=true] { background:var(--accent); color:var(--on) }
  .overview section { border:1px solid var(--line); border-radius:18px; background:var(--tile) }
  .route { padding:14px 15px 11px; display:grid; gap:2px }
  .route h4 { margin:0; font:inherit; font-weight:700; letter-spacing:-.01em }
  .route small { font-size:.81rem }
  .assignment { display:grid; align-items:center; gap:12px; grid-template-columns:48px minmax(0,1fr) auto;
    padding:13px 14px; border-top:1px solid var(--line) }
  .assignment .portrait { display:grid; place-items:center; align-self:start; padding-top:2px }
  .portrait { height:52px }
  .portrait svg { width:28px; color:var(--secondary) }
  .portrait canvas { width:48px; height:52px }
  .assignment .info { display:grid; gap:3px }
  .assignment .who { display:flex; align-items:baseline; gap:3px 7px; flex-wrap:wrap }
  .assignment bdi { font-weight:650 }
  .assignment .who small { font-size:.78rem }
  .assignment .info .pet { font-size:.91rem; color:var(--accent); font-weight:600 }
  .assignment .buttons { display:flex; gap:7px }
  .assignment button { background:var(--paper); font-size:.9rem; min-height:44px; padding:7px 14px }
  .assignment button:first-child { color:var(--accent) }
  .assignment button:hover { border-color:var(--accent) }
  @media(max-width:580px), (max-width:38rem) {
    .filters input { flex-basis:100% }
    .assignment { grid-template-columns:44px 1fr; gap:10px; padding:12px }
    .assignment .buttons { grid-column:1/-1 }
    .assignment button { flex:1 }
    .overview main { padding-inline:13px }
    .overview footer { padding-inline:13px }
  }
`;

function assignmentList({rows,main,footer,signal,guard,add,action,refresh,create,select}) {
  const total = rows.length;
  const issues = rows.filter(r => r.issue).length;
  const heading = main.querySelector('.heading');
  add(heading,'p',total ? 'These are starting settings. Each device can keep its own pet, size and movement.' :
    'Add a floating pet to a dashboard for one account or all administrators.');
  action(footer,'Refresh',refresh);
  action(footer,'Add Taplin',create,'primary');
  const guest = add(main,'aside','','guest');
  guest.hidden = true;
  guest.setAttribute('aria-live','polite');
  const mine = new Map();
  // A slow or unavailable browser store must never block shared settings.
  VisitingFriend.overview(guard,signal).catch(() => null).then(visit => {
    if (signal.aborted || visit === undefined) return;
    try { guard(); } catch { return; }
    if (visit === null) {
      add(guest,'small','Could not check this browser for a guest. Try Refresh.');
    } else {
      add(guest,'small','Your guest in this browser');
      const summary = add(guest,'div','','summary');
      add(summary,'bdi',visit.name);
      add(summary,'small',visit.count ? 'Saved for ' + visit.count + (visit.count === 1 ? ' view' : ' views') : 'No views selected');
      add(guest,'small','Open Pet and movement to manage the visit.');
      for (const [route,item] of mine) {
        if (!visit.hosts(route)) continue;
        const tag = add(item.info,'small','Your guest · ','visit');
        add(tag,'bdi',visit.name);
        item.terms += ' ' + tag.textContent.toLowerCase();
      }
    }
    guest.hidden = false;
    if (total) filter();
  });
  if (!total) return;

  const filters = add(main,'div','','filters');
  const search = add(filters,'input');
  search.type = 'search';
  search.placeholder = 'Find a dashboard, pet or person';
  search.setAttribute('aria-label',search.placeholder);
  search.autocomplete = 'off';
  search.spellcheck = false;
  const results = add(main,'p','','results');
  results.setAttribute('role','status');
  results.setAttribute('aria-atomic','true');
  const sections = new Map();
  let onlyIssues = false;
  function filter() {
    const query = search.value.trim().toLowerCase();
    guest.hidden = !guest.childElementCount || onlyIssues || !guest.textContent.toLowerCase().includes(query);
    let found = 0;
    for (const {section,items} of sections.values()) {
      let any = false;
      for (const {el,terms,issue} of items) {
        el.hidden = (onlyIssues && !issue) || !terms.includes(query);
        if (!el.hidden) { any = true; found++; }
      }
      section.hidden = !any;
    }
    results.textContent = !query && !onlyIssues ? '' :
      found ? found + (found === 1 ? ' matching assignment' : ' matching assignments') :
      guest.hidden ? 'No matching assignments.' : 'No matching assignments for this guest.';
  }
  if (issues) {
    const toggle = action(filters,'Needs attention (' + issues + ')',() => {
      onlyIssues = !onlyIssues;
      toggle.setAttribute('aria-pressed',String(onlyIssues));
      filter();
    });
    toggle.setAttribute('aria-pressed','false');
  }
  search.oninput = filter;
  const portraits = new Map();
  for (const row of rows) {
    const {route,dashboard,view,rule,name,role,issue} = row;
    if (!sections.has(route)) {
      const section = add(main,'section');
      const title = add(section,'div','','route');
      const [,path,tab] = route.split('/');
      const home = dashboard?.title || path, label = view?.title || tab;
      add(title,'h4',home === label ? label : home + ' / ' + label);
      add(title,'small',route);
      sections.set(route,{section,title,items:[]});
    }
    const {section,title,items} = sections.get(route);
    const el = add(section,'div','','assignment');
    const entry = catalogueEntry(rule.pet);
    const portrait = add(el,'div','','portrait');
    portrait.setAttribute('aria-hidden','true');
    portrait.innerHTML = speechPaw;
    if (!portraits.has(entry)) portraits.set(entry,[]);
    portraits.get(entry).push(portrait);
    const info = add(el,'div','','info');
    const who = add(info,'div','','who');
    add(who,'bdi',name);
    if (role && role !== name) add(who,'small',role);
    add(info,'span',[entry.name,setupMotions[rule.movement],rule.size ? rule.size+'%' : 'Auto'].join(' · '),'pet');
    if (row.access) add(info,'small','Assistants · ' + row.access);
    if (rule.access === 'all') add(info,'small','Choose specific assistants before copying.');
    if (issue) add(info,'small',issue,'danger');
    if (row.editable) {
      const buttons = add(el,'div','','buttons');
      buttons.setAttribute('role','group');
      buttons.setAttribute('aria-label',name + ' · ' + route);
      action(buttons,'Edit',() => select(row,false));
      if (!issue && rule.access !== 'all') action(buttons,'Copy',() => select(row,true));
    }
    const fields = [title,who,info].flatMap(group => Array.from(group.children, child => child.textContent));
    const item = {el,info,issue,terms:fields.join(' ').toLowerCase()};
    items.push(item);
    if (row.own) mine.set(route,item);
  }
  filter();
  // One static crop per distinct resident, never a player or an account photo.
  for (const [entry,slots] of portraits) {
    cataloguePet(entry,signal).then(async files => {
      if (signal.aborted) return;
      const image = await createImageBitmap(files[1],0,0,192,208);
      try {
        if (!signal.aborted) for (const slot of slots) {
          const canvas = document.createElement('canvas');
          canvas.width=96; canvas.height=104;
          canvas.getContext('2d').drawImage(image,0,0,96,104);
          slot.replaceChildren(canvas);
        }
      } finally { image.close(); }
    }).catch(() => {}); // Text and the paw work without artwork.
  }
}

// Shared controls for the card editor and the administrator's setup dialog.
const companionStyles = `
  * { box-sizing:border-box; min-width:0 }
  [hidden] { display:none !important }
  h2, h3, p { margin:0 }
  h2 { font-size:1.24rem; letter-spacing:-.025em }
  h3 { font-size:1rem }
  p, small { color:var(--secondary); font-size:.89rem; line-height:1.42 }
  label, legend { display:grid; gap:6px; font-weight:600; font-size:.93rem }
  select, button { border:1px solid var(--line); border-radius:14px; background:var(--tile);
    color:var(--ink); font:inherit; min-height:46px; cursor:pointer; padding:8px 12px }
  select { font-size:1rem; font-weight:450; width:100%; height:46px; border-color:var(--field);
    appearance:none; -webkit-appearance:none; padding-inline-end:32px; text-overflow:ellipsis }
  label:has(> select) { position:relative }
  label:has(> select)::after { content:''; position:absolute; inset-inline-end:15px; bottom:20px;
    width:7px; height:7px; transform:rotate(45deg); border:solid currentColor;
    border-width:0 2px 2px 0; pointer-events:none }
  button { font-weight:600; touch-action:manipulation }
  button:disabled { opacity:.6; cursor:default }
  :focus-visible { outline:3px solid var(--accent); outline-offset:2px }
  fieldset { margin:0; padding:0; border:0 }
  legend { padding:0 0 6px }
  .options { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:4px; background:var(--tile);
    border-radius:15px; padding:4px }
  .options label { display:flex; align-items:center; justify-content:center; text-align:center;
    position:relative; border-radius:12px; min-height:44px; cursor:pointer }
  .options input { position:absolute; inset:0; width:100%; height:100%; opacity:0; margin:0; cursor:pointer }
  .options label:has(:checked) { color:var(--on); background:var(--accent) }
  .options label:has(:focus-visible) { outline:3px solid var(--ink); outline-offset:-3px }
  .check { display:flex; align-items:center; min-height:44px; cursor:pointer }
  input[type=checkbox] { flex:none; width:20px; height:20px; accent-color:var(--accent) }
  .row { display:grid; grid-template-columns:1fr 1fr; gap:10px }
  .companion { display:grid; gap:14px }
  .identity { display:flex; align-items:center; gap:10px }
  .identity canvas { flex:none; width:60px; height:65px }
  .identity b { display:block; margin-bottom:2px }
  .identity div { font-size:.9rem }
  @media (forced-colors:active) { .options label:has(:checked) { border:2px solid Highlight } }
`;
function setupSelect(parent, title, name, entries, value) {
  const label = document.createElement('label');
  label.textContent = title;
  const select = document.createElement('select');
  select.name = name;
  for (const [key, text] of entries) select.add(new Option(text, key));
  if (value !== undefined) select.value = value;
  label.append(select);
  parent.append(label);
  return select;
}

function agentLabel(choice, assistants) {
  if (!choice) return 'Unavailable';
  const duplicate = assistants.some(a => a.name === choice.name && a.id !== choice.id);
  return choice.name + (duplicate ? ' · ' + choice.id : '');
}

// A literal pipeline name can match another pipeline's generated label.
// Compare what is shown, including the way HTML collapses spaces.
function ambiguousAssistants(assistants) {
  const seen = new Map(), ambiguous = new Set();
  for (const choice of assistants) {
    const label = agentLabel(choice, assistants).normalize().replace(/ +/g, ' ');
    if (seen.has(label)) {
      ambiguous.add(seen.get(label));
      ambiguous.add(choice);
    } else seen.set(label, choice);
  }
  return ambiguous;
}
// The two editors share the same exact allowlist, warnings and stale-entry handling.
function assistantFields(main, assistants, access, onChange) {
  const menu = setupSelect(main,'Available assistants (' + assistants.length + ')','policy',
    [['','Built-in only'],['only','Choose specific assistants'], ...(access === 'all' ? [['all','Keep all assistants']] : [])],
    access.startsWith('only-') ? 'only' : access);
  const box = document.createElement('div');
  main.append(box);
  const selected = new Set(access.startsWith('only-') ? access.slice(5).split('.') : []);
  const ambiguous = ambiguousAssistants(assistants);
  const available = new Set(assistants.filter(a => !ambiguous.has(a)).map(assistantTag));
  const limit = assistants.length > 16 ? 'Select up to 16.' : 'Select one or more.';
  function note(text) {
    const p = document.createElement('p');
    p.textContent = text;
    box.append(p);
  }
  note(assistants.length ? limit + ' Other agents may access personal data or control devices.' :
    'No eligible assistants are available.');
  if (ambiguous.size) note('Some labels match. Rename those assistants in Home Assistant and reopen setup to select them.');
  const update = () => {
    const custom = menu.value === 'only';
    box.hidden = !custom;
    const valid = !custom || (selected.size >= 1 && selected.size <= 16 && [...selected].every(tag => available.has(tag)));
    const next = custom ? 'only-' + [...selected].join('.') : menu.value;
    onChange(next, valid);
  };
  for (const choice of assistants) {
    const label = document.createElement('label');
    label.className = 'check';
    box.append(label);
    const input = document.createElement('input');
    label.append(input);
    input.type = 'checkbox';
    const key = assistantTag(choice);
    input.disabled = ambiguous.has(choice);
    input.checked = selected.has(key);
    input.onchange = () => { if (input.checked) selected.add(key); else selected.delete(key); update(); };
    label.append(agentLabel(choice, assistants) + (choice.builtIn ? ' · Built-in' : ' · Other agent'));
  }
  if ([...selected].some(key => !available.has(key))) {
    const clear = document.createElement('button');
    clear.type = 'button';
    clear.textContent = 'Clear unavailable entries';
    box.append(clear);
    clear.onclick = () => {
      for (const key of selected) if (!available.has(key)) selected.delete(key);
      for (const input of box.querySelectorAll('input:disabled')) input.checked = false;
      update();
      clear.remove();
    };
  }
  note('The resident chooses their default in chat.');
  menu.onchange = update;
  update();
  return { menu, box, update };
}

function companionFields(parent, defaults, signal, changed) {
  const fields = document.createElement('div');
  fields.className = 'companion';
  fields.innerHTML = `
    <div class="identity"><canvas width="192" height="208" aria-hidden="true"></canvas>
      <div><b></b><small></small></div></div>
    <fieldset><legend>Starting pet</legend><div class="options"></div></fieldset>
    <div class="row"></div>`;
  parent.append(fields);
  const options = fields.querySelector('.options');
  const canvas = fields.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  let pending;
  function preview() {
    pending?.abort();
    const job = pending = new AbortController();
    const entry = catalogueEntry(defaults.pet);
    fields.querySelector('b').textContent = entry.name;
    const note = fields.querySelector('small');
    note.textContent = petProfiles[entry.id].title;
    ctx.clearRect(0,0,192,208);
    cataloguePet(entry, job.signal).then(async files => {
      if (job.signal.aborted) return;
      const image = await createImageBitmap(files[1], 0,0,192,208);
      if (!job.signal.aborted) ctx.drawImage(image, 0,0);
      image.close();
    }).catch(() => {
      if (!job.signal.aborted) note.textContent = 'Check the local artwork before saving.';
    });
  }
  signal.addEventListener('abort', () => pending?.abort(), { once:true });
  for (const entry of launchPets) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'pet';
    input.value = setupPet(entry);
    input.checked = input.value === defaults.pet;
    input.onchange = () => {
      defaults.pet = input.value;
      preview();
      changed();
    };
    label.append(input, entry.name);
    options.append(label);
  }
  const row = fields.querySelector('.row');
  const move = setupSelect(row, 'Movement', 'movement', Object.entries(setupMotions), defaults.movement);
  move.onchange = () => { defaults.movement = move.value; changed(); };
  const size = setupSelect(row, 'Pet size', 'size', [['auto','Auto'], ...Array.from({ length:16 }, (_,i) => {
    const n = i * 5 + 75;
    return [n,n+'%'];
  })], defaults.size ?? 'auto');
  size.onchange = () => { defaults.size = size.value === 'auto' ? null : +size.value; changed(); };
  preview();
}

// The flag survives closing settings in the same session without retaining the change.
const setupUnverified = new WeakSet();

function showSetup(parent, signal, session, close, openManager = false) {
  const host = document.createElement('div');
  parent.append(host);
  const root = host.attachShadow({ mode:'open' });
  root.innerHTML = `<style>
    ${panelStyles}
    ${companionStyles}
    dialog { width:min(92vw,27rem); max-width:100%; max-height:90dvh; padding:0;
      border:1px solid var(--line); border-radius:24px; color:var(--ink); background:var(--paper);
      box-shadow:0 20px 62px #07142740; font:1rem/1.35 system-ui,sans-serif; overflow-wrap:anywhere }
    dialog[open] { display:flex; flex-direction:column }
    header, footer { display:flex; flex:none; align-items:center; gap:10px; padding:14px 20px }
    header { padding-bottom:10px }
    header svg { width:29px; height:29px; color:var(--accent) }
    header button { margin-inline-start:auto; min-width:44px; border:0; font-size:1.3rem; padding:0 }
    main { padding:4px 20px 16px; display:grid; gap:15px; overflow:auto; overscroll-behavior:contain }
    footer { border-top:1px solid var(--line) }
    footer button { flex:1 }
    .primary { background:var(--accent); color:var(--on); border-color:transparent }
    ${manageStyles}
    .accounts { display:grid; gap:8px }
    .account { display:grid; text-align:start; gap:3px; white-space:normal; padding:11px 14px }
    .account:not(:disabled):hover { border-color:var(--accent) }
    .account small { color:var(--secondary); font-weight:450 }
    .account:disabled { opacity:1; background:transparent; color:var(--secondary); cursor:default }
    .account:disabled small { color:var(--warn) }
    .danger { color:var(--warn) }
    .step { color:var(--accent); font-size:.82rem; font-weight:650 }
    .box { display:grid; gap:6px; padding:14px; border-radius:16px; background:var(--tile) }
    .heading { display:grid; gap:5px }
    @media (max-height:460px) { header, footer { padding-block:6px } }
    @media (max-width:355px) { header, main, footer { padding-inline:14px } }
  </style><dialog aria-labelledby="setup-title"><header>${speechPaw}<h2 id="setup-title">Set up Taplin</h2>
    <button aria-label="Close setup">×</button></header><main></main><footer></footer></dialog>`;
  const dialog = root.querySelector('dialog');
  const main = root.querySelector('main');
  const footer = root.querySelector('footer');
  let step, base, dashboard, view, target, assistants, prior, draft, submitted = false;
  let fromManager = openManager, selected, copying;
  const exit = root.querySelector('header button');
  const connection = session().connection;
  const route = () => '/' + dashboard.path + '/' + view.path;
  const who = user => user ? (user.admin ? 'admin-' : '') + residentTag(route(), user.id) : 'admin';
  const standard = () => target && !target.admin;
  const group = () => setupCurrent(base.url, route(), 'admin');
  const audience = () => target ? target.name + ' · ' + target.role : 'All administrators';
  const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
  function add(where, tag, text, cls) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    where.append(el);
    return el;
  }
  function action(where, label, run, cls) {
    const button = add(where, 'button', label, cls);
    button.onclick = e => {
      if (!e.isTrusted || signal.aborted || !button.isConnected || button.disabled) return;
      run();
    };
    return button;
  }
  function page(title, number) {
    step?.abort();
    step = new AbortController();
    dialog.classList.remove('overview');
    root.querySelector('h2').textContent = 'Set up Taplin';
    main.replaceChildren();
    footer.replaceChildren();
    const heading = add(main, 'div', '', 'heading');
    if (number) add(heading,'span','Step ' + number + ' of 3','step');
    const h = add(heading,'h3',title);
    h.tabIndex = -1;
    h.focus({ preventScroll:true });
    main.scrollTop = 0;
  }
  function explain(text) { return add(main, 'p', text); }
  function stop(message) {
    exit.disabled = false;
    page(submitted ? 'Check the saved setup' : 'Setup paused');
    explain(message);
    explain('Reload the dashboard and reopen setup. Check Dashboard resources if the problem continues.');
    action(footer, 'Close', close, 'primary');
  }
  function guard() {
    signal.throwIfAborted();
    return session();
  }
  async function read(type, data = {}) {
    const current = step;
    current.signal.throwIfAborted();
    const result = await guard().callWS({ type, ...data });
    current.signal.throwIfAborted();
    guard();
    return result;
  }
  function load(task) {
    page('Checking Home Assistant…');
    const active = step;
    const timer = setTimeout(() => {
      if (!signal.aborted && step === active) stop(submitted ?
        'The change could not be verified. Check before trying again.' : 'Home Assistant did not respond. No change was sent.');
    }, 15000);
    task(active.signal).catch(() => {
      if (!signal.aborted && step === active) stop(submitted ?
        'The change could not be verified. Check before trying again.' : 'Could not read the setup. Check your connection and administrator access.');
    }).finally(() => clearTimeout(timer));
    active.signal.addEventListener('abort', () => clearTimeout(timer), { once:true });
  }
  // Managed variant of the setup editor. The resource is read-only.
  const resource = () => readSettings(read);
  const dashboards = async () => setupDashboards(await read('lovelace/dashboards/list'))
    .filter(d => d.path !== settingsPath);

  async function save(expected,text,active,validate) {
    active.throwIfAborted();
    settingsRequire(!setupUnverified.has(connection));
    const send = async message => {
      settingsRequire(!marketplaceSetupIssue());
      if (marketplaceBranch()) {
        const issue = await marketplaceBytes(new URL(import.meta.url),active);
        active.throwIfAborted();
        if (issue) throw new Error(issue);
        const item = registeredModule(await readActive('lovelace/resources'),false);
        settingsRequire(item && item.id === expected.id && item.url === expected.resource);
      }
      active.throwIfAborted();
      const context = guard();
      if (!submitted) {
        settingsRequire(!setupUnverified.has(connection));
        submitted = true;
        exit.disabled = true;
        setupUnverified.add(connection);
        main.querySelector('h3').textContent = 'Saving and checking…';
        explain('Keep this window open until Home Assistant confirms the change.');
      }
      return context.callWS(message);
    };
    const readActive = (...args) => {
      active.throwIfAborted();
      return read(...args);
    };
    const result = await saveSettings(readActive,send,expected,text,async () => {
      active.throwIfAborted();
      if (validate) await validate();
    });
    active.throwIfAborted();
    guard();
    setupUnverified.delete(connection);
    exit.disabled = false;
    submitted = false;
    refreshManaged();
    return result;
  }
  const views = async (d = dashboard) => setupViews(await read('lovelace/config',{ url_path:d.path, force:true }));
  const people = async () => setupAccounts(await read('config/auth/list'), view.visible, dashboard.restricted);
  const agents = async () => assistantChoices(await read('assist_pipeline/pipeline/list'), 'all');

  function manage() {
    fromManager = true;
    selected = copying = target = dashboard = view = undefined;
    start(true);
  }

  function selectAssignment(row, copy) {
    selected = row;
    target = row.target;
    if (copy) {
      copying = row;
      dashboard = view = undefined;
      start();
    } else {
      dashboard = row.dashboard;
      view = row.view;
      beginEdit();
    }
  }

  function beginEdit() {
    if (!standard()) return edit();
    load(async active => {
      assistants = await agents();
      active.throwIfAborted();
      edit();
    });
  }

  // Copy starting settings to one new view for the same audience. Resolve
  // the account again for the destination, never transfer its source label.
  async function copyAllowed() {
    const source = copying;
    if (!source) return true;
    if (source.route === route() || setupCurrent(base.url,route(),who(target)) ||
        oppositeAssignment(base.url,route(),target)) return false;
    if (!(await dashboards()).some(d => same(d,source.dashboard)) ||
        !(await views(source.dashboard)).some(v => same(v,source.view))) return false;
    if (!target) return true;
    const users = await read('config/auth/list');
    return [source,{dashboard,view}].every(row =>
      setupAccounts(users,row.view.visible,row.dashboard.restricted).some(u => same(u,target)));
  }

  function start(overview = false) {
    load(async active => {
      const issue = marketplaceSetupIssue() || (marketplaceBranch() &&
        await marketplaceBytes(new URL(import.meta.url),active));
      active.throwIfAborted();
      if (issue) return stop(issue);
      if (setupUnverified.has(connection)) return stop('A previous change was interrupted. Fully reload Home Assistant. Check saved settings before making another change.');
      const item = await resource();
      active.throwIfAborted();
      if (!item || new URL(item.resource, location.origin).href !== import.meta.url) {
        return stop('Use one current local Taplin module with valid rules. No changes made.');
      }
      if (copying && !same(base,item)) return stop('The saved setup changed. Reopen Manage Taplins.');
      base = item;
      if (item.owner && !item.revision) {
        page('Finish interrupted setup');
        settingsTools({item,signal,main,footer,action,add,explain,page,load,start,read,save,guard,stop});
        action(footer,'Close',close);
        return;
      }
      const entries = await dashboards();
      active.throwIfAborted();
      if (overview) {
        const rows = await floatingAssignments(item.url,entries,read,active,guard().id);
        active.throwIfAborted();
        guard();
        page(rows.length ? rows.length + (rows.length === 1 ? ' floating assignment' : ' floating assignments') :
          'No floating pets assigned');
        dialog.classList.add('overview');
        root.querySelector('h2').textContent = 'Manage Taplins';
        assignmentList({rows,main,footer,signal:step.signal,guard,add,action,refresh:manage,
          create:() => start(),select:selectAssignment});
        return;
      }
      if (!entries.length) return stop('No storage dashboards found. Create a dashboard in Home Assistant first.');
      page(copying ? 'Copy to another tab' : 'Where should your pet float?', 1);
      explain(copying ? catalogueEntry(copying.rule.pet).name + ' · ' + audience() + ' · From ' + copying.route :
        'Keep your cards in place. Choose one dashboard and tab, then set who will see the pet.');
      const choices = entries.map(d => [d.path, d.title + '  ·  /' + d.path]);
      const select = setupSelect(main, 'Dashboard', 'dashboard', [['','Choose dashboard'],...choices], dashboard?.path);
      const slot = add(main,'div');
      const hint = explain('For a pet inside a card, use Edit dashboard → Add card → Taplin instead.');
      if (fromManager) action(footer,'Back',manage);
      else action(footer,'Manage Taplins',manage);
      const next = action(footer, 'Continue', copying ? () => load(async active => {
        const allowed = await copyAllowed();
        active.throwIfAborted();
        if (!allowed) return stop('Check both tabs and account access. Copies need a new assignment.');
        beginEdit();
      }) : choose, 'primary');
      if (!copying) settingsTools({item,signal,main,footer,action,add,explain,page,load,start,read,save,guard,stop});
      next.disabled = true;
      let version = 0;
      const current = step;
      select.onchange = async () => {
        const request = ++version;
        dashboard = entries.find(d => d.path === select.value);
        next.disabled = true;
        slot.replaceChildren();
        if (!dashboard) return;
        hint.textContent = 'Checking tabs…';
        try {
          const tabs = await views();
          if (current.signal.aborted || request !== version) return;
          if (!tabs.length) {
            hint.textContent = 'Choose a different dashboard. Taplin needs a Sections, Masonry or single-card Panel tab with a unique path.';
            return;
          }
          const tab = setupSelect(slot, 'View', 'view', tabs.map(v => [v.path, v.title + '  ·  /' + v.path]));
          if (tabs.some(v => v.path === view?.path)) tab.value = view.path;
          tab.onchange = () => {
            view = tabs.find(v => v.path === tab.value);
            const p = new URL(base.url,location.origin).searchParams;
            const count = (residentViews(p).get(route())?.size ?? 0) +
              (residentViews(p,'admin_pet').get(route())?.size ?? 0);
            const summary = floatingViews(p).has(route()) ? 'Administrators on' : 'Administrators off';
            const enrolled = summary + (count ? ' · Individual rules ' + count : '');
            hint.textContent = view.card ? 'This view already has a Taplin card. Choose another view.' :
              enrolled + (dashboard.restricted ? ' · Admin dashboard' : '') + '. Saved pets take priority.';
            next.disabled = view.card;
            if (copying && !view.card) {
              if (setupCurrent(base.url,route(),who(target))) {
                hint.textContent = 'Already assigned here. Choose a different tab or edit the existing pet.';
                next.disabled = true;
              } else if (oppositeAssignment(base.url,route(),target)) {
                hint.textContent = 'An assignment from a previous account role exists here. Check Manage Taplins.';
                next.disabled = true;
              } else if (target && !visibleToAccount(view.visible,target.id)) {
                hint.textContent = 'This tab is hidden from the selected account.';
                next.disabled = true;
              } else if (standard() && dashboard.restricted) {
                hint.textContent = 'This dashboard is for administrators only.';
                next.disabled = true;
              } else hint.textContent = 'Copies the starting settings. Device choices stay on their original tab.';
            }
          };
          tab.onchange();
        } catch {
          if (current === step && request === version) hint.textContent = 'Cannot read this dashboard. Try another one.';
        }
      };
      if (select.value) select.onchange();
    });
  }
  function choose() {
    page('Who will see the pet?', 2);
    explain(dashboard.title + ' / ' + view.title);
    action(main,'Choose an account', accounts, 'primary');
    explain('Give one person or a shared login its own pet on this tab.');
    action(main,'All administrators', () => { target = undefined; edit(); });
    explain('Set a shared starting pet. Individual administrator choices take priority.');
    action(footer,'Back',start);
  }
  function accounts() {
    load(async active => {
      const users = await people();
      active.throwIfAborted();
      page('Choose an account', 2);
      explain('Only accounts that can see this tab are available. Taplin leaves Home Assistant permissions unchanged.');
      if (!users.length) explain('No personal accounts found.');
      const list = add(main,'div','','accounts');
      for (const user of users) {
        const rule = user.id && setupCurrent(base.url, route(), who(user));
        const button = action(list,'', () => {
          target = user;
          beginEdit();
        },'account');
        button.disabled = Boolean(user.reason);
        add(button,'bdi',user.name);
        const info = user.reason || (rule ? catalogueEntry(rule.pet).name :
          user.admin && group() ? 'Uses group pet' : '');
        add(button,'small',user.role + (info ? ' · ' + info : ''));
      }
      action(footer,'Back',choose);
    });
  }
  function edit(keep = false) {
    page('Choose starting settings', 2);
    explain((selected ? dashboard.title + ' / ' : '') + view.title + ' · ' + audience());
    if (copying) explain('Copying from ' + copying.route + '. Check the settings before applying.');
    if (!keep) {
      prior = setupCurrent(base.url,route(),who(target));
      draft = copying ? { ...copying.rule } : prior ? { ...prior } : { pet:'sprout', movement:'wander', size:null, access:'' };
    }
    const review = action(footer,'Review', () => confirm(false), 'primary');
    let valid = true;
    const changed = () => { review.disabled = !valid || same(prior,draft); };
    companionFields(main,draft,step.signal,changed);
    if (standard()) {
      const { menu, box, update } = assistantFields(main, assistants, draft.access, (access, ok) => {
        valid = ok;
        draft.access = access;
        changed();
      });
      // Scroll only the wizard when revealing choices. Never jump back to
      // the start of a long list while the administrator ticks boxes.
      const reveal = () => {
        if (box.hidden) return;
        const top = menu.parentElement.getBoundingClientRect().top;
        main.scrollTop += top - main.getBoundingClientRect().top - 8;
      };
      menu.onfocus = reveal;
      menu.onchange = () => { update(); reveal(); };
      if (keep && !box.hidden) menu.focus({preventScroll:true});
    } else explain('Administrators can choose any eligible assistant in chat.');
    if (prior) action(main,'Remove from this view', () => confirm(true),'danger');
    footer.prepend(action(footer,'Back',copying ? start : selected ? manage : target ? accounts : choose));
    changed();
  }
  function confirm(remove) {
    const next = remove ? undefined : draft;
    const url = setupChange(base.url,route(),who(target),next);
    page(remove ? 'Remove this floating pet?' : 'Review your setup',3);
    const box = add(main,'div','','box');
    add(box,'b',dashboard.title + ' / ' + view.title);
    add(box,'p',route());
    add(box,'b', audience());
    if (copying) add(box,'p','Copied from ' + copying.route);
    function describe(label, rule) {
      add(box,'p',label + (rule ? [catalogueEntry(rule.pet).name,setupMotions[rule.movement],
        rule.size ? rule.size+'%' : 'Auto'].join(' · ') : 'Off'));
      if (!rule) return;
      const access = rule.access;
      const names = !standard() || access === 'all' ? 'All eligible' : !access ? 'Built-in only' :
        access.slice(5).split('.').map(tag => agentLabel(assistants.find(c => assistantTag(c) === tag), assistants)).join(', ');
      add(box,'p','Assistants · ' + names);
    }
    const fallback = target?.admin && group();
    describe('Now · ',prior || fallback);
    describe('After · ',next || fallback);
    if (fallback) explain(remove ? 'Removing this personal rule restores the administrator group pet.' :
      'This choice takes priority over the administrator group pet on this tab.');
    if (!target) explain('Individual administrator rules stay in place.');
    explain(!base.owner ? settingsNotice : 'Updates the hidden Taplin settings dashboard. Paths and coded account or assistant labels may be visible to other clients. No cards or saved choices change.');
    explain(settingsWriter);
    if (target && next?.access) explain('Other agents can use external services or personal data. This list only controls Taplin’s picker.');
    action(footer,'Back', () => edit(true));
    if (!remove && oppositeAssignment(base.url,route(),target)) {
      return explain('Check the existing assignment for this account’s previous role before saving.');
    }
    if (!url) return explain('Taplin could not isolate this change. Check the resource in Home Assistant.');
    try { settingsRules(new URL(url,location.origin).searchParams); }
    catch { return explain('Check the rules or reduce the number of assignments.'); }
    action(footer, remove ? 'Remove' : 'Apply', () => write(base, url, false), 'primary');
  }
  function write(expected, url, undo) {
    submitted = false;
    load(async active => {
      const matches = async () => (await dashboards()).some(d => same(d,dashboard)) && await copyAllowed() &&
        (await views()).some(v => same(v,view)) && (!target ||
          ((await people()).some(u => same(u,target)) && (!standard() || same(await agents(), assistants))));
      const matched = await matches();
      const current = await resource();
      active.throwIfAborted();
      if (!matched || !same(current,expected)) return stop('The dashboard, account, assistants or saved settings changed. Nothing was overwritten.');
      const text = settingsRules(new URL(url,location.origin).searchParams).text;
      const saved = await save(current,text,active,async () => settingsRequire(await matches()));
      page(undo ? 'Previous setup restored' : 'Setup saved');
      explain('Reload each affected dashboard to use the new settings. Saved pets, movement and sizes take priority.');
      explain('Tap the pet to chat. Use the paw for settings. In a card, tap the light at the bottom left.');
      if (!undo) action(footer,'Undo', () => write(saved, base.url, true));
      action(footer,'Done',close,'primary');
    });
  }
  dialog.oncancel = event => { event.preventDefault(); if (!exit.disabled) close(); };
  exit.onclick = close;
  signal.addEventListener('abort', () => { step?.abort(); dialog.close(); host.remove(); }, { once:true });
  dialog.showModal();
  if (openManager) manage();
  else start();
}

// An optional guide on the active launcher. No first-visit flags, automatic
// checks or sign-in prompts. Keep the settings dialog under it for Back.
// For both branch and release installations compare the registration,
// executing build and freshly served bytes without importing a second module.
// After an interrupted install, a cached module can be running under
// another build's address. URL equality with the registry alone is insufficient.
// Core uses the first seven hex digits of the installed commit for a
// default-branch installation. That cache key is not a release version.
// Check the served launcher against the running one before editing or saving.
function marketplaceBranch() {
  return /^\?v=[0-9]+-[0-9a-f]{7}$/.test(new URL(import.meta.url).search);
}

function marketplaceSetupIssue() {
  const url = new URL(import.meta.url);
  if (url.origin !== location.origin || url.pathname !== '/local/community/taplin/taplin.js' ||
      !/^https?:$/.test(url.protocol) || url.hash) {
    return 'Reload Home Assistant. Check that there is only one Taplin resource from Marketplace.';
  }
  const version = /^\?v=[0-9]+-(.+)$/.exec(url.search)?.[1];
  if (version !== marketplaceVersion && !marketplaceBranch()) {
    return 'The registered version differs from this window. Reload, then reinstall Taplin in Marketplace if needed.';
  }
}

async function marketplaceLauncher(admin, signal, stillHere) {
  const item = registeredModule(await admin.read('lovelace/resources'), false);
  if (!stillHere()) return 'Check stopped.';
  const url = new URL(import.meta.url);
  if (!item || new URL(item.url, location.origin).href !== url.href) {
    return 'Reload Home Assistant. Check that there is only one Taplin resource from Marketplace.';
  }
  const issue = marketplaceSetupIssue();
  if (issue) return issue;
  return marketplaceBytes(url, signal);
}

async function marketplaceBytes(url, signal) {
  const response = await fetch(url, {
    mode:'same-origin', credentials:'omit', redirect:'error', referrerPolicy:'no-referrer',
    signal, cache:'no-store'
  });
  const problem = 'The launcher does not match this installation. Reload, then reinstall Taplin in Marketplace if needed.';
  if (response.status !== 200 || response.url !== url.href ||
      !/^(application|text)\/javascript(?:;|$)/i.test(response.headers.get('content-type') || '')) return problem;

  // Limit decoded bytes even for compressed or chunked responses. Keep a BOM
  // if present so that changing the file prefix cannot produce a match.
  const reader = response.body.getReader();
  const bytes = new Uint8Array(1024 * 1024);
  let used = 0;
  for (;;) {
    const {done, value} = await reader.read();
    if (done) break;
    if (used + value.length > bytes.length) {
      await reader.cancel();
      return problem;
    }
    bytes.set(value, used);
    used += value.length;
  }
  const text = new TextDecoder('utf-8', {fatal:true, ignoreBOM:true}).decode(bytes.subarray(0, used));
  const header = "const marketplaceDigest = '" + marketplaceDigest + "';\n";
  if (!text.startsWith(header) || displayTag(text.slice(header.length)) !== marketplaceDigest) return problem;
}

function marketplaceChecks(row, admin, stillHere) {
  // Share the opening check. An interrupted upgrade can change the files
  // without changing the resource, so verify both again after reading artwork.
  let launcher;
  const check = signal => launcher ??= marketplaceLauncher(admin, signal, stillHere);
  const groups = [];
  function group(label, pets) {
    row(label, signal => {
      const task = inspect(pets, signal);
      groups.push(task);
      return task;
    });
  }
  async function inspect(pets, signal) {
    if (await check(signal)) return 'Check the launcher first.';
    for (const pet of pets) {
      if (!stillHere()) return;
      try {
        await catalogueAsset(pet, signal, false, 'no-store');
        if (pet.preview && stillHere()) await catalogueAsset(pet, signal, true, 'no-store');
      } catch {
        return pet.name + ' artwork could not be verified. Check the connection or reinstall Taplin in Marketplace.';
      }
    }
  }
  group('Bubble, Sprout and Ember', launchPets);
  group('Visitors and previews', visitingPets);
  row('Launcher and version', async signal => {
    const problem = await check(signal);
    if (problem) return problem;
    await Promise.allSettled(groups);
    if (!stillHere()) return;
    const changed = await marketplaceBytes(new URL(import.meta.url), signal);
    if (changed || !stillHere()) return changed;
    const latest = registeredModule(await admin.read('lovelace/resources'), false);
    if (!latest || new URL(latest.url, location.origin).href !== import.meta.url) {
      return 'The registration changed during the check. Reload Home Assistant and check again.';
    }
  }, () => marketplaceVersion);
  let assigned = false;
  row('Floating setup', async () => {
    // A new card-only installation has no floating settings yet.
    const item = await admin.settings(stillHere);
    if (item.owner && !item.revision) return 'Setup was interrupted. Finish setup in Set up Taplin.';
    const policy = parseSettings(item.text);
    assigned = Boolean(policy.targets.length || policy.links.length);
  }, () => assigned ? 'Configured' : 'None saved');
}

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
  find('#disclosure').textContent = 'Checks the version, settings, assistants and all pet files. Reads about 28 MB from Home Assistant.';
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
    function row(label, task, summary = () => 'Verified') {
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
        value.textContent = problem || summary();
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
    const deadline = setTimeout(finish, 60000);
    current.signal.addEventListener('abort', () => clearTimeout(deadline), { once:true });
    marketplaceChecks(row, admin, stillHere);
    row('Text assistant listed', async () => {
      const available = assistantChoices(await admin.read('assist_pipeline/pipeline/list'),admin.picker);
      if (!available.some(choice => admin.picker || (admin.pipeline === 'preferred' ? choice.preferred : choice.id === admin.pipeline))) {
        return admin.picker === 'built_in' ? 'No built-in assistant listed. Check Home Assistant’s voice assistant settings.'
          : 'No matching assistant listed for this view. Check the configured pipeline.';
      }
    });
  }
  dialog.showModal();
  title.focus({ preventScroll:true });
}

// A standalone card is an explicit opt-in for everyone who can see that card.
const taplinGrid = Object.freeze({ columns:12, min_columns:5, rows:3, min_rows:3 });
// No discovery outside its parent view and no live launcher in an editor preview.
function cardDefaults(config) {
  const { pet = 'sprout', movement = 'wander', size = null, height = 180 } = config;
  if (!launchPets.some(entry => setupPet(entry) === pet) || !Object.hasOwn(setupMotions, movement) ||
      (size !== null && !setupSize(size)) || !Number.isInteger(height) || height < 120 || height > 480) {
    throw new Error('Check the Taplin pet, movement, size and height.');
  }
  return { pet, movement, size, height };
}

// These are display rules in this card's HA config, never floating assignments.
// Scope each match to the saved view. A copy elsewhere cannot grant an AI.
function cardRules(rules) {
  if (rules === undefined) return {};
  if (!rules || typeof rules !== 'object' || Array.isArray(rules) ||
      Object.entries(rules).some(([key,value]) => !/^[a-f0-9]{64}$/.test(key) || !assistantFilter(value))) {
    throw new Error('Check the resident assistant choices in this card.');
  }
  return { ...rules };
}

function cardPolicy(rules, route, user) {
  if (user.is_admin === true) return { picker:'all' };
  if (user.is_admin === false && user.is_owner === false && /^[a-f0-9]{32}$/.test(user.id)) {
    const access = rules[residentTag(route,user.id)];
    if (access) return { picker:'all', allow:assistantFilter(access) };
  }
  return { picker:'built_in' };
}

async function cardAudience(read) {
  const urlPath = location.pathname.split('/')[1];
  const dashboard = setupDashboards(await read('lovelace/dashboards/list')).find(d => d.path === urlPath);
  if (!dashboard || dashboard.restricted) return;
  const config = await read('lovelace/config',{url_path:urlPath,force:true});
  const matches = config.views.filter((v,i) => [undefined,'sections','masonry'].includes(v?.type) &&
    !v?.panel && matchesViewPath({urlPath,config},i,v?.path ?? String(i),location.pathname,true));
  if (matches.length !== 1) return;
  const view = matches[0];
  const route = '/' + urlPath + '/' + (view.path ?? config.views.indexOf(view));
  const residents = setupAccounts(await read('config/auth/list'),view.visible,false,route)
    .filter(u => !u.admin && u.id).map(({name,label}) => ({name,label}));
  const assistants = residents.length ? assistantChoices(await read('assist_pipeline/pipeline/list'),'all') : [];
  return {route,residents,assistants};
}

// Marketplace only. No dashboard discovery or writes on opening the editor.
// HA's storage APIs are separate operations. Publish the entry last, re-read
// each result, and require a new review after an uncertain response.
const managerPath = 'taplin-manager';
const managerIcon = 'taplin:speech-paw';
const pendingTitle = 'Taplin setup · ';
const managerFormat = 'taplin-sidebar-v1';
const managerBusy = new WeakSet();

function managerDocument(id, ticket) {
  return {
    taplin_sidebar:{ format:managerFormat, id, ticket },
    views:[{title:'Taplin', path:'start', type:'custom:taplin-view', cards:[],
      taplin:{placement:'floating', conversation:'full', assistant_picker:'all', pet_catalogue:true}}]
  };
}

function managerRow(ticket) {
  return {url_path:managerPath, require_admin:true, icon:managerIcon,
    title:ticket ? pendingTitle + ticket : 'Taplin', show_in_sidebar:!ticket};
}

function managerConflict() {
  throw new Error('Sidebar conflict', {cause:'sidebar-conflict'});
}

// Match the entire dashboard and its storage ID. Never adopt a user's view,
// even if its title or URL happens to match. The ticket is a public marker.
async function inspectManager(read, signal, current, afterDelete) {
  let registration;
  const issue = await marketplaceLauncher({ read:async type => {
    const rows = await read(type);
    registration = registeredModule(rows,false);
    return rows;
  }},signal,current);
  settingsRequire(!issue && current());
  const panels = await read('get_panels');
  const rows = await read('lovelace/dashboards/list');
  settingsRequire(Array.isArray(rows) && panels && typeof panels === 'object' && !Array.isArray(panels));
  const matches = rows.filter(row => row?.url_path === managerPath);
  const panel = panels[managerPath];
  const base = {resource:registration.id};
  const sameTitle = row => String(row?.title ?? '').trim().toLowerCase() === 'taplin';
  const taken = rows.some(row => row?.url_path !== managerPath && sameTitle(row)) ||
    Object.entries(panels).some(([path,row]) => path !== managerPath && sameTitle(row));
  if (!matches.length) {
    if (panel || (taken && !afterDelete)) managerConflict();
    return {...base,stage:'absent'};
  }
  const [{id,title,show_in_sidebar:visible}] = matches;
  if (matches.length !== 1 || typeof title !== 'string' || !setupPath(id) ||
      rows.filter(row => row?.id === id).length !== 1) managerConflict();
  let ticket = visible ? undefined : title.slice(pendingTitle.length);
  const valid = value => typeof value === 'string' && /^[a-f0-9]{32}$/.test(value);
  const expected = managerRow(ticket);
  if ((!visible && !valid(ticket)) || !exactSettings(matches[0],{...expected,id,mode:'storage'}) ||
      panel?.component_name !== 'lovelace' || panel.config?.mode !== 'storage' ||
      !Object.entries(expected).every(([key,value]) => panel[key] === value)) managerConflict();
  let doc;
  // A later title collision blocks publication, but the identified hidden
  // dashboard is still removable with a separate confirmation.
  if (!visible && taken) base.blocked = true;
  try {
    doc = await read('lovelace/config',{url_path:managerPath,force:true});
  } catch (error) {
    if (error?.code !== 'config_not_found' || visible) throw error;
    return {...base,stage:'blank',id,ticket};
  }
  if (visible) ticket = doc?.taplin_sidebar?.ticket;
  if (!valid(ticket) || !exactSettings(doc,managerDocument(id,ticket))) managerConflict();
  return {...base,stage:visible ? 'ready' : 'saved',id,ticket};
}

// Do not let a registration switch during a dashboard read pass a write gate.
async function managerState(read, signal, current, afterDelete) {
  const state = await inspectManager(read,signal,current,afterDelete);
  if (marketplaceBranch()) {
    const issue = await marketplaceBytes(new URL(import.meta.url),signal);
    settingsRequire(!issue && current());
  }
  const item = registeredModule(await read('lovelace/resources'),false);
  settingsRequire(item && current() && item.id === state.resource &&
    new URL(item.url,location.origin).href === import.meta.url);
  return state;
}

async function changeManager(review, remove, inspect, send) {
  let state = await inspect();
  settingsRequire(exactSettings(state,review));
  if (remove) {
    settingsRequire(state.stage !== 'absent');
    await send({type:'lovelace/dashboards/delete',dashboard_id:state.id});
    settingsRequire(exactSettings(await inspect(true),{resource:review.resource,stage:'absent'}));
    return;
  }
  settingsRequire(!state.blocked);
  if (state.stage === 'absent') {
    const ticket = Array.from(crypto.getRandomValues(new Uint8Array(16)),b => b.toString(16).padStart(2,'0')).join('');
    const row = managerRow(ticket);
    const created = await send({type:'lovelace/dashboards/create',...row});
    settingsRequire(setupPath(created?.id) && exactSettings(created,{...row,id:created.id,mode:'storage'}));
    state = await inspect();
    settingsRequire(exactSettings(state,{resource:review.resource,stage:'blank',id:created.id,ticket}));
  }
  if (state.stage === 'blank') {
    await send({type:'lovelace/config/save',url_path:managerPath,config:managerDocument(state.id,state.ticket)});
    const saved = await inspect();
    settingsRequire(exactSettings(saved,{...state,stage:'saved'}));
    state = saved;
  }
  settingsRequire(state.stage === 'saved');
  await send({type:'lovelace/dashboards/update',dashboard_id:state.id,title:'Taplin',show_in_sidebar:true});
  settingsRequire(exactSettings(await inspect(),{...state,stage:'ready'}));
}

function sidebarEditor(container, lifetime, active, getHass) {
  const connection = getHass().connection;
  const host = document.createElement('div');
  container.prepend(host);
  host.innerHTML = `<style>
    .sidebar-tools {display:grid;gap:9px;padding:14px;border-radius:16px;background:var(--tile);overflow-wrap:anywhere}
    .sidebar-tools h3 {display:flex;align-items:center;gap:8px}
    .sidebar-tools svg {width:22px;height:22px;color:var(--accent)}
    .sidebar-tools div {display:flex;flex-wrap:wrap;gap:8px}
    .sidebar-tools button {flex:auto;background:var(--paper)}
    .sidebar-tools .primary {background:var(--accent);color:var(--on);border-color:var(--accent)}
    .sidebar-tools .remove-manager {color:var(--warn)}
  </style><div class="sidebar-tools" role="region" aria-label="Taplin sidebar">
    <h3>` + speechPaw + `<span></span></h3><p role="status" tabindex="-1"></p><div></div></div>`;
  const title = host.querySelector('span');
  const note = host.querySelector('p');
  const actions = host.querySelector('.sidebar-tools div');
  let job;
  const live = () => !lifetime.aborted && active() && host.isConnected && !document.hidden;
  function page(heading, text, focus=true) {
    const returnFocus = focus && actions.contains(host.getRootNode().activeElement);
    title.textContent = heading;
    note.textContent = text;
    actions.replaceChildren();
    if (returnFocus) note.focus({preventScroll:true});
  }
  function button(label, run, cls='') {
    const item = document.createElement('button');
    item.type = 'button';
    item.textContent = label;
    item.className = cls;
    item.onclick = event => {
      if (event.isTrusted && live() && actions.contains(item)) run();
    };
    actions.append(item);
  }
  function start(focus=true) {
    job?.abort();
    const present = getHass().panels?.[managerPath];
    page(present ? 'Taplin sidebar' : 'Prefer a floating pet?', present
      ? 'Check setup or remove the manager. Your card and floating assignments stay in place.'
      : 'Set up floating pets from the sidebar. You can close this editor without saving a card.',focus);
    button(present ? 'Manage sidebar entry' : 'Add Taplin to sidebar', () => run(), 'primary');
  }
  function review(state) {
    if (state.blocked) {
      page('Taplin name already in use','Another dashboard or panel now uses this name. Review it in Home Assistant or remove the unfinished manager.');
    } else if (state.stage === 'ready') {
      page('Taplin is in the sidebar','Close this editor and choose Taplin in the sidebar. Removing the entry also deletes the dedicated manager dashboard.');
    } else {
      page(state.stage === 'absent' ? 'Add Taplin to the sidebar?' : 'Finish interrupted setup?',
        'Only administrators see /taplin-manager in the sidebar. Keep this editor open during setup. Return here to remove the dashboard.');
      button(state.stage === 'absent' ? 'Create sidebar entry' : 'Finish setup',() => run(state), 'primary');
    }
    if (state.stage !== 'absent') button('Remove sidebar entry',() => {
      page('Delete the manager dashboard?',
        'This deletes /taplin-manager and its sidebar entry for all administrators. Floating pets, settings, cards and other dashboards stay in place.');
      button('Keep manager',() => review(state));
      button('Delete manager',() => run(state,true),'remove-manager');
    });
    button('Back',start);
  }
  async function run(state,remove=false) {
    if (managerBusy.has(connection)) {
      page('Setup still pending','Wait for the other change to finish. If there is no reply, reload Home Assistant and check the sidebar before retrying.');
      button('Back',start);
      return;
    }
    const controller = job = new AbortController();
    const {signal} = controller;
    let sent = false, locked = false, writing = false;
    const current = () => !signal.aborted && live() && job === controller;
    const running = hass => hass?.config?.state === 'RUNNING' &&
      hass.config.recovery_mode === false && hass.config.safe_mode === false;
    const guard = () => {
      settingsRequire(current());
      const hass = getHass();
      settingsRequire(!marketplaceSetupIssue() && hass.connection === connection &&
        running(hass) && running(document.querySelector('home-assistant')?.hass));
      return hass;
    };
    // HA reads cannot be cancelled on the wire. Detach locally so an
    // unanswered read cannot keep the connection locked after cancellation.
    const read = async (type, data={}) => {
      let cancelRead;
      try {
        const request = guard().callWS({type,...data});
        const cancelled = new Promise((_,reject) => {
          cancelRead = () => reject(signal.reason);
          if (signal.aborted) cancelRead();
          else signal.addEventListener('abort',cancelRead,{once:true});
        });
        const result = await Promise.race([request,cancelled]);
        guard();
        return result;
      } finally {
        if (cancelRead) signal.removeEventListener('abort',cancelRead);
      }
    };
    const inspect = (afterDelete=false) => managerState(read,signal,current,afterDelete);
    const send = async message => {
      const hass = guard();
      sent = true;
      writing = true;
      try {
        const result = await hass.callWS(message);
        guard();
        return result;
      } finally { writing = false; }
    };
    const stop = conflict => {
      // A backgrounded editor cannot authorise new work, but its deadline
      // must still cancel an unanswered read and release the connection.
      if (signal.aborted || job !== controller) return;
      controller.abort();
      if (lifetime.aborted || !host.isConnected) return;
      if (writing) {
        page('Setup still pending','Home Assistant has not replied to a change. Reload Home Assistant and check the sidebar before retrying.');
        return;
      }
      if (sent) page('Check the sidebar','Home Assistant may have completed part of the change. Check again before deciding what to do.');
      else if (conflict) page('Dashboard already in use','An existing or edited dashboard needs review in Home Assistant. Taplin left it unchanged.');
      else page('Could not verify setup','Check the connection and installed Taplin version, then try again. No change was sent.');
      button('Check again',() => run());
      button('Back',start);
    };
    page(!state ? 'Checking the sidebar…' : remove ? 'Removing the manager…' : 'Setting up Taplin…',
      state ? 'Keep this editor open.' : 'Checking the installed module and dashboard.');
    if (!state) button('Stop checking',start);
    const timer = setTimeout(() => stop(false),20000);
    const cancel = () => controller.abort();
    lifetime.addEventListener('abort',cancel,{once:true});
    try {
      guard();
      if (!state) {
        const result = await inspect();
        if (current()) review(result);
        return;
      }
      managerBusy.add(connection);
      locked = true;
      await changeManager(state,remove,inspect,send);
      guard();
      if (remove) page('Sidebar entry removed','Your floating pets and saved cards are unchanged. Save any card edits you want to keep.');
      else page('Taplin is ready','Only here for the sidebar? Choose Cancel, then Done. Save any card edits you want to keep. Open Taplin → Start setup in the sidebar.');
      button('Back',start);
    } catch (error) { stop(error?.cause === 'sidebar-conflict'); }
    finally {
      clearTimeout(timer);
      lifetime.removeEventListener('abort',cancel);
      if (locked) managerBusy.delete(connection);
    }
  }
  start(false);
}

class TaplinCardEditor extends HTMLElement {
  #root = this.attachShadow({ mode:'open' });
  #config;
  #preview;
  #hass;
  #admin;
  #watch;
  #session() {
    const {user,connection,connected} = this.#hass ?? {};
    if (!this.isConnected || document.hidden || !connection || connected !== true ||
        user?.is_admin !== true || user.is_active === false || !validSelection(user.id)) return;
    const session = {id:user.id,owner:user.is_owner,connection,path:location.pathname,
      app:document.querySelector('home-assistant')};
    if (currentSettingsAdmin(session)) return session;
  }
  #current() {
    const a = this.#admin, b = this.#session();
    return a && b && a.app === b.app && a.id === b.id && a.owner === b.owner &&
      a.path === b.path && a.connection === b.connection;
  }
  #syncAdmin() {
    if (this.isConnected && this.#config && (this.#admin ? !this.#current() : this.#session())) this.#render();
  }
  set hass(value) {
    this.#hass = value;
    this.#syncAdmin();
    this.style.setProperty('--taplin-scheme', value?.themes?.darkMode ? 'dark' : 'light');
  }
  connectedCallback() {
    if (this.#config) this.#render();
    // Home Assistant can replace its root session before updating an open editor.
    // Only compare local identities. Never poll the server for a roster.
    this.#watch = setInterval(() => this.#syncAdmin(),300);
  }
  disconnectedCallback() {
    clearInterval(this.#watch);
    this.#preview?.abort();
    this.#admin = this.#hass = undefined;
    this.#root.replaceChildren();
  }
  setConfig(config) {
    try {
      cardDefaults(config);
      const rules = cardRules(config.resident_assistants);
      if (JSON.stringify(config) === JSON.stringify(this.#config)) return;
      this.#config = { ...config };
      if (config.resident_assistants) this.#config.resident_assistants = rules;
    } catch (error) {
      this.#preview?.abort();
      this.#admin = this.#config = undefined;
      this.#root.replaceChildren();
      throw error;
    }
    if (this.isConnected) this.#render();
  }
  #residentEditor(changed, signal) {
    this.#admin = this.#session();
    if (!this.#admin) return;
    const button = this.#root.querySelector('.load');
    const panel = this.#root.querySelector('.residents');
    const status = this.#root.querySelector('[role=status]');
    const reset = this.#root.querySelector('.reset');
    const confirm = this.#root.querySelector('.confirm');
    button.hidden = false;
    const current = () => !signal.aborted && this.#current();
    const refresh = () => this.#syncAdmin();
    for (const event of ['location-changed','popstate']) window.addEventListener(event,refresh,{signal});
    document.addEventListener('visibilitychange',refresh,{signal});
    let attempt = 0;
    const count = () => Object.keys(this.#config.resident_assistants ?? {}).length;
    reset.hidden = !count();
    const save = rules => {
      if (Object.keys(rules).length) this.#config.resident_assistants = rules;
      else delete this.#config.resident_assistants;
      reset.hidden = !count();
      changed();
      status.textContent = 'Applied to the editor. Save the card to keep your changes.';
    };
    // A lost or disabled account must remain revocable even when lookups fail.
    reset.onclick = event => {
      if (!event.isTrusted || reset.disabled || !current()) return;
      button.disabled = reset.disabled = true;
      confirm.hidden = false;
      panel.hidden = true;
      confirm.querySelector('button').focus({preventScroll:true});
    };
    confirm.onclick = event => {
      if (!event.isTrusted || !current() || confirm.hidden || event.target.tagName !== 'BUTTON') return;
      confirm.hidden = true;
      panel.hidden = button.disabled = reset.disabled = false;
      if (event.target.className === 'remove') {
        attempt++;
        panel.replaceChildren();
        save({});
      }
      button.focus({preventScroll:true});
    };
    button.onclick = async event => {
      if (!event.isTrusted || button.disabled || !current()) return;
      const id = ++attempt;
      const active = () => id === attempt && current();
      const read = async (type, data = {}) => {
        if (!active()) throw new Error('Editor changed');
        const result = await this.#hass.callWS({ type, ...data });
        if (!active()) throw new Error('Editor changed');
        return result;
      };
      button.disabled = reset.disabled = true;
      panel.replaceChildren();
      status.textContent = 'Checking this tab and its residents…';
      const fail = () => {
        if (!active()) return;
        attempt++;
        button.disabled = reset.disabled = false;
        status.textContent = 'Could not check this tab. Save the view first, then try again.';
      };
      const timer = setTimeout(fail,15000);
      signal.addEventListener('abort',() => clearTimeout(timer),{once:true});
      try {
        const options = await cardAudience(read);
        if (!active()) return;
        if (!options) return fail();
        const {route, residents, assistants} = options;
        if (!residents.length) {
          status.textContent = 'No eligible residents on this shared tab.';
          return;
        }
        const unlisted = count() - residents.filter(u => this.#config.resident_assistants?.[u.label]).length;
        if (unlisted) {
          const note = document.createElement('p');
          note.textContent = unlisted + ' saved choices do not match this tab or its residents. Reset all to remove them.';
          panel.append(note);
        }
        const person = setupSelect(panel,'Resident on ' + route,'resident',
          [['','Choose a resident'], ...residents.map(u => [u.label,u.name])],'');
        const fields = document.createElement('div');
        fields.className = 'residents';
        panel.append(fields);
        const hint = 'Changes apply to this card only. Save the card to finish.';
        status.textContent = hint;
        const lock = pending => { person.disabled = button.disabled = reset.disabled = pending; };
        const finish = () => {
          fields.replaceChildren();
          lock(false);
          person.value = '';
          person.focus({preventScroll:true});
        };
        person.onchange = () => {
          const key = person.value;
          if (!active() || person.disabled) return;
          fields.replaceChildren();
          if (!key || !residents.some(u => u.label === key)) return;
          const prior = this.#config.resident_assistants?.[key] ?? '';
          const apply = document.createElement('button');
          const discard = document.createElement('button');
          apply.type = discard.type = 'button';
          apply.textContent = 'Apply to card';
          discard.textContent = 'Discard changes';
          discard.onclick = () => { finish(); status.textContent = hint; };
          assistantFields(fields,assistants,prior,(access,valid) => {
            const pending = access !== prior;
            lock(pending);
            status.textContent = pending ? 'Apply these choices before saving the card, or discard them.' : hint;
            discard.hidden = !pending;
            apply.disabled = !valid || !pending;
            apply.onclick = e => {
              if (!e.isTrusted || !active() || !apply.isConnected || person.value !== key || apply.disabled || !valid) return;
              const rules = cardRules(this.#config.resident_assistants);
              if (access) rules[key] = access;
              else delete rules[key];
              finish();
              save(rules);
            };
          });
          fields.append(apply,discard);
        };
        person.focus({preventScroll:true});
      } catch { fail(); }
      finally {
        clearTimeout(timer);
        if (active()) button.disabled = reset.disabled = false;
      }
    };
  }
  #render() {
    this.#preview?.abort();
    this.#preview = new AbortController();
    const defaults = cardDefaults(this.#config);
    // HA owns grid sizing. Reading only this editor's enclosing section signal
    // avoids guessing from viewport width or a stale grid_options field.
    const host = this.getRootNode().host;
    const section = host?.localName === 'hui-card-element-editor' && Boolean(host.sectionConfig);
    const changed = () => {
      const config = { ...this.#config, ...defaults };
      if (!config.size) delete config.size;
      if (section && !Object.hasOwn(this.#config,'height')) delete config.height;
      this.#config = config;
      this.dispatchEvent(new CustomEvent('config-changed', { detail:{ config:{ ...config } }, bubbles:true, composed:true }));
    };
    this.#root.innerHTML = `<style>${panelStyles.replaceAll(':host > dialog',':host')}
      ${companionStyles}
      :host { display:grid; gap:14px; font:1rem/1.4 system-ui,sans-serif; color:var(--ink); background:var(--paper); border-radius:16px; padding:14px }
      .residents { display:grid; gap:10px; overflow-wrap:anywhere }
      .residents:empty, [role=status]:empty { display:none }
      input[type=range] { width:100%; accent-color:var(--accent); margin:0; height:44px }
    </style><h2>Taplin card</h2><section></section>
      <div class="grid-size" hidden><h3>Card size</h3><p></p></div>
      <label>Masonry height <output></output><input aria-label="Masonry height" type="range" min="120" max="480"></label>
      <p>Saved choices take priority. Tap the lower-left light for settings. Administrators can choose any eligible assistant. Residents start with built-in Assist.</p>
      <button type="button" class="load" hidden>Resident assistants</button>
      <p role="status"></p><div class="residents"></div>
      <button type="button" class="reset" hidden>Reset resident assistants</button>
      <div class="confirm" hidden>
        <p>Return all residents on this card to built-in Assist? This also removes choices for unavailable residents and other tabs. Save the card to finish.</p>
        <button type="button">Cancel</button> <button type="button" class="remove">Reset all</button>
      </div>`;
    this.#residentEditor(changed,this.#preview.signal);
    if (this.#admin) sidebarEditor(this.#root,this.#preview.signal,() => this.#current(),() => this.#hass);
    companionFields(this.#root.querySelector('section'), defaults, this.#preview.signal, changed);
    const slider = this.#root.querySelector('input[type=range]');
    if (section) {
      slider.parentElement.hidden = true;
      const hint = this.#root.querySelector('.grid-size');
      hint.hidden = false;
      const grid = this.#config.grid_options;
      const columns = grid?.columns ?? taplinGrid.columns;
      const rows = grid?.rows ?? taplinGrid.rows;
      hint.querySelector('p').textContent = 'Use Layout to resize the card. ' +
        (columns === 'full' ? 'Full width' : columns + ' columns') + ' · ' +
        (rows === 'auto' ? 'Automatic height' : rows + ' rows');
      return;
    }
    slider.value = String(defaults.height);
    const update = () => {
      const text = slider.value + ' px';
      this.#root.querySelector('output').value = text;
      slider.setAttribute('aria-valuetext', text);
    };
    update();
    slider.oninput = update;
    slider.onchange = () => { defaults.height = slider.valueAsNumber; changed(); };
  }
}

class TaplinCard extends HTMLElement {
  #defaults;
  #rules;
  #view;
  #hass;
  #timer;
  #route;
  #rebind = false;
  #paused = false;
  #editing = false;
  #root = this.attachShadow({ mode:'open' });
  static getConfigElement() { return document.createElement('taplin-card-editor'); }
  static getStubConfig() { return cardDefaults({}); }
  getCardSize() { return Math.ceil((this.#defaults?.height ?? 180) / 50); }
  getGridOptions() { return { ...taplinGrid }; }
  set preview(value) { this.#paused = value !== false; this.#sync(); }
  set editMode(value) { this.#editing = value !== false; this.#sync(); }
  setConfig(config) {
    this.#clear();
    this.#defaults = undefined;
    this.#rules = cardRules(config.resident_assistants);
    this.#defaults = cardDefaults(config);
    this.#root.innerHTML = `<style>:host { display:block; height:100%; min-height:120px }
      .stage { height:100%; min-height:120px }
      p { display:grid; place-content:center; margin:0; text-align:center; box-sizing:border-box;
        border:1px solid var(--divider-color,GrayText); border-radius:20px; height:100%; padding:12px }
      p[hidden] { display:none }</style><div class="stage"><p></p></div>`;
    this.style.setProperty('--taplin-height',this.#defaults.height+'px');
    this.#sync();
  }
  set hass(value) { this.#rebind = false; this.#hass = value; this.#sync(); }
  connectedCallback() {
    // Save → Done can reinsert the same hui-card without calling our setter.
    // Read a fresh host binding only when the wrapper and running app agree.
    const wrapper = this.parentElement;
    if (this.#rebind && wrapper?.localName === 'hui-card') {
      const current = wrapper.hass;
      if (current && current === document.querySelector('home-assistant')?.hass) this.#hass = current;
    }
    this.#rebind = false;
    this.#sync();
    this.#timer = setInterval(() => this.#sync(), 500);
  }
  disconnectedCallback() {
    clearInterval(this.#timer);
    this.#clear();
    this.#rebind = Boolean(this.#hass);
    this.#hass = undefined;
  }
  #clear() { this.#view?.remove(); this.#view = undefined; }
  #host() {
    if (!this.getClientRects().length || this.checkVisibility?.({ visibilityProperty:true, opacityProperty:true }) === false ||
        getComputedStyle(this).visibility !== 'visible') return;
    const hass = this.#hass;
    if (this.#editing || this.#paused || !hass?.connected || !hass.user ||
        hass.user.is_active === false || !hass.connection || hass.connection.connected === false) return;
    let view, layout, dashboard;
    for (let node = this; node; node = node.assignedSlot || node.parentElement || node.getRootNode().host) {
      if (node.inert || node.hidden || node.getAttribute('aria-hidden') === 'true') return;
      if (['hui-masonry-view','hui-sections-view'].includes(node.localName)) layout = node;
      if (layout && node.localName === 'hui-view') view = node;
      if (!view || !['hui-view','hui-root','ha-panel-lovelace'].includes(node.localName)) continue;
      if ('hass' in node && (node.hass?.connected !== true || node.hass.connection !== hass.connection ||
          node.hass.user?.id !== hass.user.id || node.hass.user?.is_admin !== hass.user.is_admin ||
          node.hass.user?.is_owner !== hass.user.is_owner || node.hass.user?.is_active === false)) return;
      if (dashboard && 'lovelace' in node && !consistentView(dashboard,node.lovelace,view.index)) return;
      dashboard ??= node.lovelace;
      if (node.localName === 'ha-panel-lovelace') break;
    }
    if (!view || view.editMode || view.preview || dashboard?.editMode !== false ||
        !Number.isInteger(view.index) || !setupPath(dashboard.urlPath)) return;
    if (dashboard.current_view === undefined) {
      const root = view.getRootNode();
      if (root.host?.localName !== 'hui-root' || root.host.lovelace !== dashboard ||
          root.querySelectorAll('hui-view').length !== 1) return;
    } else if (view.index !== dashboard.current_view) return;
    const active = dashboard.config?.views?.[view.index];
    const path = active?.path ?? String(view.index);
    if (!active || !setupPath(path) || !matchesRenderer(active,layout) ||
        !nativeRouteAgrees(view.getRootNode().host,dashboard,view.index) ||
        !sameViewAddress(dashboard,view.index,path,location.pathname,true)) return;
    return { dashboard, path };
  }
  #inSection() {
    // Editing and preview deliberately have no live session. Still honour
    // the grid when pausing a card copied from a taller Masonry slot.
    for (let node = this; node; node = node.assignedSlot || node.parentElement || node.getRootNode().host) {
      if (node.localName === 'hui-sections-view') return true;
      if (node.localName === 'hui-view') break;
    }
    return false;
  }
  #sync() {
    if (!this.isConnected || !this.#defaults) return;
    const state = this.#host();
    const stage = this.#root.querySelector('.stage');
    const note = stage.querySelector('p');
    stage.style.height = this.#inSection() ? '100%' : 'var(--taplin-height)';
    if (!state) {
      this.#clear();
      note.hidden = false;
      note.textContent = 'Taplin · ' + catalogueEntry(this.#defaults.pet).name + ' · Paused until the dashboard is active';
      return;
    }
    const { id, is_admin:admin, is_owner:owner } = this.#hass.user;
    const route = '/' + state.dashboard.urlPath + '/' + state.path;
    const identity = JSON.stringify([location.pathname,route,id,admin,owner]);
    if (this.#route !== identity) this.#clear();
    this.#route = identity;
    note.hidden = true;
    if (!this.#view) {
      const view = this.#view = document.createElement('taplin-view');
      const policy = cardPolicy(this.#rules, route, this.#hass.user);
      view.bindCard(context => this.#host()?.path === state.path && context.id === id && context.admin === admin &&
        context.owner === owner && context.connection === this.#hass.connection && id === this.#hass.user.id &&
        admin === this.#hass.user.is_admin && owner === this.#hass.user.is_owner, this.#defaults, policy.allow);
      view.setConfig({ path:state.path, taplin:{ placement:'card', pet_catalogue:true, conversation:'full', assistant_picker:policy.picker } });
      stage.append(view);
    }
    this.#view.lovelace = state.dashboard;
    this.#view.hass = this.#hass;
  }
}

if (customElements.get('taplin-view') === TaplinView && !customElements.get('taplin-card') &&
    !customElements.get('taplin-card-editor')) {
  customElements.define('taplin-card-editor', TaplinCardEditor);
  customElements.define('taplin-card', TaplinCard);
  const cards = window.customCards ??= [];
  if (Array.isArray(cards) && Object.isExtensible(cards) && !cards.some(row => row?.type === 'taplin-card')) {
    cards.push({ type:'taplin-card', name:'Taplin', description:'An animated companion for text Assist. Add the sidebar manager or save a card.', preview:false });
  }
}

// Link-only overlays and explicitly configured floating views are separate opt-ins.
// No dashboard configuration writes, added cards, host style changes or history patch.
// Companion can retain its sign-in flag on the first dashboard after launch.
// Recognise only the single flag alongside a host bridge. Never call the bridge
// or use it for access. The live HA session and configured rule still decide.
function companionEntryAddress() {
  // location.hash alone cannot distinguish a bare trailing #.
  if (location.search !== '?external_auth=1' || location.href.includes('#')) return false;
  try {
    return typeof window.webkit?.messageHandlers?.getExternalAuth?.postMessage === 'function' ||
      typeof window.externalApp?.getExternalAuth === 'function' ||
      typeof window.externalAppV2?.postMessage === 'function';
  } catch { return false; }
}

// Permission and preference keys always refer to a canonical dashboard and
// tab. Never copy a rule to another dashboard or infer identity from a title.
function sameViewAddress(dashboard, index, path, address = location.pathname, card = false) {
  return (dashboard?.current_view === undefined || dashboard.current_view === index) &&
    matchesViewPath(dashboard, index, path, address, card);
}

function matchesViewPath(dashboard, index, path, address, card = false) {
  const views = dashboard?.config?.views;
  if (!setupPath(dashboard?.urlPath) || !setupPath(path) || !Array.isArray(views) ||
      !Number.isInteger(index) || index < 0 || !views[index] || views[index].subview) return false;
  const pathOf = (view, i) => view?.path ?? (card && view ? String(i) : undefined);
  if (pathOf(views[index],index) !== path ||
      views.some((view,i) => i !== index && pathOf(view,i) === path)) return false;
  const base = '/' + dashboard.urlPath;
  if (address === base || address === base + '/') return index === 0;
  if (address === base + '/' + path || address === base + '/' + path + '/') return true;
  // A literal path of "1" takes priority over a shortcut to the second tab.
  if (address !== base + '/' + index && address !== base + '/' + index + '/') return false;
  return !views.some((view,i) => i !== index && view?.path === String(index));
}

// Check contradictions even after the cached index catches up or disappears.
function nativeRouteAgrees(host, dashboard, index) {
  if (host?.localName !== 'hui-root') return true;
  if (host._curView !== undefined && host._curView !== index) return false;
  const route = host.route?.path;
  const suffix = location.pathname.slice(('/' + dashboard.urlPath).length);
  return route === undefined || route === suffix ||
    (index === 0 && ['', '/'].includes(suffix) && ['', '/'].includes(route));
}

// A layout swap can park the former renderer next to its replacement.
// A second renderer remains ambiguous until it is explicitly retired.
function liveRenderers(nodes) {
  return Array.from(nodes).filter(node => !(node.hidden && getComputedStyle(node).display === 'none'));
}

// A native shortcut can leave lovelace.current_view on the tab we left.
// Require positive evidence from the same native root on every use, including
// Send. Older hosts without both signals keep the strict mismatch behaviour.
function floatingViewConfirmed(dashboard, view, layout, trial) {
  const root = view.getRootNode();
  const host = root.host;
  const current = dashboard.current_view;
  if (host?.localName !== 'hui-root') return current === view.index;
  if (!nativeRouteAgrees(host,dashboard,view.index)) return false;
  const stale = current !== undefined && current !== view.index;
  if (stale && (trial || !Number.isInteger(current) || current < 0 || !dashboard.config.views[current] ||
      host._curView === undefined || host.route?.path === undefined)) return false;
  if (current !== view.index && host.lovelace !== dashboard) return false;
  if (root.querySelectorAll('hui-view').length !== 1) return false;
  const layouts = [view, view.shadowRoot].filter(Boolean).flatMap(parent =>
    liveRenderers(parent.children).filter(node => /^hui-.*-view$/.test(node.localName)));
  return layouts.length === 1 && layouts[0] === layout;
}

function matchesRenderer(tab, layout) {
  if (!tab || tab.panel || tab.subview) return false;
  if (tab.type === undefined) return ['hui-sections-view','hui-masonry-view'].includes(layout.localName);
  return ['panel','sections','masonry'].includes(tab.type) && layout.localName === 'hui-' + tab.type + '-view';
}

// Consider aliases only inside a dashboard with permanent assignments.
// A trial link, unrelated path or unrecognised query never starts discovery.
function viewAliases(address, group, residents, admins) {
  const match = /^\/([\w-]+)(?:\/([\w-]+))?\/?$/.exec(address);
  if (!match || location.href.includes('#') || (location.search && !companionEntryAddress())) return;
  const prefix = '/' + match[1] + '/';
  const configured = route => group.has(route) || residents.has(route) || admins.has(route);
  if (configured(address)) return;
  if (match[2] && !/^(0|[1-9]\d*)$/.test(match[2])) {
    if (!address.endsWith('/') || !configured(prefix + match[2])) return;
  } else if (![group,residents,admins].some(map => Array.from(map.keys()).some(key => key.startsWith(prefix)))) return;
  return (dashboard, index) => {
    const path = dashboard?.config?.views?.[index]?.path;
    // The floating controller checks the live renderer and index separately.
    if (dashboard?.urlPath !== match[1] || !matchesViewPath(dashboard,index,path,address)) return;
    const route = prefix + path;
    if (configured(route)) return {route, path, pet:group.get(route), residents:residents.get(route), admins:admins.get(route)};
  };
}

// During a dashboard change a cached view can disagree with its enclosing
// root even if both have the same login and tab number.
function consistentView(first, other, index) {
  if (first === other) return true;
  if (!first || !other || first.urlPath !== other.urlPath || first.editMode !== other.editMode) return false;
  const left = first.config?.views?.[index], right = other.config?.views?.[index];
  return !!left && !!right && left.path === right.path && left.type === right.type &&
    (right.type !== 'panel' || (nativePanel(right) && !containsTaplinCard(right.cards))) &&
    !!left.subview === !!right.subview && !!left.panel === !!right.panel &&
    (other.current_view === undefined || other.current_view === index) &&
    sameViewAddress(other,index,right.path ?? String(index),location.pathname,true);
}

// A retained dashboard can lag behind the app when switching accounts.
let observedApp = false;
function sameAppSession(context) {
  const app = document.querySelector('home-assistant');
  if (!app) return !observedApp;
  observedApp = true;
  const hass = app.hass;
  return hass?.connected === true && hass.connection === context.connection &&
    hass.connection?.connected !== false && hass.user?.is_active !== false &&
    hass.user?.id === context.id && hass.user.is_admin === context.admin && hass.user.is_owner === context.owner;
}

// Dedicated views do not have the floating controller's host checks.
function dedicatedViewAddress(element, dashboard, base, bound, admin) {
  const {path} = bound;
  const sameOptions = tab => {
    if (!taplinViewType(tab?.type)) return false;
    const live = viewOptions(tab);
    return live && Object.keys(live).every(key => live[key] === bound[key]);
  };
  if (dashboard?.urlPath !== undefined && base !== '/' + dashboard.urlPath + '/') return false;
  const exact = location.pathname === base + path;
  const parent = element.closest('hui-view') ?? element.getRootNode().host;
  const view = parent?.localName === 'hui-view' ? parent : undefined;
  const root = view?.getRootNode()?.host;
  if (admin !== true && (dashboard?.config?.taplin_sidebar ||
      (root?.localName === 'hui-root' && root.lovelace?.config?.taplin_sidebar))) return false;
  // A legacy renderer may supply only editMode. Limit it to an exact
  // address, and still enforce the current root's policy when available.
  if (!dashboard?.config?.views) {
    if (!exact) return false;
    if (root?.localName !== 'hui-root' || !root.lovelace?.config?.views) return true;
    dashboard = root.lovelace;
    if (dashboard.editMode !== false || base !== '/' + dashboard.urlPath + '/') return false;
  }
  if (!Array.isArray(dashboard.config.views)) return false;
  if (dashboard.current_view === undefined && !view) {
    const matches = dashboard.config.views.filter(tab => tab?.path === path);
    return exact && matches.length === 1 && sameOptions(matches[0]);
  }
  if (dashboard.current_view === undefined) {
    const root = view?.getRootNode();
    if (root?.host?.localName !== 'hui-root' || root.host.lovelace !== dashboard ||
        root.querySelectorAll('hui-view').length !== 1) return false;
  }
  const index = view ? view.index : dashboard.current_view;
  if (root?.localName === 'hui-root' && (!nativeRouteAgrees(root,dashboard,index) ||
      !consistentView(dashboard,root.lovelace,index) ||
      !sameOptions(root.lovelace.config?.views?.[index]))) return false;
  const tab = dashboard.config.views[index];
  if (dashboard.current_view !== undefined && dashboard.current_view !== index) return false;
  if (tab?.path !== path || !sameOptions(tab)) return false;
  if (exact) return dashboard.config.views.filter(v => v?.path === path).length === 1;
  return sameViewAddress(dashboard,index,path);
}

function startOverlay(route, adminPet, residents, link, routeChanged, administrators, aliases, waitForForeground, looks, validSettings) {
  const address = route;
  const configured = adminPet || residents || administrators || aliases;
  let viewPath = /^\/[A-Za-z0-9_-]+\/([A-Za-z0-9_-]+)$/.exec(route)?.[1];
  const trial = () => location.search === '?taplin=1' || location.search === '?tapling=1';
  const selected = () => location.pathname === address && !location.href.includes('#') && (!aliases || !trial()) &&
    (trial() ? link || adminPet : configured && (!location.search || companionEntryAddress()));
  if ((!viewPath && !aliases) || !selected()) {
    if (configured) {
      floatingStatus = location.hash ? 'The address has a fragment. Open the normal dashboard tab.' :
        'The address has extra options. Open the normal dashboard tab.';
    }
    return;
  }

  // This only controls presentation on a view HA already rendered. Never
  // accept an account, role or resident rule from the page URL or storage.
  let admin = { look:looks?.get(route + ':admin'), pet:adminPet, picker:'all' };
  let lastId, lastGroup, lastRule;
  function rule(user) {
    if (!validSelection(user?.id) || user.is_active === false) return;
    const elevated = user.is_admin === true;
    if (!elevated && (user.is_admin !== false || user.is_owner !== false)) return;
    const fallback = elevated && (adminPet || (link && trial())) ? admin : undefined;
    const group = elevated ? administrators : residents;
    // The route gate already checked link eligibility. A trial link never
    // grants a resident access or expands a personal administrator rule.
    if (!group || (!elevated && trial()) || !/^[a-f0-9]{32}$/.test(user.id)) return fallback;
    if (lastId !== user.id || lastGroup !== group) {
      const tag = residentTag(route, user.id);
      const match = group.get(tag);
      lastRule = match && { ...match, look:looks?.get(route + ':' + (elevated ? 'admin-' : '') + tag) };
      lastId = user.id;
      lastGroup = group;
    }
    return lastRule ?? fallback;
  }

  // Follow a browser hit, never enumerate a dashboard's roots or its cards.
  // The native view names and view properties are a version-sensitive boundary.
  // A missing public session or dashboard edit flag leaves the overlay off.
  const renderers = ['hui-sections-view', 'hui-masonry-view', 'hui-panel-view'];
  function locate(x, y, retry = true) {
    let hit = document.elementFromPoint(x, y);
    for (let i = 0; hit && i < 16; i++) {
      if (renderers.includes(hit.localName)) break;
      const root = hit.shadowRoot;
      let child = root?.elementFromPoint?.(x, y);
      // Some embedded browsers stop at the shadow host or slot. Only use
      // the frontmost element, never look through a dialog or side drawer.
      if (!child || child === hit) child = root?.elementsFromPoint?.(x, y)?.[0];
      if (!child || child === hit || child.localName === 'slot') {
        if (hit.localName === 'hui-view') {
          // Accept only a single direct renderer or a single slot with
          // one assigned renderer. Never choose between overlapping tabs.
          let children = liveRenderers((root ?? hit).children);
          if (children.length === 1 && children[0].localName === 'slot') {
            if (child?.localName === 'slot' && child !== children[0]) break;
            children = liveRenderers(children[0].assignedElements());
          }
          const layout = children.length === 1 ? children[0] : null;
          if (layout && renderers.includes(layout.localName)) {
            const r = layout.getBoundingClientRect();
            if (x >= r.left && x < r.right) {
              if (y >= r.top && y < r.bottom) return resolveHost(layout);
              if (retry && y >= r.bottom && r.height > 0) {
                // Start at the document again. Never look through a cover
                // or accept a different view at the new point.
                const found = locate(x, r.top + r.height / 2, false);
                if (found?.layout === layout && found.view === hit) return found;
              }
            }
          }
        }
        break;
      }
      hit = child;
    }
    return resolveHost(hit);
  }

  function resolveHost(hit) {
    let layout, view, source, dashboard, conflict = false;
    for (let node = hit; node; node = node.assignedSlot || node.parentElement || node.getRootNode().host) {
      if (renderers.includes(node.localName)) layout ??= node;
      if (layout && node.localName === 'hui-view') view ??= node;
      if (!view || !['hui-view', 'hui-root', 'ha-panel-lovelace'].includes(node.localName)) continue;
      if ('hass' in node) {
        source ??= node;
        // A cached tab can lag behind its enclosing panel during sign-out.
        // Compare the live session on every check, including synchronous Send.
        const a = source.hass, b = node.hass;
        if (b?.connected !== true || b.user?.is_active === false || !a?.user || !b.user ||
            a.connection !== b.connection || a.user.id !== b.user.id ||
            a.user.is_admin !== b.user.is_admin || a.user.is_owner !== b.user.is_owner) conflict = true;
      }
      if ('lovelace' in node) {
        if (dashboard && !consistentView(dashboard.lovelace,node.lovelace,view.index)) conflict = true;
        dashboard ??= node;
      }
      if (node.localName === 'ha-panel-lovelace') break;
    }
    // A direct hit on a slotted card can skip the view's shadow root.
    // Apply the same single-renderer rule during discovery and rechecks.
    if (layout?.assignedSlot && liveRenderers(layout.assignedSlot.assignedElements()).length !== 1) return;
    if (source && dashboard) return { layout, view, source, dashboard, conflict };
  }

  const lifetime = new AbortController();
  const { signal } = lifetime;
  let host, overlay, timer, header, binding, missingSince, alternate = false;
  const headerResize = new ResizeObserver(check);

  // Companion can put the phone's safe area inside the fixed header while
  // --header-height and the scrolling view still report just the toolbar.
  // Read only this view's own Lovelace header. Never use a card's heading.
  function toolbarBottom(view) {
    const root = view.getRootNode();
    const bar = root.host?.localName === 'hui-root'
      ? root.querySelector('.header') ?? root.querySelector('.toolbar') : null;
    if (bar !== header) {
      headerResize.disconnect();
      header = bar;
      if (header) headerResize.observe(header, { box: 'border-box' });
    }
    const rect = header?.getBoundingClientRect();
    // A collapsing toolbar can be partly above the viewport. Its nominal
    // height says nothing about the space it currently occupies.
    return rect?.height && rect.width && getComputedStyle(header).visibility === 'visible'
      ? Math.max(0, Math.ceil(rect.bottom)) : 0;
  }

  // Probe only the proposed footprint in this view. Follow open roots at
  // that point, without reading labels, account data or other card content.
  function controlEdge(view, x, y, across = false) {
    let el = view;
    // Start in the verified renderer's own tree. A slotted renderer and
    // its controls can belong to the outer tree rather than the slot.
    let root = host.layout.getRootNode();
    for (let depth = 0; root && depth < 16; depth++) {
      const belongs = n => n.getRootNode() === root &&
        (depth || root === view.shadowRoot || n === host.layout || host.layout.contains(n));
      const front = root.elementFromPoint?.(x,y);
      const next = front && belongs(front) ? front : root.elementsFromPoint?.(x,y).find(belongs);
      if (!next || next === el) break;
      el = next;
      root = next.shadowRoot;
    }
    for (; el && el !== view; el = el.assignedSlot || el.parentElement || el.getRootNode().host) {
      const marked = el.hasAttribute('data-taplin-protect');
      if (!marked && el.tabIndex < 0 && !el.matches(
        'button,a[href],input,select,textarea,label,summary,[contenteditable=true],ha-switch,ha-icon-button,' +
        '[role=button],[role=switch],[role=link],[role=slider],[role=checkbox],[role=tab],[role=radio]')) continue;
      const rect = el.getBoundingClientRect();
      // A whole clickable dashboard tile can fill the screen. Protect its
      // controls and allow hosts to reserve larger areas explicitly.
      if (rect.width && rect.height && (marked || rect.height <= 112 || rect.width <= 112)) return across ? rect.right : rect.bottom;
    }
    return 0;
  }

  function positionOverlay(view) {
    const rect = view.getBoundingClientRect();
    const vp = window.visualViewport;
    const style = getComputedStyle(view);
    const documentStyle = getComputedStyle(document.documentElement);
    const safe = edge => {
      const pixels = source => {
        const value = source.getPropertyValue('--safe-area-inset-' + edge).trim();
        return /^\d+(\.\d+)?px$/.test(value) ? parseFloat(value) : 0;
      };
      return Math.max(pixels(style), pixels(documentStyle));
    };
    const left = vp?.offsetLeft ?? 0, top = vp?.offsetTop ?? 0;
    const right = innerWidth - left - (vp?.width ?? innerWidth);
    const bottom = innerHeight - top - (vp?.height ?? innerHeight);
    const inset = (edge, value, gap = 0) =>
      'max(' + Math.ceil(Math.max(value, safe(edge) - gap)) + 'px, calc(env(safe-area-inset-' +
      edge + ', 0px) - ' + gap + 'px))';
    // The launcher and paw each have their own 12px horizontal margin.
    // Count an inset once, whether reported by the OS, theme or toolbar.
    overlay.style.top = inset('top', Math.max(top, rect.top, toolbarBottom(view)));
    overlay.style.left = inset('left', Math.max(left, rect.left), 12);
    overlay.style.right = inset('right', Math.max(right, innerWidth - rect.right), 12);
    overlay.style.bottom = Math.max(0, Math.ceil(bottom)) + 'px';
    overlay.style.setProperty('--taplin-bottom', Math.max(0, safe('bottom') - bottom) + 'px');
    return overlay.clientWidth >= 144 && overlay.clientHeight >= 168 && view.getClientRects().length > 0;
  }

  // A retained renderer may still be connected after HA moves it away from
  // this view. Never pair it with the previous view's authority or listeners.
  function attached() {
    if (!host?.layout.isConnected) return false;
    const now = resolveHost(host.layout);
    return now?.view === host.view && !now.conflict && now.source === host.source && now.dashboard === host.dashboard;
  }
  function ready(report = false) {
    if (!selected() || signal.aborted || !attached()) return false;
    const { layout, view, source, dashboard } = host;
    // HA can update the URL before replacing the previous Sections renderer.
    // Wait for the host to confirm the configured view before loading any default.
    const panel = layout.localName === 'hui-panel-view';
    const tabs = dashboard.lovelace?.config?.views;
    if (aliases) {
      const resolved = aliases(dashboard.lovelace,view.index);
      if (!resolved) {
        if (report) floatingStatus = 'No configured view matches the active dashboard tab.';
        return false;
      }
      if (resolved.route !== route) {
        // The tab order can change while the numeric address stays put.
        // Force a new policy object even if two tabs use the same pet.
        ({route, path:viewPath, pet:adminPet, residents, admins:administrators} = resolved);
        admin = { look:looks?.get(route + ':admin'), pet:adminPet, picker:'all' };
        lastId = lastGroup = lastRule = undefined;
      }
    }
    if (configured || link || panel || tabs?.[view.index]?.type === 'panel' ||
        tabs?.some(tab => tab?.path === viewPath && tab.type === 'panel')) {
      if (report) floatingStatus = 'Home Assistant has not confirmed the active dashboard tab.';
      const hostDashboard = dashboard.lovelace;
      if (hostDashboard?.urlPath !== route.split('/')[1] || !Number.isInteger(view.index) || view.index < 0 ||
          hostDashboard.config?.views?.[view.index]?.path !== viewPath) return false;
      const tab = hostDashboard.config.views[view.index];
      if (!matchesRenderer(tab,layout) || tabs.filter(v => v?.path === viewPath).length !== 1) return false;
      if (panel && (!nativePanel(tab) || containsTaplinCard(tab.cards))) return false;
      if (!floatingViewConfirmed(hostDashboard,view,layout,trial())) return false;
    }
    if (report) floatingStatus = 'The view is hidden, in preview or being edited.';
    const visible = !document.hidden && dashboard.lovelace?.editMode === false && !view.editMode && !view.preview &&
      !layout.inert && !layout.hidden && layout.getAttribute('aria-hidden') !== 'true' &&
      !view.inert && !view.hidden && view.getAttribute('aria-hidden') !== 'true' &&
      layout.checkVisibility?.({ visibilityProperty: true }) !== false;
    if (!visible) return false;
    const hass = source.hass;
    if (!sameAppSession({connection:hass?.connection, id:hass?.user?.id,
        admin:hass?.user?.is_admin, owner:hass?.user?.is_owner})) return false;
    if (report) floatingStatus = 'Waiting for the signed-in session or permission for this view.';
    return validSettings(hass) && rule(hass.user);
  }
  function active(context) {
    if (!binding || ready() !== binding.policy) return false;
    const hass = host.source.hass;
    return binding.id === context.id && binding.connection === context.connection &&
      hass.connection === context.connection && hass.user.id === context.id &&
      hass.user.is_admin === context.admin && hass.user.is_owner === context.owner;
  }
  function detach() {
    headerResize.disconnect();
    header = undefined;
    overlay?.remove();
    overlay = host = binding = undefined;
  }
  function stop() {
    lifetime.abort();
    clearTimeout(timer);
    detach();
  }
  let awaitingPolicy = false;
  function suspend(verify = false) {
    if (verify) {
      awaitingPolicy = true;
      overlay?.deferOverlayResume(true);
    }
    clearTimeout(timer);
    // Keep any pending file selection, but don't paint the previous
    // account's controls before the foreground session is confirmed.
    if (overlay) overlay.style.visibility = 'hidden';
  }
  function refresh() {
    // Home Assistant temporarily extends the same URL during dashboard editing.
    // Release the entire binding. Only the original opt-in URL can resume it.
    if (location.pathname === route && ['?taplin=1&edit=1','?tapling=1&edit=1'].includes(location.search) && !location.hash) {
      return detach();
    }
    if (signal.aborted) return;
    if (!selected()) {
      stop();
      routeChanged?.();
      return;
    }
    // Let the launcher suspend its file chooser or pause the open chat.
    // Recheck the session before its visibility listener can restore any controls.
    if (document.hidden) return;
    // A dashboard redraw can retain the native view while removing its
    // floating sibling. Revalidate both before reusing a binding.
    if (host && (!attached() || (overlay && !overlay.isConnected))) detach();
    // A tall header or a narrow floating panel can cover both hits in a
    // column. Alternate sides on a miss without increasing the hit budget.
    if (!host) {
      const x = Math.floor(innerWidth * (alternate ? 0.35 : 0.65));
      host = locate(x, Math.min(136, Math.floor(innerHeight / 2))) ?? locate(x, Math.floor(innerHeight * 0.7));
      alternate = !host && !alternate;
    }
    if (!host) {
      missingSince ??= performance.now();
      floatingStatus = 'The dashboard surface was not found. Close any drawer or pop-up and try again.';
      return;
    }
    missingSince = undefined;
    const { view, source, dashboard } = host;
    floatingStatus = 'Waiting for the dashboard session to reconnect.';
    const policy = ready(true);
    if (!policy) return detach();
    const hass = source.hass;
    // Replace the whole binding even when both users have the same pet.
    // A late decode or reply must never reach the new account.
    if (binding && (binding.id !== hass.user.id || binding.connection !== hass.connection ||
        binding.policy !== policy)) {
      overlay.remove();
      overlay = binding = undefined;
    }
    if (!overlay) {
      overlay = document.createElement('taplin-view');
      binding = { id:hass.user.id, connection:hass.connection, policy };
      overlay.bindOverlay(host.layout, active, policy.pet, policy.allow, policy.look);
      overlay.setConfig({ path: viewPath, taplin: {
        placement: 'floating', conversation: 'full', assistant_picker: policy.picker, pet_catalogue: true
      } });
      document.body.append(overlay);
    }
    // The modal chat handles the keyboard. Resizing its backing surface on
    // every pan also wakes the chat's host ResizeObserver. Keep validating
    // the session and dashboard, and fit the surface again on close.
    if (!overlay.chatOpen && !positionOverlay(view) && !overlay.interacting) {
      floatingStatus = 'The dashboard has too little visible space for the pet.';
      overlay.preview = true;
      return;
    }
    overlay.lovelace = dashboard.lovelace;
    overlay.hass = hass;
    overlay.preview = false;
    if (overlay.style.visibility) {
      overlay.style.removeProperty('visibility');
      overlay.deferOverlayResume(false);
    }
    overlay.fitPaw((x,y) => controlEdge(view,x,y));
    floatingStatus = overlay.overlayStatus;
  }
  function check() {
    if (awaitingPolicy || signal.aborted) return;
    let failed = false;
    try { refresh(); } catch {
      // A host property can throw while its view is being constructed.
      // Drop all authority and retry discovery from scratch at the slow rate.
      detach();
      failed = true;
      floatingStatus = 'Taplin could not read the dashboard. It will retry when the view is open.';
    }
    // A refresh, reconnect or covering drawer can hide the native renderer
    // past the initial search. Back off without abandoning this opted-in URL.
    // Events wake the same check immediately. Never queue a second timer.
    clearTimeout(timer);
    if (signal.aborted) return;
    // A resize or discovery timer can be the only indication of a hidden
    // WebView. Hand off before stopping the last active route check.
    if (document.hidden) return waitForForeground?.();
    const slow = missingSince !== undefined && performance.now() - missingSince >= 15000;
    timer = setTimeout(check, failed || slow ? 2000 : 200);
  }
  // A synchronous session guard also runs before every assistant or preference
  // operation. The timer handles silent edits, SPA transitions and sidebar changes.
  // Permanent views have one document-level navigation controller below.
  if (!routeChanged) {
    window.addEventListener('pagehide', stop, { signal });
    document.addEventListener('visibilitychange', check, { signal });
    window.addEventListener('popstate', check, { signal });
    window.addEventListener('hashchange', check, { signal });
    window.navigation?.addEventListener('currententrychange', check, { signal });
  }
  window.addEventListener('resize', check, { signal });
  window.visualViewport?.addEventListener('resize', check, { signal });
  window.visualViewport?.addEventListener('scroll', check, { signal });
  check();
  return {
    stop, check, suspend,
    get resolvedRoute() { return aliases && binding ? route : undefined; },
    resume() { awaitingPolicy = false; check(); }
  };
}

function catalogueEntry(id) {
  // Pet 010 retains its installer and storage identity.
  return launchPets.find(pet => pet.id === (id === 'bubble' ? 'floaty' : id));
}

// A permanent entry maps one exact native path to a bundled pet ID. Reject
// malformed or duplicated entries as a group. Never use route text as a file.
function floatingViews(params) {
  const result = new Map();
  const values = params.getAll('float');
  if (values.length !== 1) return result;
  for (const spec of values[0].split(',')) {
    const match = /^(\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+):([a-z]+)$/.exec(spec);
    const entry = match && catalogueEntry(match[2]);
    if (!entry || result.has(match[1])) return new Map();
    result.set(match[1], entry);
  }
  return result;
}

function residentTag(route, id) {
  return displayTag('tapling:v1:' + route + ':' + id);
}

// SHA-256 of a short UTF-8 label. Local HTTP dashboards have no SubtleCrypto.
// Used only for matching display preferences, never for authentication.
// Cross-checked against independent SHA-256 in the installer and browser tests.
function displayTag(text) {
  const label = new TextEncoder().encode(text);
  const words = new Uint32Array(Math.ceil((label.length + 9) / 64) * 16);
  for (let i = 0; i < label.length; i++) {
    words[i >> 2] |= label[i] << (24 - i % 4 * 8);
  }
  words[label.length >> 2] |= 128 << (24 - label.length % 4 * 8);
  words[words.length - 1] = label.length * 8;
  const state = new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,
    0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);
  const constants = [
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
  ];
  const rotate = (x, n) => x >>> n | x << (32 - n);
  const w = new Uint32Array(64);
  for (let offset = 0; offset < words.length; offset += 16) {
    w.set(words.subarray(offset, offset + 16));
    for (let i = 16; i < 64; i++) {
      const x = w[i-15], y = w[i-2];
      w[i] = w[i-16] + (rotate(x,7) ^ rotate(x,18) ^ x>>>3) +
        w[i-7] + (rotate(y,17) ^ rotate(y,19) ^ y>>>10);
    }
    let [a,b,c,d,e,f,g,h] = state;
    for (let i = 0; i < 64; i++) {
      const t = h + (rotate(e,6) ^ rotate(e,11) ^ rotate(e,25)) +
        ((e & f) ^ (~e & g)) + constants[i] + w[i];
      const u = (rotate(a,2) ^ rotate(a,13) ^ rotate(a,22)) + ((a & b) ^ (a & c) ^ (b & c));
      h=g; g=f; f=e; e=(d+t)>>>0; d=c; c=b; b=a; a=(t+u)>>>0;
    }
    [a,b,c,d,e,f,g,h].forEach((x,i) => { state[i] += x; });
  }
  return Array.from(state, x => x.toString(16).padStart(8,'0')).join('');
}

// Compare a view-specific pseudonym, never a display name or raw ID in
// the resource URL. Reject the entire resident list on ambiguity.
function residentViews(params, key = 'resident') {
  const result = new Map();
  const values = params.getAll(key);
  if (values.length !== 1) return result;
  for (const spec of values[0].split(',')) {
    const match = /^(\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+):([a-f0-9]{64}):([a-z]+)(?::(all|only-[a-f0-9]{64}(?:\.[a-f0-9]{64}){0,15}))?$/.exec(spec);
    const pet = match && catalogueEntry(match[3]);
    if (!pet || (key === 'admin_pet' && match[4])) return new Map();
    const [, route, tag] = match;
    const users = result.get(route) ?? new Map();
    if (users.has(tag)) return new Map();
    const allow = match[4]?.startsWith('only-') ? assistantFilter(match[4]) : undefined;
    if (match[4]?.startsWith('only-') && !allow) return new Map();
    users.set(tag, { pet, picker: key === 'admin_pet' || match[4] ? 'all' : 'built_in', allow });
    result.set(route, users);
  }
  return result;
}

// Managed installation only. Store data separately from the installer-owned URL.
// One fixed storage dashboard, no templates, executable resources or user cards.
const settingsPath = 'taplin-settings';
const settingsTitle = 'Taplin settings';
const settingsKeys = ['float','admin_pet','resident','look','overlay','sidebar'];
const settingsLimit = 16384;
const settingsFormat = 'taplin-settings-v1';
const settingsRoute = /^\/[\w-]+\/[\w-]+$/;
const settingsMatch = (a,b) => JSON.stringify(a) === JSON.stringify(b);
function settingsRequire(ok) {
  if (!ok) throw new Error('Cannot verify Taplin settings');
}

// Use the same parsers as the launcher. Accept only the closed, canonical
// rule language. Never copy a resource address, cache key or arbitrary field.
function settingsRules(params) {
  const fields = [];
  for (const key of settingsKeys) {
    if (!params.has(key)) continue;
    const values = params.getAll(key);
    settingsRequire(values.length === 1 && /^[\w\-/:.,]+$/.test(values[0]));
    fields.push(key + '=' + values[0]);
  }
  const text = fields.join('&');
  settingsRequire(text.length <= settingsLimit);
  const p = new URLSearchParams(text);
  const group = floatingViews(p);
  const admins = residentViews(p,'admin_pet');
  const residents = residentViews(p);
  const looks = setupLooks(p);
  const links = p.get('overlay')?.split(',') ?? [];
  settingsRequire(looks && (!p.has('float') || group.size) && (!p.has('admin_pet') || admins.size) &&
    (!p.has('resident') || residents.size) && (!p.has('sidebar') || p.get('sidebar') === '1') &&
    new Set(links).size === links.length && links.every(path => settingsRoute.test(path)));
  const targets = [];
  for (const route of group.keys()) targets.push([route,'admin']);
  for (const [route,users] of admins) for (const tag of users.keys()) targets.push([route,'admin-' + tag]);
  for (const [route,users] of residents) for (const tag of users.keys()) {
    settingsRequire(!admins.get(route)?.has(tag));
    targets.push([route,tag]);
  }
  const keys = new Set(targets.map(pair => pair.join(':')));
  settingsRequire([...looks.keys()].every(k => keys.has(k)) && targets.length + links.length <= 100 &&
    [...links,...targets.map(([route]) => route)].every(route => route.split('/')[1] !== settingsPath));
  return { text, targets, links, sidebar:p.has('sidebar'), group, admins, residents, looks };
}

function parseSettings(text) {
  settingsRequire(typeof text === 'string' && text.length <= settingsLimit);
  const policy = settingsRules(new URLSearchParams(text));
  settingsRequire(policy.text === text);
  return policy;
}

function settingsBackup(text) {
  parseSettings(text);
  return { format:settingsFormat, rules:text, sha256:displayTag(settingsFormat + '\n' + text) };
}

function settingsDocument(text,revision) {
  settingsRequire(Number.isSafeInteger(revision) && revision > 0);
  return {
    views:[{ title:settingsTitle, path:'settings', cards:[{ type:'markdown',
      content:'Manage floating pets in **Taplin → Set up Taplin**. Leave this dashboard unchanged.' }] }],
    taplin:settingsBackup(text), revision
  };
}

// Compare complete objects independent of HA's serialization key order.
// Never treat an edited dashboard or future schema as ours to overwrite.
function exactSettings(value, model) {
  if (value === model) return true;
  if (!value || !model || typeof value !== 'object' || typeof model !== 'object' ||
      Array.isArray(value) !== Array.isArray(model)) return false;
  const keys = Object.keys(model);
  return Object.keys(value).length === keys.length &&
    keys.every(key => Object.hasOwn(value,key) && exactSettings(value[key],model[key]));
}

async function settingsImport(file) {
  settingsRequire(file.size > 0 && file.size <= settingsLimit + 256);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const raw = new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes);
  const text = JSON.parse(raw)?.rules;
  // Byte-exact format also rejects duplicate keys, extra data and schema drift.
  settingsRequire(JSON.stringify(settingsBackup(text)) === raw);
  return text;
}

function settingsAddress(text) {
  // In-memory adapter for the original wizard. Never register or request this URL.
  return new URL(import.meta.url).pathname + (text ? '?' + text : '');
}

function settingsOwner(rows) {
  const entries = rows.filter(d => d?.url_path === settingsPath);
  if (!entries.length) return null;
  const [d] = entries;
  settingsRequire(entries.length === 1 && d.mode === 'storage' && d.title === settingsTitle &&
    d.require_admin === false && d.show_in_sidebar === false && typeof d.id === 'string' && d.id &&
    rows.filter(other => other?.id === d.id).length === 1);
  return d.id;
}

async function readSettings(read) {
  const item = registeredModule(await read('lovelace/resources'),false);
  settingsRequire(item && new URL(item.url,location.origin).href === import.meta.url);
  const owner = settingsOwner(await read('lovelace/dashboards/list'));
  let text = '', revision = 0;
  if (owner) {
    let doc, missing = false;
    try {
      doc = await read('lovelace/config',{url_path:settingsPath,force:true});
    } catch (error) {
      if (error?.code !== 'config_not_found') throw error;
      missing = true;
    }
    if (!missing) {
      text = doc?.taplin?.rules;
      revision = doc?.revision;
      settingsRequire(exactSettings(doc,settingsDocument(text,revision)));
    }
  }
  // An installer can replace or remove the module while a dashboard read is pending.
  // Check the same ID and exact URL before using even an empty settings result.
  const latest = registeredModule(await read('lovelace/resources'),false);
  settingsRequire(latest && latest.id === item.id && latest.url === item.url);
  return { id:item.id, resource:item.url, owner, revision, url:settingsAddress(text), text };
}

// Recheck before and after every write. The host has no atomic compare-and-set.
// One administrator at a time is necessary even with revision checks.
async function saveSettings(read,send,base,text,validate) {
  const revision = base.revision + 1;
  const config = settingsDocument(text,revision);
  const current = await readSettings(read);
  settingsRequire(settingsMatch(base,current));
  let owner = base.owner;
  if (!owner) {
    const created = await send({ type:'lovelace/dashboards/create',url_path:settingsPath,
      title:settingsTitle,show_in_sidebar:false,require_admin:false });
    owner = settingsOwner([created]);
    settingsRequire(owner);
  }
  if (validate) await validate();
  // An interrupted first write may leave a blank row. Only an explicit
  // recovery action can finish it. Recheck identity and absence of content.
  const expected = {...base,owner};
  settingsRequire(settingsMatch(await readSettings(read),expected));
  await send({type:'lovelace/config/save',url_path:settingsPath,config});
  const saved = await readSettings(read);
  settingsRequire(settingsMatch(saved,{...expected,revision,text,url:settingsAddress(text)}));
  return saved;
}

// Resolve historical labels against the current host. Only an administrator
// explicitly requesting a review may read these accounts and pipeline names.
async function settingsReview(read,text) {
  const { targets,links,sidebar } = parseSettings(text);
  const dashboards = setupDashboards(await read('lovelace/dashboards/list'));
  const loaded = new Map();
  let people, agents, ambiguous;
  const rows = [];
  const address = settingsAddress(text);
  for (const [route,who] of [...targets,...links.map(path => [path,'link'])]) {
    const [,path,tab] = route.split('/');
    const dashboard = dashboards.find(d => d.path === path);
    settingsRequire(dashboard);
    if (!loaded.has(path)) loaded.set(path,setupViews(await read('lovelace/config',{url_path:path,force:true})));
    const view = loaded.get(path).find(v => v.path === tab);
    settingsRequire(view && !view.card);
    const link = who === 'link';
    const rule = !link && setupCurrent(address,route,who);
    let audience = link ? 'Administrators with a trial link' : 'All administrators';
    let access = 'All eligible assistants';
    if (!link && who !== 'admin') {
      people ??= await read('config/auth/list');
      const admin = who.startsWith('admin-');
      const matches = setupAccounts(people,view.visible,dashboard.restricted).filter(user => !user.reason && user.id &&
        user.admin === admin && (admin ? 'admin-' : '') + residentTag(route,user.id) === who);
      settingsRequire(matches.length === 1);
      audience = matches[0].name + ' · ' + matches[0].role;
      if (!admin) {
        if (!rule.access) access = 'Built-in only';
        else if (rule.access.startsWith('only-')) {
          agents ??= assistantChoices(await read('assist_pipeline/pipeline/list'),'all');
          ambiguous ??= ambiguousAssistants(agents);
          access = rule.access.slice(5).split('.').map(tag => {
            const match = agents.filter(choice => assistantTag(choice) === tag);
            // Use the same disambiguation as setup. The exact saved ID,
            // engine and name must still match a single eligible pipeline.
            settingsRequire(match.length === 1);
            settingsRequire(!ambiguous.has(match[0]));
            const label = agentLabel(match[0],agents);
            return label + (match[0].builtIn ? ' (built-in)' : ' (other agent)');
          }).join(', ');
        } else access = 'All eligible assistants, including future additions';
      }
    }
    const pet = link ? 'Trial link' : [catalogueEntry(rule.pet).name,setupMotions[rule.movement],
      rule.size ? rule.size+'%' : 'Auto'].join(' · ');
    rows.push({route,dashboard:dashboard.title,view:view.title,audience,pet,access});
  }
  return {rows,sidebar};
}

function downloadSettings(text) {
  const blob = new Blob([JSON.stringify(settingsBackup(text))],{type:'application/json'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'taplin-settings.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href),30000);
}

const choosingBackup = new WeakSet();
function settingsTools({item,signal,main,footer,action,add,explain,page,load,start,read,save,guard,stop}) {
  const box = add(main,'div','','box');
  add(box,'b','Backup and recovery');
  const hint = add(box,'p');
  const params = new URL(item.resource,location.origin).searchParams;
  const previous = settingsKeys.some(key => params.has(key));
  if (item.revision) {
    const count = parseSettings(item.text).targets.length;
    hint.textContent = (count === 1 ? '1 floating assignment.' : count+' floating assignments.') +
      ' The backup contains dashboard paths and coded permissions. Store it privately. Personal choices stay on each device.';
    action(box,'Download backup',() => {
      try { guard(); } catch { return stop('Administrator session changed.'); }
      downloadSettings(item.text);
    });
    if (previous) add(box,'p','Old rules are still in the module address. This version ignores them. Remove them before returning to an older version.');
    return;
  }
  const interrupted = Boolean(item.owner);
  hint.textContent = interrupted ?
    'An empty Taplin settings dashboard exists. Verify that it belongs to Taplin before finishing setup or restoring a backup.' :
    'No saved settings found. Recover previous assignments before adding a pet.';
  if (interrupted) {
    add(box,'p','Restore your backup first if you have one. Starting empty closes recovery and leaves every floating pet off.');
    action(box,'Review empty setup',() => review(''));
  }
  const source = add(box,'input');
  source.type = 'file';
  source.accept = '.json,application/json';
  source.hidden = true;
  if (previous) {
    try {
      const legacy = settingsRules(params).text;
      action(box,'Review previous settings',() => review(legacy));
    } catch { add(box,'p','The previous address contains invalid settings. Use a verified backup.'); }
  }
  action(box,'Restore from backup',() => {
    try { guard(); } catch { return stop('Administrator session changed.'); }
    choosingBackup.add(signal);
    source.value = '';
    source.click();
  });
  source.oncancel = () => choosingBackup.delete(signal);
  source.onchange = () => {
    const file = source.files?.[0];
    const resume = () => {
      if (document.hidden) return;
      document.removeEventListener('visibilitychange',resume);
      choosingBackup.delete(signal);
      if (!file || !source.isConnected || signal.aborted) return;
      try { guard(); } catch { return stop('Administrator session changed.'); }
      review(null,file);
    };
    if (document.hidden) document.addEventListener('visibilitychange',resume,{signal});
    else resume();
  };
  function review(prior,file) {
    load(async active => {
      let text,preview;
      try {
        text = file ? await settingsImport(file) : prior;
        active.throwIfAborted();
        preview = await settingsReview(read,text);
      } catch {
        if (!active.aborted) stop('Cannot use these settings. Check the backup, dashboard tabs, accounts and assistants. Nothing was written.');
        return;
      }
      active.throwIfAborted();
      page('Review floating assignments');
      explain('Check every permission. A backup may contain access you removed. Other agents can use personal data or control devices.');
      for (const row of preview.rows) {
        const card = add(main,'div','','box');
        add(card,'b',row.dashboard + ' / ' + row.view);
        for (const line of [row.route,row.audience,row.pet,row.access]) add(card,'p',line);
      }
      if (!preview.rows.length) explain('This backup has no floating assignments.');
      explain('The sidebar manager is separate. Restoring assignments leaves it unchanged.');
      if (interrupted) {
        explain('Verify ownership of the empty dashboard at /taplin-settings. Signed-in users can read its paths and coded permissions.');
        if (!text) explain('Starting empty closes recovery. Cancel to restore your backup instead.');
      } else explain(settingsNotice);
      explain(settingsWriter);
      const confirm = add(main,'label','','check');
      const tick = add(confirm,'input');
      tick.type = 'checkbox';
      confirm.append(interrupted ? 'I confirm this empty dashboard belongs to Taplin and approve these permissions.' :
        'I approve these assignments and assistant permissions now.');
      action(footer,'Cancel',start);
      const apply = action(footer,interrupted && !text ? 'Start empty' : 'Restore settings',() => {
        if (!tick.checked) return;
        load(async checking => {
          const current = await settingsReview(read,text);
          checking.throwIfAborted();
          if (!settingsMatch(preview,current)) return stop('The reviewed settings changed. Nothing was written.');
          await save(item,text,checking,async () => {
            settingsRequire(settingsMatch(preview,await settingsReview(read,text)));
          });
          checking.throwIfAborted();
          page('Settings restored');
          explain('Reload each affected dashboard. Check the floating pets and assistants before using chat.');
          action(footer,'Done',start,'primary');
        });
      },'primary');
      apply.disabled = true;
      tick.onchange = () => { apply.disabled = !tick.checked; };
    });
  }
}

const settingsNotice = 'This creates a hidden Taplin settings dashboard. Signed-in users can read dashboard paths and coded account and assistant labels. Your existing cards and personal choices stay in place.';

const settingsWriter = 'Only one administrator should edit Taplin at a time. Close other setup windows before saving.';

// One live, read-only policy per HA frontend session. Never use a historical
// query or browser cache to decide who can see the floating pet.
let refreshManaged = () => {};

// A refresh reads and validates the complete document. Keep the current
// conversation only when the signed-in user's actual rule is unchanged.
// Include the raw assistant filter because the parsed filter is a closure.
function managedAssignment(policy, session, resolved) {
  const path = location.pathname;
  const admin = session.admin === true;
  const params = new URLSearchParams(policy.text);
  const rules = (params.get(admin ? 'admin_pet' : 'resident') ?? '').split(',');
  const assigned = route => policy.group.has(route) || policy.residents.has(route) || policy.admins.has(route);
  function describe(route) {
    const tag = residentTag(route,session.id);
    const personal = rules.find(item => item.startsWith(route + ':' + tag + ':'));
    if (!personal && !(admin && policy.group.has(route))) return;
    const key = personal ? (admin ? 'admin-' : '') + tag : 'admin';
    return [route,personal,admin && !personal && policy.group.get(route)?.id,
      policy.looks.get(route + ':' + key)];
  }
  // Once the renderer has confirmed a shortcut, only its actual tab can
  // affect this conversation. Keep discovery conservative until then.
  const prefix = '/' + path.split('/')[1] + '/';
  const routes = assigned(path) ? [path] : resolved ? [resolved] :
    [...new Set(policy.targets.map(([route]) => route))].filter(route => route.startsWith(prefix)).sort();
  // A personal admin override picks the pet, but the group or explicit
  // link still determines whether a trial address can open it.
  const trial = location.search === '?taplin=1' || location.search === '?tapling=1';
  const trialAllowed = trial && (policy.links.includes(path) || policy.group.has(path));
  return JSON.stringify([assigned(path),trialAllowed,routes.map(describe).filter(Boolean)]);
}

function configureManagedOverlays() {
  try { registerSpeechPaw(); } catch { /* Host registry unavailable. */ }
  if (new URL(import.meta.url).origin !== location.origin || !/^https?:$/.test(location.protocol) ||
      window !== window.top || customElements.get('taplin-view') !== TaplinView ||
      !(customElements.get('tapling-view')?.prototype instanceof TaplinView)) return;
  let timer, pending, binding, running, retryAt = 0;
  // A timed-out callWS may still be held by its connection. Allow one
  // replacement read, then wait for a slot or a different connection.
  const outstanding = new WeakMap();
  const address = () => companionEntryAddress() ? location.origin + location.pathname : location.href;
  const live = () => document.querySelector('home-assistant')?.hass;
  function matches(session,hass) {
    const user = hass?.user;
    return session && !document.hidden && session.href === address() && hass?.connected === true &&
      hass.connection === session.connection && hass.connection.connected !== false && user?.is_active !== false &&
      session.id === user?.id && session.admin === user.is_admin && session.owner === user.is_owner;
  }
  function valid(hass) {
    return binding && !binding.paused && performance.now() < binding.expires && matches(binding,hass) && matches(binding,live());
  }
  function drop() {
    clearTimeout(timer);
    pending = undefined;
    running?.stop();
    binding = running = undefined;
    retryAt = 0;
  }
  function schedule(delay) {
    clearTimeout(timer);
    timer = setTimeout(check,delay);
  }
  function refresh() {
    drop();
    check();
  }
  function install(session,item) {
    const policy = item.revision && parseSettings(item.text);
    // A revocation can leave no new launcher to invalidate the old draft.
    // Check every paused overlay against this verified document, including
    // views that the resident has left. Cards have their own policy.
    checkChatSession(session);
    for (const [key, entry] of pausedChats) {
      if (!entry.overlay) continue;
      const {route, picker, filter} = entry.overlay;
      const tag = residentTag(route,session.id);
      const grant = policy && (session.admin
        ? policy.group.has(route) || policy.admins.get(route)?.has(tag) || policy.links.includes(route)
        : policy.residents.get(route)?.get(tag));
      if (!grant || (!session.admin && (picker !== grant.picker || filter !== grant.allow?.policy))) {
        forgetChat(key);
      }
    }
    const route = location.pathname;
    const aliases = policy && viewAliases(route,policy.group,policy.residents,policy.admins);
    const resolved = running?.resolvedRoute;
    if (policy?.sidebar && !binding?.sidebar) {
      try { registerSpeechPaw(); } catch { /* Keep native icons available. */ }
    }
    if (running && policy && binding.ownerId === item.owner && Boolean(binding.aliases) === Boolean(aliases) &&
        managedAssignment(binding.policy,session,resolved) === managedAssignment(policy,session,resolved)) {
      // Even when the current rule is unchanged a later reorder must
      // resolve against the most recently verified grants and appearance.
      binding.aliases = aliases;
      binding.policy = policy;
      binding.expires = session.started + 40000;
      binding.paused = false;
      running.resume();
      return;
    }
    running?.stop();
    running = undefined;
    binding = {...session,ownerId:item.owner,policy,aliases,sidebar:policy?.sidebar,expires:session.started+40000};
    if (!item.revision) {
      floatingStatus = 'No saved floating setup found. An administrator can restore a backup in Set up Taplin.';
      return;
    }
    const link = policy.links.includes(route);
    if (!aliases && !policy.group.has(route) && !policy.residents.has(route) && !policy.admins.has(route) && !link) {
      floatingStatus = 'This tab has no floating assignment.';
      return;
    }
    const source = binding;
    const resolve = aliases && ((dashboard,index) => source.aliases(dashboard,index));
    running = startOverlay(route,policy.group.get(route),policy.residents.get(route),link,refresh,
      policy.admins.get(route),resolve,check,{get:key => source.policy.looks.get(key)},valid);
  }
  async function lookup(session) {
    const connection = session.connection;
    const count = outstanding.get(connection) ?? 0;
    if (count >= 2) {
      // A suspended file picker still owns its modal dialog. Without a
      // free read slot there is no pending deadline to release it on wake.
      if (binding?.paused) drop();
      floatingStatus = 'Waiting for Home Assistant to verify floating settings. Reload if it stays offline.';
      return;
    }
    outstanding.set(connection,count+1);
    pending = session;
    const read = async (type,data = {}) => {
      const hass = live();
      settingsRequire(pending === session && matches(session,hass));
      return hass.callWS({type,...data});
    };
    try {
      const item = await readSettings(read);
      if (pending !== session || !matches(session,live()) || performance.now() >= session.deadline) return;
      install(session,item);
      pending = undefined;
      retryAt = session.started + 30000;
    } catch {
      if (pending !== session) return;
      if (!matches(session,live())) return;
      drop();
      floatingStatus = 'Cannot verify floating settings. Check the installation and reload Home Assistant.';
      retryAt = performance.now() + 5000;
    } finally {
      outstanding.set(connection,outstanding.get(connection)-1);
    }
  }
  function check() {
    clearTimeout(timer);
    if (document.hidden) {
      pending = undefined;
      retryAt = 0;
      if (binding && !binding.paused) {
        binding.paused = true;
        running?.suspend(true);
      }
      // Companion can resume rendering without a visibilitychange signal.
      return schedule(1000);
    }
    const hass = live();
    const now = performance.now();
    // A paused overlay is never authorised. Retain it only for the same
    // session and address while reading a fresh policy under a new deadline.
    if ((binding && (binding.paused ? !matches(binding,hass) : !valid(hass))) || (pending && (!matches(pending,hass) || now > pending.deadline))) drop();
    if (!hass?.user?.id || !hass.connection || !hass.connected || hass.connection.connected === false ||
        hass.user.is_active === false || typeof hass.callWS !== 'function') return schedule(500);
    if (!pending && now >= retryAt) {
      lookup({ href:address(),connection:hass.connection,id:hass.user.id,admin:hass.user.is_admin,
        owner:hass.user.is_owner,started:now,deadline:now+8000 });
    }
    schedule(1000);
  }
  refreshManaged = refresh;
  window.addEventListener('pagehide',drop);
  for (const event of ['pageshow','connection-status']) window.addEventListener(event,refresh);
  for (const event of ['focus','location-changed','popstate','hashchange']) window.addEventListener(event,check);
  document.addEventListener('visibilitychange',check);
  document.addEventListener('resume',check);
  window.navigation?.addEventListener('currententrychange',check);
  check();
}
configureManagedOverlays();
