# Delete a whole pay cycle

- **Date:** 2026-11-25
- **Commit(s):** see `git log` (the commit that adds this note)
- **Version:** 1.0.0 (Android versionCode 1, unchanged; not on Play yet)
- **Done by:** Claude Code

## What changed and why
- The Notion task "Add an option to delete the whole pay cycle record, just add
  a trash icon" (added 24 Nov, just after that day's list was pulled) is now done.
- Pay-cycle history: each cycle's header has a trash icon after its PDF / JPG /
  Excel buttons (`data-cycle-delete`). It asks first in the themed dialog,
  naming the cycle, its record count, hours and pay, and saying it can't be
  undone (export or back up first). Then it deletes only that cycle's records
  in the active profile; jobs, settings and other cycles are untouched
  (`deleteCycle()` in `src/app.js`).
- The Guide ("Pay-cycle history: the detail") explains it.

## How it was verified
- New harness check `cycle-delete` (web + app), 12 out of 12: there's an icon per
  cycle, the dialog text is right, Cancel keeps everything, and Delete removes
  only that cycle and shows a toast. No page errors.
- Regression: run, features, attack, up-next-24 and theme-overtime all pass;
  `npm test` 123 pass.

## Open / next
- Owner pushes and moves the `v1.0.0` tag; re-sign 1.0.0 into `WorkRoasterApp`.
