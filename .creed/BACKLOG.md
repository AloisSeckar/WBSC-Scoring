# AgentCreed Backlog

<!-- ↓↓↓ agentcreed ↓↓↓ -->

This file is used to collect tasks for the project codebase discovered during development (e.g. refactoring, duplicated or unused code, bugs, missing tests, missing or outdated documentation, changes out of the current task scope). Findings about agent instructions belong in `SUGGESTIONS.md`.

This file holds pending tasks only, as a numbered list. Resolved items are deleted, never marked as done. When resolved items are deleted, the remaining items are renumbered.

<!-- ↑↑↑ agentcreed ↑↑↑ -->

1. `vitest.config.ts` (former TODO): should be strictly split between validation logic and Nuxt processing.
2. `content.config.ts` (former TODO): manage to export default collection properly from nuxt-ignis layer.
3. [QA][High][Data integrity] A structurally invalid import erases the current play.
   - Basis: inferred
   - Evidence: `app/utils/wbsc-json.ts:73`, `processFile`, checks only for an array before calling `clearInputs`. A null entry then fails at `app/utils/wbsc-json.ts:91`.
   - Impact: The previous inputs and canvas are gone, even though no replacement play was loaded. A later bad entry can leave a partially applied play.
   - Fix and verify: Validate the complete file before replacing the draft. Import a file with a valid first entry and a null second entry; verify the old inputs and image remain unchanged.
4. [QA][Medium][Scoring] Changing an extra-action limit can remove a runner from the play.
   - Basis: observed
   - Evidence: `app/components/WBSCInput.vue:64` hides R2 itself when its next action becomes unavailable. Switching R2 from Advance to Out changed the toolbar from `-R2` to `+R2`. The R1 extra-action watcher also hides R2 at line 87.
   - Impact: A runner the scorer selected disappears and is omitted from scoring.
   - Fix and verify: Hide only the affected continuation. Exercise both transitions with R2 selected and check the scored players as well as row visibility.
5. [QA][Medium][Data integrity] A pending library import can overwrite a later Clear or edit.
   - Basis: observed
   - Evidence: `app/components/ModalImport.vue:57` closes the picker without waiting; `app/utils/wbsc-json.ts:61` applies the response unconditionally. With the response delayed, Clear emptied the batter action, then the response changed it back to Ground out.
   - Impact: The editor displays an older choice instead of the user's latest one.
   - Fix and verify: Invalidate superseded imports or prevent conflicting edits while importing. Delay a response, clear the form, then release the response and assert the form stays clear.
6. [QA][Medium][Validation] An empty visible fielder slot is accepted when scoring.
   - Basis: observed
   - Evidence: `app/utils/wbsc-validation.ts:70` counts controls by a class absent from `app/components/WBSCInputSituationPos.vue:3`. The test helper adds that class at `test/vitestUtils.ts:34`. On the library's SS-to-1B ground out, adding a third position and leaving it blank produced no validation error.
   - Impact: An unfinished fielding sequence can be scored as a completed, shorter one.
   - Fix and verify: Validate the editor's actual visible slots. Repeat the case with rendered controls; scoring should fail until the third slot is filled or removed.
7. [QA][Medium][Data integrity] Export drops unfinished runner selections.
   - Basis: inferred
   - Evidence: `content/en/help.md:129` promises export regardless of validity. `app/utils/wbsc-json.ts:9` exports the scoring list; `app/composables/useInputStore.ts:42` excludes visible rows without a base action.
   - Impact: A runner enabled and marked as a tiebreaker before choosing an action disappears when the draft is re-imported.
   - Fix and verify: Serialize the editable draft separately from the scoreable actions. Round-trip an unfinished tiebreaker and check its visibility and checkbox.
8. [QA][Medium][Accessibility] Keyboard focus stays behind the validation and library dialogs.
   - Basis: observed
   - Evidence: `app/components/ModalValidation.vue:5` and `app/components/ModalImport.vue:5` show overlays without moving or containing focus. After opening validation from Score play, Tab moved to Clear instead of OK.
   - Impact: A keyboard user can activate controls behind the dialog, including clearing the draft.
   - Fix and verify: Move focus into the dialog, make the background inert, and restore focus on close. Test Tab, Shift+Tab, dismissal, and focus restoration for both dialogs.
9. [QA][Medium][Accessibility] Keyboard users cannot reach Download image before its first pointer click.
   - Basis: observed
   - Evidence: `app/pages/index.vue:25` renders an anchor without a destination; `app/components/WBSCToolbar.vue:84` sets it only during click. After scoring, Tab went from Export selection directly to the WBSC website link.
   - Impact: The advertised PNG download is unavailable through normal keyboard navigation.
   - Fix and verify: Use a native button or a link with a valid destination before focus. Tab to it after scoring and activate it with Enter; verify a PNG is downloaded.
10. [QA][Medium][Accessibility] The action-detail and fielder selects have no accessible names.
    - Basis: observed
    - Evidence: `app/components/WBSCInputSituation.vue:42` has no associated label; line 50 associates Involved with the base action instead. `app/components/WBSCInputSituationPos.vue:3` supplies no name. The browser reported “Action: Involved:” for the first select and unnamed comboboxes for the rest.
    - Impact: Screen-reader users cannot distinguish which field or fielder slot they are editing.
    - Fix and verify: Label each select, including the position number. Inspect accessible names on a play with multiple fielders.
11. [QA][Medium][Error handling] Failed imports give the scorer no visible error or recovery step.
    - Basis: inferred
    - Evidence: `app/utils/wbsc-json.ts:42`, `:53`, and `:70` log read, HTTP, and parse failures without notifying the editor. `app/components/ModalImport.vue:58` closes the picker before the result arrives.
    - Impact: A failed import can look like a successful one, with the old play still on screen.
    - Fix and verify: Show a localized failure and retry action without exposing file contents. Check both invalid JSON and an unavailable library file in the UI.
12. [QA][Low][Documentation] The baseline-update instructions promise a verification run that does not start.
    - Basis: inferred
    - Evidence: `README.md:87` says “fresh baselines, which re-triggers **verify**”; `.github/workflows/ci-test-verify.yml:5` explicitly says to dispatch verification manually after the bot push.
    - Impact: A contributor following the instructions can wait for a check that never runs.
    - Fix and verify: Document the manual dispatch on the updated branch and compare the steps with the workflow triggers.
