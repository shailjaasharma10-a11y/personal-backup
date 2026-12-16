# Rally — Standalone HTML Handoff

A single-file, fully interactive HTML build of the **Rally** corporate sports-community app, mirroring the React app in `remix-rally/`.

## Files

| File | Purpose |
| --- | --- |
| `rally-app.html` | The entire app in one self-contained file. Open directly in any browser — no build step, no server, no install. |
| `RALLY_HANDOFF.md` | This document. |

`rally-app.html` is **already downloadable and shareable**: send the single file (email, Slack, USB, etc.) and the recipient just double-clicks it. The only requirement is an internet connection, because three resources load from public CDNs:

- Tailwind CSS — `https://cdn.tailwindcss.com`
- Lucide icons — `https://unpkg.com/lucide@latest`
- Google Fonts (Inter + Poppins) — `https://fonts.googleapis.com`
- Demo images/avatars — Unsplash + DiceBear

> For a fully offline copy, those CDN assets would need to be downloaded and inlined. Current build assumes online use.

## How to view

- **Simplest:** double-click `rally-app.html` to open in your default browser. Use the browser's device-toolbar (mobile view ~375px) for the intended phone framing.
- **Via local server (optional):** launch config `rally-html` in `.claude/launch.json` serves it on port **8190**.

## What's included (all interactive via vanilla JS)

- **Onboarding & login flow** — opens on a brand splash, then a 3-slide intro carousel (swipe/skip), a login screen with a slide-up auth sheet, interest selection (swipe cards left/right with MORE/LESS stamps), and a connect-device step (Apple Health permissions + sync progress, or BLE wearable scan/pair) ending in an "All Systems Connected!" success screen. "Enter Rally" fades the onboarding out to reveal Home.
- **Theme** — light/dark toggle in three places (floating external button, home header, Profile › Appearance). Tokens flip via CSS variables under `.dark` on the phone container.
- **Bottom-nav tab switching** — Home, Activity (leaderboard), Coach (chat), Profile, and a separate Discover (search) button.
- **Home feed** — swipeable "Suggested for you" hero carousel (drag / swipe / dots), Upcoming Events (sports + non-sports), Joined Communities row, "What's happening", Browse tiles, Activity feed.
- **Community journey** (opens as a slide-in overlay) — joined bar, post composer with Event/Photo chips (Post disabled until text entered), feed with an attached upcoming-event card, and emoji **reactions** (👍 ❤️ 🎉 🔥) that toggle and update counts. **No direct messaging** — by design, members post and react only.
- **Event detail journey** (slide-in overlay) — immersive header, category + corporate tags, host/Follow, When/Where/Spots/Level info tiles, About, "Who's going", and a sticky CTA (`RSVP` or `Add to Calendar` depending on the event).
- **Profile** — stats, clubs, and the dark-mode switch.

## Architecture notes

- **Styling:** Tailwind Play CDN with `tailwind.config = { darkMode: 'class' }`. Brand colors map to CSS variables (`--c-primary`, `--c-ink`, …) defined in `:root` (light) and `.dark` (dark), matching `remix-rally/src/index.css`.
- **Dark mode:** the `.dark` class is toggled on **both** `#phone` and `document.documentElement`. Brand tokens flip; `brand-onyx` intentionally stays dark.
- **Data:** all screen content lives in plain JS arrays near the top of the `<script>` (`suggestions`, `upcomingEvents`, `communities`, `activities`, `feed`, `leaders`). Edit these to change copy/images.
- **Navigation:** `showScreen(name)` switches tab screens; `openEvent(ev)` / `openCommunity(c)` populate and slide in the overlays; their back buttons call `closeOverlay()`.
- **No messaging constraint:** deliberately honored everywhere — community interaction is limited to posting + reacting, and event CTAs are RSVP/Add-to-Calendar (never "Message").

## Verified in preview (mobile 375×812)

- Onboarding end-to-end: brand splash → intro carousel → login sheet → interest swipe → connect device → Apple Health sync → success → Enter Rally → Home ✓
- Light ⇄ dark toggle ✓
- Hero "Join Community" → Community overlay ✓
- Reaction increment (🎉 9 → 10) ✓
- New post publishes from composer ✓
- Upcoming event → Event detail overlay with RSVP CTA ✓
- Bottom-nav switch to Profile ✓
- No console errors ✓

## Relationship to the React source

This HTML is a faithful, dependency-free port of the live React app in `remix-rally/`. The React project remains the source of truth; treat `rally-app.html` as a portable demo/share artifact. The onboarding flow (brand splash, intro carousel, login, interest selection, connect device) is reproduced. Differences are limited to: Clubs/BookCourt/Challenge/Stepathon sub-routes are not reproduced (the core Home, Community, Event, Profile, Activity, Coach, and Discover surfaces are).
