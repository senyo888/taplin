// A pre-rename dashboard and browser profile. Synthetic connection only.
const assert = require('node:assert/strict');
const {matrix,offlinePage} = require('./offline.cjs');
const {setup} = require('./host.cjs');

async function upgrade(browser,width,height,theme,reduced) {
  const {page,errors} = await offlinePage(browser,width,height,theme,reduced,true,undefined,true);
  try {
    await page.evaluate(setup,'floating');
    const old = ['built','conversation.home_assistant','Tapling'];
    await page.evaluate(record=>{
      const f = hostTest;
      f.view.remove();
      history.replaceState({},'', '/dashboard-tapling/test');
      const scope = JSON.stringify(['ha','one','/dashboard-tapling/','test']);
      f.key='tapling:assistant:v1:'+scope;
      localStorage.setItem(f.key, JSON.stringify(record));
      localStorage.setItem('tapling:size:v1:'+scope,'125');
      f.view=document.createElement('tapling-view');
      f.config={type:'custom:tapling-view',path:'test',tapling:{
        placement:'floating',conversation:'full',assistant_picker:'all'}};
      f.view.setConfig(f.config);
      f.listing={preferred_pipeline:'built',pipelines:[
        {id:record[0],conversation_engine:record[1],name:'Taplin'}]};
      f.identity();
      f.view.lovelace=f.dashboard;
      document.body.append(f.view);
    },old);
    const pet=page.locator('button.pet');
    await pet.waitFor();
    assert.equal((await pet.boundingBox()).width,90);
    await pet.click();
    const chat=page.getByRole('dialog',{name:'Text Assist'});
    await chat.getByRole('textbox').waitFor();
    assert.match(await chat.locator('#identity').innerText(),/^Taplin · Built-in/);
    const close=()=>chat.getByRole('button',{name:'Close',exact:true}).click();
    await close();
    // The display change is never consent for an external agent, a different
    // pipeline or a different engine, even with an identical display name.
    for (const [id,engine,name] of [['other',old[1],'Taplin'],['built','homeassistant','Taplin'],
      ['built',old[1],'Different'],['built','conversation.other','Taplin']]) {
      await page.evaluate(([id,engine,name])=>{
        const f=hostTest;
        if(engine==='conversation.other')localStorage.setItem(f.key,JSON.stringify([id,engine,'Tapling']));
        f.listing.pipelines=[{id,name,conversation_engine:engine}];
      },[id,engine,name]);
      await pet.click();
      await chat.getByText(/Saved assistant unavailable/).waitFor();
      await close();
    }
    const rejected=await page.evaluate(()=>{
      const f=hostTest;
      if(f.runs.length)throw Error('Unexpected send');
      try { f.view.setConfig({...f.config,taplin:f.config.tapling}); } catch { return true; }
      return false;
    });
    assert.equal(rejected,true);
    assert.deepEqual(errors,[]);
    console.log('PASS old dashboard, saved size, renamed built-in and blocked mismatches',width);
  } finally { await page.context().close(); }
}
matrix(upgrade).catch(e=>{console.error(e);process.exitCode=1;});
