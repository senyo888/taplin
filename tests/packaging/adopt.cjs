// Separate first-choice concept. Do not include portrait generation in launch timings.
// Bubble, Sprout and Ember by Senyo via Codex Pets, CC BY 4.0. Cropped idle frames.
const {chromium,webkit,moduleBytes}=require('../offline.cjs');
const {nativeDashboard}=require('../overlay.cjs');
const {createHash}=require('node:crypto');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const origin='http://127.0.0.1';
const account='a'.repeat(32);
const digest=b=>createHash('sha256').update(b).digest();
const tag=digest('tapling:v1:/rooms/hall:'+account).toString('hex');
const entries=JSON.parse(moduleBytes.toString().split('const launchPets = ')[1].split('\n];')[0]+']');
const sheets=entries.map(entry=>{
  const data=fs.readFileSync('dist/'+entry.file);
  assert.equal('sha256-'+digest(data).toString('base64'),entry.integrity);
  return data;
});
const directory='test-results/packaging';
const screens=process.argv.includes('--screens');

async function portraits(browser){
  const page=await browser.newPage({offline:true,serviceWorkers:'block'});
  try{
    // A build-time simulation. The choice page receives only the small previews.
    return await page.evaluate(async sheets=>Promise.all(sheets.map(async bytes=>{
      const img=new Image();
      img.src='data:image/webp;base64,'+bytes;
      await img.decode();
      const canvas=document.createElement('canvas');
      canvas.width=144;canvas.height=156;
      const ctx=canvas.getContext('2d');
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(img,0,0,192,208,0,0,144,156);
      return canvas.toDataURL('image/webp',.87);
    })),sheets.map(b=>b.toString('base64')));
  }finally{await page.close();}
}

