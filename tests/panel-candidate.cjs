// Verify legacy test commands run exactly the regular launcher.
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {execFileSync} = require('node:child_process');
const baseline = require('./offline.cjs');
const suite = process.argv[2];
assert.ok(['panel','routes','panel-free','overlay','setup','first-use'].includes(suite));
const candidate = execFileSync('python3',['-IB','scripts/panel_candidate.py']);
assert.deepEqual(candidate,baseline.moduleBytes);
console.log('Panel trial SHA-256',createHash('sha256').update(candidate).digest('hex'));
const tests = require('./'+suite+'.cjs');
if (suite === 'overlay') tests.runOverlay();
if (suite === 'setup') tests.runSetup().catch(e=>{console.error(e);process.exitCode=1;});
