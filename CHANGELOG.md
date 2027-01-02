# Changelog

All notable changes to WorkRoaster are listed here.

## 1.0.5 — 2027-01-02

- **Tax estimate for 2027:** new United States federal figures (standard deduction, brackets, Social Security limit). Japan is marked 2027; its figures stay the same.
- **Android app:** targets Android 17. It now needs Android 8 or newer (was Android 7).
- Security updates for the PDF and Excel export packages.

## 1.0.3 — 2026-12-31

Website and Android app, mostly on phones:

- **Smoother light/dark switch on phones:** the colours now fade from one to the other, and the short freeze at the end is gone. Computers keep the circle that spreads from the switch.
- **Everything opens and closes with the same light animation:** windows slide up and slide back down. That covers Settings, the Guide, backup and export, delete and rename questions, the pay-rate questions, and the date, time, job and option lists.
- **Moving around is animated too:** Settings and Guide sections, the Notes page, and the editors for jobs and notes fade out and in.
- **Quicker to open and close:** Settings, the Guide and the export windows no longer make the page behind them rebuild, so they start at once and don't stumble at the end. Messages at the bottom fade away without a hitch.
- Minimal motion, or your device's reduced motion, still turns all of it off.

## 1.0.2 — 2026-12-30

Website and Android app:

- **New colours for all four themes**, light and dark: **Mocha** (the new default look), **Aqua** (was Sky), **Sage** in fresh mint and forest green, and **Plum** in lavender and deep violet. Your chosen theme carries over. The app's opening screen, PDF and JPG exports follow the new colours.
- **Matte glass finish:** a fine frosted grain and soft, spread-out light on the page and the cards, with no reflections.
- **Shaded buttons and graph bars**, in each theme's own colours.
- **Today stands out in its own colour:** apricot in Mocha, ocean blue in Aqua, lime in Sage and orchid pink in Plum. Its date under the graph is bold too.
- **Switching between light and dark is animated:** the new colours spread across the page from the switch, in step with its knob. Choosing a theme in Settings does the same. Minimal motion still switches at once.
- **Easier to read:** small text, example text in empty fields and archived items are clearer in every theme.
- **Opening the app:** the loading screen matches your theme from the first frame, and its soft light now fades in instead of appearing at once.
- **Tidier details:** pop-up calendars and lists are solid, so the form no longer shows through them; the four totals sit two by two on phones; radio buttons and the pay-cycle arrows match the theme.
- **Smoother scrolling on computers:** the page no longer redraws its background or rechecks everything on each scroll step.

## 1.0.1 — 2026-12-25

Android app:

- **Tidier top bar:** the light/dark switch is now the same height as the buttons beside it, everything lines up with even gaps, and the name WorkRoaster fits on more phones.
- **Backup & export is in Settings now**, right after General, instead of taking a place in the top bar.
- **Clearer names in Settings:** *Options* is now **Day & pay types**, and the *Other* part of a job is now **Notes**.
- **Fixed:** picking a theme in Settings could push the open section's name off the screen. It now stays in the middle.

The website looks and works as before.

## Website — 2026-12-24

- **Install WorkRoaster from your browser:** a new **Install** button in the top bar, and a short section at the bottom of the page, give WorkRoaster its own icon and window on Windows, Mac, Android, iPhone and iPad. Chrome, Edge and Brave open their own install window; Safari and Firefox get short steps. It disappears once WorkRoaster is installed.
- **Opens offline:** after your first visit the website opens without a connection, and new versions still arrive on the next visit. Your browser keeps a copy of the page only, never of your records.
- **iPhone, iPad and Safari on a Mac:** the installed app starts empty because Apple keeps its storage separate, so the steps remind you to bring a backup of your records.

The Android app is unchanged.

## 1.0.0 — 2026-11-24

The first Google Play release.

