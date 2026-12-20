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
