// For both branch and release installations compare the registration,
// executing build and freshly served bytes without importing a second module.
// After an interrupted install, a cached module can be running under
// another build's address. URL equality with the registry alone is insufficient.
// Core uses the first seven hex digits of the installed commit for a
// default-branch installation. That cache key is not a release version.
// Check the served launcher against the running one before editing or saving.
function marketplaceBranch() {
  return /^\?v=[0-9]+-[0-9a-f]{7}$/.test(new URL(import.meta.url).search);
}

function marketplaceSetupIssue() {
  const url = new URL(import.meta.url);
  if (url.origin !== location.origin || url.pathname !== '/local/community/taplin/taplin.js' ||
      !/^https?:$/.test(url.protocol) || url.hash) {
    return 'Reload Home Assistant. Check that there is only one Taplin resource from Marketplace.';
  }
  const version = /^\?v=[0-9]+-(.+)$/.exec(url.search)?.[1];
  if (version !== marketplaceVersion && !marketplaceBranch()) {
    return 'The registered version differs from this window. Reload, then reinstall Taplin in Marketplace if needed.';
  }
}

async function marketplaceLauncher(admin, signal, stillHere) {
  const item = registeredModule(await admin.read('lovelace/resources'), false);
  if (!stillHere()) return 'Check stopped.';
  const url = new URL(import.meta.url);
  if (!item || new URL(item.url, location.origin).href !== url.href) {
    return 'Reload Home Assistant. Check that there is only one Taplin resource from Marketplace.';
  }
  const issue = marketplaceSetupIssue();
  if (issue) return issue;
  return marketplaceBytes(url, signal);
}

async function marketplaceBytes(url, signal) {
  const response = await fetch(url, {
    mode:'same-origin', credentials:'omit', redirect:'error', referrerPolicy:'no-referrer',
    signal, cache:'no-store'
  });
  const problem = 'The launcher does not match this installation. Reload, then reinstall Taplin in Marketplace if needed.';
  if (response.status !== 200 || response.url !== url.href ||
      !/^(application|text)\/javascript(?:;|$)/i.test(response.headers.get('content-type') || '')) return problem;

  // Limit decoded bytes even for compressed or chunked responses. Keep a BOM
  // if present so that changing the file prefix cannot produce a match.
  const reader = response.body.getReader();
  const bytes = new Uint8Array(1024 * 1024);
  let used = 0;
  for (;;) {
    const {done, value} = await reader.read();
    if (done) break;
    if (used + value.length > bytes.length) {
      await reader.cancel();
      return problem;
    }
    bytes.set(value, used);
    used += value.length;
  }
  const text = new TextDecoder('utf-8', {fatal:true, ignoreBOM:true}).decode(bytes.subarray(0, used));
  const header = "const marketplaceDigest = '" + marketplaceDigest + "';\n";
  if (!text.startsWith(header) || displayTag(text.slice(header.length)) !== marketplaceDigest) return problem;
}

function marketplaceChecks(row, admin, stillHere) {
  // Share the opening check. An interrupted upgrade can change the files
  // without changing the resource, so verify both again after reading artwork.
  let launcher;
  const check = signal => launcher ??= marketplaceLauncher(admin, signal, stillHere);
  const groups = [];
  function group(label, pets) {
    row(label, signal => {
      const task = inspect(pets, signal);
      groups.push(task);
      return task;
    });
  }
  async function inspect(pets, signal) {
    if (await check(signal)) return 'Check the launcher first.';
    for (const pet of pets) {
      if (!stillHere()) return;
      try {
        await catalogueAsset(pet, signal, false, 'no-store');
        if (pet.preview && stillHere()) await catalogueAsset(pet, signal, true, 'no-store');
      } catch {
        return pet.name + ' artwork could not be verified. Check the connection or reinstall Taplin in Marketplace.';
      }
    }
  }
  group('Bubble, Sprout and Ember', launchPets);
  group('Visitors and previews', visitingPets);
  row('Launcher and version', async signal => {
    const problem = await check(signal);
    if (problem) return problem;
    await Promise.allSettled(groups);
    if (!stillHere()) return;
    const changed = await marketplaceBytes(new URL(import.meta.url), signal);
    if (changed || !stillHere()) return changed;
    const latest = registeredModule(await admin.read('lovelace/resources'), false);
    if (!latest || new URL(latest.url, location.origin).href !== import.meta.url) {
      return 'The registration changed during the check. Reload Home Assistant and check again.';
    }
  }, () => marketplaceVersion);
  let assigned = false;
  row('Floating setup', async () => {
    // A new card-only installation has no floating settings yet.
    const item = await admin.settings(stillHere);
    if (item.owner && !item.revision) return 'Setup was interrupted. Finish setup in Set up Taplin.';
    const policy = parseSettings(item.text);
    assigned = Boolean(policy.targets.length || policy.links.length);
  }, () => assigned ? 'Configured' : 'None saved');
}
