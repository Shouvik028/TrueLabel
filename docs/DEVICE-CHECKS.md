# TrueLabel — iPhone (Expo Go) device checks

iPhone testing is deferred to the end of Phase 2. Until then, each branch adds its checklist here (see CLAUDE.md "How to work"). Run through the sections in order on the iPhone in Expo Go, then tick the boxes.

**Setup:** follow "Run on iPhone (Expo Go)" in `CLAUDE.md`. Check each section in **light and dark mode** (iPhone Settings → Display & Brightness) unless it says otherwise. Fictional data only: all products, brands and requests are made up.

Legend: `[ ]` not checked yet · `[x]` checked and fine · note any problem next to the box.

---

## 1. `fix/expo-sdk-58` — SDK 58 upgrade (DECISIONS #19, #20)

- [ ] The project opens in the App Store version of Expo Go with no "incompatible SDK" message
- [ ] No red error screen or yellow warning box on launch
- [ ] First launch shows onboarding (3 slides); Skip and Continue both work, then the goal picker, then Home
- [ ] Closing and reopening the app goes straight to Home (no onboarding flash)
- [ ] Bottom tabs: Home, Search, a raised Scan button in the centre, Saved, Profile. The raised button's whole circle responds to taps, including the part above the tab bar
- [ ] Tab bar and screen backgrounds match the system theme in light and dark mode
- [ ] Profile → Developer → Component gallery: content starts below the header (not hidden under it) and scrolls
- [ ] Profile → Developer → Reset onboarding clears onboarding and goals, and the next launch shows onboarding again
- [ ] Reload (shake → Reload) keeps everything working

## 2. `feat/home-search` — Home and Search (DECISIONS #21)

- [ ] Home shows a skeleton briefly, then: search bar, "Scan a barcode" button, "Recently tested" carousel, and a "Top in …" list per category
- [ ] Carousel scrolls sideways and its first card lines up with the page margin
- [ ] Tapping a card opens the product page; "See all" on a category opens Search with that category selected
- [ ] "Scan a barcode" opens the Scan tab; tapping the search bar opens Search
- [ ] Search with an empty query shows the empty prompt, or recent searches if there are any
- [ ] Typing "peanut" (and a brand name) returns matching products; several words must all match
- [ ] Category chips, and the Filters toggle (Grade, Safety, Label accuracy) narrow the results; the product count updates; "Clear filters" resets
- [ ] Sort by grade puts Unsafe products last; sort by accuracy puts "no score" products last; sort by recently tested works
- [ ] Submitting a query, or tapping a result, adds it to Recent searches (newest first, no duplicates, at most 8); tapping one searches again; Clear empties the list
- [ ] A query with no match shows "We haven't tested this yet" with a Request testing button
- [ ] Filters that match nothing show "No products match" with Clear filters
- [ ] Keyboard closes when scrolling the results, and tapping a result works with the keyboard open

## 3. `feat/product-page` — Product page (DECISIONS #22)

Check one product of each kind: a Safe A/B product, the Unsafe product, a Caution product, the Stale product, and the product with insufficient label data. Turn **Premium (mock)** off, then on, in Profile → Developer.

- [ ] Header shows image tile, brand, name, and the three verdicts (Food Grade letter + word, Label Accuracy number + band, Safety icon + word) and the test date
- [ ] Grades and safety are readable without colour (letter, word and icon are always shown)
- [ ] Unsafe product: banner states the facts with batch and date, no adjectives
- [ ] Stale product: "Retest overdue" note; insufficient-data product: "Not enough data for a Label Accuracy Score" note
- [ ] Key findings are plain-language bullets; Ingredients list shows additives with concern chips; tapping an additive shows its rationale
- [ ] **Premium off:** Label vs lab shows only 3 rows (energy, protein, sugar) then a lock; Contaminants and Score history are locked; only 1 alternative is shown, the rest locked
- [ ] Locked sections show no real numbers behind the blur; VoiceOver does not read the hidden values
- [ ] The unlock button explains how to preview Premium (paywall comes later)
- [ ] **Premium on:** the full label-vs-lab table, contaminant rows (value, limit, % of limit), score history chart (for products with several cycles) and all better-rated alternatives appear
- [ ] Lab and batch section shows tested date, lab, lot, cycle, purchase, expiry, next test due, methodology version
- [ ] Share opens the iOS share sheet with a text summary; Save/Remove from saved toggles the heart and survives closing the app
- [ ] "How we score" opens the placeholder methodology screen; Back returns
- [ ] Product page loads with a skeleton, and a bad product id shows "Product not found"

