# Decision record

Use one stable identifier per decision. Record who decided, the scope, alternatives, the reason, validation needed and any superseded entry. Keep an unresolved question open until the responsible human or delegated maintainer resolves it.

## Owner direction · 12 December 2026

| ID | Direction | Consequence |
| --- | --- | --- |
| D01 | Call the project Floaty. | Superseded by D07. |
| D02 | A floating pet should be the user's portal to Home Assistant Assist, with typed questions. | The assistant stays in Home Assistant. How the conversation opens is a design choice. |
| D03 | Explore importing a Codex pet. | Prove compatibility with real files before advertising it. |
| D04 | Keep the Git repository private for now. Aim for HACS and Marketplace quality. | D85 supersedes the visibility hold. Listings and releases remain separate. |
| D05 | The owner chose the existing local `senyo888-patch-1` for beta work, `develop` for release candidates and `main` for version releases. | Separate experimentation from promotion. This replaces the feature-branch example. Verify the local branch and pending work before editing. The three branches began at `c83d6e6deae1a39d63fc11a087d2c43420a6460d`. No upstream, push or promotion is implied. |
| D06 | The owner requested a transparent pet background. | Display the artwork directly over the dashboard and picker. Remove the coloured disc, preserve the touch target and show a visible outline for keyboard focus. Check light and dark surfaces. |
| D07 | The owner chose **Tapling** as the product name, superseding D01. | Use Tapling in the interface, documentation and package display name. The name suggests tapping a small companion and leaves the character name independent. Check availability and rights before publication. Superseded by D50. |
| D08 | The owner extended the Tapling name to the repository and technical identifiers. | Use `senyo888/tapling`, `src/tapling.js`, `dist/tapling.js` and `tapling-launcher` consistently. This replaces the initial plan to retain the earlier identifiers. Keep the repository private and the branch roles in D05 unchanged. Superseded by D50. |
| D09 | The owner chose **Bubble** (name updated by D41) and **Sprout** as Taplin’s [launch companions](../README.md#meet-the-launch-companions). | Feature both with public ChatGPT adoption links, Codex Pets entries and direct downloads for local import. Keep adoption optional and verify the links and matching pairs before release. Bundling artwork, choosing a distributed default and publishing Taplin remain separate decisions. |
| D10 | The owner chose download links inside the picker, including a custom link, followed by local file selection. | Open the chosen destination in a separate tab. Users keep control over which files enter Taplin. Test the handoff without sending requests and verify live download pages separately before release. No sign-in integration or automatic URL import is implied. |

## Owner direction · recorded 13 December 2026

| ID | Direction | Consequence |
| --- | --- | --- |
| D11 | The owner approved slice 3.2 for full compatible pet motion, directional looks, adjustable timing, motion fallback and saved playback. | Drive reactions from observed interactions. Preserve reduced motion and settle after inactivity. Verify actual poses and upgrade older saved choices by explicit reimport. Real host behaviour remains unverified. |
| D12 | The owner chose to keep both the [floating pet and dashboard card](configuration.md#compare-placements). This resolves P06. | Offer a movable launcher and an in-layout option that leaves controls uncovered. Keep assistant selection independent of placement. Validate both layouts with the same text handoff. Shipping defaults and real host support remain open. |
| D13 | The owner approved [slices 4.3, 4.4 and 4.5](roadmap.md) for an isolated Home Assistant trial. | Compare both placements and native text Assist, verify session boundaries and exercise recovery. The trial does not choose a shipping interface or authorise wider deployment. |
| D14 | The owner approved the bubble as the primary pet interaction for the trial, with native Assist available separately. | Keep both placements and the stock action. Retain the two-question limit for this build. Broader input and a direct handoff from the pet to the native dialog need separate evidence. |
| D15 | The owner approved full text Assist conversations in both layouts. | Extend D14 beyond the two trial questions while preserving explicit Send, session isolation and recovery. Verify follow-ups, starting over and interruptions. The [opt-in setting](lab.md#assistant-comparison) preserves the earlier mode on upgrade. |
| D16 | The owner approved user-selected conversation agents, including AI assistants, with explicit provider and privacy controls. The chosen agent stays the default for that Taplin until changed. | Keep the choice independent of the pet, new chat and host preference. Show the destination before Send. The [browser-scoped implementation](privacy.md#assistant-defaults) requires a fresh choice if the saved agent changes or disappears. Verify live provider behaviour separately. |
| D17 | The owner approved **Stay**, **Wander** and **Playful** with **Wander** as the default for floating pets. | Keep cards anchored and honour reduced motion. Automatic trips must preserve the user's position, leave controls usable and never open Assist. The [timings](pets.md#floating-movement) are adjustable implementation choices. |
| D18 | The owner approved remembering the movement choice for each floating Taplin. | The [trial](privacy.md#movement-defaults) uses the same browser, account, dashboard and view boundaries as the assistant default. A change of artwork keeps the choice. Returning to Wander clears it. |
| D19 | The owner approved permanent pet adoption and one-tap installation, with guidance for people without Taplin. | [Dashboard adoption](pets.md#dashboard-adoption) saves a pet in this browser for one account and view. Start with Bubble and Sprout from a locally provisioned catalogue. Keep manual imports, desktop installation and removal available. The public installer belongs to Codex Pets. D25 supersedes the single-tap save inside Taplin. |
| D20 | The owner asked for 10–15 randomly selected movements, wider screen coverage, quick-tap reactions and rests of 15–120 seconds at the last stop. | [Floating movement](pets.md#floating-movement) uses 15 routes in both travelling modes. Landings are temporary. Preserve the manually saved position from D17 and open text Assist once per activation. |
| D21 | The owner asked for a second tap to close Assist and a random reaction on each tap, independent of tap speed. | Tap the visible pet to open or dismiss Taplin’s own chat. Shuffle the [greetings](pets.md#tap-reactions) for both actions. Use the same close path as Escape, preserve the dashboard behind the modal and leave independently opened host dialogs alone. |
| D22 | The owner asked for a pet-first dashboard with discreet settings and an animated pet free to move within its card. | The [custom view](lab.md#view-controls) uses a paw in its own header. Put the status light at the bottom left of the card and the paw. The card retains its layout slot and tap target. Explore existing dashboard layouts separately. |
| D23 | The owner approved a floating overlay trial on an existing dashboard with its layout intact. | Retain the native renderer, card positions, scrolling and normal entry point. Measure before and after. The [opt-in link](lab.md#native-overlay-trial) and administrator restriction are experimental choices. |
| D24 | The owner asked to remove the circle around the pet. | Keep the launcher and chat companion transparent on hover and tap. Use a short underline for keyboard focus. Keep the whole card’s focus indicator and the settings light. |
| D25 | The owner wants to select a pet and then choose **Use pet**. | Preview a catalogue companion without closing the picker or saving a change. Allow comparison. **Use pet** confirms adoption for this account and view on this browser. **Cancel** discards the preview. Keep the temporary and permanent options for manual pairs. |
| D26 | The owner wants a compact picker, clearer dark mode and a bordered **Custom pet** group. | Keep **Pick both files (local)**, both filenames and the download option together. Fit normal choices on small screens, preserve touch targets and allow scrolling when zoom or content requires it. Verify both themes and keep D25 confirmation. |
| D27 | The owner shortened **Playful** to **Play** in Movement. | D17 still applies to behaviour. Keep the stored value `playful` so existing selections and rollback work without migration. Check the displayed name and reload. |
| D28 | The owner approved the three Codex Pets personalities and a compact **Meet your pet** panel. | Keep the heading under the pet name. Let readers return to the same preview and confirm it separately. Check small screens. The text is for display only. Leave packages, adoption pins and assistant behaviour unchanged. |
| D29 | The owner wants the pet card transparent with a visible border. | Show the dashboard through the card. Keep the rounded edge, bottom-left settings light and keyboard focus visible. Preserve the card footprint, movement bounds and opaque dialogs. |
| D30 | The owner asked for a lit card indicator half its previous size after the iPhone trial. | Reduce the visible light from 10 to 5 CSS pixels. Keep the settings target at least 48 × 48 pixels and the glow steady. Retain the green and blue states and the separate header paw. |
| D31 | The owner wants matching, lit LEDs with minimal glow on the card and floating dashboard. | Share a bright 5 px centre and a faint edge on the card and the floating paw, including the opt-in overlay. Keep the amber ring for hidden pets and the full settings target. |
| D32 | The owner approved a more reachable start, flick inertia, reflected bounces and optional tilt gaze for phones and tablets. | Inset floating starts and resets while keeping the full safe area for manual placement. A flick coasts briefly and loses speed at edges. Preserve card scrolling, tap behaviour and reduced motion. [Follow tilt](lab.md#view-controls) is a separate opt-in on touch devices. |
| D33 | The owner approved a private installation candidate after the integration trials. | Keep preparation separate from installation and release. The [manual kit](distribution.md#private-trial-kit) contains both layouts and local artwork. Access to a target host requires separate direction. |
| D34 | The owner chose the [MIT licence](../LICENSE) for original Taplin software. | Carry the notice in the single module and private kit. Keep [Codex Pets material](../THIRD_PARTY_NOTICES.md) under its own terms. The repository remains private. |
| D35 | The owner chose **At Home** with the longer speech tail as the official Taplin logo and icon. | Use the [master SVG](assets/taplin.svg) and [transparent PNG](assets/taplin.png). Keep the extended bubble tail, four toes and blue house. See D51 for the [documentation header](assets/taplin-hero.png). The settings paw and status light remain functional controls under D31. |
| D36 | The owner chose the **speech-bubble paw** for the compact dashboard control. | Use the grey paw from [At Home](brand.md) with its longer tail and the separate D31 light on the floating view and overlay. Keep just the light on the card. Settings, the pet picker and profiles use the full-colour house. |
| D37 | The owner chose the speech-bubble paw for the Taplin sidebar and asked to keep pets floating on two existing views. | Allow [named floating views](lab.md#floating-on-normal-visits) for connected administrators. Preserve existing cards and saved choices. Keep D23 link-only trials and plain module registrations unchanged. |
| D38 | Keep Home Assistant’s three-dot menu clear of the overlay paw. | Anchor the entire Taplin settings button at the top right inside the active dashboard, below the measured native toolbar. Follow changes to its height. Retain side switching, existing view opt-ins and access controls. |
| D39 | The owner wants a transparent background behind the upper paw. | Keep the neutral speech paw, indicator and keyboard focus outline. Remove the button fill and shadow in the overlay and keep the floating view header clear on hover. |

## Household access

**D40 · Resident overlays.** The owner approved individual access on existing dashboards, independent pets and default assistants, and administrator control over the permitted views. Extend D37 with an explicit standard account and exact view pair. Keep administrator rules and link trials separate. Reuse the current account’s Home Assistant connection and permissions. Preserve deliberate choices for each account, browser and view. A shared login represents one resident. See [resident setup](lab.md#resident-access).

## Pet identity

**D41 · Bubble.** The owner renamed the sky-blue companion to **Bubble**, superseding the pet name in D09. Keep pet 010’s stable ID, artwork, installer path and existing adoptions. The historical project name in D01 concerns the app, now called Taplin.

## Dashboard compatibility

**D42 · Changing dashboard layouts.** The owner expects Taplin to adapt to the dashboard around it. Include visible, hidden, absent and zero-height toolbars, device insets, kiosk mode, drawers, query strings, navigation, rotation, resize and leaving edit mode in [overlay checks](validation.md#native-toolbar-clearance). Measure the paw and the reachable pet area separately. Protect the native menu and reachable controls. Keep the lower boundary, opt-ins and each account’s choices.

The design must work across dashboards without relying on a particular sidebar, theme, kiosk plugin, hardware model or toolbar height. Measure the current usable area. Check ordinary, tall and collapsing headers, docked and overlay navigation, constrained cards and changes while a dialog is open. Preserve the chosen side.

**D43 · Inward light and mixed Play.** The owner wants the light on the side of the paw nearest the middle of the dashboard. Leave the card light at the lower left. Keep Wander unchanged. Play mixes the same glides with automatic angled rebounds from random wall positions. The current implementation randomises the order of a glide and a rebound in each pair. Keep rests, reduced motion and the user's ability to interrupt travel.

**D44 · Move the paw.** The owner chose a hold between one and one and a half seconds. After 1.2 seconds allow dragging, then offer Cancel and Save new paw location at the bottom. Keep a keyboard path and Reset paw in settings. Save for this account, view and browser only. A short tap opens settings as usual.

**D45 · Pet reset margin.** The owner wants a reset closer to the edge while keeping the pet easy to grab. Use 32 CSS pixels at the side and 48 above the bottom of the available area, where space permits. Manual positions take priority.

**D46 · Assistant choice on floating views.** The owner approved all eligible text assistants for administrators and an explicit pair for the enrolled standard resident. Keep that pair in the private [resident rule](lab.md#resident-access). Leave dashboard opt-ins, other resident entries and valid saved defaults intact. Require informed consent for other agents. Never forward a question to another assistant automatically.

**D47 · Text Assist opening and feedback.** Open a full chat with an empty composer and no starter questions. Give specific tips for a completed built-in no-match without action results or progress. Keep uncertainty warnings for interrupted or ambiguous results. The restricted two-question trial stays separate.

**D48 · Phone chat placement.** Keep the message window below the phone’s status area as the keyboard moves, the user scrolls and the conversation grows. Keep Close and the composer in reach. Rotating the phone should preserve the draft.

## Owner direction · 14 December 2026

**D49 · Chat and pet size.** Keep the active companion visible beside the chat or in its header as the keyboard moves. Enter sends a full chat message. Shift+Enter inserts a line. Give tablets a larger bubble and pet by default. Put the adjustable pet size at the bottom of settings.

**D50 · Taplin.** The owner chose **Taplin**, superseding D07 and D08. Use `senyo888/taplin`, `src/taplin.js`, `dist/taplin.js` and `custom:taplin-view` for new installations. Preserve existing dashboard paths, household boundaries, adoptions and choices. Rename the dedicated built-in assistant in place, preserving its ID and engine. See [upgrade and rollback](migration.md#upgrading-from-tapling). The private visibility and D05 branch roles are unchanged.

**D51 · Documentation header.** Use **Taplin** above **Home Assistant AI companion**. The owner asked for a short description without a possessive. Keep the At Home logo and the three pets together in the [header](brand.md).

**D52 · Remember Follow tilt.** The owner wants tilt to resume when Taplin becomes visible on the same device. After a successful opt-in, remember the choice for this account across eligible views in this app or browser on the same origin. Stop listening while hidden. Recalibrate on return without requesting permission automatically. Keep a manual retry and a way to turn tilt off. Save no sensor readings or calibration.

**D53 · Visual setup and onboarding.** The owner approved slice 5.2a for development and an isolated host trial. Provide a visual way to configure floating views, resident choices, starting pets and appearance, with review and recovery. Include a standalone card editor. Preserve personal choices, the signed-in session and assistant consent.

**D54 · Installation and first use.** The owner approved slice 5.2b for development, deployment and testing in the isolated trial environment. Leave the separate 72-hour assessment untouched. Public distribution remains a separate decision.

**D55 · Custom Marketplace first.** The owner approved 5.2c documentation and release preparation and chose a custom Marketplace repository as the initial installation route. Keep the manual kit for private testing. Consider a default catalogue entry later. A locally bundled candidate is a packaging experiment. Publication, artwork distribution, an actual store installation and a listing each remain separate decisions.

**D56 · First installation.** Present Taplin to its first users as a new product. Lead with the custom Marketplace repository, one card and the first chat. Keep the manual test route, development build changes and recovery notes separate. The owner approved 5.2d to test the single-file candidate in the isolated host, including startup, memory and continuity. That rehearsal does not establish a previous public version.

**D57 · Pause and return.** A user checking another dashboard should be able to continue their chat. The owner chose a five-minute pause in memory on switching views or tapping the pet. Return to the same view and tap the pet to resume. The × button clears the conversation immediately. Keep D21’s single-tap dismissal and never send on reopen.

**D58 · Personal accounts and a welcome page.** Keep the **All administrators** option. The owner approved assigning individual administrators as well as residents, with reasons shown for unavailable accounts. Use the dedicated Taplin dashboard to introduce first-time users to the pet, paw and setup process. Respect reduced motion. Preserve existing dashboard layouts and access.

**D59 · Panel views and protected controls.** Support an opted-in native Panel view without converting the dashboard. Protect scrolling and control access. The owner also requested a scenic card. Keep a transparent alternative and a direct way to reopen the Floating guide. No automatic enrollment or new account access.

**D60 · Full movement on ordinary dashboards.** Let the pet cross ordinary controls briefly during travel on Sections and Masonry. Keep its resting place clear and release input when the dashboard scrolls. Native Panel controls and areas marked `data-taplin-protect` retain their stricter travel rules. Keep account access, movement choices and saved positions unchanged.

## Working proposals

| ID | Starting point | Alternative and evidence needed |
| --- | --- | --- |
| P01 | One opt-in dashboard plugin with a single `taplin.js` entry. | Consider a companion backend only if a real requirement, such as managed multi-device storage, cannot be met safely in the frontend. |
| P02 | Evaluate native handoff as an optional route alongside the bubble selected in D14. | Require a supported dispatch path, text mode and evidence for assistant selection, cancellation and return focus. |
| P03 | Own the floating surface locally. | Trial optional Browser Mod hosting only if it solves a measured display problem without changing targeting or requiring it on every client. |
| P04 | Keep imports temporary by default. Slice 3.1 trials [opt-in browser preferences](privacy.md#remembered-pets) in the offline fixture. | Verify host identity, shared clients, storage limits and recovery before adopting a production storage policy. |
| P05 | Keep native Assist available. | Consider replacing a user-configured shortcut after parity and rollback tests. Do not hide the whole header to remove a single icon. |

## Unresolved before promotion

Confirm the supported host range, implementation toolchain, long-term storage, release cadence and public transition. D84 records the default companion and artwork scope. D91 and D93 cover security support and private reporting. A GitHub namespace identifies the repository custodian. The owner approves promotion.

## Further owner decisions

**D61 · Restore free movement outside Panel.** After a report of pets snapping to cards, the owner requested the earlier movement back. This supersedes D60 on Sections and Masonry. Restore their original travel and resting positions regardless of card content. Keep the control protections in native Panel. Determine behaviour from the host layout for every user. Keep the pet visible during scrolling. No dashboard or account change is needed.

**D62 · Visiting friends and easy installation.** The owner chose a single visiting friend for each signed-in account on this browser, available across Taplin views. Keep Bubble, Sprout and Ember as permanent choices. Offer the additional published Codex Pets, local imports and user-opened download links. Preview and explicitly confirm before replacing a friend. Preserve existing adoptions and host permissions. Defer the shared server library. Seasonal invitations are a proposal.

**D63 · Pocket Santa.** The owner approved Pocket Santa as the first seasonal visitor, a knock at the door and a Lab trial. Keep D62’s one friend, explicit confirmation and return to the regular pet. The [trial behaviour](usage.md#someone-at-the-door) uses a silent hint and a local calendar window. The dates are trial defaults. D66 sets the reminder frequency.

**D64 · Separate the special guest from browsing.** The owner wants **Special guest** to open the featured visitor directly from the picker. Keep the three regular pets, provide separate access to a growing Codex Pets catalogue and keep imports easy to find. Ending a visit requires no replacement. The [picker](usage.md#invite-a-friend) keeps the single visitor and confirmation rules from D62 and D63.

**D65 · Answer the knock.** The owner chose a playful explanation when someone taps a pet showing a notification. A knock hints at the special guest before the reveal. **Open paw** closes the explanation and opens settings. Normal taps outside the hint still reach Assist. The owner approved an administrator-only [Replay knock](usage.md#someone-at-the-door) control for the Lab trial. Keep replay local to the current view and preserve saved choices.

**D66 · One knock on opening.** The owner chose **Knock knock** and **Tap to open** for the [seasonal hint](usage.md#someone-at-the-door). Show it for a minute if left alone, once on opening. Keep it quiet across dashboard changes and long visits. Opening the door ends automatic reminders for that season, even if the guest does not stay. Keep D65’s manual replay and clue.

**D67 · Preserve setup through managed upgrades.** The owner approved offline development and recovery testing for shared floating assignments. Preserve dashboard and account boundaries, assistant filters and movement and size defaults. Keep personal choices separate. The [hidden settings dashboard](settings-recovery.md) remains a trial design. The [5.2h verification](settings-recovery.md#disposable-core-trial) covers one disposable Core version. This decision grants no deployment or publication authority.

**D68 · One movement model for floating pets.** The owner removed button avoidance from Panel views. This replaces the Panel exception in D61. A pet may cross or rest on any dashboard card or button. A tap within the pet target belongs to the pet. Drag it aside to reach a covered button. Never send the drag to that control or move the pet back after release. Preserve dashboard eligibility, saved preferences, the paw and viewport boundaries. See [Panel movement](validation.md#panel-movement-during-resize).

**D69 · Equivalent dashboard addresses.** The owner approved recognising different addresses for the same Home Assistant view across dashboards. Use the active dashboard, tab index and unique configured path to resolve entry, numbered and trailing-slash addresses. Keep the named path as the identity for every existing assignment and personal choice. Never match by title, contents or a shared card. An independent copy of a room still needs its own opt-in. See [address checks](validation.md#equivalent-view-addresses).

**D70 · Returning guests.** Going away must leave an existing invitation intact. Restore the saved guest automatically when the same app or browser returns to the original Home Assistant address, account and hosting view. Respect a visit that was ended or replaced. The current implementation uses separate browser stores for different addresses. Restricting guests to a particular network remains a proposal. See [guest return checks](validation.md#guest-return-after-a-browser-restart).

**D71 · Visitor recovery and memory.** The owner approved offline work on 5.3a. Keep the D70 return policy and existing visitor and adoption records. A healthy guest should be the only artwork read on entry. A slow or broken read must never replace or erase a saved choice. Recheck the current store after an interrupted confirmation. Test the [failure paths](validation.md#visitor-recovery-and-memory) before considering an installed trial.

**D72 · Verify the private Marketplace package.** The owner approved 5.2k to check the [complete ZIP](marketplace-zip.md), detect stale installations and rehearse repair on two builds that support short dashboards. The trial keeps release format approval, repository visibility, distribution and catalogue submission separate.

**D73 · Manage Taplins.** The owner brought the [administrator overview](setup.md#manage-taplins) forward to the first release. Show configured floating pets, audiences, starting settings and assistant choices. Support reviewed changes and copying between views. Keep device preferences separate. The release readiness review waits until release preparation.

**D74 · One private candidate.** The owner approved offline consolidation, interface refinement, customer material, disposable installation and recovery trials, followed by a private readiness review. Use one launcher source for navigation, movement, guest recovery and account checks. Keep the two storage paths explicit. Repair defects during review and repeat affected checks. This work does not change the installed assessments, promote a Git branch or authorise publication.

**D75 · Rehearse release packaging offline.** The owner approved 5.9 to prepare versioning, packaging and automated checks and repair findings without touching either installed environment during assessment. Keep [rehearsal labels and files](marketplace-zip.md#versioned-rehearsal) private. Actual version selection, branch promotion, installation, publication and catalogue submission remain separate decisions.

**D76 · Prepare the public repository offline.** The owner approved 5.10 to prepare the repository and repair issues while leaving installed systems and assessments untouched. Use [synthetic examples and offline checks](publication.md). Visibility, promotion, release and catalogue submission remain separate decisions.

**D77 · Assistant parity and sidebar investigation.** The owner approved 5.11 offline. Offer the same eligible text assistants and explicit consent in standalone cards and floating layouts. Keep resident choices narrow unless an administrator specifies them. Investigate [sidebar setup](sidebar.md) without a separate integration. A production sidebar action, changing the installation model and any live rollout remain separate decisions.

**D78 · One-time sidebar setup.** The owner approved 5.12 offline. Keep one Marketplace dashboard plugin and the optional standalone card. Offer administrators an explicit [sidebar action](sidebar.md) in the card editor, with recovery after interruption and confirmed removal independent of floating assignments. The download creates no dashboards. No separate integration or live deployment is included.

**D79 · Test the candidate without changing the installed build.** The owner approved [5.13 through 5.20](roadmap.md#513520--from-a-private-build-to-a-release-decision) with live changes after the protected assessments. The current exception permits isolated browser tests on the existing installation. Supply the candidate and settings to the browser only, preserve assignments and confirm the host remains unchanged. This neither starts a new observation nor authorises publication.

**D80 · Prepare private review during observation.** The owner brought the offline part of 5.19 forward, including [suggested CI and CodeRabbit settings](publication.md#ci-and-independent-review). Keep the repository private and the observation unchanged. Branch enforcement, connecting an external reviewer, sending private code and publication remain separate decisions.

**D81 · Trial private checks on beta.** The owner approved committing the reviewed candidate and trial repairs to `senyo888-patch-1`, pushing only that branch and opening a private draft into `develop`. Trial [Foundation and CodeRabbit](publication.md#ci-and-independent-review) on the reviewed source. Keep both installed environments and the observation unchanged. Merging, promotion, publication and enforcement remain separate decisions.

**D82 · Curated visiting friends.** The maintainer excluded Áureo from Taplin’s built-in catalogue and packages. The seven approved friends are Bella, AetherWing, AetherCore, AetherMite, Aetherbite, Calian and Scarlet. Pocket Santa remains a separate special guest. Use the approved list when refreshing catalogue data. Preserve personal imports and existing visits.

**D83 · Promotion and release branches.** The owner clarified D05. Develop betas on `senyo888-patch-1`. A beta may advance only as far as `develop`. Prepare release candidates on `develop`. RC1 is the earliest candidate eligible for promotion to `main`. A full version release must come from `main`. Promoting a candidate and publishing a full release require separate approval.

**D84 · Release safeguards and artwork.** The owner approved preparing [promotion checks and private reporting](publication.md#promotion-checks) and retaining [Taplin’s own branding](brand.md). Use Sprout as the starting pet for new cards and floating assignments. Keep the three residents, seven friends from D82 and Pocket Santa with their [separate credits](../THIRD_PARTY_NOTICES.md). Respect existing choices. Distribution covers this reviewed set in the proposed package and guides. Recheck changes to assets or terms. Public distribution still requires the separate visibility or release decision. Preparing controls does not activate hosted settings.

**D85 · Public source preview.** The owner authorised public repository visibility and promotion of the reviewed beta to `develop`. Verify 1.0.0-rc.1 on `develop` before promoting it to `main` under D83. Begin Marketplace validation. A tag, release and catalogue submission each require a separate decision.

**D86 · Complete branch installation.** The owner approved adding the full `dist/` folder and promotion through `develop` to `main` following HACS and Marketplace validation. The branch needs all 19 files. Keep the manual preview separate. The commit-based registration fix changes the launcher, so use RC2. Do not publish a release or submit a listing as part of this change.

**D87 · Protect the release branches.** The owner approved activating and verifying [pull request and check requirements](publication.md#promotion-checks) on `develop` and `main`, keeping beta writable and retaining administrator recovery. Close the three superseded review drafts without merging after confirming their work is covered. Preserve their branches and history. Testing the public preview on a disposable installation and preparing repairs do not authorise promotion or a release.

**D88 · Tag protection and release checks.** The owner approved protecting tags, testing rejected pull requests and verifying private report delivery. Tag creation is restricted to the repository owner. Existing tags cannot be moved or deleted under the [active rules](publication.md#tag-protection). D83 still requires a separately approved release from `main`. Keep reporting tests private and distinguish a configured inbox from confirmed delivery.

**D89 · Stable releases only in Marketplace.** The owner withdrew the branch preview, superseding D86. Leave the public source and artwork available, with no installer in the repository root or `dist/`. Keep beta and RC packages as private rehearsals. Use one verified `taplin.zip` on a separately approved stable release from `main`. New installations and reinstalls must wait until then. Existing installations stay in place. This decision does not authorise publication of 1.0.0.

**D90 · Taplin 1.0.0 release header.** The owner chose the refined winter animation of Bubble, Sprout and Ember welcoming Pocket Santa. Use the matching gift reveal still for people who prefer reduced motion. Keep the title as text and check both versions in the [release draft](release.md#candidate-review). Publication remains a separate decision.

**D91 · Security support.** The owner will monitor [private reports](../SECURITY.md) and support the latest stable release, starting with 1.0.0. Accept reports about older builds without promising backports or a response deadline. D93 supersedes the original requirement to test external delivery and acknowledgement before launch.

**D92 · Dashboard icons.** For 1.0.0 the owner approved two searchable icons in Home Assistant’s picker. Use `taplin:speech-paw` for the sidebar manager and `taplin:home` for newly created settings dashboards. Keep the old paw identifier working without listing it twice. Preserve existing dashboards and their visibility. [Icon guide](sidebar.md#dashboard-icons)

**D93 · Private reporting checks.** The owner made external delivery testing optional for all releases so maintainers can complete the checks independently. Before release, verify the [reporting configuration](publication.md#private-reporting), queue access, notification settings and published support policy. Keep monitoring the private queue and acknowledging genuine reports under D91. Record external delivery as unverified until a test or actual report confirms it.

**D94 · Automatic GitHub reviews.** The owner approved [CodeRabbit](publication.md#coderabbit) reviews for ready pull requests and subsequent pushes to those PRs. Skip drafts. Keep reviews advisory, with approvals, repairs and merges under maintainer control. Branch protections and release decisions stay separate.

**D95 · Taplin 1.0.0.** The owner approved the first [stable release](https://github.com/senyo888/taplin/releases/tag/1.0.0) from main, with numeric tag `1.0.0`, the approved notes and winter header. The [signed-in Marketplace test](validation.md#public-marketplace-installation) passed before confirmation to Codex Pets. Default catalogue submission remains separate.

**D96 · Installer checks.** The owner approved automatic comparisons of the published Marketplace ZIP and checksum with a clean rebuild from its tag. Keep full [HACS validation](publication.md#marketplace-and-hacs) as a separate manual diagnostic. Retain the ZIP-only format and branch protections.

**D97 · Dual-format trial.** The owner approved developing two installer assets from one source and testing them on disposable hosts. The [5.32 rehearsal](marketplace-zip.md#dual-format-trial) uses a synthetic version. D96 still governs releases. Changing the public asset set, publishing a version and applying for catalogue inclusion are separate decisions.

**D98 · Marketplace access and 1.0.1 preparation.** The owner approved a direct Marketplace link on the README and shared website, private preparation of a self-contained script alongside the ZIP for 1.0.1, and another catalogue check. The link opens Home Assistant for confirmation. Keep 1.0.0 unchanged, the Core minimum at 2026.12.2 and both installers off branches. Promotion, release publication and a catalogue submission remain separate.

**D99 · Release order and catalogue submission.** The maintainer reserves publication of 1.0.2. Validate the current public release with the unfiltered HACS action before publishing the next stable version. After publication, compare the public assets with the approved build, verify the Marketplace upgrade on a test installation and only then submit the [catalogue entry](distribution.md#promotion-sequence). Keep catalogue acceptance and observed availability separate.

**D100 · Marketplace catalogue.** Following [catalogue inclusion](https://github.com/hacs/default/pull/17138) on 29 December 2026, the maintainer chose [Marketplace search](installation.md#install-from-marketplace) as the primary installation route. This supersedes the custom repository instructions in D55 and D56. Keep existing managed installations in place and use Home Assistant’s update notifications. Preserve the earlier [installation evidence](validation.md#public-marketplace-installation).
