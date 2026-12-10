# TrueLabel — iPhone (Expo Go) test session

One ordered session for the end of Phase 2. Work through sections 1–8 in order on your iPhone in Expo Go and tick the boxes. Each later branch adds its own checks at the bottom (see CLAUDE.md "How to work").

Legend: `[ ]` not checked yet · `[x]` checked and fine · write any problem next to the box. Items marked **Deferred** are not part of this session.

All data is fictional: every product, brand and request is made up.

---

## Before you start

1. **Computer:** from the repo root run `npm run mobile` (or `npm run mobile:tunnel` if the phone cannot reach the PC, for example on office or college Wi-Fi). Leave it running.
2. **iPhone:** Expo Go from the App Store, signed in with the same Expo account as `npx expo login` on the computer. iPhone and computer on the same Wi-Fi (not needed with the tunnel). Scan the QR code with the Camera app. Shake the phone to open the developer menu; "Reload" reloads the app.
3. **Developer section:** Profile → Developer exists only in Expo Go (a development build). It holds the tools this session uses:
   - **Premium (mock)** switch. Start with it **off**.
   - **Simulate scan**: type a barcode or tap a sample (tested products, untested ones, and a UPC-A form).
   - **Component gallery**, **Reset onboarding**.
4. **Start clean if you can:** Profile → Privacy → Clear all local data, or delete the project from Expo Go's recent list and reopen it. A fresh start makes the "empty" states and the Restore purchases check meaningful.
5. **Light and dark:** check every section in both modes (iPhone Settings → Display & Brightness), unless an item says otherwise. A quick way: do a section in light mode, then flip to dark and scan through the same screens.
6. **Write problems down as you go**, with the screen and what you did. Skip an item and come back if it blocks you.

---

## 1. First launch, tabs and theme (`fix/expo-sdk-58`, `feat/app-navigation`; DECISIONS #19, #20)

- [ ] The project opens in the App Store version of Expo Go with no "incompatible SDK" message
- [ ] No red error screen or yellow warning box on launch
- [ ] First launch shows onboarding (3 slides); Skip and Continue both work, then the goal picker, then Home
- [ ] Closing and reopening the app goes straight to Home (no onboarding flash)
- [ ] Bottom tabs: Home, Search, a raised Scan button in the centre, Saved, Profile. The raised button's whole circle responds to taps, including the part above the tab bar
- [ ] Tab bar and screen backgrounds match the system theme in light and dark mode
- [ ] Profile → Developer → Component gallery: content starts below the header (not hidden under it) and scrolls
- [ ] Reload (shake → Reload) keeps everything working
- [ ] Profile → Developer → Reset onboarding clears onboarding and goals, and the app shows onboarding again. **Then go through onboarding again and pick two goals**, so the goals checks in section 7 have something to find

## 2. Home and Search (`feat/home-search`; DECISIONS #21)

- [ ] Home shows a skeleton briefly, then: search bar, "Scan a barcode" button, "Recently tested" carousel, and a "Top in …" list per category
- [ ] Carousel scrolls sideways and its first card lines up with the page margin
- [ ] Tapping a card opens the product page; "See all" on a category opens Search with that category selected
- [ ] "Scan a barcode" opens the Scan tab; tapping the search bar opens Search
- [ ] Offline banner: with Home open, turn on Airplane mode: a "You're offline" notice with a cloud icon appears under the Scan button within a few seconds; turn Airplane mode off and it disappears. It does not flash when the app starts online
- [ ] Search with an empty query shows the empty prompt, or recent searches if there are any
- [ ] Typing "peanut" (and a brand name) returns matching products; several words must all match
- [ ] Category chips, and the Filters toggle (Grade, Safety, Label accuracy) narrow the results; the product count updates; "Clear filters" resets
- [ ] Sort by grade puts Unsafe products last; sort by accuracy puts "no score" products last; sort by recently tested works
- [ ] Submitting a query, or tapping a result, adds it to Recent searches (newest first, no duplicates, at most 8); tapping one searches again; Clear empties the list
- [ ] A query with no match shows "We haven't tested this yet" with a Request testing button
- [ ] Filters that match nothing show "No products match" with Clear filters
- [ ] Keyboard closes when scrolling the results, and tapping a result works with the keyboard open

## 3. Product page (`feat/product-page`; DECISIONS #22)

Check one product of each kind: a Safe A/B product, the Unsafe product, a Caution product, the Stale product, and the product with insufficient label data. Keep **Premium (mock)** off first, then turn it on in Profile → Developer for the "Premium on" items.

