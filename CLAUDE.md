# Home Board — notes for Claude

The Kildow family's home-screen web app (Ash, Ben, Stella, Evie). This repo also holds the **server** for all the family apps (Home Board, Pocket Binder, Hearts, Spinner).

## Never
- Put passwords, service keys or secret keys in any file. Only public keys go in pages. Passwords live in Keeper.
- Tell Ben to re-run `server/setup.sh` on bkweb: it overwrites the custom Caddyfile.
- Write the Binder clipper key into a file (pages fetch it from the `clip_keys` table).

## How it runs
- **Server:** PocketBase 0.40.3 on the home-lab VM "bkweb" (Ubuntu 24.04), behind a Cloudflare Tunnel. Caddy serves this repo's files and the other sites.
- **Deploy:** Ben pushes to GitHub and a deploy script pulls. It restarts PocketBase when `server/pb_migrations/` changes. After a hook change, if it doesn't take, run `sudo systemctl restart pocketbase`.
- **Logins:** PocketBase `users`. Each user has a `household` (relation) and a `role` (editor or viewer). Every table row carries `household`, and the hooks set it on create. `hearts_role` on users is for Hearts.

## Files
- `index.html` is the app shell (gate, tab bar, More sheet, theme, shared helpers). Edit it directly. The old `_index.src.html` + `_build.py` build step is retired, so don't ask for those files.
- Page modules are loaded as `src + "?v=" + VERSION`:
  - `week.js` (At a Glance)
  - `groceries.js`
  - `meals.js`
  - `todos.js`
  - `plans.js`
- **Bump `VERSION` in `index.html` whenever any page JS changes.** Otherwise phones keep the cached old file, and it looks like "the change isn't working".
- `pb-client.js` is a small `db.from(...)` layer over `pocketbase.umd.js`.
  - It's loaded as `pb-client.js?v=…`; bump that too when it changes.
  - **Fast open:** `getSession()` answers at once from the saved login and refreshes it in the background. A refused login signs out; a changed role, household or site admin reloads the app. Don't put the server check back in front of the first draw.
  - **Saved copies:** every select is kept in localStorage (`hb-cache:<user>:<query>`, at most 40, cleared on sign-out). A page shows `query().cached()` at start, then the fresh result. Pages build each query in one function (`query()`, `queries()`, `daysQuery()`...) so the cached copy and the fresh load use the same key.
  - **Wall panel signs itself back in:** on `?panel`, once signed in it gets a key (`POST /api/hb/panel-key`, kept as `hb-panel-key` in localStorage; the server keeps only a hash in `panel_keys`, max 3 per login). If its login runs out or is refused, it trades the key for a new login (`/api/hb/panel-login`) instead of showing the sign-in page. Signing out on purpose drops the key. Delete a `panel_keys` row in the PocketBase dashboard to revoke. Hooks in `server/pb_hooks/panel.pb.js`. The tablet (bktab0, Debian, .217) signs in as `panel@jermins.com` (a viewer in the family household).
  - `.onOrAfter("date", d)` means "on or after d, or no date". Meals use it so only the weeks the slider reaches are downloaded.
