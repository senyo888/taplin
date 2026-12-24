// Both formats can be served under the very same versioned URL. Compare the
// actual file before setup and writes, including at a punctuation-free HACS tag.
const singleFile = typeof marketplaceParts !== 'undefined';
function marketplaceSetupIssue() {
  const url = new URL(import.meta.url);
  if (url.origin === location.origin && /^https?:$/.test(url.protocol) && !url.hash) {
    if (singleFile && url.pathname === '/hacsfiles/taplin/taplin.js') {
      const tag = /^\?hacstag=(\d+)$/.exec(url.search)?.[1];
      const suffix = marketplaceVersion.replaceAll('.', '');
      if (tag && tag.length > suffix.length && tag.endsWith(suffix)) return;
    }
    if (url.pathname === '/local/community/taplin/taplin.js' &&
        /^\?v=\d+-(.+)$/.exec(url.search)?.[1] === marketplaceVersion) return;
  }
  return 'Check the installed Taplin version and its resource address. Reload Home Assistant after reinstalling.';
}

// Only reuse the validator of a byte-verified module at this exact URL.
// Explicit installation checks always read both full responses. An absent
// validator or a server that ignores the condition also costs a full read.
let verifiedTag;
async function marketplaceBytes(url, signal, editing = false) {
  const tag = editing && verifiedTag;
  const response = await fetch(url, {
    mode:'same-origin', credentials:'omit', redirect:'error', referrerPolicy:'no-referrer',
    headers:tag ? {'If-None-Match':tag} : {}, signal, cache:'no-store'
  });
  const problem = 'The launcher has changed. Reload, then reinstall Taplin with the original installer if needed.';
  const current = response.headers.get('etag');
  signal.throwIfAborted();
  if (response.url === import.meta.url) {
    if (tag && response.status === 304 && (!current || current === tag)) return;
    if (response.status === 200 && /^(application|text)\/javascript(?:;|$)/i.test(response.headers.get('content-type') || '')) {
      const issue = await verifyLauncherBody(response,signal,problem);
      signal.throwIfAborted();
      verifiedTag = !issue && /^"[\x21\x23-\x7e]+"$/.test(current) ? current : undefined;
      return issue;
    }
  }
  await response.body?.cancel();
  return problem;
}

async function checkEditorFile(signal) {
  const issue = marketplaceSetupIssue() || await marketplaceBytes(new URL(import.meta.url),signal,true);
  signal.throwIfAborted();
  return issue;
}