- [ ] Header shows image tile, brand, name, and the three verdicts (Food Grade letter + word, Label Accuracy number + band, Safety icon + word) and the test date
- [ ] Grades and safety are readable without colour (letter, word and icon are always shown)
- [ ] Unsafe product: banner states the facts with batch and date, no adjectives
- [ ] Stale product: "Retest overdue" note; insufficient-data product: "Not enough data for a Label Accuracy Score" note
- [ ] Key findings are plain-language bullets; Ingredients list shows additives with concern chips; tapping an additive shows its rationale
- [ ] **Premium off:** Label vs lab shows only 3 rows (energy, protein, sugar) then a lock; Contaminants and Score history are locked; only 1 alternative is shown, the rest locked
- [ ] Locked sections show no real numbers behind the blur
- [ ] **Premium on:** the full label-vs-lab table, contaminant rows (value, limit, % of limit), score history chart (for products with several cycles) and all better-rated alternatives appear
- [ ] Lab and batch section shows tested date, lab, lot, cycle, purchase, expiry, next test due, methodology version
- [ ] Share opens the iOS share sheet with a text summary; Save/Remove from saved toggles the bookmark icon (outline when not saved, filled when saved) and survives closing the app
- [ ] "How we score" opens the Methodology screen; Back returns
- [ ] Product page loads with a skeleton, and a bad product id shows "Product not found"

(The unlock buttons and the paywall are checked in section 6.)

## 4. Scan tab (`feat/barcode-scanner`; DECISIONS #23)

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

## 5. Saved and test requests (`feat/saved-and-requests`; DECISIONS #24)

**Saved → Favourites**
- [ ] Empty state "No favourites yet" with a Browse products button
- [ ] Save two products from their pages; both appear on Saved → Favourites, newest first, as product cards
- [ ] Tapping a card opens the product; the remove button (bookmark icon) removes it immediately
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

**Create a request** (no sign-in yet: it is added with Phase 3)
- [ ] From the Not-tested sheet: Request testing opens the form with the barcode prefilled
- [ ] From Search with no results: Request testing opens the form with the search text prefilled as the product name
- [ ] Submit is disabled until the product name is filled; inline errors appear for an empty name (after leaving the field), a name over 80 characters, a brand over 60 characters, and an invalid barcode (e.g. change the last digit)
- [ ] A valid request is created, appears in My requests and in All requests, already carries your vote (1, or 2 with Premium on), and shows "Requested by you"
- [ ] Requesting the same barcode again (or a barcode already in the seed queue) shows "Already requested" with its vote count and an upvote button instead of creating a duplicate; the Submit button stays disabled
- [ ] After requesting an untested barcode, the Not-tested sheet and the Scan history entry show "Already requested" and the vote count, and the banner reads "<name> · <n> votes" with a dot between them
- [ ] Keyboard does not cover the fields, and the form scrolls with the keyboard open
- [ ] Home's "Most requested" shows the real top 3 and updates after you vote

## 6. Paywall, mock Premium and Compare (`feat/premium-and-compare`; DECISIONS #25)

Turn **Premium (mock) off** in Profile → Developer first. If you can, start from a fresh install so Restore has nothing to find.

**Paywall**
- [ ] On a product page, tap "Unlock with Premium" on Contaminants: the paywall slides up as a modal
- [ ] It shows the five benefits, Annual and Monthly cards each marked "Placeholder price, not final", the free-trial note and "no payment is taken"; Annual is selected first, and the selected card is clear without colour (filled radio + thicker border)
- [ ] Tapping Monthly selects it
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
- [ ] Adding a 2nd and 3rd product (from other product pages) works and the counts update; the bar sits below the page and never hides the end of it
- [ ] On a 4th product, "Add to compare" shows "Compare holds up to 3 products. Remove one to add another." and nothing is added
- [ ] Tapping "In compare … Remove" removes it and the count drops; the tray survives closing and reopening the app

**Compare screen (Premium)**
- [ ] With Premium off, "Open compare" opens the paywall; after Start free trial you land on Compare (not back on the product page), and Back returns to the product page
- [ ] Columns show brand, name and variant, then Food Grade (letter and word), Label Accuracy (number and band word), Safety (icon and word), freshness, the six measured nutrients with units, and Additives
- [ ] A nutrient with no lab value for a product shows "—"; the insufficient-data product shows "Not enough data" for Label Accuracy
- [ ] A stale product shows "Stale — retest overdue"; the Unsafe product shows Grade F and the Unsafe pill
- [ ] Tapping a product name opens its page; Remove under a column removes it from the tray at once
- [ ] Removing every product shows "Nothing to compare yet" with a Browse products button; with fewer than 3 products "Add another product" goes to Search (and a product opened from there, then "Open compare", brings you back to Compare)
- [ ] Turn Premium off (Profile → Developer), then open Compare from a product's tray bar: it goes to the paywall
- [ ] Light and dark mode both look right on the paywall and on Compare

