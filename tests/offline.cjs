// Offline browser contract. Requires an already installed Playwright library.
const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');
const { readFileSync, mkdirSync } = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { createHash } = require('node:crypto');
const root = path.resolve(__dirname, '..');
const file = name => path.join(root, name);
const preview = file('build/preview.html');
const { filename } = require('../hacs.json');
assert.equal(filename, 'taplin.js');
const moduleBytes = readFileSync(file('build/' + filename));
const captures = process.argv.includes('--capture') && file('test-results/preview');
if (captures) mkdirSync(captures, { recursive: true, mode: 0o700 });
const sources = (...names) => names.map(name => readFileSync(file(name), 'utf8')).join('\n');
const notices = '/*!\n' + sources('LICENSE', 'THIRD_PARTY_NOTICES.md') + '*/\n';
const brand = sources('src/brand.js').replace('TAPLIN_MASTER_SVG', () => sources('docs/assets/taplin.svg').trim()) + '\n';
assert.equal(moduleBytes.toString(), notices + brand + sources('src/native.js', 'src/conversation.js', 'src/pet-files.js', 'src/motion.js', 'src/travel.js', 'src/tilt.js',
  'src/catalogue.js', 'src/preferences.js', 'src/season.js', 'src/friends.js', 'src/pet-picker.js', 'src/taplin.js', 'src/assist.js', 'src/paw.js', 'src/welcome.js', 'src/scenery.js', 'src/view.js',
  'src/setup-rules.js', 'src/manage.js', 'src/setup.js', 'src/quick-start.js', 'src/card.js', 'src/view-address.js', 'src/overlay.js'));
const sample = name => readFileSync(file('fixtures/ember/' + name)).toString('base64');
assert.equal(readFileSync(preview, 'utf8'), readFileSync(file('fixtures/dashboard.html'), 'utf8')
  .replace('/* LAUNCHER */', () => moduleBytes.toString())
  .replace('/* HOST */', () => brand + sources('src/conversation.js', 'fixtures/assist.js', 'fixtures/host.js')
    .replace('PET_JSON_BASE64', sample('pet.json')).replace('PET_WEBP_BASE64', sample('spritesheet.webp'))));
console.log('Launcher SHA-256', createHash('sha256').update(moduleBytes).digest('hex'));

