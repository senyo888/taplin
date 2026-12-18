// Only Home Assistant supplies pipelines. Never treat an agent ID as a pipeline.
const trialQuestions = Object.freeze(['What time is it?', 'What day is it?']);

function assistantChoices(listing, picker) {
  const rows = Array.isArray(listing?.pipelines) ? listing.pipelines : [];
  const seen = new Set(), duplicates = new Set();
  for (const row of rows) {
    if (!row) continue;
    if (seen.has(row.id)) duplicates.add(row.id);
    seen.add(row.id);
  }
  const choices = [];
  for (const row of rows) {
    const id = row?.id;
    if (!validSelection(id) || duplicates.has(id) || id === 'preferred' || id === 'last_used') continue;
    const engine = row.conversation_engine;
    const builtIn = engine === 'conversation.home_assistant' || engine === 'homeassistant';
    if (!builtIn && (picker !== 'all' || !validSelection(engine) || !/^conversation\.[a-z0-9_]+$/.test(engine))) continue;
    if (picker && !validSelection(row.name)) continue;
    choices.push(Object.freeze({ id, name: row.name, engine, builtIn, preferred: id === listing.preferred_pipeline }));
  }
  return choices;
}

// Classify only a structured refusal. Never display provider text or infer a
// permission problem from a timeout, unmatched sentence or unknown error.
function assistFailure(error) {
  return error?.code === 'unauthorized' ?
    new DOMException('Access denied', 'AssistDeniedError') : new Error('Assist failed');
}

// A short, tab-local handoff between mounts. Keep no DOM, view, live request,
// consent flag or adapter. A return must pass a fresh signed-in lookup.
const pausedChats = new Map();
const pauseDuration = 5 * 60 * 1000;
let leavingPage = false;

function forgetChat(key) {
  const entry = pausedChats.get(key);
  if (!entry) return;
  pausedChats.delete(key);
  clearTimeout(entry.timer);
  entry.connection.removeEventListener?.('disconnected', entry.drop);
}

function checkChatSession(context) {
  for (const [key, entry] of pausedChats) {
    if (!context || entry.connection !== context.connection || context.connection.connected === false ||
        entry.id !== context.id || entry.admin !== context.admin || entry.owner !== context.owner ||
        Date.now() >= entry.until || performance.now() >= entry.deadline) forgetChat(key);
  }
}

// A stale view must only discard conversations owned by its outgoing login.
function forgetSessionChats(context) {
  for (const [key, entry] of pausedChats) {
    if (entry.connection === context.connection && entry.id === context.id &&
        entry.admin === context.admin && entry.owner === context.owner) forgetChat(key);
  }
}

// A WebView can suspend timers or put the entire page into the back-forward cache.
window.addEventListener('pagehide', () => { leavingPage = true; checkChatSession(); }, true);
window.addEventListener('storage', event => {
  for (const key of pausedChats.keys()) {
    if (event.key === null || event.key === 'tapling:assistant:v1:' + key) forgetChat(key);
  }
});

function rememberChat(key, { id, admin, owner, connection }, policy, data, overlay) {
  forgetChat(key);
  if (leavingPage || connection.connected === false) return;
  // Limit the number of recently visited views, even on a busy tablet.
  if (pausedChats.size >= 3) forgetChat(pausedChats.keys().next().value);
  const drop = () => forgetChat(key);
  const timer = setTimeout(drop, pauseDuration);
  pausedChats.set(key, { id, admin, owner, connection, policy, data, overlay, drop, timer,
    until: Date.now() + pauseDuration, deadline: performance.now() + pauseDuration });
  connection.addEventListener?.('disconnected', drop);
}

