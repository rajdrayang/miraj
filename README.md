# MIRAJ · Going Beyond

A personal lunar-living app for iPhone: the Moon of the moment, the planet of the day, a daily reflection, your day's flow, tasks in the order of the day, a nightly Axis check-in, a weekly review, Moon notes and insights. Plan holds a seed of the week, a link to the whole day, task reminders (with notifications and Calendar) and a UFO that brings stars when a task is done. Today opens a transmission two days before each solstice, equinox and new year. Plan also holds three 5-minute practices that renew every day. Axis has a 1-minute breath with Tibetan bowls, three practices to slow down and the evening questions. A monthly reminder on Today asks for a backup. Your Journey gathers the wheel of the year, two circles (the Moon and your cycle), a Book of Moons with a year book after 13 Moons, and Quantum letters sealed until a chosen day. The birth place is confirmed with a free place search (Open-Meteo): only the typed name is sent. MIRAJ notifications start on, and can be turned off in Settings. For Moon-only use, Your Journey shows the Moon and you: your nights of clarity as an inner circle. A ? at the top explains each page, and a short tour is offered after the first steps. The sky now (from Your sky × today) shows the sky in 3D from your place and your birth chart with today’s planets. Colours: Crystal or Ocean, chosen in the first steps and in Settings. Today suggests a New or Full Moon ritual from the day before to the day after; when the Full Moon falls in your Sun sign (your personal Full Moon), it appears 3 days early and a reminder arrives 3 days before and on the day.

It is an installable web app (PWA). No build step: `app/` is the whole app.

## Privacy

The published code holds **no personal data**. Everything personal comes from two places, both on the phone only:

- **The profile file** (`miraj-profile.json`, kept privately, never in this repository): birth chart longitudes, routine, place for sunset, fixed dates and the phrases of the day. Load it in Settings › Load my profile. Loading a newer profile replaces the old one and keeps the logs.
- **The logs** (tasks, check-ins, weekly reviews, Moon notes, cycle starts, seeds, Quantum letters), stored in `localStorage` under the key `miraj`. Settings › Save a backup exports them as one JSON file; Restore merges one back.

- **The MIRAJ server** (`server/worker.js`, a Cloudflare Worker with Workers KV) receives only two things. For notifications that arrive with the app closed: the titles and times of the coming reminders (tasks, and the agenda if chosen) with the phone's push address; they are sent at their time and then dropped. For the optional cloud copy (Settings › Cloud copy): the backup, encrypted on the phone with AES-GCM under a key derived from the person's secret phrase (PBKDF2, 310 000 rounds). The server stores only that locked package, under an id derived from the same phrase, and cannot read it. The same phrase restores it on a new device (Restore from the cloud, also on the welcome screen). A forgotten phrase cannot be recovered.

`.gitignore` blocks profile and backup files so they cannot be committed by accident.

## Files

- `app/index.html`: markup and styles (the "Crystal Cosmos" design)
- `app/js/app.js`: the logic: Moon and planets on the device, cycle reference, routine engine, Your sky × today, the views
- `app/js/texts.js`: the generic text library (phases, planets, practices, prompts, sky link templates)
- `app/sw.js`: service worker for offline use. **Bump `VERSION` whenever anything in `app/` changes**, or the iPhone keeps the cached version.
- `app/vendor/astronomy.browser.min.js`: Astronomy Engine (MIT)
- `app/fonts/`: self-hosted fonts (SIL OFL)
- `app/manifest.webmanifest`, `app/icons/`: Home Screen name and icon
- `app/install.html`: an animated step-by-step guide to add MIRAJ to the Home Screen on iPhone (Safari) and Android (Chrome), in English and Portuguese. Linked from the welcome screen and Settings › Install. `?lang=pt|en`, `?p=ios|and`, `?only=1` (phone and caption only, for recording) and `?h=` (the address to show) are optional.
- Portuguese in the masculine: when someone chooses Masculine in the first steps, `MASC` in `app/js/app.js` turns the feminine phrases about the person (pronta, grata, você mesma…) into the masculine. It changes whole phrases only, so words about other things stay as they are.
- Suggestions: Settings › Your data › Send a suggestion posts the text (and an optional contact) to `/feedback` on the MIRAJ server. They are kept for a year in Workers KV under `fb:` keys and read in the Cloudflare dashboard. At most 5 an hour from one place.
- Daily reminders: the phrase of the day in the morning and the evening Axis (only if the check-in is still open), at times chosen in Settings. They ring through the server when push is on, or from the app otherwise.
- `server/worker.js`: the MIRAJ server (push reminders every minute by Cron Trigger, and the locked cloud copies). Its push signing key is a Cloudflare secret (`VAPID_JWK`), never in this repository; `VAPID_PUBLIC` and the KV binding `KV` are set on the Worker.

## Profile format

```json
{
  "app": "MIRAJ", "kind": "profile", "version": 1, "updated": "YYYY-MM-DD",
  "name": "…",
  "cycle": {"starts": ["YYYY-MM-DD"], "len": 29, "bleed": 5},
  "location": {"name": "…", "lat": 0, "lon": 0},
  "natal": {"Sun": 0, "Moon": 0, "Mercury": 0, "Venus": 0, "Mars": 0, "Jupiter": 0, "Saturn": 0, "Asc": 0, "MC": 0},
  "phrases": {"phases": [[8 lists of phrases, New Moon first]], "questions": [[7 lists, Sunday first]]},
  "routine": {
    "sleep": [{"from": "YYYY-MM-DD", "wake": "06:30", "bed": "22:30", "morning": [[0, "Wake up"], [30, "Yoga", "45 min"]]}],
    "items": [{"t": "09:00", "x": "Title", "n": "note, may use {work} or {gym}", "days": [0, 6], "dates": [8],
               "cycleDays": [22], "notCycleDays": [22], "seasons": ["Winter"], "from": "YYYY-MM-DD", "to": "YYYY-MM-DD", "link": "axis"}],
    "notes": [{"days": [1], "text": "…"}]
  },
  "events": [{"from": "YYYY-MM-DD", "to": "YYYY-MM-DD", "title": "…"}]
}
```

`t` can also be `wake+N` or `bed-N` (minutes). Natal values are tropical ecliptic longitudes in degrees.

## Run locally

```bash
python3 -m http.server 8000 --directory app
```

## Publish

`.github/workflows/pages.yml` deploys `app/` to GitHub Pages on every push to `main` that touches `app/`. In the repository settings, set Pages › Source to GitHub Actions.

Install on iPhone: open the published address in Safari › Share › Add to Home Screen, then open MIRAJ and load the profile.
