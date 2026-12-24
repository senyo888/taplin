// Compare the exact served header and every byte of the versioned body.
// Each block ends on a UTF-8 boundary. Never buffer a second full module.
async function verifyLauncherBody(response, signal, problem) {
  const reader = response.body.getReader();
  const header = new TextEncoder().encode('const marketplaceParts = ' + JSON.stringify(marketplaceParts) + ';\n');
  const block = new Uint8Array(131072);
  let index = -1, used = 0, complete = false;
  try {
    for (;;) {
      signal.throwIfAborted();
      const {done, value} = await reader.read();
      signal.throwIfAborted();
      if (done) {
        complete = true;
        return index === marketplaceParts.length && !used ? undefined : problem;
      }
      for (let offset = 0; offset < value.length;) {
        if (index === marketplaceParts.length) return problem;
        const size = index < 0 ? header.length : marketplaceParts[index][0];
        if (!Number.isInteger(size) || size < 1 || size > block.length) return problem;
        const take = Math.min(size - used, value.length - offset);
        block.set(value.subarray(offset, offset + take), used);
        offset += take;
        used += take;
        if (used !== size) continue;
        if (index < 0) {
          if (!header.every((byte,i) => byte === block[i])) return problem;
        } else {
          const bytes = block.subarray(0, size);
          let hash;
          if (crypto.subtle) {
            const raw = await crypto.subtle.digest('SHA-256', bytes);
            hash = Array.from(new Uint8Array(raw), n => n.toString(16).padStart(2,'0')).join('');
          } else {
            // Yield to cancellation and input on local HTTP dashboards.
            const text = new TextDecoder('utf-8', {fatal:true, ignoreBOM:true}).decode(bytes);
            hash = displayTag(text);
            await new Promise(resolve => setTimeout(resolve, 0));
          }
          signal.throwIfAborted();
          if (hash !== marketplaceParts[index][1]) return problem;
        }
        index++;
        used = 0;
      }
    }
  } finally {
    if (!complete) await reader.cancel();
    reader.releaseLock();
  }
}
