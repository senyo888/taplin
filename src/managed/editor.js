  // Managed variant of the setup editor. The resource is read-only.
  const resource = () => readSettings(read);
  const dashboards = async () => setupDashboards(await read('lovelace/dashboards/list'))
    .filter(d => d.path !== settingsPath);

  async function save(expected,text,active,validate) {
    active.throwIfAborted();
    settingsRequire(!setupUnverified.has(connection));
    const send = message => {
      active.throwIfAborted();
      const context = guard();
      if (!submitted) {
        settingsRequire(!setupUnverified.has(connection));
        submitted = true;
        exit.disabled = true;
        setupUnverified.add(connection);
        main.querySelector('h3').textContent = 'Saving and checking…';
        explain('Keep this window open until Home Assistant confirms the change.');
      }
      return context.callWS(message);
    };
    const readActive = (...args) => {
      active.throwIfAborted();
      return read(...args);
    };
    const result = await saveSettings(readActive,send,expected,text,async () => {
      active.throwIfAborted();
      if (validate) await validate();
    });
    active.throwIfAborted();
    guard();
    setupUnverified.delete(connection);
    exit.disabled = false;
    submitted = false;
    refreshManaged();
    return result;
  }