- `groceries.html`, `meals.html` and the other `*.html` pages just redirect old bookmarks to `./#page`.
- `manifest.webmanifest`, `icon.svg`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` and `favicon.ico` hold the grey painted-house icon. Links use `?v=2`; bump it if the icon changes.
- `server/pb_hooks/`:
  - `main.pb.js`: households, invites, members, site admin, calendar feed.
  - `hb_lib.js`
  - `meals.pb.js`: a day-only meal gets the next date for that weekday.
  - `binder.pb.js`: clipper form, photo saving, Google Maps place lookup.
  - `usuals.pb.js` + `usuals_lib.js`: usual grocery items (`grocery_usuals`). Every item added to the list is remembered with its store and a count; a new item with no store gets its usual store (all ways of adding: + box, assistant, Binder); changing an item's store updates it. Editable in Groceries → settings → Usual items, and from an item's sheet ("In usual items" toggle).
  - `assist.pb.js` + `assist_lib.js`: the assistant (`POST /api/hb/assist`, text or an `audio` recording). It sends words to Ollama on bkllm (audio goes to Whisper first, with a hint of store names and the most-bought usual items), lists the usual items that share a word with what was said, accepts only actions listed in `ACTIONS` in `assist_lib.js`, skips the model entirely when every piece of a plain list is a usual item (`quickList`; turn off with `HB_ASSIST_FASTPATH=off`), adds back any piece of a list the model left out (`missedPieces`: no word of an added item is close to it, spelling- or sound-wise), and saves them for the editor's household. Configured on bkweb with `HB_ASSIST_OLLAMA`, `HB_ASSIST_WHISPER`, `HB_ASSIST_MODEL` (`systemctl edit pocketbase`). **The model is optional:** `HB_ASSIST_LLM=off` (or no `HB_ASSIST_OLLAMA`) handles every message as a plain list (`listOnly`): usual items, sound-alike snapping to a usual item (`snapToUsual`: every word close both ways, so "chicken" never becomes "Rotisserie chicken"), anything new added as said, pieces over 6 words skipped as sentences. Ben is weighing dropping Ollama for this. New actions go in `ACTIONS`. Free-form chat with the model is not a Home Board page: it is Open WebUI, its own site on bkllm (port 3000), decided by Ben to keep Home Board small.
- `assist.js`: the violet sparkle button (always in the +'s usual spot; the + moves up above it on pages that have one) and its sheet. One tap starts listening; pauses are fine, it sends after 6 s of quiet or a tap; after a voice add the sheet closes itself after 4 s (touching it keeps it open) and an Undo bar shows for 6 s; spoken answers were tried and removed at Ben's request for now (restore from commit dfb565a if he asks again: speechSynthesis with an iPhone unlock word); "Type instead" for pasting. Loaded by `index.html` after sign-in; hidden for viewers and on the wall panel.
- `server/pb_migrations/`: one file per schema change, numbered by timestamp. Add new ones and never edit old ones.
- Old root copies of `hb_lib.js`, `main.pb.js`, `house.js`, `notes.js` and `recipes.js` are leftovers and are no longer used.

## Recipe book (`recipes/`, for recipes.jermins.com)
- Its own home-screen app, one file `recipes/index.html` with its own copy of `pocketbase.umd.js`, icons and manifest. Uses only relative paths, so it works at home.jermins.com/recipes/ and at recipes.jermins.com (Caddy rewrites to `/recipes`).
- Same `recipes` table as Binder (name, ingredients, steps, note with a trailing `Source: url`, tags, photos). Photos upload to `binder_files`, like Binder.
- **Its own look, chosen by Ben** (not the Home Board greys): red diamond gingham "picnic cloth" background, cream pages, navy ink, one font everywhere (Lora; Fraunces was tried and dropped because its f and j looked glitchy). Dark mode: deep red cloth, dark navy pages. Light / Dark / Auto in ☰, saved as `recipes-theme`.
- **Tabs = tags.** Decorative coloured strips down the right edge (no words, not tappable one by one); tapping the edge slides out the drawer with names and counts. One tab at a time on the list; a recipe can be in many (picked in the same drawer from Edit). Order and colours live in `app_settings` key `recipe_tabs` (`[{n, c}]`, editors only); viewers get colours from a hash of the name. Edit tabs (☰) renames or removes a tab on every recipe. Colours are muted, no reds (red is for the cloth and accents).
- **Family recipes (migration 1792600000):** `households.family` marks the wider family's households (all that existed then; new ones from site admin get it via `hb_lib.createHousehold`; only the site owner can change it, migration 1792700000). Each of Ben's sisters has her own household, so her own recipes stay private. A recipe with `family = true` is seen by every family household (♥ by its name, a built-in ♥ Family tab in the drawer, "added by" from `added_by`, set by a main.pb.js hook). Any family editor can change it; only its own household can delete it or turn the switch off (rules in the migration). Tabs from other households' recipes don't add tabs to your drawer, and Edit tabs only touches your own recipes. A plain tab called "Family" (any case) is never shown as a second tab: `isFamTag` hides it, the ♥ Family tab also lists recipes with that tag, picking ♥ Family (or typing "Family" in + New tab) in Edit's tab picker turns on the Family recipe switch, and an old Family tag becomes the switch when the recipe is next edited.
- **Photos & files**, then **From (link)**, are the first things in the Edit form (Ben wants both at the top): photos, PDFs, Word and text files go in `photos` (files in `binder_files`; migration 1792900000 added Word, text, RTF and HEIC types). Photos show in the strip at the top of the recipe; other files show as rows under it that open the file.
- **Crop:** every photo tile in Edit (Photos & files and note photos) has a round crop-icon button at its bottom-right corner, matching the × (or tap the photo): drag, pinch or slide to zoom, shapes Original / Square / 4:3 / 3:4, ↻ Turn. Save makes a new cropped JPEG (long side ≤ 2400 px) in `binder_files` and swaps it in; the original file is left alone (a copy made earlier in the same edit is deleted). Like the screensaver framing editor, but it really cuts the picture, since Binder shows the same photos.
- **PDFs open inside the app:** tapping a PDF (recipe page row or Edit tile) opens a full-screen viewer with Done, Zoom and Open (Safari); its top bar sits 24px below the safe area so the iPhone's top blur doesn't touch it. Pinch to zoom (1–4×, CSS scale while pinching, then pages re-render sharp at the new width around the pinch point; the old picture stays until the new one is ready), double-tap toggles 1×/2×, ctrl-wheel on a laptop. PDF.js 6.2.108 legacy build (Apache-2.0) is vendored in `recipes/pdfjs/` as `.js` files (so any server sends them as JavaScript), with its standard fonts and the JPEG 2000/JBIG2 decoders for scanned PDFs; pages render lazily. Word and text files still open in Safari.
- New recipes added while the ♥ Family tab is open are Family recipes (the switch is on); they don't get a "♥family" tag (an earlier bug; `isFamTag` hides any such tag).
- Saved copies on the phone (`recipes-cache:<user>`) go through `norm()` on load and when a recipe opens, so copies from an older version (missing `note_photos` etc.) can't stop a recipe from opening (that was the "Family recipes sometimes won't open" bug). The list header has room under it for y/p/g tails above the red line; the Family tab's header is "Family Recipes".
- **Photo viewer** (any photo, full screen): pinch to zoom (1–5×) and drag to pan with your own touch handling (the page zoom is locked), double-tap toggles 2.5×, a tap outside the picture closes when not zoomed, × always closes; wheel/double-click on a laptop.
- **Note photos:** `recipes.note_photos` (same shape as `photos`, files in `binder_files`), shown under Notes as "tap to see it full size" (e.g. the handwritten card). Any photo opens full screen; tap to zoom.
- **Comments:** `recipe_comments` (recipe, household, author, author_name, text, photos, created_at; author fields set by a hook). On every recipe; seen by whoever can see the recipe (household only for private ones). Viewers can comment. Delete: the author, or an editor of the recipe's household. Live via realtime.
- Recipe page: bold title between thin rules, ingredients as rows with the amount in its own red column (1/2 shows as ½; lines ending in ":" are subheadings), the method with each line its own paragraph. No Groceries or Meals buttons (Ben removed them for now).
- **iPhone chin (iOS 26 home-screen app):** iOS can't draw the pattern behind the home bar; it fills that strip with one solid colour taken from the page's `background-color`. So `.cloth` (and `html`) have `background-color: var(--chin)` (`#b04b52` in light, a softer red Ben asked for; `#89262d` in dark) and paint their cream/dark base as the last background-image layer, so the pattern looks unchanged. (A 1px fixed strip was tried first; it showed as a line.) The scrim, drawer and menu are `visibility:hidden` when closed so their colours (the scrim made it purple) aren't picked up. Pages run to the bottom of the screen; their inner padding keeps the last rows above the home bar.
- **Top strip:** in the home-screen app (`display-mode: standalone`) a solid strip in `--chin` covers the status bar area plus 26px (`body::before`, z-index 30, under sheets and viewers; at +12px its edge sat inside iOS's blur and smeared, per Ben's screenshot), with `.top`/`.bar` moved to safe area + 34px and the drawer to + 86px, so the top matches the red strip under the home bar instead of iOS blurring whatever scrolls under the clock. The PDF viewer's top bar uses the same red there.
- Icon: diamond gingham with a navy cursive M (Great Vibes, drawn as a path) on a cream circle with a thin red ring.

