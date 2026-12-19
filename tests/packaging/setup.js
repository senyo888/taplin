// Offline onboarding experiment. Appended only to the synthetic button variant.
// The store contains the same three public images for every user of this origin.
// It cannot name an account, select a pet or override a saved adoption.
const residentPins = RESIDENT_PINS;
let residentPack;

function packStore(write, signal) {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();
    const request = indexedDB.open('taplin-52e-fixture', 1);
    let tx, done = false;
    const stop = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      signal?.removeEventListener('abort', fail);
    };
    const fail = () => {
      if (done) return;
      stop();
      try { tx?.abort(); } catch { /* Already finished. */ }
      reject(new Error('Storage unavailable'));
    };
    const timer = setTimeout(fail, 4000);
    signal?.addEventListener('abort', fail, {once:true});
    request.onupgradeneeded = () => {
      if (done) request.transaction.abort();
      else request.result.createObjectStore('images');
    };
    request.onerror = request.onblocked = fail;
    request.onsuccess = () => {
      const db = request.result;
      try {
        if (done) return;
        tx = db.transaction('images', write ? 'readwrite' : 'readonly');
        tx.onabort = fail;
        const store = tx.objectStore('images');
        const req = write ? store.put(write, 'trio') : store.get('trio');
        tx.oncomplete = () => { stop(); resolve(req.result); };
      } catch { fail(); } finally { db.close(); }
    };
  });
}

async function verifyResident(entry, bytes) {
  if (!(bytes instanceof ArrayBuffer) || bytes.byteLength !== entry.size) return false;
  if (crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return 'sha256-' + btoa(String.fromCharCode(...new Uint8Array(digest))) === entry.integrity;
  }
  // Use the same bounded Base64 chunk pins as the single-file build on HTTP.
  const encoded = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(new Blob([bytes]));
  });
  for (let i = 0; i < encoded.length; i += 131072) {
    await new Promise(resolve => setTimeout(resolve, 0));
    if (displayTag(encoded.slice(i, i + 131072)) !== residentPins[entry.file][i / 131072]) return false;
  }
  return true;
}

async function catalogueAsset(entry, signal, thumbnail, cache) {
  if (!launchPets.includes(entry)) return localAsset(entry, signal, thumbnail, cache);
  signal.throwIfAborted();
  if (thumbnail || !residentPack) throw new Error('Resident images unavailable');
  return new Blob([residentPack[entry.file]], {type:'image/webp'});
}

// Called by the fixture only on its simulated first-use screen.
export async function prepareResidents() {
  try {
    const saved = await packStore();
    if (saved && (await Promise.all(launchPets.map(p => verifyResident(p, saved[p.file])))).every(Boolean)) {
      residentPack = saved;
      return;
    }
  } catch { /* The user can still try a download. */ }
  const box = document.createElement('main');
  box.id = 'adopt';
  document.body.append(box);
  const root = box.attachShadow({mode:'open'});
  root.innerHTML = `
    <style>
      :host { font:16px/1.45 system-ui; color-scheme:light dark; display:grid; place-items:center;
        min-height:100dvh; background:light-dark(#eef5ff,#0c121c); color:light-dark(#192640,#f1f5ff) }
      * { box-sizing:border-box }
      section { margin:12px; width:min(390px,100vw - 24px); border-radius:24px; padding:clamp(16px,5vw,26px);
        background:light-dark(white,#161f2e); border:1px solid light-dark(#d5e0ef,#34445b) }
      .at-home { width:44px; height:44px; margin-right:9px }
      strong,li { display:flex; align-items:center }
      strong {font-size:1.2rem; letter-spacing:-.04em}
      h1 {font-size:1.8rem; letter-spacing:-.045em; margin:18px 0 4px}
      p,small {color:light-dark(#475978,#b9c8de); margin:0}
      ul {list-style:none; margin:16px 0; padding:0}
      li {gap:14px; padding:10px 0}
      li+li {border-top:1px solid light-dark(#e3ebf4,#293448)}
      li svg {width:40px; height:40px; padding:8px; background:currentColor;
        background:color-mix(in srgb,currentColor 14%,transparent); border-radius:13px}
      li svg {color:light-dark(#2365ad,#95c9ff)}
      li:nth-child(2) svg {color:light-dark(#16715b,#80dfbe)}
      li:nth-child(3) svg {color:light-dark(#ac501b,#ffb47b)}
      small {display:block;font-size:.89rem}
      button {width:100%;background:light-dark(#205cba,#94c4ff);color:light-dark(white,#081e33);
        border:0;border-radius:15px;min-height:50px;font:inherit;font-weight:700;padding:10px}
      button + button {margin-top:8px}
      button:focus-visible {outline:3px solid currentColor;outline-offset:3px}
      button:not(:disabled){cursor:pointer}
      [role=status] {text-align:center;font-size:.84rem; margin:12px 0 0}
    </style>
    <section aria-labelledby="title"><strong>${atHomeLogo}Taplin</strong>
    <h1 id="title">Adopt a pet</h1>
    <p>Bring all three home, then choose who joins you on this dashboard.</p>
    <ul>${launchPets.map(p=>`<li>${speechPaw}<div><b>${p.name}</b><small>${petProfiles[p.id].title}</small></div></li>`).join('')}</ul>
    <button type="button">Download all three pets</button>
    <button type="button" hidden>Use for this visit</button>
    <p role="status">${(launchPets.reduce((sum,p)=>sum+p.size,0)/1e6).toFixed(1)} MB · Saved in this browser</p></section>`;
  return new Promise(resolve => {
    const [button, visit] = root.querySelectorAll('button');
    let verified;
    const accept = batch => {
      residentPack = batch;
      box.remove();
      resolve();
    };
    const status = root.querySelector('[role=status]');
    button.onclick = async () => {
      if (button.disabled) return;
      button.disabled = true;
      visit.hidden = true;
      visit.onclick = null;
      const batch = verified ?? {};
      const current = new AbortController();
      const abort = () => current.abort();
      window.addEventListener('pagehide', abort, {once:true});
      try {
        if (!verified) {
          for (const [i,entry] of launchPets.entries()) {
            button.textContent = 'Downloading ' + (i+1) + ' of 3';
            status.textContent = 'Checking ' + entry.name + '…';
            const blob = await localAsset(entry, current.signal, false, 'no-store');
            const bytes = await blob.arrayBuffer();
            if (!await verifyResident(entry, bytes)) throw new Error('Bad image');
            const decoded = await decodePet([new File([entry.manifest],'pet.json'),
              new File([blob],'spritesheet.webp')], () => !current.signal.aborted);
            discardPet(decoded);
            if (decoded?.name !== entry.name) throw new Error('Bad pet');
            batch[entry.file] = bytes;
          }
        }
        current.signal.throwIfAborted();
        // A retry after a quota failure needs only the transaction, even offline.
        verified = batch;
        button.textContent = 'Saving…';
        try {
          await packStore(batch, current.signal);
        } catch {
          current.signal.throwIfAborted();
          visit.hidden = false;
          visit.onclick = () => accept(batch);
          button.disabled = false;
          button.textContent = 'Try again';
          status.textContent = 'All three checked. This browser couldn’t save them.';
          return;
        }
        accept(batch);
      } catch {
        button.disabled = false;
        button.textContent = 'Try again';
        status.textContent = 'Couldn’t get all three pets. Check the installation and try again.';
      } finally { window.removeEventListener('pagehide', abort); }
    };
  });
}
