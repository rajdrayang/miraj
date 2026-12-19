# MiRaj · notes for Claude

This repository is **public**. Never commit personal data: no birth data, routine, names of people, places, client names, profile files or backups. All of that lives in the private profile file the user loads on her iPhone (format in README.md). The project brief with personal details is kept outside this repository.

The daily phrases and questions written from the author's writings (`MJ.REFLECT` in `app/js/texts.js`) may be public: on 19 Dec 2026 she authorised the writings she shared for the daily messages to be used freely in the app. Before adding a new phrase, check that it holds no names, places, clients or other personal details.

- App UI and texts are in English, with a Portuguese (Brazil) option chosen in Settings or on the welcome screen. Portuguese lives in `app/js/texts.pt.js`: the content texts, display names, and `MJ.UI` (English screen text → Portuguese). In `app.js`, wrap text that carries data in `T('… {0} …', value)` and add the English key to `MJ.UI`; fixed text is translated on screen through `MJ.UI`. Stored keys (signs, seasons, planets, wishes, feelings, habits) stay in English.
- No build step. `app/` is served as plain files.
- After any change in `app/`, bump `VERSION` in `app/sw.js` (and `APP_VERSION` in `app/js/app.js` if it is a release the user should see).
- Keep the "Crystal Cosmos" look: Cormorant Garamond Light capitals for titles, Jost for labels, Cormorant italic for phrases, Manrope for body text, holographic text (`.ht`), glass cards (`.glass` + `.shine`), automatic night look after sunset.
- Generic texts go in `app/js/texts.js`; personal texts go in the profile.
- Test with Playwright at 390×844, by day and by night (`page.clock.install`), with and without a profile loaded.
