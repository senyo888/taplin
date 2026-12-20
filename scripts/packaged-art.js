// The private single-file candidate decodes one pinned sheet on demand.
// An embedded digest detects damaged bytes, not a tampered module.
const packagedSheets = TAPLIN_SHEETS;
async function cataloguePet(pet, signal) {
  const bytes = await catalogueAsset(pet, signal, false);
  return [new File([pet.manifest], 'pet.json'), new File([bytes], 'spritesheet.webp', {type:'image/webp'})];
}
async function catalogueAsset(entry, signal, thumbnail) {
  if (!visitingPets.includes(entry) && (thumbnail || !launchPets.includes(entry))) throw new Error('Bundled catalogue unavailable');
  const pet = thumbnail ? entry.preview : entry;
  signal.throwIfAborted();
  const [source, hashes] = packagedSheets[pet.file];
  if (source.length !== Math.ceil(pet.size / 3) * 4) throw new Error('Missing bundled sheet');
  // Local HTTP lacks SubtleCrypto. Check small ASCII chunks against separate
  // pins, yielding to input and cancellation while checking an asset.
  if (!crypto.subtle) {
    const chunk = 131072;
    for (let offset = 0; offset < source.length; offset += chunk) {
      await new Promise(resolve => setTimeout(resolve, 0));
      signal.throwIfAborted();
      if (displayTag(source.slice(offset, offset + chunk)) !== hashes[offset / chunk]) {
        throw new Error('Damaged bundled artwork');
      }
    }
  }
  let bytes;
  if (Uint8Array.fromBase64) {
    bytes = Uint8Array.fromBase64(source);
  } else {
    const raw = atob(source);
    bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  }
  if (bytes.length !== pet.size) throw new Error('Incomplete bundled artwork');
  if (crypto.subtle) {
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    if ('sha256-' + btoa(String.fromCharCode(...hash)) !== pet.integrity) throw new Error('Damaged bundled artwork');
  }
  signal.throwIfAborted();
  return new Blob([bytes], {type:thumbnail ? 'image/png' : 'image/webp'});
}
