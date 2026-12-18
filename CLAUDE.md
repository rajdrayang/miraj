# MiRaj · notes for Claude

This repository is **public**. Never commit personal data: no birth data, routine, names of people, places, client names, phrases written from the user's writings, profile files or backups. All of that lives in the private profile file the user loads on her iPhone (format in README.md). The project brief with personal details is kept outside this repository.

- App UI and texts are in English.
- No build step. `app/` is served as plain files.
- After any change in `app/`, bump `VERSION` in `app/sw.js` (and `APP_VERSION` in `app/js/app.js` if it is a release the user should see).
- Keep the "Crystal Cosmos" look: Cormorant Garamond Light capitals for titles, Jost for labels, Cormorant italic for phrases, Manrope for body text, holographic text (`.ht`), glass cards (`.glass` + `.shine`), automatic night look after sunset.
- Generic texts go in `app/js/texts.js`; personal texts go in the profile.
- Test with Playwright at 390×844, by day and by night (`page.clock.install`), with and without a profile loaded.
