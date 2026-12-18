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
