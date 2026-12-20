// A missing file can leave a cacheable 404 even after a successful repair.
// An integrity mismatch can instead reject fetch before it returns a response.
async function fetchManagedArtwork(url, options) {
  if (options.cache !== 'default') return fetch(url, options);
  try {
    const response = await fetch(url, options);
    if (response.status !== 404) return response;
  } catch (error) {
    if (!(error instanceof TypeError)) throw error;
  }
  // Replace that one cached entry. Share the original deadline, cancellation,
  // integrity pin, origin and credential restrictions across both attempts.
  options.signal.throwIfAborted();
  return fetch(url, { ...options, cache: 'reload' });
}
