"""Compose the separate managed candidate. Never write into dist/ or the manual kit."""
from hashlib import sha256
import json
from pathlib import Path
import runpy
import sys

ROOT = Path(__file__).resolve().parents[1]
CUSTOM = runpy.run_path(str(ROOT / "scripts/custom_candidate.py"))
read = CUSTOM["read"]


def compose(module: bytes, *, split: bool, marketplace: bool = False) -> bytes:
    """Use checked extension points against the verified manual and embedded sources."""
    if split and sha256(module).hexdigest() != "3c497048a0b4295d5f73a400ac75e7526e7eee6b30bbbaf6f83c02e0419d346a":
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
          settings:() => readSettings((type,data) => {
            if (!current()) throw new Error('Check unavailable');
            return context.callWS({type,...data});
          }), picker:""")
    change("    row('Text assistant listed',", """    row('Floating assignments', async () => {
      const item = await admin.settings();
      if (!item.owner) return 'No settings found. Use Set up Taplin to add a pet or recover a backup.';
      if (!item.revision) return 'Setup was interrupted. Review the empty dashboard in Set up Taplin.';
      const policy = parseSettings(item.text);
      if (!policy.targets.length && !policy.links.length) return 'No floating assignments. Cards still work.';
    });
    row('Text assistant listed',""")
    if marketplace:
        if not split:
            raise ValueError("Marketplace checks require the split package")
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
        # Version checks are local. Keep the existing live registration
        # checks around every write, including recovery and Undo.
        entry = "  function start(overview = false) {"
        change(entry, entry + "\n    const issue = marketplaceSetupIssue();\n    if (issue) return stop(issue);")
        send = "    const send = message => {"
        change(send, send + "\n      settingsRequire(!marketplaceSetupIssue());")
        # Check every packaged file only on the administrator's explicit request.
        change("function quickStart(parent,", fragment("installation") + "\nfunction quickStart(parent,")
        change("settings:() => readSettings((type,data) => {",
               "settings:stillHere => readSettings((type,data) => {\n"
               "            if (!stillHere()) throw new Error('Check stopped');")
        section("  find('#disclosure').textContent = catalogue", "  next.hidden = hidden;\n  let job;",
                "  find('#disclosure').textContent = 'Checks the version, settings, assistants and all pet files. "
                "Reads about 31 MB from Home Assistant.';\n")
        section("    row('Module registration',", "    row('Text assistant listed',",
                "    marketplaceChecks(row, admin, stillHere);\n")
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
    if marketplace:
        change("explain('Sidebar paw · ' + (preview.sidebar ? 'On' : 'Off'));",
               "explain('The sidebar manager is separate. Restoring assignments leaves it unchanged.');")
        change("function configureManagedOverlays() {",
               "function configureManagedOverlays() {\n  try { registerSpeechPaw(); } catch { /* Host registry unavailable. */ }")
    if "lovelace/resources/update" in source or "configureOverlays();" in source:
        raise ValueError("Unexpected manual writer or launcher")
    return source.encode()


def build(directory=None):
    # Both deliveries have the same settings implementation and licence notices.
    full = CUSTOM["candidate"](ROOT)["dist/taplin.js"]
    split = read(ROOT, "dist/taplin.js")
    files = {"taplin.js": compose(split, split=True), "embedded.js": compose(full, split=False)}
    if directory:
        directory.mkdir(mode=0o700, exist_ok=False)
        for name, data in files.items():
            (directory / name).write_bytes(data)
    return {name: {"sha256":sha256(data).hexdigest(),"bytes":len(data)} for name,data in files.items()}


if __name__ == "__main__":
    print(json.dumps(build(Path(sys.argv[1]) if len(sys.argv) == 2 else None), indent=2))
