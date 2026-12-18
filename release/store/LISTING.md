# Google Play listing: WorkRoaster

Everything Play Console asks for, ready to paste. The same files are in
`C:\Working Projects\WorkRoasterApp\store\`.

## Main store listing (default language: English, Australia – en-AU)

**App name** (30 max, 11 used)
WorkRoaster

**Short description** (80 max, 80 used)
Work hours & pay tracker: pay cycles, tax estimates, PDF reports. Fully offline.

**Full description** (4,000 max, 2335 used). Plain paragraphs and • bullets, no Markdown, in the same
style as Bouncy Calculator and Puffkin. Ordered by the key features: pay at a glance, quick logging, the four ways
to be paid, tax estimates, reports, design, privacy.

```
WorkRoaster is a simple, private work hours and pay tracker. Log a shift in seconds and see exactly what each pay cycle earned, before tax and after it, on a clean screen with nothing in the way.

Pay at a glance
• The current pay cycle up front: total pay, hours worked and an estimated take-home after tax
• A bar for every shift in the cycle, plus totals, average hourly rate and number of records
• A work calendar that marks every day worked
• One-tap Clock in starts a live timer, and Clock out fills in the shift

Log a shift in seconds
• Date, start time, finish time and break; the pay is worked out automatically
• Or enter what was actually paid and see the real hourly rate
• Pay cycles of one week, two weeks, a month or a year, starting on any day
• Every earlier pay cycle is kept in order, grouped by job, ready to check against a payslip

However the pay works
• Four ways to be paid: hourly, per task, a monthly salary or a yearly salary
• Saturday and Sunday rates per job, with extra loading for public holidays and overtime after a daily limit
• Rates are saved with each record, so changing a job never rewrites past pay
• Separate profiles for different jobs, people or pay cycles

Tax estimates for seven countries
Turn on the tax estimate to see roughly what each pay cycle takes home, using this year's rules for Australia (including the Medicare levy), the United States, the United Kingdom, South Korea, Japan, Malaysia and Bangladesh. Choose a currency, or name a custom one.

Reports ready to share
• Export any pay cycle as a PDF, an Excel sheet or an image, and choose exactly what goes in
• PDF and image reports match the theme in use
• Full backup and restore, to move everything to a new phone

Made to feel good
• Four colour themes (WorkRoaster, Sky, Sage and Plum), each in light and dark
• Clear glass design with smooth motion, or minimal motion if preferred
• A complete built-in guide that explains every feature step by step
• Notes, a built-in calculator, a clocked-in notification and two home-screen widgets

Private by design
Works fully offline, with no internet access, no account, no ads and no tracking. Records are stored only on the phone and leave it only when exported or backed up. The less that's put out there, the less there is to lose.

