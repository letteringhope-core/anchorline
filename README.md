# Anchorline — a Bible study app

> "We have this hope as an anchor for the soul, firm and secure." — Hebrews 6:19

A clean, professional bible-study web app combining three flows in one product:
onboarding + social proof, a daily reading plan with streaks, and a small-group
community feed. Built with **React (Vite) + Tailwind + Firebase**, deployable
as a static site to **GitHub Pages** (or Firebase Hosting).

## Design direction

- **Signature motif — the Anchor Line:** a rope with a knot for every day/step,
  used for onboarding progress *and* your weekly reading streak. It's the one
  visual idea the whole product is built around, instead of generic dots or bars.
- **Palette:** deep ink navy (`#12213A`), warm rope tan (`#E8DCC8`), brass gold
  accent (`#B8933E`), sail white (`#FAF8F4`). Nautical/manuscript feel — steady,
  not saccharine.
- **Type:** Fraunces (display serif) for headlines, IBM Plex Sans for body copy,
  IBM Plex Mono for numbers/stats (streaks, chapter counts).

## What's included

```
src/
  components/
    AnchorLine.jsx   — the rope/knot progress + streak component
    NavBar.jsx        — bottom nav (Today / Plan / Circle / You)
  pages/
    Onboarding.jsx    — 3-slide intro: welcome, testimonials, feature walkthrough
    Auth.jsx          — email/password + Google sign-in (Firebase Auth)
    Dashboard.jsx     — today's reading, weekly streak, plan progress
    Community.jsx     — small-circle activity feed
    Profile.jsx        — account + sign out
  firebase.js         — Firebase app/auth/firestore init (reads from .env)
```

This is a **fully wired app**, not just a visual scaffold — auth, streaks,
reading plan progress, and the community feed all read and write real
Firestore data. The only thing left to do is point it at your own Firebase
project (step 2 below).

## 1. Local setup

```bash
npm install
cp .env.example .env
```

## 2. Create your Firebase project (step by step)

You'll do this in the Firebase console in your browser — Claude can't create
this for you since it needs your Google account.

1. Go to **[console.firebase.google.com](https://console.firebase.google.com)** and sign in with your Google account.
2. Click **Add project** → name it (e.g. `anchorline`) → you can turn off Google Analytics for this project, it's not needed → **Create project**.
3. Once it's created, in the left sidebar click **Build → Authentication → Get started**.
   - Under **Sign-in method**, enable **Email/Password**.
   - Also enable **Google** — you'll need to set a support email (your own email is fine).
4. In the left sidebar click **Build → Firestore Database → Create database**.
   - Choose a location close to you (e.g. `asia-south1` for India).
   - Start in **test mode** for now — you'll lock it down with the included `firestore.rules` file before you launch publicly (see step 5).
5. Click the **gear icon → Project settings** (top left, next to "Project Overview").
   - Scroll to **Your apps** → click the **`</>`** (web) icon.
   - Give it a nickname (e.g. `anchorline-web`) → **Register app**. Don't bother with Firebase Hosting here, since you're deploying to GitHub Pages.
   - You'll see a `firebaseConfig` object — copy each value into your local `.env` file:

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

6. Run locally:

```bash
npm run dev
```

Sign up with an email — the app will automatically create your `users/{uid}`
document and a default "Bible in a Year" plan doc the first time you sign in
(see `ensureUserDoc` in `src/lib/firestore.js`). No manual data entry needed
to get started.

## 3. How the data actually works

```
users/{uid}             { displayName, email, planId, chaptersCompleted, currentStreak, longestStreak, circleIds }
plans/{planId}           { title, totalChapters, durationDays, todaysReference, minutesPerDay }
readingLogs/{uid}_{date} { uid, date, completed, chaptersRead }   — one doc per person per day
circles/{circleId}       { name, memberIds, createdBy, inviteCode }
posts/{postId}           { uid, circleId, authorName, type, action, detail, createdAt }
```

- **Streaks** are calculated in `markTodayComplete()` (`src/lib/firestore.js`):
  it checks whether yesterday's log exists — if so, the streak continues; if
  not, it restarts at 1. This runs the moment someone taps "Start reading."
- **The weekly Anchor Line** on the dashboard reads the last 7 `readingLogs`
  docs directly, so it always reflects reality rather than a cached count.
- **Community posts** are created two ways: automatically, every 7-day streak
  milestone, and manually, when someone taps **+** and shares a highlight.
- **Circles** are real small groups now, not a flat public feed:
  - The first time someone opens Community with no circles, they see
    **Create a circle** (they become the only member, get an invite code) or
    **Join with a code** (a 6-character code, e.g. `KH7 P2Q`).
  - Posts are written with a `circleId` and the feed only ever shows posts
    for the currently-selected circle (`getPostsForCircle` in
    `src/lib/firestore.js`). Someone in multiple circles (e.g. their family
    and their youth group) gets a small switcher at the top.
  - Streak-milestone auto-posts go out to every circle the person belongs to.
  - `firestore.rules` enforces that a post can only be created by someone
    who's actually a member of that circle's `memberIds`.

## 4. Lock down security before launch

The included `firestore.rules` file (in the project root) replaces test mode
with real rules: people can only write their own profile, their own daily
logs, and their own posts. Deploy it via the Firebase console:
**Build → Firestore Database → Rules** tab → paste the contents of
`firestore.rules` → **Publish**.

## 5. Deploy to GitHub Pages

1. Push this project to a new GitHub repo, e.g. `github.com/yourname/anchorline`.
2. In `vite.config.js`, set `base` to match your repo name exactly:
   ```js
   base: '/anchorline/',
   ```
3. In your repo → **Settings → Pages**, set **Source** to **GitHub Actions**.
4. In your repo → **Settings → Secrets and variables → Actions**, add each
   `VITE_FIREBASE_*` value from your `.env` as a repository secret (same names).
5. Push to `main`. The included workflow (`.github/workflows/deploy.yml`) builds
   and deploys automatically. Your app will be live at
   `https://yourname.github.io/anchorline/`.

> Using a **custom domain** instead? Set `base: '/'` in `vite.config.js` and
> add a `CNAME` file in `public/` with your domain.

## 6. Before a public launch

- Publish `firestore.rules` (step 4) — don't launch on test mode.
- Add real reading-plan content: right now `ensureDefaultPlan()` in
  `src/lib/firestore.js` seeds one generic "Bible in a Year" plan on first
  sign-in. Add more plans as additional `plans/{planId}` docs, and let people
  choose one during onboarding or from Profile.
- Add a privacy policy + terms page (Firebase Auth + user content = you'll need one).
- Firestore composite index: the `posts` query filters by `circleId` and
  orders by `createdAt` — Firestore will prompt you (with a direct link) to
  create that composite index the first time you run the query. Click it once
  and you're done.
- Test on a real Android/iOS browser — this is a PWA-ready layout but isn't yet
  configured as an installable PWA (add a manifest + service worker if you want that).

## Tech stack

- React 19 + Vite
- React Router
- Tailwind CSS
- Firebase (Auth + Firestore)
- GitHub Actions → GitHub Pages
