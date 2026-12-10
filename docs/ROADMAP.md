# TrueLabel — Build Roadmap

Work top to bottom. Tick a box only when the task meets the definition of done in `CLAUDE.md`. At the end of each phase, stop, summarise what changed, and tell the user how to check it on their iPhone.

Legend: 📱 = check on iPhone in Expo Go.

## Phase 0 — Repo and tooling

- [x] Inspect the existing repo contents; do not overwrite existing files without asking
- [x] Confirm with the user the SDK version shown in Expo Go on their iPhone (expected: 54)
- [x] Root `package.json` with npm workspaces (`apps/*`, `packages/*`) and root scripts: `mobile`, `mobile:tunnel`, `admin`, `test`, `typecheck`, `lint`
- [x] `tsconfig.base.json` (strict), root ESLint + Prettier config, `.editorconfig`, root `.gitignore` (node_modules, .env*, .expo, dist, .next)
- [x] Scaffold `apps/mobile` with `npx create-expo-app@latest apps/mobile --template default@sdk-54`; remove template demo screens
- [x] Scaffold `packages/core` (TypeScript library, Vitest configured, exported from `src/index.ts`)
- [x] Mobile can import from `packages/core` (verify Metro resolves it)
- [x] `.env.example` files for mobile (and admin placeholder)
- [x] `README.md`: prerequisites (Node 20.19.4+, Expo account, Expo Go), setup, how to run on iPhone
- [x] `npx expo-doctor` clean
- [x] 📱 App opens in Expo Go and shows a placeholder "TrueLabel" screen

## Phase 1 — Scoring engine, design system, mock data

- [x] `packages/core/src/types`: Product, Brand, Category, LabelVersion, TestResult, Score, enums (grade, band, safety)
- [x] `packages/core/src/scoring/config.ts` with all constants from `SCORING.md` and `METHODOLOGY_VERSION = 'v1.0-draft'`
- [x] `computeSafety`, `computeLabelAccuracy`, `computeFoodGrade`, `computeFreshness`, `computeProductScore`
- [x] Vitest tests for every vector V1–V10 in `SCORING.md`, plus edge cases (missing values, negative input rejected)
- [x] Zod schemas for label data and lab results
- [x] Theme tokens, `ThemeProvider`, `useTheme` (light/dark follows system)
- [x] Grade colour contrast test (≥ 4.5:1)
- [x] Components: `GradeBadge`, `AccuracyMeter`, `SafetyPill`, `FreshnessTag`, `ProductCard`, `EmptyState`, `Skeleton`, `PremiumLock`
- [x] Mock data (per `DESIGN.md` §7): 20 fictional products, scores produced by `packages/core`
- [x] Repository interfaces + `MockProductRepository`; `EXPO_PUBLIC_DATA_SOURCE` switch
- [x] 📱 A temporary "component gallery" screen shows every component in light and dark mode

## Phase 2 — Consumer app on mock data

> **Branch breakdown** (one at a time, in order; the task list below is unchanged):
>
> 1. `feat/app-navigation`: tab layout (Home, Search, raised Scan, Saved, Profile) + onboarding (3 slides) and goal picker, shown once (persisted)
> 2. `feat/home-search`: Home screen, Search with filters, sort, recent searches, no-results → request CTA
> 3. `feat/product-page`: product page with all sections; premium sections behind `PremiumLock`
> 4. `feat/barcode-scanner`: `expo-camera` scanner, permission flow, torch, haptics, Not-tested sheet, Developer "simulate scan"
> 5. `feat/saved-and-requests`: Saved (favourites + scan history, local persistence), test request queue with upvotes
> 6. `feat/premium-and-compare`: Paywall, `MockPremiumService`, Developer premium toggle, Compare (up to 3)
> 7. `feat/profile-and-methodology`: Profile screen, Methodology screen driven by `packages/core` config, offline caching of favourites and recently viewed
> 8. `feat/accessibility-polish`: accessibility pass, remove gallery from production navigation, full end-to-end check

- [x] Expo Router tab layout: Home, Search, Scan (raised centre), Saved, Profile
- [x] Onboarding (3 slides) + goal picker; shown once (persisted)
- [x] Home screen
- [x] Search with filters, sort, recent searches, no-results → request CTA
- [x] Product page with all sections; Premium sections behind `PremiumLock`
- [x] Barcode scanner (`expo-camera`), permission flow, torch, haptics, match → product, no match → Not tested sheet
- [x] Developer "simulate scan" input (Profile → Developer)
- [x] Saved (favourites + scan history, local persistence for now)
- [x] Test request queue with upvotes (local for now)
- [x] Compare (up to 3), Premium-gated
- [x] Paywall screen + `MockPremiumService` + Developer premium toggle
- [x] Methodology screen driven by `packages/core` config
- [x] Profile screen (goals, notifications list, privacy placeholders, about)
- [x] Offline caching of favourites and recently viewed (React Query persistence)
- [x] Accessibility pass (labels, roles, Dynamic Type at max size, VoiceOver spot check)
- [x] Remove component gallery from production navigation
- [ ] 📱 Full consumer flow works end to end on iPhone with mock data