## 7. Profile, Methodology and local data (`feat/profile-and-methodology`; DECISIONS #26)

Reload the app first (shake → Reload) so the cache layer starts clean. Turn Premium (mock) back on if you want the Compare tray in the data checks below.

**Methodology**
- [ ] Profile → About → "How we score" opens the page; Back returns to Profile. A product page's "How we score" link opens the same page
- [ ] Top of the page says "Methodology v1.0-draft" and that the values are draft
- [ ] Sections in order: How we test, The three scores, Food Grade, Nutrition weights, Additives and processing, Label Accuracy, Safety status, Test frequency and stale results, Independence policy
- [ ] Food Grade shows weights 45% / 25% / 20% / 10% and the grade ranges A 80 and above down to F 0 to under 20
- [ ] Label Accuracy shows tolerance ±10%, multiplier 1.5×, eight nutrient weights (largest first) and the four bands
- [ ] Safety says Caution above 50% and Unsafe above 100% of the limit
- [ ] Test frequency lists 1, 2 and 3 months, "usual interval 2 months", and "Stale after 30 days overdue"
- [ ] Light and dark both look right

**Profile**
- [ ] Account shows "Not signed in" and a disabled "Sign in comes soon" button
- [ ] Dietary goals: chips match onboarding and show the two you picked; tapping toggles with a check mark; leave the tab and come back (and close and reopen the app): your goals are kept
- [ ] Notifications shows "No notifications yet"
- [ ] Privacy: "Export my data" and "Delete my account" are visibly disabled and say they come with sign-in
- [ ] About shows the app version (1.0.0), Methodology version v1.0-draft and the independence note
- [ ] Developer section is visible in Expo Go with Premium (mock), Simulate scan, gallery and Reset onboarding, all still working

**Recently viewed**
- [ ] Open three products: Home shows a "Recently viewed" row with the newest first
- [ ] Reopen the first one: it moves to the front, with no duplicate
- [ ] Open a product by scanning a Developer sample barcode: it also appears
- [ ] Open more than 20 different products (use Search): the row never holds more than 20
- [ ] Close and reopen the app: the row is still there

**Offline copy, with the app already open**
- [ ] With Wi-Fi on, browse Home, open two products and save one. Then turn on **Airplane mode** without closing or reloading the app
- [ ] Home still shows its lists, Saved shows your favourite, "Recently viewed" shows both products, and their pages open with grades and scores
- [ ] No red screen and no endless spinners. Turn Airplane mode off again afterwards
- [ ] **Deferred to Phase 5:** relaunching the app while offline. Expo Go loads the app from the dev server, so it cannot start without a connection. Test the offline relaunch, and "offline copy is gone after Clear all local data", on the development build
- [ ] The offline banner on Home appears while Airplane mode is on (checked in section 2)

**Clear all local data** (do this last in this section: it resets onboarding)
- [ ] First create some data: save two products, scan or simulate a scan, add a product to Compare, search something, vote on a request, view a few products
- [ ] Tap "Clear all local data" (red outlined button): an alert lists favourites, scan history, requests and votes, compare tray, recent searches, recently viewed, goals and onboarding, offline copy of product data, and says "Your Premium setting stays as it is"
- [ ] Cancel does nothing; nothing is removed
- [ ] Confirm "Clear all data" (red on iPhone): you land on the onboarding slides
- [ ] After finishing onboarding: Saved is empty (favourites and history), Compare tray is empty, Search has no recent searches, Home has no "Recently viewed" row, your vote is gone from Requests, goals are empty
- [ ] Premium state is unchanged (if it was on, it is still on; product sections are still unlocked)

## 8. Accessibility: VoiceOver and largest text (`feat/accessibility-polish`; DECISIONS #27)

If onboarding is showing after section 7, finish it first. Turn **Premium (mock) on** so every section is visible.

**Setup (do once).** Settings → Accessibility → Accessibility Shortcut → VoiceOver, so triple-clicking the side button turns it on and off. For text: Settings → Accessibility → Display & Text Size → Larger Text → Larger Accessibility Sizes on, then drag the slider to the far right. Switch between the two modes as the items below say.

