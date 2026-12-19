// Browser geometry, native file chooser, theme switching and non-activation.
const assert = require('node:assert/strict');
const { readFileSync, mkdirSync } = require('node:fs');
const { fixture } = require('./adoption.cjs');
const { matrix } = require('./offline.cjs');
const catalogue = process.argv.includes('--companions');
const captures = process.argv.includes('--capture') && 'test-results/picker';
const sizes = [[320,568],[360,640],[375,667],[390,844],[768,1024],[1200,657],[568,320],[667,375],[844,390]];

function measure(dialog) {
  const problems = [];
  const rect = dialog.getBoundingClientRect();
  if (rect.left < 0 || rect.top < 0 || rect.bottom > innerHeight || rect.right > innerWidth ||
      dialog.scrollHeight > dialog.clientHeight || dialog.scrollWidth > dialog.clientWidth) {
    problems.push(['overflow', dialog.scrollWidth - dialog.clientWidth, dialog.scrollHeight - dialog.clientHeight]);
  }
  const pair = dialog.querySelector('#pair');
  if (pair?.getClientRects().length) {
    for (const node of [pair.firstChild, pair.lastChild]) {
      const range = document.createRange();
      const text = node.textContent;
      range.setStart(node, text.length - text.trimStart().length);
      range.setEnd(node, text.trimEnd().length);
      if (range.getClientRects().length > 1) problems.push(['split filename',text.trim()]);
    }
  }
  for (const el of dialog.querySelectorAll('button, summary, input, select, .installers a, .byline a')) {
    if (el.closest('details:not([open]) .downloads')) continue;
    const r = el.getBoundingClientRect();
    if (!r.width && !r.height) continue;
    if (r.height < 44 || r.width < 44 || r.left < rect.left || r.top < rect.top ||
        r.right > rect.right || r.bottom > rect.bottom || el.scrollWidth > el.clientWidth + 1) {
      problems.push([el.className || el.tagName, r.width, r.height]);
    }
    const hit = el.getRootNode().elementFromPoint(r.x + r.width/2, r.y + r.height/2);
    if (!el.contains(hit)) problems.push(['covered', el.className || el.tagName]);
  }
  return problems;
}

// A finished screenshot misses the jump during fetch, especially with a saved
// pet. Compare the same tap targets before, during and after each replacement.
function positions(dialog) {
  const targets = dialog.querySelectorAll('.catalogue button, .movement, .custom, .cancel, .apply');
  const boxes = [dialog, ...targets].map(el => {
    const r = el.getBoundingClientRect();
    return [r.x, r.y, r.width, r.height].map(Math.round);
  });
  return [scrollX, scrollY, dialog.scrollTop, dialog.scrollLeft, dialog.scrollHeight, dialog.scrollWidth, boxes];
}