## Phase 3 — Supabase backend

Needs user action: create a Supabase project (free tier) and share the URL + publishable (anon) key via `.env` (never in chat or git).

- [ ] Supabase CLI set up; `supabase/` folder with `config.toml`
- [ ] Migrations: enums, tables, indexes, views (`product_public`, `product_premium_detail`) per `ARCHITECTURE.md` §5
- [ ] RLS policies and helper functions; triggers: two-person rule, scores immutable, audit log
- [ ] Storage buckets and policies
- [ ] Lab report PDF (Premium): bucket for report files, and a short-lived signed URL requested by the app only for Premium users; link on the product page's Lab and batch section
- [ ] `seed.sql` with the same fictional data as the mock (scores generated by a Node script using `packages/core`)
- [ ] SQL/RLS tests: guest cannot read premium detail; user cannot write scores; analyst cannot approve own batch
- [ ] Mobile: Supabase client with `expo-secure-store` session storage
- [ ] Email OTP sign-in / sign-up screens; profile row created on sign-up; consent notice accepted and stored
- [ ] Require sign-in to save favourites, vote and create test requests (PRD §3, §5.3; Saved shows a sign-in prompt when signed out). Until auth exists these work locally without it (DECISIONS #27). Local data created before sign-in (favourites, scan history, requests, votes) is migrated to the account on first sign-in
- [ ] `SupabaseProductRepository` and Supabase-backed favourites, scan history, requests, votes
- [ ] Search via Postgres full-text (`products.search`) with prefix matching
- [ ] Account deletion and data export requests (DPDP)
- [ ] 📱 App works on iPhone with `EXPO_PUBLIC_DATA_SOURCE=supabase`, including sign-in

## Phase 4 — Admin panel

- [ ] Scaffold `apps/admin` (Next.js App Router, TypeScript), Supabase auth (email), staff-only middleware by role
- [ ] Catalogue CRUD: brands, categories (with benchmarks editor), products (barcodes, images, frequency), additives, labs, test parameters (with FSSAI limits)
- [ ] Label versions: nutrients per 100 g, ingredients, additives picker, allergens, claims, FSSAI licence no., veg mark, processing level, label photos
- [ ] Test batches: create, status pipeline
- [ ] Lab report PDF upload per test batch in the admin panel (stored in the Phase 3 bucket, linked to the batch; served to Premium users in the app via signed URL)
- [ ] Results entry form (per parameter, units validated with zod)
- [ ] Review screen: label vs lab, live score preview from `packages/core`, approve/reject with notes (reviewer ≠ enterer)
- [ ] Publish server action: compute score, insert `scores`, update `next_test_due`, create notifications, audit log
- [ ] Score correction flow (new row with `supersedes_id` + reason)
- [ ] Retest dashboard: products due / overdue, sorted by due date
- [ ] Test request queue management (plan, decline, link to product)
- [ ] User management (super admin): set roles
- [ ] Audit log viewer
- [ ] End-to-end check: create product → batch → results → review by second account → publish → visible in app

## Phase 5 — Development build, payments, native features

Needs user action: Apple Developer Program membership, Google Play Console, RevenueCat account, Expo EAS. Discuss SDK upgrade with the user before starting.

- [ ] Decide with user whether to upgrade Expo SDK now (record in `DECISIONS.md`)
- [ ] EAS config (`eas.json`), development build profile; install dev build on iPhone
- [ ] RevenueCat: products (monthly, annual, trial) in INR; `RevenueCatPremiumService`; restore purchases; webhook → `subscriptions` table (Supabase Edge Function)
- [ ] Sign in with Apple and Google
- [ ] Remote push via `expo-notifications`; send on publish for users who saved the product
- [ ] Premium votes weight 2; Premium-only alerts

## Phase 6 — Launch readiness

- [ ] PostHog analytics for the metrics in `PRD.md` §10; Sentry for crashes (mobile + admin)
- [ ] Performance: product page < 2 s on 4G, barcode match < 1 s; image optimisation
- [ ] Low-end Android device testing
- [ ] Privacy policy, terms, independence policy pages; consent flow final copy
- [ ] App Store / Play Store assets, listing copy, age rating, data-safety forms
- [ ] Replace fictional data with real, reviewed product data (only after legal review)
- [ ] Production Supabase project, backups, environment separation (dev / prod)