function welcome(images){
  const titles=['The quiet companion','The shy little explorer','The enthusiastic optimist'];
  const logo='data:image/svg+xml;base64,'+fs.readFileSync('docs/assets/taplin.svg').toString('base64');
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>Taplin · Adoption preview</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline' 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'">
<style>
body {margin:0}
main {font:16px/1.45 system-ui;display:grid;place-items:center;min-height:100dvh;
  background:light-dark(#eef4fc,#0b111b);color:light-dark(#152540,#f2f6fd);color-scheme:light dark}
section {margin:10px;width:min(432px,100vw - 20px);box-sizing:border-box;border:1px solid light-dark(#d6e1ef,#334157);
  border-radius:26px;padding:clamp(14px,5vw,26px);background:light-dark(#fff,#141d2b)}
header,button {display:flex;align-items:center;gap:10px}
header {font-weight:750;font-size:1.2em;letter-spacing:-.04em}
h1 {margin:16px 0 4px;font-size:clamp(26px,6vw,32px);letter-spacing:-.04em}
p,small {color:light-dark(#465877,#bbcbdf);margin:0}
p {margin-bottom:18px}
button {width:100%;margin-top:10px;border:1px solid color-mix(in srgb,var(--accent) 32%,transparent);border-radius:18px;
  background:color-mix(in srgb,var(--accent) 9%,transparent);text-align:left;font:inherit;
  color:inherit;padding:8px 12px;cursor:pointer;--accent:light-dark(#2168b5,#92c5ff)}
button:nth-of-type(2) {--accent:light-dark(#127054,#78e5ba)}
button:nth-of-type(3) {--accent:light-dark(#9f491b,#ffb77f)}
button:hover {background:color-mix(in srgb,var(--accent) 17%,transparent)}
button:focus-visible {outline:3px solid var(--accent);outline-offset:2px}
button img {width:clamp(56px,18vw,84px);height:auto}
b {font-size:1.08em}
small {display:block;font-size:.86em}
em {display:block;color:var(--accent);font-style:normal;font-weight:700;font-size:.94em;margin-top:5px}
footer {font-size:.82em;color:light-dark(#4b627e,#b1bfd3);margin-top:16px;text-align:center}
@media(max-height:630px){h1{margin-top:8px}button{margin-top:6px}p{margin-bottom:10px}}
</style><main><section><header><img src="${logo}" width="39" height="39" alt="">Taplin</header>
<h1>Adopt a pet</h1><p>Who’s keeping you company on this dashboard?</p>
${entries.map((entry,i)=>`<button type="button" aria-label="Adopt ${entry.name}"><img src="${images[i]}" alt="">
<span><b>${entry.name}</b><small>${titles[i]}</small><em>Adopt ${entry.name} →</em></span></button>`).join('')}
<footer role="status">You can change pets later in the paw menu.</footer></section></main>
<!-- Idle portraits cropped and resized from Bubble, Sprout and Ember by Senyo, Codex Pets.
https://github.com/senyo888/codex-pets · https://creativecommons.org/licenses/by/4.0/ -->
<script>
document.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
  if(window.chooseResident)return window.chooseResident(i);
  document.querySelector('footer').textContent=b.querySelector('b').textContent+' would join you here. Preview only. No settings saved.';
});
</script></html>`;
}

// The fixture assumes an already permitted dashboard. A tap selects a synthetic
// default before module load. It does not save, grant access or write HA rules.
async function tryChoice(browser,html,index,w,h){
  const context=await browser.newContext({offline:true,serviceWorkers:'block',hasTouch:true,
    viewport:{width:w,height:h},colorScheme:w===1180?'light':'dark',reducedMotion:'reduce'});
  const page=await context.newPage();
  page.setDefaultTimeout(6000);
  const seen=[],errors=[];
  const entry=entries[index];
  const name=entry.name;
  const url='/assets/taplin.js?resident=/rooms/hall:'+tag+':'+name.toLowerCase();
  try{
    page.on('pageerror',e=>errors.push(e.message));
    await context.route('**/*',route=>{
      const req=route.request();
      if(req.method()==='GET'){
        if(req.url()===origin+'/rooms/hall')return route.fulfill({body:html,contentType:'text/html'});
        if(req.url()===origin+url)return route.fulfill({body:moduleBytes,contentType:'text/javascript'});
        if(req.url()===origin+'/assets/'+entry.file){
          seen.push(entry.file);
          return route.fulfill({body:sheets[index],contentType:'image/webp'});
        }
      }
      errors.push('Unexpected request');
      return route.abort();
    });
    await page.addInitScript(()=>{
      window.Date=new Proxy(Date,{construct:(D,args)=>new D(...(args.length?args:[2026,5,15,12]))});
    });
    await page.goto(origin+'/rooms/hall');
    await page.evaluate(({url,account,index})=>{
      window.chooseResident=async i=>{
        if(i!==index)throw new Error('Wrong pet');
        document.querySelector('main').remove();
        await import(location.origin+url);
        window.buildHost('hui-sections-view');
        lab.view.index=0;
        lab.root.lovelace={urlPath:'rooms',editMode:false,current_view:0,config:{views:[{path:'hall'}]}};
        lab.root.hass.user={is_admin:false,is_owner:false,id:account};
        window.dispatchEvent(new Event('location-changed'));
      };
    },{url,account,index});
    await page.addScriptTag({content:'window.buildHost='+nativeDashboard});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
      document.documentElement.scrollHeight<=innerHeight &&
      [...document.images].every(i=>i.complete&&i.naturalWidth>0)));
    assert.deepEqual(seen,[]);
    if(index===0 && screens && browser.browserType()===webkit)
      await page.screenshot({path:directory+'/choice-'+w+'.png'});
    const button=page.getByRole('button',{name:'Adopt '+name});
    if(index===1)await button.press('Enter');else await button.tap();
    const pet=page.getByRole('button',{name:'Open text Assist with '+name,exact:true});
    await pet.tap({trial:true}).catch(async e=>{
      console.error({errors,seen,buttons:await page.locator('button').evaluateAll(ns=>ns.map(b=>b.ariaLabel).filter(Boolean).slice(0,8))});
      throw e;
    });
    await page.locator('.beacon').tap({trial:true});
    assert.deepEqual(seen,[entry.file]);
    assert.equal(await page.evaluate(()=>lab.runs.length),0);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
}

(async()=>{
  let html;
  for(const engine of [chromium,webkit]){
    const browser=await engine.launch({executablePath:process.env[engine.name().toUpperCase()+'_EXECUTABLE']});
    try {
      if(!html){
        const images=await portraits(browser);
        html=welcome(images);
        console.log('Preview bytes',images.map(s=>Buffer.from(s.split(',')[1],'base64').length),
          'Standalone HTML bytes',Buffer.byteLength(html));
        if(screens){
          fs.mkdirSync(directory,{recursive:true,mode:0o700});
          fs.writeFileSync(directory+'/adopt.html',html,{mode:0o600});
        }
      }
      for(const [w,h] of [[320,568],[390,844],[1180,820]])
        for(let i=0;i<3;i++)await tryChoice(browser,html,i,w,h);
      console.log('PASS',engine.name(),'three first choices at three viewport sizes');
    }finally{await browser.close();}
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