async function comparePreviews(browser) {
  const {context, openPage, server, loads} = await fixture(browser, 390, 844, 'dark', false);
  try {
    const {page, action, picker, mount, open, close, record, quiet} = await openPage();
    await mount();
    await open();
    const builtIn = await picker.locator('#pet-state').textContent();
    await picker.getByRole('radio', {name:'Stay', exact:true}).check();
    await close('Use pet');
    await open();
    assert.equal(await picker.locator('#pet-state').textContent(), builtIn);
    await picker.getByRole('radio', {name:'Wander', exact:true}).check();
    const choose = async name => {
      const control = action(name + ' Preview');
      await control.tap();
      await picker.locator('[aria-pressed=true]').waitFor();
      assert.equal(await control.getAttribute('aria-pressed'), 'true');
    };
    const initial = await picker.evaluate(positions);
    await choose('Sprout');
    assert.deepEqual(await picker.evaluate(positions), initial);
    await close('Use pet');
    const saved = await record();
    await open();
    // Rotate with the picker open, close it, then rotate back while closed.
    // Reopening must measure the current viewport even on the same page.
    await page.setViewportSize({width:844,height:390});
    assert.deepEqual(await picker.evaluate(measure), []);
    await close();
    for (const [width, height] of [[390,844],[320,568],[568,320],[768,1024]]) {
      await page.setViewportSize({width,height});
      await open();
      await picker.getByText('Adopted · 74 poses', {exact:true}).waitFor();
      const anchor = await picker.evaluate(positions);
      const check = async () => {
        assert.deepEqual(await picker.evaluate(positions), anchor, 'Picker moved at ' + width);
        assert.deepEqual(await picker.evaluate(measure), []);
      };
      await choose('Bubble');
      await check();
      server.fault = 'hold';
      const ember = action('Ember Preview');
      await ember.press('Enter');
      await picker.getByText('Checking Ember…').waitFor();
      // Download links are intentionally inert while artwork is being
      // checked. Compare the layout now and test hit targets once enabled.
      assert.ok(await picker.locator('details').evaluate(el => el.inert));
      assert.deepEqual(await picker.evaluate(positions), anchor);
      assert.equal(await picker.locator('#pet-name').textContent(), 'Bubble');
      assert.ok(await picker.locator('.apply').isDisabled());
      assert.ok(await ember.evaluate(el => el.getRootNode().activeElement === el));
      await action('Cancel').focus();
      server.fault = '';
      server.release();
      delete server.release;
      await picker.locator('[aria-pressed=true]').waitFor();
      await check();
      assert.ok(await action('Cancel').evaluate(el => el.getRootNode().activeElement === el));
      assert.equal(await picker.locator('#pet-name').textContent(), 'Ember');
      await close();
      assert.deepEqual(await record(), saved);
    }
    await page.setViewportSize({width:390,height:844});
    await open();
    const adopted = await picker.evaluate(positions);
    const n = loads.length;
    await action('Bubble Preview').focus();
    await page.keyboard.down('Enter');
    await picker.locator('[aria-pressed=true]').waitFor();
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    assert.equal(await picker.locator('[aria-busy=true]').count(), 0);
    assert.equal(loads.length, n + 1);
    server.fault = 'missing';
    await action('Ember Preview').tap();
    await picker.locator('.status.error').waitFor();
    assert.deepEqual(await picker.evaluate(positions), adopted);
    assert.ok(await picker.locator('.apply').isDisabled());
    await close();
    assert.deepEqual(await record(), saved);
    server.fault = '';
    await open();
    await close('Use built-in for now');
    await open();
    assert.ok(await picker.locator('.pose').isDisabled());
    assert.ok(await picker.locator('.pace').isDisabled());
    assert.equal(await picker.locator('#pet-state').textContent(), 'Temporary');
    const temporary = await picker.evaluate(positions);
    await choose('Ember');
    assert.deepEqual(await picker.evaluate(positions), temporary);
    server.fault = 'hold';
    await action('Bubble Preview').tap();
    await picker.getByText('Checking Bubble…').waitFor();
    assert.deepEqual(await picker.evaluate(positions), temporary);
    await close();
    server.release();
    await action('Open text Assist with Taplin').waitFor();
    assert.deepEqual(await record(), saved);
    await quiet();
    console.log('PASS steady catalogue through loading, focus changes, switching and cancellation');
  } finally { await context.close(); }
}

