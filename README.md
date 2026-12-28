# D20 Character Record

A private web page for character sheets from the 2002 Revised Core Rulebook. Each character has one
current sheet. Every save becomes a numbered version that can be viewed and restored but never changed.

Plain HTML, CSS and JavaScript with no build step. Sign-in and storage use Firebase
(Google sign-in and Cloud Firestore).

## Connect it

Until `js/config.js` holds a Firebase config, the page runs in trial mode: no sign-in, and sheets are
saved only in the browser.

1. In the [Firebase console](https://console.firebase.google.com), create a project on the Spark plan.
2. Authentication > Sign-in method: enable **Google**.
3. Authentication > Settings > Authorized domains: add the domain that serves the page,
   for example `spinacheater.github.io`.
4. Firestore: create a database in **production mode**. Its location cannot be changed later.
5. Firestore > Rules: paste in `firestore.rules`, replace `OWNER_EMAIL` with your Google address, publish.
   Do that in the console only, so the address stays out of this repository.
6. Project settings > Your apps: register a web app and copy its config into `js/config.js`.

The config is not a secret. The rules are what keep the sheets private: only the owner's Google account
can read or write, and nobody can delete a sheet or alter a saved version from the page.

## Work on it

- `npm start` serves the page at http://localhost:8000
- `npm test` checks the calculations
- `js/rules.js` holds game data and calculations, `js/store.js` saving, `js/app.js` the page

An unofficial fan tool. It contains no book text or artwork.