- **Light/dark switch:** the top bar's theme button is now a glass switch. Its knob flows across smoothly like a drop of water (the front edge leads and the back edge follows), lifts and changes shade on hover like the other buttons, and turns dark for dark mode, with a small sun and moon showing which side is which.
- **Glass on water:** the top bar looks like a pane of clear glass floating on water, with a bright rim and a sheen. On computers with Chrome or Edge the page behind it ripples gently. The **Top bar transparency** slider is now a glass tank, part-filled with water, with a clear glass knob. Move it and real waves run along the water, bounce off the ends and settle; the water keeps up with the knob however fast you move it. Moving it changes the glass live; clearer means less frosting and more ripple.
- **Windows close smoothly:** Settings, the Guide, Backup & export and other windows now close with the same smooth motion they open with.
- **Exports match your theme:** PDF and JPG records now use the colours of the theme you're using, light or dark. The credit at the bottom reads *Made by Simply Made Studio*, and in a PDF the studio name is a link to simplymadestudio.net.
- **One job? It's picked for you:** with exactly one job, every new record starts with it. Choose *No job* (or add another job) when you need something else.
- **Salaried work without a job:** Settings → Workflow now offers the same four ways to be paid as Add job: payment amount, hourly rate, monthly fixed pay and yearly fixed pay. For a salary, set the amount and your usual days and hours there.
- **Tidier record form:** the Rate & weekend adjustment section starts folded, showing the effective rate. Tap the arrow to open it.
- **Calculator on or off:** Settings → Appearance → Show the calculator on the home page.
- **Smoother opening and closing:** dialogs, extra fields and rate breakdowns now animate in and out (still off with reduced motion).
- **No surprise keyboard:** opening the Guide or Notes no longer jumps into the search or note box.
- **Feedback** still opens your email app with the message ready, addressed to Simply Made Studio. The *Copy message* button is gone.
- **Calendar and calculator line up** with the record form on wide screens.
- **Android app opens smoothly:** tapping the icon now goes straight to WorkRoaster's clock, in your theme's colours, and the clock starts moving from exactly where it is. No blank or black screen first, and nothing jumps or blinks at the top or bottom.
- **Android app feels like an app:** the strip behind the status bar blends into the page in every theme and stays right after switching dark mode or rotating, and the screen no longer zooms like a web page.
- **Delete a whole pay cycle:** a trash icon on each cycle in Pay-cycle history removes all its records at once, after asking.
- **Tablets:** the header buttons no longer overlap on touch tablets.
- **Android app:** the strip behind the status bar matches the theme you're using instead of a dark band, and clocking in no longer opens Android's "Alarms and reminders" page (the 12-hour reminder doesn't need exact timing).

## 0.0.3 — 2026-11-21

- **Overtime after a daily limit:** a job paid by the hour can count time over a daily limit (for example 8 hours, your workplace's rule) as overtime — turn it on when adding a job or by editing one. When a shift goes over, WorkRoaster asks for the overtime rate for the extra time and adds it to the pay (8h × $30 + 2h × $45 = $330). The rate is remembered for next time, and old records never change.
- **Every box matches your theme:** the custom weekend adjustment type, the job editor's rule types, the salary break, Light or dark, the Guide's examples and the pay-cycle start date now use WorkRoaster's own themed pickers instead of the phone's or browser's plain ones. Yes/no questions and renames now appear in a themed dialog too.
- **Android app — notifications:** a one-time "Allow notifications?" card on first start; **Turn on notifications** shows Android's prompt when it can, or opens Android's settings when it can't; Settings → General → Notifications shows exactly what Android reports, with help if its switch is greyed out.

## 0.0.2 — 2026-11-16

- **Android app — clocked-in notification:** while you're clocked in, a small WorkRoaster icon stays in the status bar, and the notification panel shows the time counting up second by second with a **Clock out** button. It stays until you clock out (swiping it away brings it back) and returns after a restart.
- **Android app — notifications you can fix:** Settings → General → Notifications shows whether they're on, with **Turn on notifications** (Android's prompt, or its notification settings if you said no before). If they're off while you're clocked in, the clock bar says so with a **Turn on** link.
- **Android app — home-screen widgets:** *Clock in* (one tap to clock in, with a live timer and Clock out) and *Pay cycle* (this cycle's dates, earned so far, hours and the after-tax estimate if it's on).

## Earlier — 2026-11-14

- **Small phones:** on screens 360–420px wide, the date and its pay cycle, and the starting time and working time, now sit one under the other. Before, the pay cycle was squeezed into a narrow column and the minutes box was too small to show "30".
- **Springy taps on phones and tablets:** buttons, tabs and option cards now squeeze and bounce back under your finger, like they do with a mouse, even on a quick tap. Switching an option or ticking a box gives it a small pop. (A phone-only rule had been cancelling the press.) Settings → Appearance → Motion and your device's reduce-motion setting still apply.
- **Android app — vibration (optional, off by default):** Settings → Appearance → Vibration. Choose Light, Medium or Strong. It works even when your phone's own touch vibration is off; it stays off if vibration is switched off for the whole phone. Saved on that phone only.

## Earlier in this release — 2026-11-12

- **Currency menu:** pick a major currency by name (AUD default), any other ISO code, or your own symbol and name. Labels only; nothing is converted.
- **Tax estimate (optional, off by default):** estimated tax and after-tax pay per pay cycle for Australia, the USA, the UK, South Korea, Japan, Malaysia and Bangladesh.
  - Uses current-year rates.
  - Settings explains each country's system, what's included and the official sources.
- **Live clock-in:** a running timer per profile. Clock out fills the record form for you to check and save. A reminder comes if you're still clocked in after 12 hours: a phone notification in the app, or a browser notification on the website while it's open.
- **Android app:** date and time fields open WorkRoaster's own pickers. Android's own dialogs (confirmations, menus) use WorkRoaster's colours in light and dark.
- **Guide:** new *Currency & tax* section, plus topics for clocking in, quick notes, feedback/version, and Save as in the app.

## 0.0.1 — 2026-11-02 (first Android release)

Version numbers start here: `package.json` holds the one version for the
website and the app, shown in Settings → Privacy & terms.

- Security hardening from an offensive test of the Android app:
  - Capacitor's internal file routes (`/_capacitor_file_`, `/_capacitor_content_`) are closed.
  - The main screen can't be hijacked by another app's task (`taskAffinity=""`).
  - "Save as" only accepts WorkRoaster's own file types, cleans file names and refuses absurd sizes.
  - Build actions are pinned to commit SHAs and the Gradle wrapper is verified.
- Release tags must match the `package.json` version; test builds are named `<version>-debug.<run>`.
- In the app, backup buttons say "Save" instead of "Download".
- Long profile names no longer push the backup button off a phone screen.
- Feedback device details include the WorkRoaster version.

## 2026-11-01

- Android app project (Capacitor 8, targets Android 16 / API 36, as Google Play requires).
- App ID `com.simplymadestudio.workroaster`; app icon, themed icon and light/dark launch screen.
- No `INTERNET` permission and no cloud backup in the app; a test and the build workflow guard both.
- Exports and backups use Android's "Save as" dialog in the app; the website still downloads as before.
- Android back button closes pickers and dialogs first, then leaves Notes, then leaves the app.
- Status-bar icons follow the light/dark theme; layout clears the status and navigation bars on phones and tablets.
- Backup import in the app also accepts files Android labels as text or generic data.
- Build workflow: debug APK on every push, signed `.aab` + `.apk` for `v*` tags.

## 2026-10-29 – 2026-10-30

- Imports hardened against markup in ids; CSP shipped in the build; dependencies patched.
- Phone-browser optimisations, email feedback, Simply Made Studio credit, themed loading screen.
- Work calendar, date picker, rate values and Editing badge follow the colour theme.

## 2026-10-28

- Live address is now https://work-roaster.vercel.app.
- Link previews, `sitemap.xml` and `robots.txt` point to the new address.

## 2026-10-25

- Sky, Sage and Plum themes, liquid-glass surfaces and bouncy motion settings.
- Android APK build workflow.
