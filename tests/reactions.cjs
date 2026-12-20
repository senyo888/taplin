const assert = require('node:assert/strict');
const { matrix, offlinePage } = require('./offline.cjs');
const { setup } = require('./host.cjs');

async function exercise(browser, width, height, theme, reduced) {
  const {page, errors} = await offlinePage(browser, width, height, theme, reduced);
  const pet = page.locator('button.pet');
  const chat = page.getByRole('dialog', { name: 'Text Assist' });
  const art = page.locator('taplin-launcher .pet-visual');
  if ([390,1180].includes(width)) {
    await page.click('#pets');
    await page.click('.sample');
    await page.click('.apply:enabled');
    await pet.locator('canvas').waitFor();
  }
  // The fixture counts native handoffs. Count bubble presentations too.
  await page.evaluate(() => {
    const show = HTMLDialogElement.prototype.showModal;
    window.stats.bubbles = 0;
    HTMLDialogElement.prototype.showModal = function() {
      window.stats.bubbles++;
      return show.call(this);
    };
  });
  const spot = await pet.boundingBox();
  const dismiss = chat.getByRole('button', { name: 'Dismiss text Assist' });
  const observed = [];
  const readReaction = async () => art.evaluate(node => {
    const tilted = node.getAnimations().some(a =>
      a.effect.getKeyframes().some(frame => frame.transform?.includes('rotate')));
    return tilted ? 'tilt' : node.dataset.pose;
  });
  const reaction = async (activate, count) => {
    await activate();
    await chat.waitFor();
    assert.equal(await chat.count(), 1);
    observed.push(await readReaction());
    assert.equal(await chat.getByRole('textbox').inputValue(), '');
    assert.ok(await chat.locator('.send').isDisabled());
    assert.equal(await page.evaluate(() => stats.bubbles), count);
    if (count === 1) {
      // Two taps at exactly the same coordinates must open and then
      // dismiss, even though the original launcher is inert in a modal.
      assert.deepEqual(await dismiss.boundingBox(), spot);
      await dismiss.hover();
      assert.ok(await dismiss.evaluate(b => {
        const style = getComputedStyle(b);
        return b.matches(':hover') && style.backgroundColor === 'rgba(0, 0, 0, 0)' &&
          style.outlineStyle === 'none' && style.boxShadow === 'none';
      }));
      await page.touchscreen.tap(spot.x + spot.width / 2, spot.y + spot.height / 2);
    } else if (count === 2) {
      const draft = chat.getByRole('textbox');
      await draft.fill('Do not send');
      await dismiss.evaluate(button => {
        const emit = type => button.dispatchEvent(new PointerEvent(type,
          { pointerId: 42, isPrimary: true, bubbles: true, detail: 1 }));
        for (const interruption of ['pointercancel', 'lostpointercapture', 'blur', 'move']) {
          emit('pointerdown');
          if (interruption === 'move') button.style.transform = 'translateY(-80px)';
          else if (interruption === 'blur') window.dispatchEvent(new Event('blur'));
          else emit(interruption);
          emit('pointerup');
          emit('click');
          button.style.transform = '';
        }
        window.dispatchEvent(new Event('focus'));
      });
      await dismiss.click({delay:610});
      const x = spot.x + spot.width / 2, y = spot.y + spot.height / 2;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x - 12, y);
      await page.mouse.move(x, y);
      await page.mouse.up();
      assert.equal(await draft.inputValue(), 'Do not send');
      await dismiss.click();
    } else if (count === 3) {
      await dismiss.tap();
    } else {
      await dismiss.press(count === 4 ? 'Enter' : 'Space');
    }
    await chat.waitFor({state:'hidden'});
    observed.push(await readReaction());
    assert.ok(await pet.evaluate(b => b.getRootNode().activeElement === b));
    assert.equal(await pet.locator('.pet-visual').count(), 1);
    assert.deepEqual(await pet.boundingBox(), spot);
  };
  await reaction(() => pet.tap(), 1);
  await reaction(() => pet.click({delay:205}), 2);
  await reaction(() => pet.click({delay:360}), 3);
  await reaction(() => pet.press('Enter'), 4);
  await reaction(() => pet.press('Space'), 5);
  if (reduced) assert.deepEqual(observed, Array(10).fill('idle'));
  else {
    // Both halves of the toggle draw from the same shuffled set. Reject
    // repeated greetings at the boundary as well as within either cycle.
    const taps = observed.slice(0, 6);
    for (let i = 0; i < taps.length; i += 3) {
      assert.deepEqual(taps.slice(i,i + 3).sort(), ['jump','tilt','wave']);
    }
    assert.notEqual(taps[2], taps[3]);
    assert.deepEqual(observed.slice(6), Array(4).fill('wave'));
  }
  await pet.click({delay:610});
  assert.equal(await chat.count(), 0);
  const stats = await page.evaluate(()=>window.stats);
  assert.deepEqual([stats.bubbles, stats.opens, stats.runs, stats.forbidden, errors], [5, [], [], [], []]);
  await page.close();
  console.log('PASS shuffled greetings on open and close, cancelled press, drag, keyboard, long press and no Send', width);
}

async function recovery(browser) {
  const {page,errors} = await offlinePage(browser,390,844,'light',false);
  await page.evaluate(() => {
    const state = {enabled:true, active:true, editing:false, preview:false, blocked:false};
    document.querySelector('taplin-launcher').configure(state, {
      openText() { throw Error('Synthetic unavailable'); }
    });
  });
  await page.locator('button.pet').tap();
  const failure = page.getByRole('alertdialog');
  await failure.getByRole('button', {name:'Close'}).tap();
  await failure.waitFor({state:'hidden'});
  await page.waitForFunction(() => pendingDelays().includes(10000));
  assert.deepEqual(await page.evaluate(()=>pendingDelays()), [10000]);
  assert.equal(await page.evaluate(()=>stats.opens.length), 1);
  assert.deepEqual(errors, []);
  await page.close();
  console.log('PASS failure dismissal restores a single departure');

  const host = await offlinePage(browser,736,900,'light',false,true,undefined,true);
  await host.page.evaluate(setup, 'floating');
  await host.page.evaluate(()=>{hostTest.view.lovelace = hostTest.dashboard;});
  const launcher = host.page.locator('taplin-view taplin-launcher');
  await launcher.locator('button.pet').waitFor();
  const blocked = await launcher.evaluate(async el=>{
    const dialog = document.createElement('dialog');
    dialog.innerHTML = '<button autofocus>Continue</button>';
    el.getRootNode().querySelector('.cards').append(dialog);
    el.previewFloat();
    await new Promise(requestAnimationFrame);
    const departure = !!el.shadowRoot.querySelector('.pet').style.transform;
    dialog.showModal();
    await new Promise(requestAnimationFrame);
    const cancelled = !el.shadowRoot.querySelector('.pet').style.transform;
    const refused = el.previewFloat() === undefined;
    dialog.close();
    dialog.remove();
    return [departure, cancelled, refused, hostTest.runs.length];
  });
  assert.deepEqual(blocked, [true, true, true, 0]);
  assert.deepEqual(host.errors, []);
  await host.page.context().close();
  console.log('PASS shadow view modal cancels movement and blocks a second trip');
}

matrix(exercise, recovery).catch(error => { console.error(error);process.exitCode=1; });