function instrument({ preferences, dashboard }) {
  const stats = window.stats = { opens: [], forbidden: [], observers: 0, listeners: 0, timers: 0, runs: [] };
  const deny = name => () => {
    stats.forbidden.push(name);
    throw new Error('Forbidden in disconnected fixture');
  };
  for (const name of ['localStorage', 'sessionStorage', 'caches']) {
    if (preferences && name === 'localStorage') continue;
    if (dashboard && name === 'localStorage') {
      Object.defineProperty(window, name, { value: {
        getItem(key) {
          if (key.startsWith('taplin:tilt:v1:')) return null;
          if (['movement','paw','size','scene'].some(kind => key.startsWith('tapling:'+kind+':v1:'))) return null;
          deny('unexpected preference')();
        },
        setItem: deny('unsolicited write'), removeItem: deny('unsolicited delete')
      } });
      continue;
    }
    Object.defineProperty(window, name, { get: deny(name) });
  }
  // A first visit can check for a previous opt-in but must not open a DB.
  if (!preferences) Object.defineProperty(window, 'indexedDB', {
    value: { databases: async () => [], open: deny('indexedDB') }
  });
  Object.defineProperty(navigator, 'mediaDevices', { get: deny('media') });
  Object.defineProperty(document, 'cookie', { get: deny('cookie'), set: deny('cookie') });
  for (const name of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource']) window[name] = deny(name);
  navigator.sendBeacon = deny('beacon');
  window.addEventListener('securitypolicyviolation', deny('CSP'));

  for (const name of ['ResizeObserver', 'IntersectionObserver']) {
    if (!window[name]) continue;
    window[name] = class extends window[name] {
      #active = false;
      observe(target, options) {
        super.observe(target, options);
        if (!this.#active) stats.observers++;
        this.#active = true;
      }
      disconnect() {
        if (this.#active) stats.observers--;
        this.#active = false;
        super.disconnect();
      }
    };
  }
  const active = new Map();
  window.pendingDelays = () => [...active.values()];
  for (const name of ['setTimeout', 'setInterval']) {
    const original = window[name];
    window[name] = (...args) => {
      const [callback, delay, ...rest] = args;
      const id = original(() => {
        if (name === 'setTimeout') active.delete(id);
        stats.timers = active.size;
        callback(...rest);
      }, delay);
      active.set(id, delay);
      stats.timers = active.size;
      return id;
    };
  }
  for (const name of ['clearTimeout', 'clearInterval']) {
    const clear = window[name];
    window[name] = id => {
      active.delete(id);
      stats.timers = active.size;
      clear(id);
    };
  }
  const listen = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function(type, fn, options) {
    if (options?.signal && !options.signal.aborted) {
      stats.listeners++;
      listen.call(options.signal, 'abort', () => stats.listeners--, { once: true });
    }
    return listen.call(this, type, fn, options);
  };
  customElements.whenDefined('taplin-launcher').then(Launcher => {
    const configure = Launcher.prototype.configure;
    const wrappers = new WeakMap();
    Launcher.prototype.configure = function(state, adapter) {
      if (typeof adapter?.runText === 'function') {
        if (!wrappers.has(adapter)) wrappers.set(adapter, {
          ...adapter,
          runText(request) {
            const { signal, pipeline, startStage, endStage, input, conversationId } = request;
            if (!(signal instanceof AbortSignal) || signal.aborted ||
                startStage !== 'intent' || endStage !== 'intent' || !input?.text.trim() ||
                Object.keys(input).length !== 1 ||
                Object.keys(request).length !== 5 + Number(Boolean(conversationId)) + Number(Boolean(adapter.conversation))) {
              stats.forbidden.push('invalid text request');
            }
            stats.runs.push({ pipeline, followUp: Boolean(conversationId) });
            return adapter.runText(request);
          }
        });
        return configure.call(this, state, wrappers.get(adapter));
      }
      if (typeof adapter?.openText !== 'function') return configure.call(this, state, adapter);
      if (!wrappers.has(adapter)) wrappers.set(adapter, {
        ...adapter,
        openText(request) {
          const { signal, ...payload } = request;
          if (!(signal instanceof AbortSignal) || signal.aborted) stats.forbidden.push('invalid signal');
          stats.opens.push(payload);
          return adapter.openText(request);
        }
      });
      return configure.call(this, state, wrappers.get(adapter));
    };
  });
}

async function offlinePage(browser, width, height, theme, reduced, preferences = false, fixture = preview, dashboard = false) {
  const url = dashboard ? 'http://127.0.0.1/taplin/test' : pathToFileURL(fixture).href;
  const options = {
    offline: true, serviceWorkers: 'block', hasTouch: true, viewport: { width, height },
    colorScheme: theme, reducedMotion: reduced ? 'reduce' : 'no-preference'
  };
  const page = preferences ? await (await browser.newContext(options)).newPage() : await browser.newPage(options);
  const errors = [];
  page.setDefaultTimeout(3200);
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', m => { if (['warning', 'error'].includes(m.type())) errors.push(m.text()); });
  page.on('request', request => { if (request.url() !== url) errors.push('unexpected resource'); });
  await page.route('**/*', route => {
    if (route.request().url() !== url) return route.abort();
    if (dashboard) return route.fulfill({ contentType: 'text/html', body: readFileSync(fixture) });
    return route.continue();
  });
  await page.addInitScript(instrument, { preferences, dashboard });
  await page.goto(url);
  return { page, errors };
}

async function matrix(exercise, probe) {
  for (const engine of [chromium, webkit]) {
    const options = engine === chromium
      ? { executablePath: process.env.CHROMIUM_EXECUTABLE,
          args: ['--disable-background-networking', '--host-resolver-rules=MAP * ~NOTFOUND'] }
      : { executablePath: process.env.WEBKIT_EXECUTABLE };
    const browser = await engine.launch({ headless: true, ...options });
    try {
      console.log(engine.name(), browser.version());
      if (probe) await probe(browser);
      for (const config of [[320, 640, 'dark', true], [390, 844, 'light', false],
        [736, 900, 'dark', false], [1180, 780, 'light', true]]) {
        await exercise(browser, ...config);
      }
    } finally {
      await browser.close();
    }
  }
}

module.exports = { chromium, webkit, captures, moduleBytes, matrix, offlinePage };
