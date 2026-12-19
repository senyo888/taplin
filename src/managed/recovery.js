// Resolve historical labels against the current host. Only an administrator
// explicitly requesting a review may read these accounts and pipeline names.
async function settingsReview(read,text) {
  const { targets,links,sidebar } = parseSettings(text);
  const dashboards = setupDashboards(await read('lovelace/dashboards/list'));
  const loaded = new Map();
  let people, agents, ambiguous;
  const rows = [];
  const address = settingsAddress(text);
  for (const [route,who] of [...targets,...links.map(path => [path,'link'])]) {
    const [,path,tab] = route.split('/');
    const dashboard = dashboards.find(d => d.path === path);
    settingsRequire(dashboard);
    if (!loaded.has(path)) loaded.set(path,setupViews(await read('lovelace/config',{url_path:path,force:true})));
    const view = loaded.get(path).find(v => v.path === tab);
    settingsRequire(view && !view.card);
    const link = who === 'link';
    const rule = !link && setupCurrent(address,route,who);
    let audience = link ? 'Administrators with a trial link' : 'All administrators';
    let access = 'All eligible assistants';
    if (!link && who !== 'admin') {
      people ??= await read('config/auth/list');
      const admin = who.startsWith('admin-');
      const matches = setupAccounts(people,view.visible,dashboard.restricted).filter(user => !user.reason && user.id &&
        user.admin === admin && (admin ? 'admin-' : '') + residentTag(route,user.id) === who);
      settingsRequire(matches.length === 1);
      audience = matches[0].name + ' · ' + matches[0].role;
      if (!admin) {
        if (!rule.access) access = 'Built-in only';
        else if (rule.access.startsWith('only-')) {
          agents ??= assistantChoices(await read('assist_pipeline/pipeline/list'),'all');
          ambiguous ??= ambiguousAssistants(agents);
          access = rule.access.slice(5).split('.').map(tag => {
            const match = agents.filter(choice => assistantTag(choice) === tag);
            // Use the same disambiguation as setup. The exact saved ID,
            // engine and name must still match a single eligible pipeline.
            settingsRequire(match.length === 1);
            settingsRequire(!ambiguous.has(match[0]));
            const label = agentLabel(match[0],agents);
            return label + (match[0].builtIn ? ' (built-in)' : ' (other agent)');
          }).join(', ');
        } else access = 'All eligible assistants, including future additions';
      }
    }
    const pet = link ? 'Trial link' : [catalogueEntry(rule.pet).name,setupMotions[rule.movement],
      rule.size ? rule.size+'%' : 'Auto'].join(' · ');
    rows.push({route,dashboard:dashboard.title,view:view.title,audience,pet,access});
  }
  return {rows,sidebar};
}

