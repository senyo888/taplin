// Exercise the same unexported helpers that the launcher concatenates.
// Only repository sources are loaded as code. Pet manifests stay byte arrays.
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';

const read = path => readFile(new URL('../' + path, import.meta.url));
const sources = await Promise.all(['setup-rules', 'view-address', 'pet-files', 'travel']
  .map(name => read('src/' + name + '.js')));
const code = sources.join('\n') + `
  export { setupAccounts, setupViews, sameViewAddress, readPetName, PetInputError, flickTrip };
`;
const {setupAccounts, setupViews, sameViewAddress, readPetName, PetInputError, flickTrip} =
  await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));

test('a shortcut resolves only within the displayed dashboard and unambiguous tab', () => {
  const views = [{path:'hall'}, {path:'garden'}];
  const dashboard = {urlPath:'house', current_view:0, config:{views}};
  const match = address => sameViewAddress(dashboard, 0, 'hall', address);
  for (const path of ['/house', '/house/0', '/house/hall/']) assert.ok(match(path));
  for (const path of ['/other/hall', '/house/1', '/house/garden']) assert.ok(!match(path));
  views.push({path:'0'});
  assert.ok(!match('/house/0'));
  views.push({path:'hall'});
  assert.ok(!match('/house/hall'));
});

test('one native Panel stack is eligible, but a nested Taplin is detected', () => {
  const stack = {type:'vertical-stack', cards:[{type:'markdown'}]};
  const config = {views:[{path:'room', type:'panel', cards:[stack]}]};
  assert.equal(setupViews(config)[0].card, false);
  stack.cards.push({type:'conditional', card:{type:'custom:taplin-card'}});
  assert.equal(setupViews(config)[0].card, true);
  config.views[0].cards.push({type:'glance'});
  assert.deepEqual(setupViews(config), []);
});

test('dashboard restrictions and account visibility survive the setup picker', () => {
  const resident = {id:'a'.repeat(32), name:'Reader', system_generated:false,
    is_active:true, is_owner:false, group_ids:['system-users']};
  const admin = {...resident, id:'b'.repeat(32), name:'Editor', group_ids:['system-admin']};
  const users = [resident, admin, {...admin, id:'c'.repeat(32), system_generated:true}];
  const allowed = (visible, restricted) =>
    setupAccounts(users, visible, restricted).map(p => p.id).filter(Boolean).sort();
  assert.deepEqual(allowed(true, false), [resident.id, admin.id]);
  assert.deepEqual(allowed(true, true), [admin.id]);
  assert.deepEqual(allowed([{user:resident.id}], false), [resident.id]);
  resident.is_active = false;
  assert.deepEqual(allowed([{user:resident.id}], false), []);
});

test('the local visitor fixture loads and rejects external artwork and duplicate keys', async () => {
  const original = await read('fixtures/ember/pet.json');
  assert.equal(readPetName(original), 'Ember');
  const manifest = JSON.parse(original);
  const reject = text => assert.throws(() => readPetName(Buffer.from(text)), PetInputError);
  reject(JSON.stringify({...manifest, spritesheetPath:'https://example.invalid/pet.webp'}));
  reject(JSON.stringify({...manifest, spritesheetPath:'../spritesheet.webp'}));
  reject('{"display\\u004eame":"Duplicate",' + original.toString().trim().slice(1));
});

test('a flick reflects inside the travel area and lands without snapping back', () => {
  const start = {x:270, y:200};
  const trip = flickTrip(start, 300, 420, {x:1, y:0});
  const samples = Array.from({length:101}, (_, i) => trip.frame(i * trip.duration / 100).point);
  const peak = Math.max(...samples.map(p => p.x));
  assert.deepEqual(samples[0], start);
  assert.ok(peak > 295 && trip.end.x < start.x);
  assert.ok(samples.every(p => p.x >= 0 && p.x <= 300 && p.y === start.y));
  assert.deepEqual(samples.at(-1), trip.end);
  assert.deepEqual(trip.frame(trip.duration + 50).point, trip.end);
  assert.ok(Math.abs(samples.at(-2).x - trip.end.x) < 1);
});
