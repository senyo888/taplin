// Test a trusted private_candidate.py ZIP locally with the network disabled.
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const {tmpdir} = require('node:os');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {matrix,moduleBytes} = require('./offline.cjs');
const kit = process.env.TAPLIN_KIT;
assert.ok(kit,'Set TAPLIN_KIT to the verified private ZIP');
const digest = data => createHash('sha256').update(data).digest('hex');
console.log('Kit SHA-256',digest(fs.readFileSync(kit)));
const read = member => execFileSync('python3',['-I','-B','-c',
  'import sys, zipfile; z=zipfile.ZipFile(sys.argv[1]); sys.stdout.buffer.write(z.read(sys.argv[2]) if sys.argv[2] else "\\n".join(z.namelist()).encode())',
  kit,member],{maxBuffer:8*1024*1024});
const assets = read('').toString().split('\n').filter(n=>n.startsWith('www/')).reverse().map(name=>({
  name:path.basename(name), buffer:read(name), mimeType:name.endsWith('.js')?'text/javascript':name.endsWith('.png')?'image/png':'image/webp'
}));
assert.equal(assets.length,19);
assert.ok(assets.find(file=>file.name==='taplin.js').buffer.equals(moduleBytes));
const expected = '/local/taplin-'+digest(moduleBytes).slice(0,12)+'/taplin.js';
const yaml = read('dashboard.yaml').toString();
async function exercise(url,browser,width,height,colorScheme) {
  const context = await browser.newContext({viewport:{width,height},colorScheme,hasTouch:true,
    offline:true,serviceWorkers:'block'});
  try {
    const issues=[];
    await context.route('**/*',route=>{
      if(route.request().url()===url) return route.continue();
      issues.push('unexpected request');
      return route.abort();
    });
    const page=await context.newPage();
    page.setDefaultTimeout(5000);
    page.on('pageerror',error=>issues.push(error.message));
    await page.addInitScript(()=>{
      Object.defineProperty(navigator,'clipboard',{value:{writeText:async value=>{
        if(window.deny) throw Error('denied');
        window.copied=value;
      }}});
    });
    await page.goto(url);
    const get=selector=>page.locator(selector);
    const state=text=>get('#result').filter({hasText:text}).waitFor();
    const noOverflow=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await noOverflow();
    assert.equal(await get('#floating').isVisible(),false);
    assert.equal(await get('#url').textContent(),expected);
    const files=get('#files');
    await files.setInputFiles(assets.slice(1));
    await state('Select just');
    await files.setInputFiles([assets[1],...assets.slice(1)]);
    await state('Select just');
    const changed=Buffer.from(assets[0].buffer);
    changed[1]^=1;
    await files.setInputFiles([{...assets[0],buffer:changed},...assets.slice(1)]);
    await state('does not match');
    await files.setInputFiles(assets);
    await state('All 19 selected files match');
    assert.equal(await files.inputValue(),'');
    if(process.argv.includes('--capture') && browser.browserType().name()==='webkit') {
      const dir='test-results/onboarding';
      fs.mkdirSync(dir,{recursive:true,mode:0o700});
      await page.screenshot({path:dir+'/install-'+width+'.png',fullPage:true});
    }
    await get('[data-copy=url]').evaluate(b=>b.click());
    assert.equal(await page.evaluate(()=>window.copied),undefined);
    await get('[data-copy=url]').tap();
    assert.equal(await page.evaluate(()=>window.copied),expected);
    await get('[aria-controls=floating]').tap();
    assert.equal(await get('#card').isVisible(),false);
    await get('#floating summary').tap();
    await noOverflow();
    await get('[data-copy=yaml]').tap();
    assert.equal(await page.evaluate(()=>window.copied),yaml);
    await page.evaluate(()=>{window.deny=true;});
    await get('[data-copy=url]').tap();
    assert.equal(await page.evaluate(()=>getSelection().toString()),expected);
    await get('[aria-controls=card]').tap();
    assert.equal(await get('#floating').isVisible(),false);
    assert.deepEqual(issues,[]);
    console.log('PASS offline kit, missing/duplicate/corrupt/valid files, layouts, copy and fallback',width);
  } finally { await context.close(); }
}
async function main() {
  const tmp = fs.mkdtempSync(path.join(tmpdir(),'taplin-guide-'));
  try {
    const local = path.join(tmp,'START-HERE.html');
    fs.writeFileSync(local,read('START-HERE.html'));
    await matrix(exercise.bind(null,pathToFileURL(local).href));
  } finally {
    fs.rmSync(tmp,{recursive:true,force:true});
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