function downloadSettings(text) {
  const blob = new Blob([JSON.stringify(settingsBackup(text))],{type:'application/json'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'taplin-settings.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href),30000);
}

const choosingBackup = new WeakSet();
function settingsTools({item,signal,main,footer,action,add,explain,page,load,start,read,save,guard,stop}) {
  const box = add(main,'div','','box');
  add(box,'b','Backup and recovery');
  const hint = add(box,'p');
  const params = new URL(item.resource,location.origin).searchParams;
  const previous = settingsKeys.some(key => params.has(key));
  if (item.revision) {
    const count = parseSettings(item.text).targets.length;
    hint.textContent = (count === 1 ? '1 floating assignment.' : count+' floating assignments.') +
      ' The backup contains dashboard paths and coded permissions. Store it privately. Personal choices stay on each device.';
    action(box,'Download backup',() => {
      try { guard(); } catch { return stop('Administrator session changed.'); }
      downloadSettings(item.text);
    });
    if (previous) add(box,'p','Old rules are still in the module address. This version ignores them. Remove them before returning to an older version.');
    return;
  }
  const interrupted = Boolean(item.owner);
  hint.textContent = interrupted ?
    'An empty Taplin settings dashboard exists. Verify that it belongs to Taplin before finishing setup or restoring a backup.' :
    'No saved settings found. Recover previous assignments before adding a pet.';
  if (interrupted) {
    add(box,'p','Restore your backup first if you have one. Starting empty closes recovery and leaves every floating pet off.');
    action(box,'Review empty setup',() => review(''));
  }
  const source = add(box,'input');
  source.type = 'file';
  source.accept = '.json,application/json';
  source.hidden = true;
  if (previous) {
    try {
      const legacy = settingsRules(params).text;
      action(box,'Review previous settings',() => review(legacy));
    } catch { add(box,'p','The previous address contains invalid settings. Use a verified backup.'); }
  }
  action(box,'Restore from backup',() => {
    try { guard(); } catch { return stop('Administrator session changed.'); }
    choosingBackup.add(signal);
    source.value = '';
    source.click();
  });
  source.oncancel = () => choosingBackup.delete(signal);
  source.onchange = () => {
    const file = source.files?.[0];
    const resume = () => {
      if (document.hidden) return;
      document.removeEventListener('visibilitychange',resume);
      choosingBackup.delete(signal);
      if (!file || !source.isConnected || signal.aborted) return;
      try { guard(); } catch { return stop('Administrator session changed.'); }
      review(null,file);
    };
    if (document.hidden) document.addEventListener('visibilitychange',resume,{signal});
    else resume();
  };
  function review(prior,file) {
    load(async active => {
      let text,preview;
      try {
        text = file ? await settingsImport(file) : prior;
        active.throwIfAborted();
        preview = await settingsReview(read,text);
      } catch {
        if (!active.aborted) stop('Cannot use these settings. Check the backup, dashboard tabs, accounts and assistants. Nothing was written.');
        return;
      }
      active.throwIfAborted();
      page('Review floating assignments');
      explain('Check every permission. A backup may contain access you removed. Other agents can use personal data or control devices.');
      for (const row of preview.rows) {
        const card = add(main,'div','','box');
        add(card,'b',row.dashboard + ' / ' + row.view);
        for (const line of [row.route,row.audience,row.pet,row.access]) add(card,'p',line);
      }
      if (!preview.rows.length) explain('This backup has no floating assignments.');
      explain('Sidebar paw · ' + (preview.sidebar ? 'On' : 'Off'));
      if (interrupted) {
        explain('Verify ownership of the empty dashboard at /taplin-settings. Signed-in users can read its paths and coded permissions.');
        if (!text) explain('Starting empty closes recovery. Cancel to restore your backup instead.');
      } else explain(settingsNotice);
      explain(settingsWriter);
      const confirm = add(main,'label','','check');
      const tick = add(confirm,'input');
      tick.type = 'checkbox';
      confirm.append(interrupted ? 'I confirm this empty dashboard belongs to Taplin and approve these permissions.' :
        'I approve these assignments and assistant permissions now.');
      action(footer,'Cancel',start);
      const apply = action(footer,interrupted && !text ? 'Start empty' : 'Restore settings',() => {
        if (!tick.checked) return;
        load(async checking => {
          const current = await settingsReview(read,text);
          checking.throwIfAborted();
          if (!settingsMatch(preview,current)) return stop('The reviewed settings changed. Nothing was written.');
          await save(item,text,checking,async () => {
            settingsRequire(settingsMatch(preview,await settingsReview(read,text)));
          });
          checking.throwIfAborted();
          page('Settings restored');
          explain('Reload each affected dashboard. Check the floating pets and assistants before using chat.');
          action(footer,'Done',start,'primary');
        });
      },'primary');
      apply.disabled = true;
      tick.onchange = () => { apply.disabled = !tick.checked; };
    });
  }
}

const settingsNotice = 'This creates a hidden Taplin settings dashboard. Signed-in users can read dashboard paths and coded account and assistant labels. Your existing cards and personal choices stay in place.';

const settingsWriter = 'Only one administrator should edit Taplin at a time. Close other setup windows before saving.';
