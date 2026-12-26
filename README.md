<p align="center">
  <img src="docs/screens/home.png" width="200" alt="Ctrl+Move Today screen: check in, log pain, a landscape postcard break and your body today" />
  <img src="docs/screens/breaks.png" width="200" alt="A guided desk break with a discomfort rating before you start" />
  <img src="docs/screens/ai-scan.png" width="200" alt="AI Posture Scan start screen" />
  <img src="docs/screens/plan.png" width="200" alt="Your Move Plan with today's prescription" />
</p>

<h1 align="center">Ctrl+Move</h1>
<p align="center"><b>Physio in your pocket. Take control before pain takes it from you.</b></p>
<p align="center">
  <a href="https://josesyson-physio.github.io/CTRL-Move/"><b>Open the live app →</b></a>
</p>

---

## Why this matters

Musculoskeletal conditions are the **leading contributor to disability worldwide**. About **1.71 billion people** live with one, and low back pain is the **single leading cause of disability in 160 countries** ([WHO, 2022](https://www.who.int/news-room/fact-sheets/detail/musculoskeletal-conditions)).

For people who work at desks, that pain rarely arrives all at once. It builds quietly: a stiff neck after long calls, tight wrists by Friday, a lower back that complains after a long drive. Healthcare usually meets it only once it hurts enough to book an appointment.

**Ctrl+Move moves that moment earlier**, to when a two-minute change still makes the difference.

## The shift we're building

| Healthcare today | With Ctrl+Move |
|---|---|
| You notice pain once it is already limiting you | An on-device **AI Posture Scan** measures your posture from one photo, and a **Body Check-in** maps strain while it is still small |
| Nobody is watching your posture during the workday | **Posture Guard** nudges you live when you start to slump |
| "Do some exercises" is vague | **Your Move Plan** prescribes trial-proven doses, stepped up every week |
| Advice is a printed sheet you lose | **Guided routines** from licensed physiotherapists, with a timer, in your pocket |
| "Take regular breaks" is easy to forget | A **work-block timer** nudges you to move every 45 minutes |
| Prevention feels like a chore | **XP, streaks, levels, Pain Bingo and Muscle Challenges** make it a daily game |
| Getting help means searching and calling around | **Match me** suggests the right physio from your own pain logs, and booking is one tap |

## Detect · monitor · prevent

**AI Posture Scan (detect).** The phone or laptop camera finds 33 body landmarks *on the device* (MediaPipe Pose, bundled in `vendor/pose`, so no photo ever leaves the phone). From a side and a front photo it measures:

| Measure | How | Normal | Source |
|---|---|---|---|
| Head-forward angle | vertical vs. shoulder→ear line | under 12° | Moon et al., *Diagnostics* 2024 |
| Craniovertebral angle (physio tool) | C7→tragus vs. horizontal, C7 marked by dragging | 50° or more | *Physiother Theory Pract* 2024; Ludwig, *Anatomia* 2025 |
| Shoulder–hip alignment | vertical vs. hip→shoulder line | within 5° | plumb-line reference |
| Knee alignment | knee vs. hip→ankle line | within 5° | plumb-line reference |
| Head tilt, shoulder level, hip level | line between left/right points vs. horizontal | within 3°, 2°, 2° | Raine & Twomey 1997 |

Every threshold lives in one file (`src/lib/posture.js`, `NORMS`) with its source, so physios can review it. Results come with a 0–100 posture score, the findings in order of importance, the exercises for each, and a printable one-page **Posture Report** (camp/clinic mode keeps scans of other people separate).

**Posture Guard (monitor).** Calibrates your good posture from the webcam, then nudges you (sound, vibration, notification) when your head sinks or comes forward for longer than you choose. Adds break and 20-20-20 eye reminders, counts time away from the desk as a break, and can float as a picture-in-picture buddy over other apps.

**Body Check-in, safety screen and Desk Audit.** Nine Nordic-questionnaire regions (12 months, 7 days, 0–10 severity), a red-flag screen adapted from the IFOMPT frameworks that pauses exercise advice and points to a doctor when needed, a 19-point desk audit adapted from OSHA, and a work profile. Together they give a transparent **strain-risk** estimate.

**Your Move Plan (prevent).** A daily prescription built from your results, using trial doses: 2 minutes of band raises a day (Andersen et al., *Pain* 2011), active micro-breaks (Waongenngarm et al. 2021), 20-20-20 eye breaks, standing time building towards 2 hours (Buckley et al., *BJSM* 2015) and 150 minutes of weekly activity (WHO 2020). Doses step up over 4 weeks. Sessions play with an animated guide, a voice coach and vibration cues. **Progress** charts posture, pain, plan adherence and Posture Guard time.

**Guided desk breaks, focus timer and self-care library.** Eight short breaks (eyes, shoulders, walk, seated reset, upper-back turn, seated marching, look left and right, quiet breathing) open as a sheet with a landscape postcard, a voice cue and an optional discomfort rating before and after. A finished break goes into **My week** and counts towards the plan's micro-breaks or eye breaks. A rating of 7/10 or more, or one that gets worse after a break, pauses movement until the safety answers are reviewed. A focus timer (20–60 minutes) reminds you to take a break. The **self-care library** has 24 guides in four groups (Move, Desk, Understand, Get help), each with steps, limits and public sources (NHS, OSHA, HSE, NEI, Cochrane), plus a link to the matching Learn Anywhere topic. **My week** shows the last 7 days and prepares a plain-text summary to copy for a physio.

Every source is listed in the app under **The science** (`src/data/science.js`, `src/data/breaks.js`, `src/data/library.js`).

## Design

The look is **paper and green**, designed by Astra: calm paper surfaces (`#F7F7F0`), deep green (`#123E3E`) and teal (`#096D5D`), white cards with soft borders, and landscape postcards for breaks. Fonts (Figtree, Schibsted Grotesk, DM Mono) are self-hosted, so the app makes no third-party requests. On wide screens a sidebar replaces the tab bar. Settings include reduce motion and larger guidance text.

## What's inside

**Detect**
- **System status**: one score (0–100%) across neck, shoulders, back, wrists, hips and legs, and eyes. It's built from your latest Hardware Scan, and pain you log pulls it down.
- **Hardware Scan**: six quick self-tests, one per body system, with results by area and a recommended routine.
- **Pain map**: front and back body views with tap-to-mark zones, plus pain (0–10) and comfort steppers.
- **High-pain alert**: at 7/10 or above, the app lists the warning signs that need urgent medical care, pauses movement and routes to a physio. It does not push exercises.

**Move**
- **Focus timer**: 20, 30, 45 or 60 minutes, then a break reminder (browser notification and vibration where supported).
- **Guided desk breaks**: eight breaks on landscape postcards, with discomfort ratings and a journal.
- **Quick Relief**: eight physio routines, a "Recommended for you" pick from your scan, and a player with a timer and room for physio video.
- **Desk reset**: a 90-second sequence of chin tucks, wrist stretch and eye reset.

**Play**
- **Pain Bingo**: a 5×5 symptom card. Every one of the 25 symptoms opens a guide with 5 physio exercises, simple tips and safety advice from the MotionPlus *Bingo for Pain* protocol, plus a timed routine. Each line clears for +50 XP and unlocks a relief routine. XP is capped per day, so it can't be farmed. Some symptoms (numbness, racing heart) show a "see a doctor" note.
- **Muscle Challenge**: eight strength checks with XP for each.
- **Levels, streaks and 14 badges.**

**Community and care**
- **Physio feed**, Instagram-style: physio stories, reels, articles and quick tips, with likes, saves, and "Try this routine" for +25 XP.
- **Physio upload**: physios post reels, articles, tips or routines. Posts show "Pending review" until verified.
- **Consult**: specialist list with fees, hours and ratings. "Match me" ranks physios by your recent pain areas.
- **Profile**: level, badges, an activity calendar, physical parameters, data export and reset.

## Built for trust

- **Honest by design.** Ctrl+Move is a wellness and early-warning tool, not a diagnosis, and every screen that touches pain says so.
- **Private by default.** All data stays on the user's device (`localStorage`), and the app loads nothing from other websites. Camera frames are analysed on the device and never uploaded or recorded; scan photos are stored as small thumbnails on the device only, and can be deleted. Export gives the user their own JSON file.
- **Safety first.** A red-flag screen comes before any exercise plan, and the plan pauses until a doctor has cleared the person.
- **Evidence-based.** Thresholds and doses cite their studies in the app.
- **Accessible.** Real buttons and links, 44 px touch targets, labelled icons, text contrast checked, and reduced-motion support.
- **Works offline.** Installable as an app (PWA) on Android and iOS, with offline caching.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

The app uses React 19 and esbuild. There is no framework lock-in and no server: `dist/` is plain static files. The build copies the MediaPipe Pose engine (Apache-2.0, about 24 MB) from `node_modules/@mediapipe/pose` into `dist/vendor/pose`; it only downloads the first time someone opens a scan, and is then cached for offline use. The camera needs HTTPS (GitHub Pages is fine) or localhost.

## Deploying

Every push to `main` builds the app and publishes `dist/` to the `gh-pages` branch through GitHub Actions (`.github/workflows/deploy.yml`). Turn on GitHub Pages once: **Settings → Pages → Source: Deploy from a branch → `gh-pages` / root**.

## Content

All clinical content lives in `src/data/`, separate from the UI, so physios can update it without touching screens. See **[CONTENT.md](CONTENT.md)** for what each file controls and which items are drafts waiting for the clinical documents.

## Project layout

```
src/
  data/         clinical content: zones, scan, challenges, routines, bingo, physios, feed,
                breaks, library (self-care guides), check-in, desk, science
  lib/          scoring, plan, posture maths, pose engine, state (saved on device), hash router
  components/   shared UI: icons, tab bar, rings, sheets, body figure, breaks, landscape
                postcard, focus timer, tool finder, desktop sidebar, charts, pose overlay
  screens/      Splash, Home (Today), PainMap, Bingo, Scan, Challenge, Relief, Player, Feed,
                Reader, Consult, Profile, AiScan, Guard, CheckIn, DeskAudit, Plan, Progress,
                Report, Science, Library, Journal, Studio and others
public/         index.html, manifest, service worker, icons
```

## Roadmap

1. **Accounts and cloud sync** (Supabase) so progress follows the user across devices.
2. **Shared physio feed** with licence verification and an admin review queue.
3. **Real physio videos** for every routine.
4. **Camera-based scans** with on-device pose estimation to measure range of motion, not just self-report.
5. **Clinic dashboard** where physios see consenting patients' trends between visits.
6. **Employer programmes**: team challenges and anonymous team-level insights for workplaces.
7. **App stores**: an Android and iOS build with native reminders.

---

<p align="center">Made by <b>MotionPlus Physio</b> · Shimoga · Hyderabad · Bijapur</p>

## Care features (Health Shots, chat, tele-therapy, Physio Studio)

- **Health Shots**: vertical clips of 60 s or less (`/shots`). Sample shots use the animated demo figure until physios upload video.
- **Chat**: members always start the conversation; physios can only reply (`/chat`, Studio inbox).
- **Tele-therapy**: 1:1 booking requests, group sessions with seat limits, and a session room (`/consult`, `/book/:physio`, `/session/:id`).
- **Physio Studio** (`/studio`): story-insight composer with a required ethics check, Health Shot upload, exercise library (AI demo, own video, virtual demo) and group-session hosting.

These run on-device today. To go live between phones they need a backend:
auth + database (e.g. Supabase or Firebase), file storage for videos, realtime chat,
a video service for sessions (e.g. 100ms, Agora, Daily or Jitsi), and the clinic's calendar for confirmed slots.