function assistAdapter({ pipeline, conversation, picker, placement }, scope, session, disconnected, allow, context, surface) {
  const questions = conversation === 'full' ? undefined : trialQuestions;
  const offered = new WeakSet();
  const defaults = picker ? assistantDefaults(scope, session) : undefined;

  const configured = choices => choices.find(item =>
    pipeline === 'preferred' ? item.preferred : item.id === pipeline);
  let chatAddress;
  const key = JSON.stringify(scope);
  const policy = JSON.stringify([surface, placement, pipeline, picker, conversation, allow?.policy]);
  const overlay = surface === 'overlay' ? {route:scope[2]+scope[3],picker,filter:allow?.policy} : undefined;
  checkChatSession(context);
  if (pausedChats.get(key)?.policy !== policy) forgetChat(key);
  const chat = conversation === 'full' ? {
    // A foreground WebView can miss pageshow. A fresh active tap is enough.
    begin() { session(); chatAddress = location.pathname; leavingPage = false; },
    leaving: () => document.hidden || location.pathname !== chatAddress,
    clear: () => forgetChat(key),
    has: () => pausedChats.has(key),
    pause(selection, content) {
      const verified = picker
        ? selection.choice && !selection.temporary && defaults.read() === selection.expected
        : selection.target;
      if (!verified) return forgetChat(key);
      rememberChat(key, context, policy, { ...content, expected: selection.expected,
        target: picker ? assistantRecord(selection.choice) : selection.target }, overlay);
    },
    take(choice) {
      checkChatSession(session());
      const entry = pausedChats.get(key);
      forgetChat(key);
      if (!entry || entry.policy !== policy || !choice) return;
      if (picker && defaults.read() !== entry.data.expected) return;
      if (entry.data.target !== assistantRecord(choice)) return;
      return entry.data;
    },
    // Bind even an unsent first draft to the exact configured assistant.
    resolve: signal => withConnection(signal, (_, choices) => configured(choices))
  } : undefined;

  // Watch both the initial menu lookup and each complete turn. An explicit
  // client close can change the connection flag without firing an event.
  async function withConnection(signal, work) {
    signal.throwIfAborted();
    const hass = session();
    const check = () => {
      if (!signal.aborted && hass.connection.connected === false) disconnected();
    };
    const timer = setInterval(check, 250);
    const stop = () => clearInterval(timer);
    signal.addEventListener('abort', stop, { once: true });
    try {
      // callWS has no cancellation API. Stop awaiting it when the dialog
      // closes or its lookup deadline expires, even if HA never responds.
      let listing, cancel;
      try {
        const interrupted = new Promise((_, reject) => {
          cancel = () => reject(signal.reason);
          signal.addEventListener('abort', cancel, { once: true });
        });
        listing = await Promise.race([hass.callWS({ type: 'assist_pipeline/pipeline/list' }), interrupted]);
      } catch (error) {
        throw assistFailure(error);
      } finally {
        signal.removeEventListener('abort', cancel);
      }
      signal.throwIfAborted();
      const current = session();
      if (current.connection !== hass.connection) throw new DOMException('Disconnected', 'NetworkError');
      // Apply the same resident rule to the picker, restored defaults and every Send.
      const eligible = assistantChoices(listing, picker);
      return await work(current.connection, allow ? eligible.filter(allow) : eligible);
    } finally {
      stop();
      signal.removeEventListener('abort', stop);
      check();
    }
  }

  function listAssistants(signal) {
    return withConnection(signal, (_, choices) => {
      for (const choice of choices) offered.add(choice);
      return choices;
    });
  }

  async function runText(request) {
    const { signal, input, conversationId, selection } = request;
    const choice = selection?.choice;
    if (request.pipeline !== pipeline || request.startStage !== 'intent' || request.endStage !== 'intent' ||
        typeof input?.text !== 'string' || !input.text.trim() || input.text.length > 500 ||
        (questions && !questions.includes(input.text)) ||
        (picker && (!offered.has(choice) || (!choice.builtIn && selection.consent !== true)))) {
      throw new Error('Invalid text request');
    }
    return withConnection(signal, async (connection, choices) => {
      // Recheck on every Send. A preferred assistant is only a hint in the
      // picker. A renamed, removed or reassigned pipeline needs a fresh choice.
      const target = picker ? choices.find(item => item.id === choice.id) :
        configured(choices);
      if (!target || (picker && (target.engine !== choice.engine || target.name !== choice.name ||
          defaults.read() !== selection.expected)) ||
          (selection.id && selection.id !== target.id) ||
          (selection.target && selection.target !== assistantRecord(target))) {
        throw new DOMException('Assistant changed', 'AssistantUnavailableError');
      }
      selection.id = target.id;
      if (chat && !picker) selection.target = assistantRecord(target);
      const message = {
        type: 'assist_pipeline/run', pipeline: target.id, start_stage: 'intent', end_stage: 'intent',
        input: { text: input.text }
      };
      if (conversationId) message.conversation_id = conversationId;
      const answer = await readAssistRun(connection, message, signal, target.builtIn);
      signal.throwIfAborted();
      session(); // Recheck route and identity before a late reply reaches the UI.
      return answer;
    });
  }

  function watchSession(signal) {
    // A dedicated view can retain the old hass object while the app changes
    // logins. Cards and overlays already monitor the surrounding view.
    if (surface !== 'view') return;
    const timer = setInterval(() => {
      if (!sameAppSession(context)) disconnected();
    }, 250);
    signal.addEventListener('abort', () => clearInterval(timer), {once:true});
  }
  return Object.freeze({ label: pipeline === 'preferred' ? 'Preferred' : 'Selected assistant', watchSession,
    pipeline, conversation, questions, runText, defaults, chat, listAssistants: picker ? listAssistants : undefined });
}

