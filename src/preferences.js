// Only an opted-in host with stable identifiers can offer browser preferences.
// A session object still owns all transient state, including unfinished imports.
function preferenceKey(state) {
  const scope = state?.preferences;
  if (!state?.petScope || typeof state.petScope !== 'object' || !scope) return;
  const key = [scope.instance, scope.account, scope.dashboard];
  if (key.every(id => typeof id === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(id))) {
    return JSON.stringify(key);
  }
}

const preferenceDB = 'tapling-preferences';
const unavailable = 'Could not read saved choices. Changes are temporary.';
const defaultMovement = 'wander';

function movementMode(value) {
  return ['stay', 'wander', 'playful'].includes(value) ? value : defaultMovement;
}

// Enumerating is read-only even on a clean profile. Bound it on resume as
// well as startup so one stalled request cannot hold the visit queue open.
async function preferenceStoreExists(signal) {
  signal.throwIfAborted();
  let timer, cancel;
  try {
    const list = await Promise.race([indexedDB.databases(), new Promise((_, reject) => {
      cancel = () => reject(new Error('Preferences unavailable'));
      timer = setTimeout(cancel, 2500);
      signal.addEventListener('abort', cancel, { once: true });
    })]);
    signal.throwIfAborted();
    return list.some(db => db.name === preferenceDB);
  } finally {
    clearTimeout(timer);
    if (cancel) signal.removeEventListener('abort', cancel);
  }
}

// Close every connection after scheduling its one transaction. Cancel late
// opens and upgrades when the picker closes or the session changes.
function withStore(signal, write, task, interrupted) {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const request = indexedDB.open(preferenceDB, 1);
    let tx, done = false;
    const finish = (success, result) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      signal.removeEventListener('abort', cancel);
      if (success) resolve(result);
      else reject(new Error('Preferences unavailable'));
    };
    const cancel = () => {
      try { tx?.abort(); } catch (error) {
        // A write past its commit point cannot be cancelled. Its completion
        // or abort event is authoritative even if delivery was delayed.
        if (write && error.name === 'InvalidStateError') {
          clearTimeout(timer);
          if (signal.aborted) interrupted?.();
          return;
        }
      }
      finish(false);
    };
    const timer = setTimeout(cancel, 3000);
    signal.addEventListener('abort', cancel, { once: true });
    request.onblocked = request.onerror = cancel;
    request.onupgradeneeded = () => {
      if (done || !write) request.transaction.abort();
      else request.result.createObjectStore('choices');
    };
    request.onsuccess = () => {
      const db = request.result;
      try {
        if (done) return;
        tx = db.transaction('choices', write ? 'readwrite' : 'readonly');
        tx.onabort = () => finish(false);
        const result = task(tx.objectStore('choices'));
        tx.oncomplete = () => finish(true, result);
      } catch {
        cancel();
      } finally {
        db.close();
      }
    };
  });
}

function restoredPet({ name, pixels, motions, pace, version }) {
  if (name === null && pixels === undefined) return;
  if (typeof name !== 'string' || name.length > 128 || checkedPetName(name) !== name ||
      !(pixels instanceof Uint8ClampedArray) || pixels.byteLength !== stripWidth * cellHeight * 4) {
    throw new Error('Invalid saved artwork');
  }
  const strip = idleStrip();
  const ctx = strip.getContext('2d', { willReadFrequently: true });
  ctx.putImageData(new ImageData(pixels, stripWidth, cellHeight), 0, 0);
  const displayName = checkedIdleName(ctx, name);
  const rows = {};
  if (version === 2) {
    for (const [key, , , count] of extraPoses) {
      if (usableFrames(motions?.[key], count)) rows[key] = motions[key];
    }
  }
  return { name: displayName, strip, motions: rows,
    pace: version === 2 && typeof pace === 'string' && Object.hasOwn(petPaces, pace) ? pace : 'normal' };
}

function validPosition(value) {
  const unit = n => Number.isFinite(n) && n >= 0 && n <= 1;
  return value === null || (unit(value?.x) && unit(value?.y) && Object.keys(value).length === 2);
}

function validChoice(value) {
  return (value?.version === 1 || value?.version === 2) &&
    typeof value.token === 'string' && /^[a-f0-9]{32}$/.test(value.token) &&
    validPosition(value.position);
}