## Scores (`scores/`, for scores.jermins.com)
- One page, `scores/index.html` (own copy of `pocketbase.umd.js`). Keeping score needs no login: the current game lives on the device in `localStorage['scores-game-v1']` (name, players, rounds, pending row, low/high, target, over, savedId, unsaved).
- **Past games are shared with the household:** signed in with the Home Board login (☰ → Sign in, or from the clock button), a game that ends (target reached or End game) is saved to `score_games` (migration 1792500000; household set by the main.pb.js hook). Changing a score after the end updates the same row; offline saves retry later. The clock button lists past games; open one for the totals and full sheet, Play again (same name, players and rules), and Delete (editors). No stats, by Ben's choice.
- Hearts' sheet and Home Board look, accent amber `#c98a3e`, sitting on a solid rich brown table (`--wood:#6b3d22`, same in light and dark; wood-grain images were tried and dropped by Ben) with 3–4 playing cards (75×105px, so a 30px marble is about 1" against a 2.5×3.5" card) tossed at angles, always fully in view (never under the sheet or the hint/buttons): face-up cards are real card art from Byron Knoll's public-domain Vector Playing Cards (via hayeah/playing-cards-assets), rendered to `scores/cards/*.jpg` (12 cards, at least one court card shown each time); face-down cards are a CSS red back. The card art is cropped just inside its own grey outline with a small white margin, so a face-up card never looks like a card on a card. Chess pieces and generic colour-match cards were tried and removed by Ben and 5–7 same-size (30px) glass marbles (red, blue, yellow, green, white, black), scattered fresh on each open, mostly where they show (edges and below the sheet). Any number of players (up to 16) and rounds, always fitting across the sheet with no sideways scroll: `fit(n)` picks the type size; from 7 players names stand on end (`table.tall`), and from 13 the sheet uses nearly the whole width (`body.many`). Tap a player's + (or any past score) for a number pad: type, ± for negative, Enter. The round is saved once every player has a score. Laptop keys work too (digits, -, Enter, Esc). Menu (☰): game name, players (add, reorder, remove), who wins (highest or lowest), "game ends at" target (empty = end it yourself), Appearance Light / Dark / Auto (`scores-theme`). The leader's total is highlighted; reaching the target shows the winner card.
- **Live view (migration 1792800000, `score_live`):** while signed in (and ☰ → Live is "Share live", the default; `scores-live` = 'off' turns it off), every change to the game is copied (debounced) to one `score_live` row per phone (`scores-live-id`). Anyone who opens the site can read these, no login (listRule ""), so it's also readable through Hearts' public `/api/`: only game name, player names, scores and the scorekeeper's name. Only the scorekeeper changes or deletes it; keeper and keeper_name come from the login (main.pb.js hook); a cron clears rows not updated for 12 hours. Others see a "Live now · Ben is keeping score · Watch" bar above their sheet; a phone with no game of its own opens straight onto the live game. Watching is read-only (✓ shows who's entered this round) and updates through realtime; FINAL when the game ends. Finished games leave the Live bar after 15 minutes (and are deleted after an hour by the cron), so a game left open doesn't stick around. A phone only sends real changes (`scores-live-sent`), never recreates a finished game, and opening the app doesn't refresh it (that's what kept one stuck). Each Live bar entry has an × to hide it on that phone (`scores-live-hide`).
- Served like recipes: Caddy rewrites to `/scores` on PocketBase. Behind Cloudflare Access "Family apps" with the other sites.
- Icon: amber scorepad with tally marks.

## Refresh app (every family app)
- Each app has **Refresh app** in its settings (Home Board: More → App; Recipes and Scores: ☰). `refreshApp(prefixes)` (in the first `<script>`) drops the app's saved copies (`hb-cache:`, `recipes-cache:`/`recipes-fam:`; none in Scores, so the current game stays), clears Cache Storage and any service worker, re-downloads the page and every same-origin file it loaded with `cache: 'reload'`, then reloads with `?fresh=` (removed from the address on load). Login and settings stay.

## Shared helpers (in `index.html`)
- `HB.swipeable(el, onDelete)`: swipe a row left to show Delete; a full swipe deletes.
- `HB.deleteWithUndo`: shows the Undo bar.
- `HB.weekOffset`: the shared week. The Meals week slider follows At a Glance and the reverse.
- Each page can have a `refresh` hook, which runs when the page is shown again.
- `HB.wide` / `HB.onLayout(fn)`: true on a landscape tablet or laptop (`min-width: 1000px` and landscape, e.g. a Surface Pro). The CSS uses the same media query: the tab bar becomes a rail down the left and pages get wider. At a Glance shows the Grid and Day by day side by side. Turning the tablet switches live. Phones never match.
- Theme:
  - `homeboard-theme` holds light, dark or nothing; nothing means Auto.
  - `homeboard-skin` holds the colour theme: Classic, Barbie, Espresso or Halloween.
  - Both are set in the More sheet: Appearance is a `.seg` control with Light / Dark / Auto, Theme is shown as `.skins` cards.

## Pages and decisions
- **Pages:** week, groceries, meals, todos, plans. Recipes and Notes moved to Binder, which uses the same `recipes` / `notes` tables. The House page and the Binder link were removed.
- **Meals:**
  - Each meal has a real `date` (YYYY-MM-DD). The legacy `day` field counts as this week.
  - Keep the single list with **tap-to-cycle day pills** plus the week slider (two weeks back to six ahead). Ben rejected a layout grouped by day as too cumbersome.
- **Plans:** start and end time, a location, and `idea` (true when there's no date). Binder's "+ Plans" creates rows here.
- **Tab bar stays at the bottom:** iOS home-screen apps can keep the page's viewport shorter than the screen after the keyboard closes, which floats the tab bar, + and Undo partway up. `pinBottom()` compares `visualViewport` with `innerHeight` and sets `--pin`, which `.bottom`, `.fab` and `.undo` use as `translate`, and nudges the scroll by a pixel when the keyboard closes. Keep their own `transform`s separate from that `translate`.
- **Zoom:** locked with viewport `minimum-scale=1, maximum-scale=1, user-scalable=no`, plus `body{overflow-x:clip}`.

## Look (shared by all the family apps)
- **Light:** background `#e4e5e8`, cards `#eeeff1`, ink `#2b2e33`.
- **Dark:** background `#1d1e22`, cards `#25262b`, ink `#e4e4e2`.
- **App colours:** blue `#4f7bd4`, red `#d45b6c`, amber `#c98a3e`, green `#3f9a66`, violet `#8a6bb8`, teal `#36ad9c`.
- **Type and controls:** system font, heavy weights, round grey icon buttons, solid pills, sheets that slide up from the bottom, and a ☰ menu.

## Testing
- Run a local PocketBase 0.40.3 with `--publicDir` set to this repo, plus `--hooksDir server/pb_hooks --migrationsDir server/pb_migrations`. Create throwaway test users in one household and drive the app with Playwright on a phone-sized viewport.
- Unset the proxy variables (`HTTPS_PROXY` and friends) for localhost.
- Never `pkill -f` a pattern that matches your own shell command (exit 144). Use `pkill -x pocketbase`.