function readAssistRun(connection, message, signal, builtIn) {
  return new Promise((resolve, reject) => {
    let done = false, started = false, result, unsubscribe;
    let simpleTurn = builtIn;
    function release() {
      if (!unsubscribe) return;
      const stop = unsubscribe;
      unsubscribe = undefined;
      // Core may have already retired the run.
      Promise.resolve().then(stop).catch(() => {});
    }
    function finish(error) {
      if (done) return;
      done = true;
      signal.removeEventListener('abort', cancel);
      release();
      if (error) reject(error);
      else resolve(result);
      result = undefined;
    }
    const cancel = () => finish(new DOMException('Stopped', 'AbortError'));
    const fail = error => finish(assistFailure(error));
    function receive(event) {
      if (done) return;
      switch (event?.type) {
        case 'run-start':
          if (started || event.data?.pipeline !== message.pipeline) return fail();
          started = true;
          return;
        case 'intent-start':
          return;
        case 'intent-progress':
          // Progress can include tool activity. Keep the uncertainty warning
          // on any subsequent error without inspecting or retaining deltas.
          simpleTurn = false;
          if (result?.unmatched) return fail();
          return;
        case 'intent-end': {
          if (!started || result) return fail();
          const output = event.data?.intent_output;
          const response = output?.response;
          if (response?.response_type === 'error') {
            const data = response.data;
            // Accept a no-match only on a completed turn with no action
            // results. Never surface raw provider speech from an error.
            if (!simpleTurn || !['no_intent_match', 'no_valid_targets'].includes(data?.code) ||
                [data.success, data.failed].some(list => list !== undefined &&
                  (!Array.isArray(list) || list.length))) return fail(data);
            result = { unmatched: data.code };
          } else {
            result = { text: response?.speech?.plain?.speech,
              conversationId: output?.conversation_id, followUp: output?.continue_conversation === true };
          }
          return;
        }
        case 'run-end':
          return result ? finish() : fail();
        case 'error':
          return fail(event.data);
        default:
          return fail();
      }
    }
    if (signal.aborted) return cancel();
    signal.addEventListener('abort', cancel, { once: true });
    try {
      // A completed or interrupted run can precede subscription acknowledgement.
      Promise.resolve(connection.subscribeMessage(receive, message, { resubscribe: false }))
        .then(stop => {
          if (typeof stop !== 'function') return fail();
          unsubscribe = stop;
          if (done) release();
        }, fail);
    } catch (error) {
      fail(error);
    }
  });
}
