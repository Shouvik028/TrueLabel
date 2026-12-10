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

## 6. `feat/premium-and-compare` — Paywall, mock Premium and Compare (DECISIONS #25)

Start with Premium off (Profile → Developer → Premium (mock) off) and a fresh install if you can, so Restore has nothing to find.

**Paywall**
- [ ] On a product page, tap "Unlock with Premium" on Contaminants: the paywall slides up as a modal (no more alert)
- [ ] It shows the five benefits, Annual and Monthly cards each marked "Placeholder price, not final", the free-trial note and "no payment is taken"; Annual is selected first, and the selected card is clear without colour (filled radio + thicker border)
- [ ] Tapping Monthly selects it; VoiceOver reads each card as a radio with plan, price and selected state
- [ ] Terms and Privacy each show a placeholder alert
- [ ] Restore purchases with no earlier purchase: alert "No purchases found"; nothing unlocks
- [ ] Start free trial: button shows a spinner for about a second, the other buttons and Close are disabled meanwhile, then the paywall closes and you are back on the same product page, now unlocked (contaminants, score history, all label-vs-lab rows visible, no locks)
- [ ] The Unlock buttons on Label vs lab, Score history and Better-rated alternatives also open the paywall
- [ ] Close (X) and swiping the modal down both dismiss it without unlocking
- [ ] With Premium already on, there are no lock buttons to tap

**Restore and the Developer toggle**
- [ ] Profile → Developer → turn Premium (mock) off: product sections lock again
- [ ] Paywall → Restore purchases: alert "Purchase restored"; Continue closes the paywall and Premium is back on
- [ ] On a fresh install, turn the Developer toggle on, then off: Restore still says "No purchases found" (the toggle is not a purchase)
- [ ] Close and reopen the app: Premium state is kept
- [ ] Vote weight follows Premium: with it on, a new test-request vote adds 2; with it off, 1

**Compare tray**
- [ ] A product page shows "Add to compare (0/3)"; tapping it changes to "In compare (1/3) · Remove" and a bar "Compare: 1 of 3 products · Open compare" appears at the bottom
- [ ] Adding a 2nd and 3rd product (from other product pages) works and the counts update; the bar never hides the end of the page
- [ ] On a 4th product, "Add to compare" shows "Compare holds up to 3 products. Remove one to add another." and nothing is added; VoiceOver announces it
- [ ] Tapping "In compare … Remove" removes it and the count drops; the tray survives closing and reopening the app

**Compare screen (Premium)**
- [ ] With Premium off, "Open compare" opens the paywall; after Start free trial you land on Compare (not back on the product page), and Back returns to the product page
- [ ] Columns show brand, name and variant, then Food Grade (letter and word), Label Accuracy (number and band word), Safety (icon and word), freshness, the six measured nutrients with units, and Additives
- [ ] A nutrient with no lab value for a product shows "—"; the insufficient-data product shows "Not enough data" for Label Accuracy
- [ ] A stale product shows "Stale — retest overdue"; the Unsafe product shows Grade F and the Unsafe pill
- [ ] Tapping a product name opens its page; Remove under a column removes it from the tray at once
- [ ] Removing every product shows "Nothing to compare yet" with a Browse products button; with fewer than 3 products "Add another product" goes to Search
- [ ] With 3 products at the largest Dynamic Type size, the table scrolls sideways and stays readable
- [ ] Turn Premium off (Profile → Developer), then open Compare from a product's tray bar: it goes to the paywall
- [ ] Light and dark mode both look right on the paywall and on Compare

## 7. `feat/profile-and-methodology` — Profile, Methodology and offline cache (DECISIONS #26)

Reload the app first (shake → Reload) so the new cache layer starts clean.

**Methodology**
- [ ] Profile → About → "How we score" opens the page; Back returns to Profile. A product page's "How we score" link opens the same page
- [ ] Top of the page says "Methodology v1.0-draft" and that the values are draft
- [ ] Sections in order: How we test, The three scores, Food Grade, Nutrition weights, Additives and processing, Label Accuracy, Safety status, Test frequency and stale results, Independence policy
- [ ] Food Grade shows weights 45% / 25% / 20% / 10% and the grade ranges A 80 and above down to F 0 to under 20
- [ ] Label Accuracy shows tolerance ±10%, multiplier 1.5×, eight nutrient weights (largest first) and the four bands
- [ ] Safety says Caution above 50% and Unsafe above 100% of the limit
- [ ] Test frequency lists 1, 2 and 3 months, "usual interval 2 months", and "Stale after 30 days overdue"
- [ ] Section titles are read as headings by VoiceOver; each row reads as "label: value"
- [ ] Largest Dynamic Type: nothing is cut off, the page scrolls; light and dark both look right

**Profile**
- [ ] Account shows "Not signed in" and a disabled "Sign in comes soon" button
- [ ] Dietary goals: chips match onboarding; tapping toggles with a check mark; leave the tab and come back (and close and reopen the app): your goals are kept
- [ ] Notifications shows "No notifications yet"
- [ ] Privacy: "Export my data" and "Delete my account" are visibly disabled and say they come with sign-in
- [ ] About shows the app version (1.0.0), Methodology version v1.0-draft and the independence note
- [ ] Developer section is visible in Expo Go (dev) with Premium (mock), Simulate scan, gallery and Reset onboarding, all still working

**Clear all local data**
- [ ] First create some data: save two products, scan or simulate a scan, add a product to Compare, search something, vote on a request, view a few products
- [ ] Tap "Clear all local data" (red outlined button): an alert lists favourites, scan history, requests and votes, compare tray, recent searches, recently viewed, goals and onboarding, offline copy of product data, and says "Your Premium setting stays as it is"
- [ ] Cancel does nothing; nothing is removed
- [ ] Confirm "Clear all data" (red on iPhone): you land on the onboarding slides
- [ ] After finishing onboarding: Saved is empty (favourites and history), Compare tray is empty, Search has no recent searches, Home has no "Recently viewed" row, your vote is gone from Requests, goals are empty
- [ ] Premium state is unchanged (if it was on, it is still on; product sections are still unlocked)

**Recently viewed**
- [ ] Open three products: Home shows a "Recently viewed" row with the newest first
- [ ] Reopen the first one: it moves to the front, with no duplicate
- [ ] Open a product by scanning a Developer sample barcode: it also appears
- [ ] Open more than 20 different products (use Search): the row never holds more than 20
- [ ] Close and reopen the app: the row is still there

**Offline cache**
- [ ] With Wi-Fi on, browse Home, open two products, save one, then force-quit Expo Go from the app switcher
- [ ] Turn on Airplane mode and reopen the project (use the recent project in Expo Go, or keep Metro reachable by turning only mobile data off if you use the tunnel): Home loads, Saved shows your favourite, the "Recently viewed" row shows both products, and their pages open with grades and scores
- [ ] No red screen, and no endless spinners
- [ ] After "Clear all local data" the offline copy is gone too (airplane mode, reopen: onboarding, then an empty Home)
