# D20 Character Record

A private web page for character sheets from the 2002 Revised Core Rulebook. Each character has one
current sheet. Every save becomes a numbered version that can be viewed and restored but never changed.

Plain HTML, CSS and JavaScript with no build step. Sign-in and storage use Firebase
(Google sign-in and Cloud Firestore).

It covers over 200 species, 68 prestige classes, 11 archetypes and a list of class abilities by level.
It also has droid characters, about 140 ships and vehicles, extra weapons, armor, gear and cybernetics, Force techniques,
poisons, diseases, factions and a switch for house rules.
It works out species traits, feat bonuses, weapon attacks, skill points, feat and
prestige requirements, damage, dark side effects and speed. Sheets saved before those existed keep their
totals until "Turn on automatic bonuses" is pressed.

Sections of the sheet fold when their title is pressed and move by dragging the title. The
arrangement is kept in the browser, per person, and does not change the character.

Each character can have a picture. The page shrinks it and keeps it inside the sheet, with every saved version.

`css/theme.css` is the space look on screen; printing uses `css/style.css` alone. The galaxy map behind it is loaded
from its publisher's site (`index.html`) and is not part of this repository. The title font is Saira Semi
Condensed, under the license in `fonts/OFL.txt`.

## Connect it

Until `js/config.js` holds a Firebase config, the page runs in trial mode: no sign-in, and sheets are
saved only in the browser.

1. In the [Firebase console](https://console.firebase.google.com), create a project on the Spark plan.
2. Authentication > Sign-in method: enable **Google**.
3. Authentication > Settings > Authorized domains: add the domain that serves the page,
   for example `spinacheater.github.io`.
4. Firestore: create a database in **production mode**. Its location cannot be changed later.
5. Firestore > Rules: paste in `firestore.rules`, replace the addresses in the list with the
   Google addresses that may use the page, publish.
   Do that in the console only, so the addresses stay out of this repository.
6. Project settings > Your apps: register a web app and copy its config into `js/config.js`.

The config is not a secret. The rules are what keep the sheets private: only the Google accounts
in the list can use the page, each one reaches only its own sheets, and nobody can
delete a sheet or alter a saved version from the page.

## Work on it

- `npm start` serves the page at http://localhost:8000
- `npm test` checks the calculations
- `js/data.js` holds the reference tables, `js/rules.js` the calculations, `js/levels.js` level-ups and new
  characters, `js/health.js` damage and rest, `js/layout.js` where sections sit, `js/fight.js` attack options,
  `js/dice.js` dice rolls
- `js/armory.js`, `js/gear.js`, `js/cyber.js`, `js/droids.js`, `js/ships.js`, `js/ailments.js` and `js/factions.js` hold
  one subject each: its tables and its calculations
- `js/store.js` does the saving, `js/guides.js` the step-by-step dialogs, `js/app.js` the page

An unofficial fan tool. It contains no book text or artwork.
