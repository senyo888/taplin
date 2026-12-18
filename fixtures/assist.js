// Synthetic, read-only assistant. Only this fixture knows the room controls.
// The opaque topic token is enough to demonstrate a follow-up without storing
// any questions, user names or replies.
function sampleAnswer({ input, conversationId }, scope) {
  const question = input.text.trim().toLowerCase();
  const lit = name => document.querySelector('[data-icon="' + name + '"]')
    .closest('button').getAttribute('aria-pressed') === 'true';
  const lamp = lit('lamp');
  const ceiling = lit('light');
  const topic = 'lights-' + scope;
  if (/\b(turn|switch|dim|set|toggle|close|open the)\b/.test(question)) {
    return { text: 'This demo only answers questions. Use the dashboard to change a control.' };
  }
  if (/\b(bright|brightness|how about|what about|other)\b/.test(question)) {
    if (conversationId !== topic) return { text: 'Which lights do you mean? Try asking which lights are on.' };
    return { text: lamp ? 'The floor lamp is at 70%.' : 'The floor lamp is off.', conversationId: topic };
  }
  if (/\b(lights?|lamps?)\b/.test(question)) {
    const text = lamp && ceiling ? 'Both the floor lamp and ceiling light are on.'
      : lamp ? 'The floor lamp is on. The ceiling light is off.'
      : ceiling ? 'The ceiling light is on. The floor lamp is off.' : 'Both lights are off.';
    return { text, conversationId: topic };
  }
  if (/\b(warm|hot|cold|temperature)\b/.test(question)) return { text: 'It’s 21°C in the living room.' };
  if (question.includes('humid')) return { text: 'Living room humidity is 48%.' };
  if (question.includes('blinds')) return { text: lit('blinds') ? 'The blinds are open.' : 'The blinds are closed.' };
  return { text: 'Try asking about the lights, blinds, temperature or humidity in this sample room.' };
}

function demoText({ account, pipeline, scenario }, available) {
  const label = { preferred: 'Preferred', evening: 'Evening' }[pipeline];
  if (account === 'out' || !available || !label) return null;

  function runText(request) {
    if (request.pipeline !== pipeline || request.signal.aborted) throw Error('Invalid demo request');
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        if (scenario === 'disconnect') return reject(new DOMException('Offline', 'NetworkError'));
        if (scenario === 'error') return reject(Error('Synthetic failure'));
        if (scenario === 'empty') return resolve({ text: '  ' });
        if (scenario === 'long') return resolve({ text: 'Sample room report\n' + 'Light and humidity readings.\n'.repeat(32) });
        resolve(sampleAnswer(request, account + '-' + pipeline));
      }, { normal: 420, slow: 3200, silent: 8000 }[scenario] ?? 420);
      request.signal.addEventListener('abort', () => {
        clearTimeout(timer);
        reject(new DOMException('Stopped', 'AbortError'));
      }, { once: true });
    });
  }
  return Object.freeze({ label, pipeline, runText });
}

function unavailableMessage(available, signal) {
  return present('Assist unavailable', available
    ? 'This assistant is missing. Choose another in Demo settings.'
    : 'The demo assistant is off. Close this message and turn Assist on to try again.', signal);
}

// The simulated dashboard owns the dialog, draft and any replies. Both the
// independent header action and the launcher must request this exact route.
function showDashboardAssist(text, action, lifecycle, title) {
  if (action.action !== 'assist' || action.start_listening !== false ||
      action.pipeline_id !== text.pipeline || Object.keys(action).length !== 3) {
    throw new Error('Invalid dashboard action');
  }
  return showConversation(hostRoot, null, text, { ...lifecycle, pipeline: text.pipeline, title });
}

function demoAdapter(selection, available) {
  const { mode, account, pipeline, handoff } = selection;
  if (account === 'out') return null;
  const text = demoText(selection, available);
  if (!text) return Object.freeze({ pipeline, openText: ({ signal }) => unavailableMessage(available, signal) });
  if (mode === 'bubble') return text;
  if (mode === 'choose') {
    const choices = [
      { name: 'Home Assistant', engine: 'conversation.home_assistant', id: 'preferred', builtIn: true },
      { name: 'Evening AI', engine: 'conversation.sample_ai', id: 'evening', builtIn: false }
    ].map(item => Object.freeze({ ...item, preferred: item.id === pipeline }));
    const defaults = assistantDefaults(['demo', account, selection.dashboard, 'home']);
    return Object.freeze({
      label: 'Sample assistant', pipeline, conversation: 'full', demo: true,
      defaults,
      listAssistants: async () => choices,
      runText(request) {
        const { choice, consent } = request.selection;
        if (!choices.includes(choice) || (!choice.builtIn && !consent)) throw Error('No demo choice');
        if (defaults.read() !== request.selection.expected) {
          throw new DOMException('Default changed', 'AssistantUnavailableError');
        }
        const assistant = demoText({ ...selection, pipeline: choice.id }, available);
        return assistant.runText({ ...request, pipeline: choice.id });
      }
    });
  }
  function dispatch(action, lifecycle) {
    if (handoff === 'silent') {
      return new Promise(resolve => lifecycle.signal.addEventListener('abort', resolve, { once: true }));
    }
    return showDashboardAssist(text, action, lifecycle);
  }
  const Launcher = customElements.get('taplin-launcher');
  return Launcher.nativeAdapter({ pipeline, dispatch: handoff === 'unsupported' ? null : dispatch });
}
