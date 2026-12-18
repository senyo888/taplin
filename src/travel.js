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