**VoiceOver on** (swipe right/left to move, double-tap to activate; the Rotor set to Headings jumps between headings)
- [ ] Tab bar: each tab is read once with its name ("Home", "Search", "Saved", "Profile"), the centre one as "Scan a barcode, button", and the current tab as selected
- [ ] No icon is ever read as a stray character or symbol name (listen on empty states, banners, chips, the compare screen and the paywall)
- [ ] A product card in any list is one stop and reads name, brand, Food grade with its word, Label accuracy out of 100 (or "not enough data") and Safety status. Check one Unsafe and one insufficient-data product
- [ ] Product page: Back, Share and Save come first; Save reads "Save this product" or "Remove from saved" and its state; the title and section titles are headings (Rotor → Headings lists Key findings, Ingredients, Label vs lab, Contaminants and the rest)
- [ ] The three verdicts, the Unsafe banner (announced as an alert), the Stale note and each label-vs-lab and contaminant row each read as one sentence
- [ ] An additive row: double-tap expands it and the rationale is read; double-tap again hides it
- [ ] Premium off: locked sections read only "Unlock with Premium, button". No numbers are read from behind the lock
- [ ] Search: typing a query or changing a filter speaks the new count ("3 products"); a chip reads its group and value ("Grade: Grade A") and whether it is selected; the Sort options read as selected radio buttons
- [ ] Scan: the torch button says "Turn torch on" or "Turn torch off"; point the camera at something with no barcode for 3 seconds and "Hold steady" is spoken
- [ ] Request form: each field reads its name and "required" or "optional"; leave the product name empty and move on, and the error is spoken; the submit button reads as dimmed when it is disabled
- [ ] Request vote buttons read the product, the vote count and whether you voted
- [ ] Paywall: plans read as radio buttons with plan, price and "selected"; "Premium unlocked" is spoken after the trial starts
- [ ] Compare: each cell reads its row, product and value ("Food Grade, <name>: A, Excellent"); the row labels on the left are not read a second time
- [ ] Onboarding (use Reset onboarding): each slide is one stop; Continue and Skip work; Goals reads as checkboxes with checked state
- [ ] Not-tested sheet: VoiceOver stays inside the sheet; "Scan again" closes it
- [ ] Offline banner: with Home open, turn on Airplane mode and "You're offline" is spoken once

**Largest text size** (VoiceOver off)
- [ ] Every tab, and Methodology, Compare, Paywall, Requests and the request form: no text is cut off at the right edge, all text wraps, and you can scroll to the last item
- [ ] Tab bar: labels grow a little (they are capped on purpose so the bar stays usable) and are not clipped; the raised Scan button is still fully tappable
- [ ] Product cards: the grade, accuracy and safety move below the name instead of squeezing it; names and brands are not truncated
- [ ] Product page header: Food Grade sits above Label Accuracy, and Safety wraps cleanly; Label vs lab shows each nutrient as a short stacked block instead of four narrow columns
- [ ] With 3 products in the tray, the Compare table scrolls sideways, columns are wider, and no word is broken in the middle
- [ ] The compare bar at the bottom of a product page wraps its button below the text and does not cover the end of the page
- [ ] Onboarding slides scroll when the text is tall; on the goals screen Done and Skip stay on screen and the goals list scrolls
- [ ] Paywall: benefits and plan cards wrap; "Start free trial" stays reachable
- [ ] Chips and segmented controls (Saved, Requests): labels are readable and each one is easy to tap
- [ ] Repeat a quick pass in dark mode at the largest size

**Other settings**
- [ ] Bold Text on: nothing overlaps or is cut off
- [ ] Reduce Motion on: loading skeletons stop pulsing and the Not-tested sheet appears without sliding
- [ ] Optional, production mode: stop the dev server, run `npx expo start --no-dev --minify` in `apps/mobile`, and open the project again. Profile has no Developer section. (To try the guard on the hidden gallery route, open `exp://<your computer's IP>:8081/--/gallery` from the Camera app: you should land on Home or onboarding, not the gallery.)

---

## 9. Android (deferred until an Android device is available)

Android is the main market, so run these when you have a phone. They need a development build or Expo Go on Android.

- [ ] After finishing onboarding, the Back button on Home leaves the app (it does not return to the onboarding slides)
- [ ] Back from a product page returns to where you came from; Back from the Search, Scan, Saved or Profile tab goes to Home; Back on Home leaves the app
- [ ] Back closes the paywall and the Not-tested sheet without unlocking or navigating elsewhere
- [ ] Back on the first onboarding slide leaves the app; on the goals screen it returns to the slides
- [ ] TalkBack spot check: tabs, product cards, the product page verdicts, Search count, and the request form read as described in section 8
- [ ] Largest font size (Settings → Display → Font size and Display size): the section 8 text-size checks hold
- [ ] Camera permission, torch and barcode scanning work

---

## Reporting back

When you have finished, note the section and item for anything that failed. Items marked **Deferred** go to the Phase 5 checks (development build).

Phase 2 is complete when sections 1–8 are ticked (section 9 waits for an Android device). The ROADMAP item "Full consumer flow works end to end on iPhone with mock data" is ticked by you after this session, not by Claude Code.
