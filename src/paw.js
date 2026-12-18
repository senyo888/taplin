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
