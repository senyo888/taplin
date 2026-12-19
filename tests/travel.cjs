// Probe the same planner used by the module and sample the actual shapes.
// No product test hooks or public controller are required.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const { travelPlanner, restInterval, travelPaths, roundedTrip, flickTracker, flickTrip } = runInNewContext(
  readFileSync(require.resolve('../src/travel.js'), 'utf8') +
  '\n({travelPlanner, restInterval, travelPaths, roundedTrip, flickTracker, flickTrip})'
);

function seeded(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function trace(plan, mode, right, bottom, from) {
  const trip = plan(from, right, bottom, mode);
  const samples = [], poses = new Set();
  assert.ok(trip.duration > 1500 && trip.duration <= 12000);
  for (let i = 0; i <= 160; i++) {
    const { point, pose } = trip.frame(trip.duration * (i / 160));
    assert.ok(point.x >= -1e-8 && point.x <= right + 1e-8);
    assert.ok(point.y >= -1e-8 && point.y <= bottom + 1e-8);
    poses.add(pose);
    samples.push(point);
  }
  const distance = (a, b) => Math.hypot(a.x-b.x, a.y-b.y);
  assert.ok(distance(samples[0], from) < .001);
  assert.ok(distance(samples.at(-1), trip.end) < .001);
  assert.equal(poses.has('jump'), Number.isFinite(trip.impact));
  if (mode === 'stay') assert.ok(distance(from, trip.end) < .001);
  else assert.ok(distance(from, trip.end) >= Math.min(39, Math.max(right, bottom) * .09));
  return { ...trip, samples };
}

function checkSequence(seed, mode, w, h) {
  const plan = travelPlanner(seeded(seed));
  const sequence = [];
  let spot = {x: w, y: h};
  for (let i = 0; i < (mode === 'playful' ? 90 : 45); i++) {
    const trip = trace(plan, mode, w, h, spot);
    if (trip.impact !== undefined) {
      assert.equal(mode, 'playful');
      const hit = trip.frame(trip.impact).point;
      const vertical = hit.x === 0 || hit.x === w;
      const normal = vertical ? 'x' : 'y', tangent = vertical ? 'y' : 'x';
      assert.ok(trip.impact > 0 && trip.impact < trip.duration);
      assert.ok(hit[normal] === 0 || hit[normal] === (vertical ? w : h));
      const a = trip.frame(trip.impact - .001).point;
      const b = trip.frame(trip.impact + .001).point;
      const incoming = hit[normal] - a[normal], outgoing = b[normal] - hit[normal];
      assert.ok(incoming * outgoing < 0, 'must reverse the component perpendicular to the wall');
      assert.ok(Math.abs(outgoing / incoming + .68) < .002, 'same loss as a flick');
      assert.ok(Math.abs((b[tangent] - hit[tangent]) - .68 * (hit[tangent] - a[tangent])) < .00001);
      assert.deepEqual(trip.frame(trip.duration + 1000).point,trip.frame(trip.duration).point);
    } else assert.notEqual(sequence.at(-1)?.name, trip.name);
    sequence.push(trip);
    spot = trip.end;
  }
  if (mode === 'playful') {
    const order = new Set();
    for (let i = 0; i < sequence.length; i += 2) {
      const pair = sequence.slice(i,i+2).map(t => t.impact !== undefined);
      assert.notEqual(...pair);
      order.add(pair[0]);
    }
    assert.equal(order.size, 2, 'Play can start either way');
    const rebounds = sequence.filter(t => t.impact !== undefined);
    const glides = sequence.filter(t => t.impact === undefined);
    assert.equal(new Set(glides.map(t => t.name)).size,15);
    assert.ok(glides.every(t => Object.hasOwn(travelPaths,t.name)));
    if (w > 200 && h > 200) {
      assert.equal(new Set(rebounds.map(t => t.name)).size,4);
      assert.ok(new Set(rebounds.map(t => {
        const {x,y} = t.frame(t.impact).point;
        return [Math.round(10*x/w), Math.round(10*y/h)].join();
      })).size >= 15, 'spread contacts along the walls');
    }
  } else for (let i = 0; i < sequence.length; i += 15) {
    const routes = sequence.slice(i, i + 15);
    assert.equal(new Set(routes.map(t => t.name)).size, 15);
  }
  if (w > 200 && h > 200) {
    for (let i = 0; i < sequence.length; i += 9) {
      const cells = sequence.slice(i, i + 9).map(({end}) => Math.floor(end.x*3/w) + Math.floor(end.y*3/h)*3);
      assert.equal(new Set(cells).size, 9);
    }
  }
  return sequence.map(t => t.name);
}

for (const mode of ['wander', 'playful']) {
  for (const [w,h] of [[224,365], [640,610], [1084,489], [2,0], [1,301], [299,1]]) {
    assert.notDeepEqual(checkSequence(37,mode,w,h), checkSequence(684,mode,w,h));
  }
  if (mode === 'playful') {
    const blocked = p => p.x > 175 && p.y < 55 ? { ...p, y:55 } : p;
    const plan = travelPlanner(seeded(210));
    for (let i=0; i<80; ++i) {
      const trip = plan({x:100,y:200},240,400,mode,blocked);
      if (trip.impact === undefined) continue;
      const hit = trip.frame(trip.impact).point;
      assert.equal(blocked(hit).y,hit.y,'never aim at the paw');
    }
    console.log('PASS Play mixes all 15 Wander routes with four-wall rebounds and nine landing regions');
    continue;
  }
  // Hold both endpoints fixed to distinguish different curves from changes
  // in destination or speed. Even repeated identical random draws must work.
  const plan = travelPlanner(() => 0);
  const shapes = new Set();
  for (let i = 0; i < 15; i++) {
    const {name} = plan({x:0,y:0},600,500,mode);
    const fixed = (from, w, h) => roundedTrip([
      from, ...travelPaths[name].map(([x,y]) => ({x:x*w, y:y*h})), {x:w,y:h}
    ],name);
    const trip = trace(fixed, mode, 600, 500, {x:0,y:0});
    shapes.add(trip.samples.filter((_,j)=>j%20===0).map(p => [Math.round(p.x/25),Math.round(p.y/25)]).join());
  }
  assert.equal(shapes.size, 15);
  console.log('PASS', mode, '15 shapes, shuffled cycles, nine landing regions, six viewport geometries');
}
trace(travelPlanner(), 'stay', 300, 280, {x:7,y:89});
const random = seeded(357);
const rests = new Set(Array.from({ length: 5000 }, () => restInterval(random)));
assert.equal(Math.min(...rests), 15000);
assert.equal(Math.max(...rests), 120000);
assert.equal(rests.size, 106);
console.log('PASS Stay preview returns, rest distribution and inclusive endpoints');

const point = (clientX, timeStamp) => ({ clientX, clientY: 50, timeStamp });
const drag = flickTracker(point(100, 0));
drag.sample(point(220, 24));
drag.sample(point(180, 48));
assert.ok(drag.release(50).x < 0, 'last push wins');
assert.equal(drag.release(130), undefined);
drag.sample(point(182, 135));
assert.equal(drag.release(136), undefined, 'jitter after a hold');
const pause = flickTracker(point(0, 0));
pause.sample(point(80, 20));
pause.sample(point(81, 87));
assert.equal(pause.release(87), undefined, 'one pixel of lift jitter after a short pause');
const slow = flickTracker(point(0, 0));
slow.sample(point(20, 80));
assert.equal(slow.release(80), undefined);
const from = { x: 184, y: 156 };
const trip = flickTrip(from, 200, 400, { x: 1, y: -.5 });
assert.ok(trip.duration >= 1000 && trip.duration <= 2000);
const before = trip.frame(10).point, after = trip.frame(120).point;
assert.ok(before.x > from.x && before.y < from.y);
assert.ok(after.x < from.x && after.y < before.y);
// At the right wall the ray crosses y=148 and reflects with equal slope.
assert.ok(Math.abs((after.y - 148) / (after.x - 200) - .5) < .00001);
const corner = flickTrip({ x: 16, y: 16 }, 400, 400, { x: -1, y: -1 });
assert.ok(corner.end.x > 16 && corner.end.x === corner.end.y);
for (const [w, h] of [[1, 1], [2, 600], [224, 390], [928, 672]]) {
  for (const velocity of [{x:5,y:0}, {x:0,y:3}, {x:2,y:-2}, {x:-4,y:1}]) {
    const path = flickTrip({ x:w, y:0 }, w, h, velocity);
    const end = path.frame(path.duration).point;
    for (let t = 0; t < path.duration; t += 8) {
      const p = path.frame(t).point;
      assert.ok(p.x >= 0 && p.x <= w && p.y >= 0 && p.y <= h);
    }
    assert.deepEqual(path.frame(3000).point, end);
  }
}
console.log('PASS reversal, slow drop, pause, reflection angle, corner, skipped frames and tight bounds');

// A full diagonal is still a valid next departure in either direction.
for (const x of [0,294]) for (const y of [0,680]) {
  const plan = travelPlanner(()=>0);
  trace(plan,'playful',294,680,{x,y});
}
console.log('PASS Play departures from all four corners');