// The image and its initial position commit together. Subsequent moves must
// survive an immediate reload. Only two fractions and a random generation
// token go into synchronous storage, never pixels, labels or session data.
class PetPreferences {
  #key;
  #session;
  #readConfirmed = false;
  #deferred;
  #token;
  #unreadable;
  #placement;
  friend;
  loaded = false;
  position = null;
  movement = defaultMovement;
  problem = '';

  constructor(key, session, visitors = false) {
    if (visitors) this.friend = new VisitingFriend(key, session, this.#invalidate);
    this.#key = key;
    this.#session = session;
    this.#placement = 'tapling:position:' + key;
  }

  // Closing a picker after commit but before delivery can suppress painting
  // the result. Make the next active mount read disk before accepting edits.
  #invalidate = () => {
    this.loaded = this.#readConfirmed = false;
    this.#deferred = undefined;
  };

  get deferred() { return Boolean(this.#deferred); }
  get saved() { return Boolean(this.#token); }
  get available() { return !this.#session || this.#readConfirmed; }

  #latestPosition() {
    if (!this.saved) return;
    try {
      const latest = JSON.parse(localStorage.getItem(this.#placement));
      if (latest?.token === this.#token && validPosition(latest.position)) return latest.position;
    } catch { /* Use the last known position. */ }
  }

  async load(signal) {
    this.loaded = false;
    this.#readConfirmed = false;
    this.#token = this.#unreadable = undefined;
    this.problem = '';
    this.#deferred = undefined;
    try {
      const exists = await preferenceStoreExists(signal);
      let record;
      if (this.friend) {
        const {visitor, regular, fallback} = await this.friend.restore(signal, exists);
        if (signal.aborted) return discardPet(visitor);
        if (visitor) {
          this.#deferred = {};
          this.#readConfirmed = true;
          return visitor;
        }
        if (fallback) this.problem = 'Could not read the visiting friend. Your regular pet is still saved.';
        record = regular;
      } else if (exists) {
        const request = await withStore(signal, false, store => { this.#session?.(); return store.get(this.#key); });
        signal.throwIfAborted();
        this.#session?.();
        record = request.result;
      }
      this.#readConfirmed = true;
      if (record === undefined) {
        if (this.#session) return;
        // The artwork store confirmed removal. A leftover or inaccessible
        // position must not prevent the preview from resetting as well.
        this.position = null;
        this.movement = defaultMovement;
        try {
          if (exists && localStorage.getItem(this.#placement) !== null) {
            this.problem = 'A saved position remains. Choose Forget and reset to remove it.';
          }
        } catch {
          this.problem = 'Allow browser storage to check the last position.';
        }
        return null;
      }
      if (!validChoice(record)) throw new Error('Invalid saved choice');
      this.#unreadable = record.token;
      const pet = restoredPet(record);
      if (this.#session && !pet) throw new Error('Missing adopted pet');
      this.movement = movementMode(record.movement);
      this.#token = record.token;
      this.#unreadable = undefined;
      if (this.#session) return pet;
      this.position = this.#latestPosition();
      if (this.position === undefined) {
        this.position = record.position;
        this.problem = 'Last position unavailable. Using the original saved position.';
      }
      return pet;
    } catch {
      if (!signal.aborted) this.problem = unavailable;
    } finally {
      if (!signal.aborted) this.loaded = true;
    }
  }

  // Only the picker can replace an adoption. Capture its generation before
  // showing those controls. Never decode or retain the underlying artwork.
  async preparePicker(signal) {
    const pending = this.#deferred;
    if (!pending) return;
    try {
      this.#session();
      const request = await withStore(signal, false, store => { this.#session?.(); return store.get(this.#key); });
      signal.throwIfAborted();
      this.#session();
      if (pending !== this.#deferred) return;
      const record = request.result;
      if (record !== undefined && !validChoice(record)) throw new Error('Invalid saved choice');
      this.#token = record?.token;
      this.#deferred = undefined;
      this.problem = '';
    } catch {
      if (!signal.aborted && pending === this.#deferred) {
        this.problem = 'Could not check your regular pet. Reopen the picker before replacing it.';
      }
    }
  }

  // Check the previous generation inside the write transaction. A stale tab
  // cannot replace or remove a different saved pet without reloading first.
  async #replace(next, signal) {
    if (!this.available || this.#deferred) throw new Error('Reload to check saved choices');
    this.#session?.();
    const previous = this.#token ?? this.#unreadable;
    let visit;
    await withStore(signal, true, store => {
      this.#session?.();
      visit = this.friend?.standDown(store);
      const current = store.get(this.#key);
      current.onsuccess = () => {
        try { this.#session?.(); } catch {
          // Session invalidation can synchronously close the picker and
          // abort this same transaction through the signal listener.
          if (!signal.aborted) store.transaction.abort();
          return;
        }
        const value = current.result;
        const matches = value === undefined ? previous === undefined :
          validChoice(value) ? value.token === previous : !next;
        if (!matches) {
          store.transaction.abort();
          return;
        }
        if (next) store.put(next, this.#key);
        else store.delete(this.#key);
      };
    }, this.#invalidate);
    this.friend?.commit(visit, signal);
    signal.throwIfAborted();
  }

  // A second tab can commit a newer pet before our completion event arrives.
  // Only update synchronous storage during a read transaction that still
  // sees our generation. A competing IDB writer must wait for that read.
  async #publishPosition(signal, token, publish) {
    // The artwork transaction has already committed. Closing the picker
    // during this final read must trigger a reload before another edit.
    signal.addEventListener('abort', this.#invalidate, { once: true });
    try {
      let published = false;
      await withStore(signal, false, store => {
        const current = store.get(this.#key);
        current.onsuccess = () => {
          if (signal.aborted || (token ? current.result?.token !== token : current.result !== undefined)) return;
          try {
            publish();
            published = true;
          } catch { /* Storage may be disabled or full. */ }
        };
      });
      if (!published) throw new Error('Position unavailable');
    } finally {
      signal.removeEventListener('abort', this.#invalidate);
    }
  }

  async save(pet, position, signal, keepPosition, movement) {
    const token = Array.from(crypto.getRandomValues(new Uint8Array(16)),
      n => n.toString(16).padStart(2, '0')).join('');
    const pixels = pet?.strip.getContext('2d').getImageData(0, 0, stripWidth, cellHeight).data;
    // A dashboard adoption has its own four-part key. Never copy a position,
    // movement setting or assistant into it, including when changing layout.
    if (this.#session) {
      await this.#replace({ version: 2, token, name: pet.name, position: null, pixels,
        motions: pet.motions, pace: pet.pace }, signal);
      this.#token = token;
      this.problem = '';
      return;
    }
    // A card cannot move. Keep the most recent floating position for this
    // generation, including a move in a second tab during the async write.
    // A stored null intentionally resets the position to its starting corner.
    const current = () => {
      const latest = this.#latestPosition();
      return latest === undefined ? this.position : latest;
    };
    if (keepPosition) position = current();
    await this.#replace({ version: 2, token, name: pet?.name ?? null, position, pixels,
      motions: pet?.motions, pace: pet?.pace, movement }, signal);
    if (keepPosition) position = current();
    this.#token = token;
    this.movement = movement;
    this.position = position;
    this.problem = '';
    try {
      await this.#publishPosition(signal, token, () => {
        localStorage.setItem(this.#placement, JSON.stringify({ token, position }));
      });
    } catch {
      signal.throwIfAborted();
      this.problem = 'Pet saved. New moves will only last for this session.';
    }
    return this.problem;
  }

  async forget(signal) {
    await this.#replace(undefined, signal);
    this.#token = undefined;
    this.#unreadable = undefined;
    this.position = null;
    this.movement = defaultMovement;
    this.problem = '';
    if (this.#session) return;
    try {
      await this.#publishPosition(signal, undefined, () => localStorage.removeItem(this.#placement));
    } catch {
      signal.throwIfAborted();
      this.problem = 'Pet removed. Allow browser storage to clear the last position.';
    }
    return this.problem;
  }

  move(position) {
    if (this.#session || !this.saved) return;
    this.position = position;
    try {
      const token = this.#token;
      if (JSON.parse(localStorage.getItem(this.#placement))?.token !== token) throw new Error();
      localStorage.setItem(this.#placement, JSON.stringify({ token, position }));
      this.problem = '';
    } catch {
      this.problem = 'Position not saved. Reload to check your saved choices.';
      return this.problem;
    }
  }
}
