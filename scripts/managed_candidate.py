"""Compose the separate managed candidate. Never write into dist/ or the manual kit."""
from hashlib import sha256
import json
from pathlib import Path
import runpy
import sys

ROOT = Path(__file__).resolve().parents[1]
CUSTOM = runpy.run_path(str(ROOT / "scripts/custom_candidate.py"))
read = CUSTOM["read"]


def compose(module: bytes, *, split: bool, marketplace: bool = False, paired: bool = False) -> bytes:
    """Use checked extension points against the verified manual and embedded sources."""
    if paired and not marketplace:
        raise ValueError("Paired installers require Marketplace checks")
    if split and sha256(module).hexdigest() != "5eccb46f60bfeb4fd2436875d3801519fe24ea6d596ca9e7e2e3a724ca534753":
        raise ValueError("Re-review the managed adapter before changing the manual base")
    source = module.decode()

    def fragment(name):
        return read(ROOT, f"src/managed/{name}.js").decode()

    def change(before, after):
        nonlocal source
        if source.count(before) != 1:
            raise ValueError("Review the managed adapter at " + before[:48])
        source = source.replace(before, after)

    def section(start, end, replacement):
        if source.count(start) != 1 or source.count(end) != 1:
            raise ValueError("Check managed source boundaries")
        change(source[source.index(start):source.index(end)], replacement)

    # Share the policy parser, exact one-target editor, current-account guard,
    # original overlay geometry, pet lifecycle and conversation code.
    if split:
        entry = "async function catalogueAsset(entry, signal, thumbnail, cache = 'default') {"
        change(entry, fragment("artwork") + "\n" + entry)
        change("const response = await fetch(url, {\n      mode: 'same-origin',",
               "const response = await fetchManagedArtwork(url, {\n      mode: 'same-origin',")
    change("function registeredModule(rows) {","function registeredModule(rows, checkRules = true) {")
    change("  const p = url.searchParams;\n  if ((p.has('float')",
           "  if (!checkRules) return {id:item.id,url:item.url};\n  const p = url.searchParams;\n  if ((p.has('float')")
    change("registeredModule(await admin.read('lovelace/resources'))",
           "registeredModule(await admin.read('lovelace/resources'),false)")
    change("(!document.querySelector('home-assistant') || currentSettingsAdmin(this.#context))",
           "currentSettingsAdmin(this.#context)")
    change("if (document.hidden) this.#dismiss();",
           "if (document.hidden && !choosingBackup.has(this.#panel?.signal)) this.#dismiss();")
    section("  const resource = async () => setupResource(", "  const views = async (d = dashboard) => setupViews(",
            fragment("editor"))
    change("new URL(item.url, location.origin).href !== import.meta.url) {",
           "new URL(item.resource, location.origin).href !== import.meta.url) {")
    change("      base = item;", """      base = item;
      if (item.owner && !item.revision) {
        page('Finish interrupted setup');
        settingsTools({item,signal,main,footer,action,add,explain,page,load,start,read,save,guard,stop});
        action(footer,'Close',close);
        return;
      }""")
    change("      next.disabled = true;\n      let version = 0;",
           "      if (!copying) settingsTools({item,signal,main,footer,action,add,explain,page,load,start,read,save,guard,stop});\n"
           "      next.disabled = true;\n      let version = 0;")
    change("explain('Updates the shared Taplin resource.", "explain(!base.owner ? settingsNotice : 'Updates the hidden Taplin settings dashboard.")
    change("    if (target && next?.access)", "    explain(settingsWriter);\n    if (target && next?.access)")
    change("    const matched = (await dashboards()", "    const matches = async () => (await dashboards()")
    change("      const current = await resource();", "      const matched = await matches();\n      const current = await resource();")
    change("if (url.length > 4000) return explain('The resource is too long. Reduce the number of rules.');",
           "try { settingsRules(new URL(url,location.origin).searchParams); }\n"
           "    catch { return explain('Check the rules or reduce the number of assignments.'); }")
    section("      const context = guard();\n      submitted = true;", "      page(undo ? 'Previous setup restored'",
            "      const text = settingsRules(new URL(url,location.origin).searchParams).text;\n"
            "      const saved = await save(current,text,active,async () => settingsRequire(await matches()));\n")
    change("Check the shared resource before making another change.", "Check saved settings before making another change.")
    change("assistants or resource changed.", "assistants or saved settings changed.")
    # The extra installation check may read only this designated manifest.
    change("admin:current() ? { current, picker:", """admin:current() ? { current,
          settings:stillHere => readSettings((type,data) => {
            if (!stillHere()) throw new Error('Check stopped');
            return context.callWS({type,...data});
          }), picker:""")
    change("    row('Text assistant listed',", """    row('Floating assignments', async () => {
      const item = await admin.settings(stillHere);
      if (!item.owner) return 'No settings found. Use Set up Taplin to add a pet or recover a backup.';
      if (!item.revision) return 'Setup was interrupted. Review the empty dashboard in Set up Taplin.';
      const policy = parseSettings(item.text);
      if (!policy.targets.length && !policy.links.length) return 'No floating assignments. Cards still work.';
    });
    row('Text assistant listed',""")
    if marketplace:
        if not split and (not paired or source.count("const packagedSheets = ") != 1):
            raise ValueError("A standalone installer must include its artwork")
        # Only the Marketplace editor exposes the explicit sidebar operation.
        change("class TaplinCardEditor extends HTMLElement {",
               fragment("sidebar") + "\nclass TaplinCardEditor extends HTMLElement {")
        hook = "    this.#residentEditor(changed,this.#preview.signal);"
        change(hook, hook + "\n    if (this.#admin) sidebarEditor(this.#root,this.#preview.signal,"
               "() => this.#current(),() => this.#hass);")
        change("Use the light to open settings.", "Add the sidebar manager or save a card.")
        change("dedicatedViewAddress(this, this.#dashboard, this.#base, this.#options)",
               "dedicatedViewAddress(this, this.#dashboard, this.#base, this.#options, this.#context.admin)")
        change("function dedicatedViewAddress(element, dashboard, base, bound) {",
               "function dedicatedViewAddress(element, dashboard, base, bound, admin) {")
        root = "  const root = view?.getRootNode()?.host;"
        change(root, root + "\n  if (admin !== true && (dashboard?.config?.taplin_sidebar ||\n"
               "      (root?.localName === 'hui-root' && root.lovelace?.config?.taplin_sidebar))) return false;")
        entry = "  function start(overview = false) {\n    load(async active => {"
        if paired:
            change(entry, entry + """
      const issue = await checkEditorFile(active);
      if (issue) return stop(issue);""")
            change("    const send = message => {", """    const send = async (message,reviewed) => {
      settingsRequire(!await checkEditorFile(active));
      if (validate) await validate();
      settingsRequire(settingsMatch(await readSettings(readActive),reviewed));""")
        else:
            # A branch URL identifies a commit, so compare actual bytes as well.
            change(entry, entry + """
      const issue = marketplaceSetupIssue() || (marketplaceBranch() &&
        await marketplaceBytes(new URL(import.meta.url),active));
      active.throwIfAborted();
      if (issue) return stop(issue);""")
            # A dashboard read can span a branch update at the same resource URL.
            # Recheck the bytes and registration just before each actual write.
            change("    const send = message => {", """    const send = async message => {
      settingsRequire(!marketplaceSetupIssue());
      if (marketplaceBranch()) {
        const issue = await marketplaceBytes(new URL(import.meta.url),active);
        active.throwIfAborted();
        if (issue) throw new Error(issue);
        const item = registeredModule(await readActive('lovelace/resources'),false);
        settingsRequire(item && item.id === expected.id && item.url === expected.resource);
      }""")
        # Check every packaged file only on the administrator's explicit request.
        change("function quickStart(parent,", fragment("installation") + "\nfunction quickStart(parent,")
        section("  find('#disclosure').textContent = catalogue", "  next.hidden = hidden;\n  let job;",
                "  find('#disclosure').textContent = 'Checks the version, settings, assistants and all pet files. "
                "Reads about 28 MB from Home Assistant.';\n")
        section("    row('Module registration',", "    row('Text assistant listed',",
                "    marketplaceChecks(row, admin, stillHere);\n")
        if paired:
            # A reinstall can change formats without changing the resource
            # URL. Bracket one file check with two dashboard snapshots. Never
            # rely on a dashboard read made before a potentially slow transfer.
            section("  let registration;\n  const issue = await marketplaceLauncher(",
                    "  const panels = await read('get_panels');",
                    """  const registration = registeredModule(await read('lovelace/resources'),false);
  settingsRequire(registration && current() &&
    new URL(registration.url,location.origin).href === import.meta.url);
""")
            section("  if (marketplaceBranch()) {\n    const issue =",
                    "  const item = registeredModule(await read('lovelace/resources'),false);",
                    """  settingsRequire(current() && !await checkEditorFile(signal) && current());
  const confirmed = await inspectManager(read,signal,current,afterDelete);
  settingsRequire(exactSettings(confirmed,state));
""")
            section("// For both branch and release installations", "async function marketplaceLauncher(",
                    fragment("dual") + "\n")
            if split:
                section("async function marketplaceBytes(url, signal) {", "  // Limit decoded bytes even",
                        "async function verifyLauncherBody(response,signal,problem) {\n")
            else:
                section("async function marketplaceBytes(url, signal) {", "function marketplaceChecks(",
                        fragment("embedded") + "\n")
                change("Reads about 28 MB from Home Assistant.",
                       "Standalone version. Reads about 73 MB from Home Assistant.")
                change("one Taplin resource from Marketplace.", "one Taplin module from the original installer.")
                change("reinstall Taplin in Marketplace.';", "reinstall Taplin with the original installer.';")
                change("setTimeout(() => stop(false),20000)", "setTimeout(() => stop(false),120000)")
        change("function row(label, task) {", "function row(label, task, summary = () => 'Verified') {")
        change("value.textContent = problem || 'Verified';", "value.textContent = problem || summary();")
        section("    if (catalogue) for (const pet of launchPets)", "  }\n  dialog.showModal();", "")
        change("const deadline = setTimeout(finish, 18000);", "const deadline = setTimeout(finish, 60000);")
    change("administrators, aliases, waitForForeground) {", "administrators, aliases, waitForForeground, looks, validSettings) {")
    change("  const looks = setupLooks(new URL(import.meta.url).searchParams);\n", "")
    change("return hass?.connected === true && hass.connection && hass.connection.connected !== false && rule(hass.user);",
           "return validSettings(hass) && rule(hass.user);")
    section("function configureOverlays() {", "\nconfigureOverlays();", "")
    change("\nconfigureOverlays();", "\n".join(fragment(n) for n in ("settings", "recovery", "launcher")))
    if paired:
        # Move validation into the paired writer, after the network request.
        change("  if (validate) await validate();\n  // An interrupted first write",
               "  // An interrupted first write")
        change("icon:'taplin:home',show_in_sidebar:false,require_admin:false });",
               "icon:'taplin:home',show_in_sidebar:false,require_admin:false },base);")
        change("await send({type:'lovelace/config/save',url_path:settingsPath,config});",
               "await send({type:'lovelace/config/save',url_path:settingsPath,config},expected);")
        if not split:
            # The standalone launcher verifies 36 MB when opening setup and
            # again before each write. Keep ordinary HA reads on 15 seconds.
            change("  function load(task) {", """  load.withFile = task => load(task, 120000);
  function load(task, timeout = 15000) {""")
            change("    }, 15000);\n    task(active.signal)", "    }, timeout);\n    task(active.signal)")
            for start in ("  function start(overview = false) {", "    submitted = false;"):
                change(start + "\n    load(async active => {", start + "\n    load.withFile(async active => {")
            change("        load(async checking => {", "        load.withFile(async checking => {")
    if marketplace:
        change("explain('Sidebar paw · ' + (preview.sidebar ? 'On' : 'Off'));",
               "explain('The sidebar manager is separate. Restoring assignments leaves it unchanged.');")
    if "lovelace/resources/update" in source or "configureOverlays();" in source:
        raise ValueError("Unexpected manual writer or launcher")
    if marketplace:
        source = source.rstrip("\n") + "\n"
    return source.encode()


def build(directory=None):
    # Both deliveries have the same settings implementation and licence notices.
    full = CUSTOM["candidate"](ROOT)["dist/taplin.js"]
    split = read(ROOT, "build/taplin.js")
    files = {"taplin.js": compose(split, split=True), "embedded.js": compose(full, split=False)}
    if directory:
        directory.mkdir(mode=0o700, exist_ok=False)
        for name, data in files.items():
            (directory / name).write_bytes(data)
    return {name: {"sha256":sha256(data).hexdigest(),"bytes":len(data)} for name,data in files.items()}


if __name__ == "__main__":
    print(json.dumps(build(Path(sys.argv[1]) if len(sys.argv) == 2 else None), indent=2))