Made in Sydney by Simply Made Studio.
```

### Why this wording (Dec 2026)
- The first sentence carries the search words ("work hours", "pay tracker"); "shift", "pay cycle", "tax" and
  "payslip" each appear naturally. No keyword lists (Play's metadata policy).
- No other brand names. Widgets and the clocked-in notification are Android-only, which is fine on Play.

## Store settings

| Field | Value |
|---|---|
| App or game | App |
| Free or paid | Free |
| App category | Productivity |
| Tags | Productivity, Business, Finance (pick what Play offers) |
| Contact email | samiiiur@yahoo.com (same as the studio's other apps; shown on the store page only) |
| Website | https://work-roaster.vercel.app |
| Privacy policy | https://www.simplymadestudio.net/privacy#workroaster |
| Default language | English (Australia) – en-AU |

## Graphics (in this folder)

| Asset | File | Play requirement |
|---|---|---|
| App icon | `icon-512.png` | 512 × 512 PNG |
| Feature graphic | `feature-graphic-1024x500.png` | 1024 × 500 PNG/JPEG |
| Phone screenshots | `screenshots/phone/01…08.png` | 1080 × 1920 (9:16), 2–8 |
| 7-inch tablet screenshots | `screenshots/tablet-7-inch/01…08.png` | 1920 × 1080 (16:9), up to 8 |
| 10-inch tablet screenshots | `screenshots/tablet-10-inch/01…08.png` | 2560 × 1440 (16:9, sides ≥ 1,080 px); also covers 11-inch tablets |

Play only accepts 9:16 or 16:9 screenshots (found with Puffkin, Nov 2026), so every set is exactly that.

They're in the studio's house style (as Islam Everyday): a headline and one line of caption on a soft background in
the theme's colours, with the real app screen in a phone or tablet frame. Made with made-up sample data by
`tools/` (`scenes.mjs` → `pdf-shot.mjs` → `poster.mjs`). The first four use the four themes in light, the last four the
same themes in dark. Upload them in this order:

| # | File | Theme | Headline / caption |
|---|---|---|---|
| 1 | `01-pay-at-a-glance` | WorkRoaster light | Pay, at a glance / Hours, earnings and estimated tax for the current pay cycle, with one-tap clock-in. |
| 2 | `02-log-a-shift` | Sky light | Log a shift in seconds / Date, start, finish and breaks. The pay is worked out automatically. |
| 3 | `03-pay-cycles` | Plum light | Every pay cycle, in order / Records grouped by cycle and by job, ready to check against a payslip. |
| 4 | `04-guide` | Sage light | A guide for every feature / Clear, step-by-step help for everything, built right in. |
| 5 | `05-ways-to-be-paid` | WorkRoaster dark | However the pay works / Hourly, per task, monthly or yearly, with weekend and overtime rates. |
| 6 | `06-export` | Sky dark | Export in a tap / PDF, Excel or image, with exactly the details that matter. |
| 7 | `07-pdf-report` | Plum dark | Reports ready to share / Clean, theme-matched PDF reports for any pay cycle. |
| 8 | `08-themes-and-settings` | Sage dark | Four themes, light and dark / Plus currency, tax estimates for seven countries, and more. |

## App content answers

| Section | Answer |
|---|---|
| **Privacy policy** | URL above |
| **Ads** | No, the app does not contain ads |
| **App access** | All functionality is available without special access (no login) |
| **Content rating** | Questionnaire category *Utility, Productivity, Communication or Other*. No violence, sexuality, language, gambling, user-to-user interaction or location sharing, so expect *Everyone / PEGI 3* |
| **Target audience** | 18 and over (it records work and pay). Choosing under-13 would bring in the Families policy. |
| **News app** | No |
| **Data safety** | **No data collected. No data shared.** The app has no INTERNET permission. Records stay on the device; exports and backups go only where the user saves them. Feedback opens the user's own email app, and nothing is sent by WorkRoaster. |
| **Government app** | No |
| **Financial features** | None. It records pay and estimates tax; it doesn't move money, give advice or offer credit. |
| **Health** | None |
| **Permissions Play shows** | Notifications (clocked-in timer and the 12-hour reminder; the app explains them on first start and asks once), run at startup and prevent sleep (keep that reminder after a restart), control vibration (optional tap vibration). None involve user data. |

## Release steps

1. Play Console → **Create app** → name *WorkRoaster*, App, Free, English (Australia).
2. Complete the **App content** answers above and the **Main store listing**.
3. **Testing → Closed testing** → create a track (e.g. "Closed testers") → **Create release** → upload `WorkRoaster-1.0.0.aab` (version 1.0.0, code 1).
   - When asked about **Play App Signing**, accept *"Let Google manage and protect your app signing key"*. Your `.signing\upload.jks` becomes the upload key.
   - Release notes: see `PLAY-STORE-UPLOAD.md`.
4. **Testers:** the studio's Google Group `testingteamsms@googlegroups.com` (the same group as the other apps), then share the opt-in link.
5. New personal developer accounts need a **closed test with at least 12 testers opted in for 14 days in a row** before production access. Invite 15–20 so drop-outs don't reset the count.
6. **Apply for production** when the 14 days are done, then publish.

## Release notes (first release)

```
<en-AU>
Welcome to WorkRoaster! Log shifts in seconds, see every pay cycle with an estimated take-home, and export clean PDF reports. Everything stays on your phone.
</en-AU>
```

## Play Console status (18 Dec 2026)

Saved in the Console:
- **Create app:** WorkRoaster, `com.simplymadestudio.workroaster`, en-AU, App, Free. The installer check (automatic protection) is off, at the owner's choice.
- **App content:** privacy policy, Ads No, sign-in nothing restricted, target audience 18+, data safety no data collected or shared, Advertising ID No, Government No, Financial none, Health none.
- **Store settings:** category Productivity, email samiiiur@yahoo.com, website work-roaster.vercel.app.
- **Main store listing (draft):** name, short and full description as above.
- **Closed testing – Alpha:** all 178 countries; testers are the Google Group `testingteamsms@googlegroups.com`; feedback goes to samiiiur@yahoo.com.

Left for the owner:
- **Content rating:** tick IARC's Terms of Use. The email and "All Other App Types" are filled in. Every questionnaire answer is No, which should give Everyone / PEGI 3.
- **Store graphics:** upload the icon, the feature graphic and the 8+8+8 screenshots.
- **Release:** upload the AAB to a new closed-testing release, then Send for review.