## 4. `feat/barcode-scanner` — Scan tab (DECISIONS #23)

- [ ] First visit to Scan shows a camera permission explainer; the iOS permission prompt appears when you continue
- [ ] After denying: a clear "permission denied" state with a button to open Settings; granting it there and returning shows the camera
- [ ] Camera fills the screen with a framing guide; the torch button turns the torch on and off
- [ ] Scanning a real EAN-13 barcode of a product we have not tested shows the **Not tested yet** sheet, with a haptic buzz
- [ ] Scanning once triggers one result only (no double navigation)
- [ ] Blurry or partial reads are ignored; after about 3 seconds of failed reads a "Hold steady" hint appears
- [ ] Not-tested sheet: shows the barcode, "Products we've tested" suggestions (no Unsafe or stale ones), "Scan again" returns to a working camera
- [ ] Switching to another tab turns the camera off (the green camera indicator disappears); coming back turns it on again with the torch off
- [ ] Profile → Developer → Simulate scan: a tested sample barcode opens that product; an untested one opens the sheet; an invalid one shows "Invalid barcode" inline
- [ ] A UPC-A (12 digits) sample of a tested product matches the same product as its EAN-13 form
- [ ] Android is not covered here (iPhone only)

## 5. `feat/saved-and-requests` — Saved and test requests (DECISIONS #24)

**Saved → Favourites**
- [ ] Empty state "No favourites yet" with a Browse products button
- [ ] Save two products from their pages; both appear on Saved → Favourites, newest first, as product cards
- [ ] Tapping a card opens the product; the remove button (broken-heart icon) removes it immediately
- [ ] Favourites are still there after closing and reopening the app

**Saved → Scan history**
- [ ] Empty state "No scans yet" with a Scan a barcode button
- [ ] Scan (or simulate) one tested and one untested barcode; each appears once with "Scanned <date>", newest first; scanning the same barcode again moves it to the top
- [ ] Tested scan shows the product card; untested scan shows the barcode, "Not tested yet" and a Request testing button
- [ ] "Clear history" asks for confirmation; Cancel keeps everything, "Clear history" empties the list and shows the empty state; favourites are untouched
- [ ] Switching between the two segments keeps each list correct; the selected segment is clear without relying on colour

**Test request queue (Home → Most requested → See all, or from the Not-tested sheet)**
- [ ] The queue starts with about 6 fictional requests, highest votes first
- [ ] Upvote adds 1 vote (the button fills and the count goes up); tapping again removes it. One vote per request
- [ ] With **Premium (mock)** on, a new vote adds 2 and the row says "Your Premium vote counts double"; an older vote keeps the weight it was cast with
- [ ] Upvoting can move a request up the list
- [ ] "My requests" is empty at first, with a Request a product button
- [ ] Votes and requests survive closing and reopening the app

**Create a request**
- [ ] From the Not-tested sheet: Request testing opens the form with the barcode prefilled
- [ ] From Search with no results: Request testing opens the form with the search text prefilled as the product name
- [ ] Submit is disabled until the product name is filled; inline errors appear for an empty name (after leaving the field), a name over 80 characters, a brand over 60 characters, and an invalid barcode (e.g. change the last digit)
- [ ] A valid request is created, appears in My requests and in All requests, already carries your vote (1, or 2 with Premium on), and shows "Requested by you"
- [ ] Requesting the same barcode again (or a barcode already in the seed queue) shows "Already requested" with its vote count and an upvote button instead of creating a duplicate; the Submit button stays disabled
- [ ] After requesting an untested barcode, the Not-tested sheet and the Scan history entry show "Already requested" and the vote count
- [ ] Keyboard does not cover the fields, and the form scrolls with the keyboard open
- [ ] Home's "Most requested" shows the real top 3 and updates after you vote
- [ ] VoiceOver: each vote button reads the product, the count and whether you have voted
