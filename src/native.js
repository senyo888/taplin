// Only an explicitly supplied host callback can receive this action. This
// module never discovers a dashboard, dispatches a DOM event or opens a URL.
class HandoffError extends Error {
  constructor(shown) {
    super();
    this.shown = shown;
  }
}

// A pending open can be cancelled with Escape even when tapping did not
// focus the launcher. Once the dialog opens, the host owns its keyboard.
const openingNative = new WeakSet();

function validSelection(pipeline) {
  return typeof pipeline === 'string' && pipeline.length > 0 && pipeline.length <= 128 &&
    pipeline === pipeline.trim() && !/[\p{Cc}\p{Cf}]/u.test(pipeline);
}

function nativeAdapter({ pipeline = 'preferred', dispatch } = {}) {
  if (!validSelection(pipeline)) throw new TypeError('Invalid assistant selection');
  const action = Object.freeze({ action: 'assist', pipeline_id: pipeline, start_listening: false });
  return Object.freeze({
    pipeline,
    openText(request) {
      const { signal } = request;
      if (request.pipeline !== pipeline || request.startListening !== false ||
          !(signal instanceof AbortSignal) || typeof dispatch !== 'function') {
        throw new Error('Text handoff unavailable');
      }
      signal.throwIfAborted();
      return new Promise((resolve, reject) => {
        const lifetime = new AbortController();
        openingNative.add(signal);
        let shown = false, settled = false;
        function finish(error) {
          if (settled) return;
          settled = true;
          openingNative.delete(signal);
          clearTimeout(timer);
          signal.removeEventListener('abort', cancel);
          lifetime.abort();
          if (error) reject(error);
          else resolve();
        }
        const cancel = () => finish(new DOMException('Stopped', 'AbortError'));
        const failed = () => finish(new HandoffError(shown));
        // Bound only the wait for opening. A confirmed dialog stays open
        // until the host reports dismissal or the owning view is cancelled.
        const timer = setTimeout(failed, 2500);
        signal.addEventListener('abort', cancel, { once: true });
        const lifecycle = Object.freeze({
          signal: lifetime.signal,
          opened() {
            if (settled || shown) return;
            shown = true;
            openingNative.delete(signal);
            clearTimeout(timer);
          }
        });
        try {
          const dismissed = dispatch(action, lifecycle);
          if (typeof dismissed?.then !== 'function') return failed();
          // Ignore any returned data. Only an observed dismissal completes
          // this handoff. Rejections never cause a second dispatch.
          Promise.resolve(dismissed).then(() => shown ? finish() : failed(), failed);
        } catch {
          failed();
        }
      });
    }
  });
}