async function exercise(browser, width, height, theme, reduced) {
  const { context, openPage } = await fixture(browser, width, height, theme, reduced);
  try {
    const { page, action, picker, open, close, mount, quiet, record } = await openPage();
    const snapshots = captures && browser.browserType().name() === 'chromium' && width < 400;
    if (snapshots) mkdirSync(captures, { recursive: true, mode: 0o700 });
    const meet = action('Meet your pet');
    const story = page.getByRole('dialog', {name:'Meet your pet'});
    const check = async (state, dialog = picker) => {
      assert.ok(await dialog.locator('h2 svg.at-home').isVisible());
      for (const [w,h] of width < 400 ? sizes : [[width,height]]) {
        await page.setViewportSize({width:w, height:h});
        assert.deepEqual(await dialog.evaluate(measure), [], [theme, state, w, h].join(' '));
        if (snapshots && [320,390,568,768].includes(w)) {
          await dialog.screenshot({path: captures + '/' + theme + '-' + state + '-' + w + '.png'});
        }
      }
      await page.setViewportSize({width,height});
    };
    await mount(width < 400 ? 'floating' : 'card', catalogue);
    await open();
    assert.ok(await meet.isHidden(), 'The built-in drawing has no published profile');
    await check('initial');
    const movement = picker.getByRole('group', {name:'Movement'});
    const hint = async () => movement.evaluate(el => {
      const text = el.getRootNode().getElementById(el.getAttribute('aria-describedby'));
      return text.innerText.trim();
    });
    assert.equal(await hint(), reduced ? 'Reduced motion on · Your pet stays still.' :
      'Glides, then rests for 15–120 seconds.');
    await picker.getByRole('radio', {name:'Play', exact:true}).check();
    assert.ok(await action('Use pet').isEnabled());
    await picker.getByRole('radio', {name:'Wander', exact:true}).check();
    assert.ok(await action('Use pet').isDisabled());
    const group = picker.getByRole('group', {name:catalogue ? 'More pets' : 'Custom pet'});
    const files = group.getByRole('button', {name:catalogue ? 'Local files' : 'Pick both files (local)'});
    await group.getByText('pet.json + spritesheet.webp').waitFor();
    const summary = group.locator('summary');
    assert.ok(await summary.isVisible());
    const [chooser] = await Promise.all([page.waitForEvent('filechooser'), files.click()]);
    assert.ok(chooser.isMultiple());
    await chooser.setFiles(['fixtures/ember/pet.json','fixtures/ember/spritesheet.webp']);
    await picker.locator('.adopt').waitFor();
    await check('files');
    assert.ok(await meet.isVisible(), 'Local Ember matches the published art');
    await meet.click();
    await story.getByText('The enthusiastic optimist').waitFor();
    await page.keyboard.press('Escape');
    await picker.waitFor();
    assert.ok(await meet.evaluate(el => el.getRootNode().activeElement === el));
    // Repeated native cancel requests can become non-cancelable. A single
    // press (even held down) must only close the story, never the preview.
    for (let i = 0; i < 6; i++) {
      await meet.click();
      await action('Back to picker').focus();
      await page.keyboard.down('Escape');
      if (i === 5) await page.keyboard.down('Escape');
      await page.keyboard.up('Escape');
      assert.ok(await picker.isVisible());
      assert.ok(await meet.evaluate(el => el.getRootNode().activeElement === el));
    }
    assert.ok(await picker.locator('.adopt').isEnabled());
    await close('Adopt pet on this browser');
    const before = await record();
    await open();
    await check('saved');
    assert.ok(await meet.isVisible());
    // An unrelated pet with the same display name cannot supply a profile.
    const manifest = JSON.parse(readFileSync('fixtures/ember/pet.json','utf8'));
    await picker.locator('input[type=file]').setInputFiles([
      {name:'pet.json', mimeType:'application/json', buffer:Buffer.from(JSON.stringify({
        ...manifest, displayName:'Floaty', id:'floaty', personality:'Ignored', url:'https://example.invalid/'
      }))}, {name:'spritesheet.webp', mimeType:'image/webp', buffer:readFileSync('fixtures/ember/spritesheet.webp')}
    ]);
    await picker.locator('.adopt').waitFor();
    assert.equal(await picker.locator('.stage bdi').textContent(), 'Floaty');
    assert.ok(await meet.isHidden());
    assert.equal(await picker.locator('.profile-source').getAttribute('href'),null);
    assert.equal(await picker.locator('.story p').allTextContents().then(parts => parts.join('')), '');
    await close();
    if (catalogue) {
      // The same legacy name with the original artwork identifies pet 010.
      await open();
      await picker.locator('input[type=file]').setInputFiles([
        {name:'pet.json', mimeType:'application/json', buffer:Buffer.from(JSON.stringify({
          ...manifest, displayName:'Floaty', id:'floaty'
        }))}, {name:'spritesheet.webp', mimeType:'image/webp', buffer:readFileSync('dist/floaty-2f58c7e74aec.webp')}
      ]);
      await picker.locator('.adopt').waitFor();
      assert.equal(await picker.locator('.stage bdi').textContent(), 'Bubble');
      assert.ok(await meet.isVisible());
      await close();
      assert.deepEqual(await record(), before);
    }
    await open();
    const [replacement] = await Promise.all([page.waitForEvent('filechooser'), files.click()]);
    await replacement.setFiles(['fixtures/ember/pet.json','fixtures/ember/spritesheet.webp']);
    await picker.locator('.adopt').waitFor();
    assert.ok(await action('Remove saved pet').isHidden());
    await check('replace');
    await close();
    assert.deepEqual(await record(), before);
    await open();
    const background = () => picker.evaluate(d => getComputedStyle(d).backgroundColor);
    const original = await background();
    const switchTheme = darkMode => page.evaluate(mode => {
      hostTest.themes = {darkMode:mode};
      hostTest.identity();
    },darkMode);
    await picker.locator('.pace').selectOption('lively');
    await check('pace');
    if (catalogue) {
      const headings = {Bubble:'The quiet companion', Ember:'The enthusiastic optimist', Sprout:'The shy little explorer'};
      for (const [name, heading] of Object.entries(headings)) {
        const preview = action(name + ' Preview');
        await preview.press('Enter');
        await picker.locator('[aria-pressed=true]').waitFor();
        assert.equal(await picker.locator('.trait').textContent(),heading);
        await picker.locator('.pace').selectOption('calm');
        await check('preview-' + name);
        await meet.press('Enter');
        await story.waitFor();
        const region = story.getByRole('region', {name:name + ' ' + heading});
        assert.ok(await region.evaluate(el => el.getRootNode().activeElement === el));
        assert.ok(await story.evaluate(el => {
          const description = el.getAttribute('aria-describedby').split(' ')
            .map(id => el.getRootNode().getElementById(id).textContent).join(' ');
          return description.includes('Preview') && !description.includes('Saved here');
        }));
        await check('profile-' + name, story);
        assert.equal(await story.locator('.story p').count(), 2);
        assert.ok(await story.locator('.story p').evaluateAll(nodes => nodes.every(n => n.innerText.trim().length > 100)));
        const source = story.getByRole('link',{name:/Codex Pets/});
        assert.equal(await source.getAttribute('href'), 'https://github.com/senyo888/codex-pets/blob/' +
          '7ec8850648ff506ac433c1e3d33bbe8d8a10fdc6/pets/' + (name === 'Bubble' ? 'floaty' : name.toLowerCase()) + '/README.md#personality');
        assert.equal(await source.getAttribute('rel'),'noopener noreferrer');
        assert.equal(await story.getByRole('link',{name:/CC BY/}).getAttribute('href'),
          'https://creativecommons.org/licenses/by/4.0/');
        assert.ok(await action('Use pet').isHidden());
        const back = action('Back to picker');
        if (name === 'Ember') {
          await page.setViewportSize({width:320, height:350});
          await page.evaluate(() => { document.documentElement.style.fontSize = '150%'; });
          await back.focus();
          assert.ok(await back.evaluate(el => {
            const d = el.closest('dialog'), rect = el.getBoundingClientRect();
            return d.scrollWidth <= d.clientWidth && rect.top >= 0 && rect.bottom <= innerHeight;
          }));
          await page.evaluate(() => { document.documentElement.style.fontSize = ''; });
          await page.setViewportSize({width,height});
        }
        await back.click();
        await picker.waitFor();
        assert.equal(await preview.getAttribute('aria-pressed'), 'true');
        assert.equal(await picker.locator('.pace').inputValue(), 'calm');
        assert.ok(await action('Use pet').isEnabled());
        assert.deepEqual(await record(), before);
      }
    }
    const pending = await picker.locator('.stage bdi').textContent();
    await switchTheme(theme !== 'dark');
    assert.notEqual(await background(), original);
    await switchTheme(undefined);
    assert.equal(await background(), original);
    assert.equal(await picker.locator('.stage bdi').textContent(), pending);
    assert.ok(await picker.locator('.apply').isEnabled());
    await summary.press('Enter');
    await picker.locator('.address').waitFor();
    await check('links');
    const url = picker.locator('.address');
    await url.fill('https://user:pass@example.invalid/');
    assert.ok(await picker.locator('.open-link').isDisabled());
    await url.fill('https://example.invalid/pet');
    assert.ok(await picker.locator('.open-link').isEnabled());
    await page.setViewportSize({width:568, height:320});
    await page.evaluate(() => { document.documentElement.style.fontSize = '150%'; });
    assert.ok(await picker.evaluate(d => {
      const box = selector => d.querySelector(selector).getBoundingClientRect();
      return Math.max(box('.choose').bottom, box('summary').bottom) <= box('.downloads').top + 1;
    }), 'Large file label must not cover the downloads');
    await summary.press('Enter');
    await page.setViewportSize({width:320, height:350});
    const cancel = action('Cancel');
    await cancel.focus();
    assert.ok(await cancel.evaluate(el => {
      const d = el.closest('dialog'), r = el.getBoundingClientRect();
      return d.scrollWidth <= d.clientWidth && r.top >= 0 && r.bottom <= innerHeight;
    }));
    await close();
    assert.deepEqual(await record(), before);
    await page.setViewportSize({width,height});
    await page.evaluate(() => { document.documentElement.style.fontSize = ''; });
    await open();
    await summary.click();
    assert.equal(await url.inputValue(), '');
    assert.ok(await picker.locator('.open-link').isDisabled());
    await page.keyboard.press('Escape');
    await picker.waitFor({ state: 'detached' });
    await quiet();
    console.log('PASS fit, file chooser, host theme, zoom and cancel', width, theme);
  } finally { await context.close(); }
}
matrix(exercise, catalogue && comparePreviews).catch(error => { console.error(error); process.exitCode = 1; });
