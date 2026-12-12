# The Munich Circuit – MVP spec (reusable Claude Code prompt)

> Paste this whole file into Claude Code to (re)build or extend the app.
> It is the source of truth for the January 2027 pilot. Decisions were made with Patrick (Dec 2026).

## Context

Mesh is a startup for rewarded, offline engagement marketing. **The Munich Circuit** ("the healthy pub crawl") is Mesh's first campaign.
Consumer brands sponsor Strava-style **challenges**. Users collect **6 stamps** by visiting partner studios and run clubs in Munich
(inner ring: Schwabing, Maxvorstadt, Lehel, Glockenbach, Haidhausen and a bit further south). 6/6 unlocks the brand's **voucher**.
Studios pay nothing and earn nothing per check-in; visitors pay the studio's new-customer price or use Wellpass / Urban Sports Club.
Pilot runs January to February/March 2027.

This is **one repo for all of Mesh**. The Circuit is the first campaign: studios, brands and challenges are **data**, not code.

## Stack

- Next.js (App Router, TypeScript, Tailwind), deployed on Vercel (free plan). No custom domain yet: use the Vercel URL.
- Supabase Postgres (free plan) as the database. All database access happens server-side; Row Level Security is enabled on
  every table with no public policies, so Supabase's public API exposes nothing.
- Login: passwordless email magic link, sent by the app itself over SMTP (e.g. a Gmail app password), so one mail setup covers
  login and voucher emails. Session = signed HTTP-only cookie (90 days).
- Local development needs no accounts: without `DATABASE_URL` the app runs on an embedded Postgres (PGlite) with seed data,
  and magic links / emails are shown on screen and in the console instead of being sent.

## Features

### 1. Check-in (QR poster)
- Every studio has a printed **QR poster** at reception. Scanning opens `/c/<studio-slug>`.
- Not logged in: go to sign-up/login, then come back to the check-in.
- Logged in: the user picks **which of their joined challenges** the stamp counts toward (can join a challenge right there if none).
- **Max 1 stamp per studio per user per day** (Europe/Berlin calendar day).
- If the studio has **several disciplines** (e.g. Pilates, Reformer, Strength, Hyrox, Breathwork, Soundbath), the user also
  picks **which class they took**; that class decides which discipline minimum the stamp counts toward. Studios with one
  discipline skip this question.
- Every stamp / check-in button is labelled **"Stempel holen"** (EN "Get stamp").
- One-tap question at check-in: **"First time here?"** yes / no (stored with the check-in).
- After the stamp: show the updated stamp card; if the challenge is now complete, go to the voucher screen.
- **In-app check-in:** tapping a stamp card in the wallet focuses it and only then shows a **"Stempel holen" (EN "Get stamp")** button that
  opens the phone camera inside the app (no extra app). Scanning the studio's poster opens its check-in with the stamp
  already assigned to that card's challenge (no challenge picker; the user only answers "First time here?").
  If the camera is blocked, the user can still scan the poster with the phone's own camera app.
- Known MVP limitation: the poster URL is static, so check-ins are honour-based.

### 2. Sign-up / login
- Email magic link, no password.
- Sign-up fields: first name, last name, email, age range (under 18 / 18–24 / 25–34 / 35–44 / 45–54 / 55+), gender
  (female / male / diverse / prefer not to say), **GDPR consent checkbox (required)** linking to the Datenschutz page.
- Store the **referral source** (`?ref=` captured on any page, kept in a cookie for 30 days) on the profile.
- Auto-tracked events (sign-up, login, join challenge, check-in, completion, voucher view) in an `events` table.

### 3. Voucher
- Each challenge has **one shared discount code**, optionally plus a pasted list of **unique codes** (one per finisher; used
  first, falls back to the shared code when the list runs out).
- At completion: "Voucher unlocked" screen with code, copy button and brand shop link, and the same is **emailed**.
- The code is only ever shown to finishers, and stays visible in the **"Finished" tab** (see 8).

### 4. Challenges
- A user can join several challenges at once; each stamp counts toward exactly one.
- Completion rule per challenge: **6 stamps**, **at least 3 different spots**, plus brand-defined **discipline minimums**
  (e.g. ≥2 Pilates). Studios carry any number of discipline tags (pilates, reformer, yoga, running, strength, boxing,
  cycling, bouldering, hyrox, breathwork, soundbath, …). A stamp counts toward a discipline minimum if the class picked at
  check-in (or the studio's only discipline) matches.
- No tiers. Stamps beyond 6 are allowed until the rules are met (the card shows what is still missing).

### 5. Look & language
- German default, English switch (cookie). Mobile-first.
- Pitch look: burgundy `#A3243B`, light blue `#BCD8F1`, near-black ink `#1D1D20`, Roboto Slab headlines, Roboto body.
- Logo: the pitch deck uses a text wordmark ("THE MUNICH CIRCUIT" in burgundy caps + Roboto Slab), so the app uses the same text logo.

### 6. Admin (only Patrick)
- `/admin`, allowed for emails listed in `ADMIN_EMAILS`. No studio or brand logins.
- Studios: add/edit (name, address, Google Maps link auto-built from the address, map pin, discipline tags, description,
  offer, website, Instagram, photo, active). Reviews: list all, hide/show.
  Each studio gets a **printable A4 QR poster PDF** and a referral link + QR.
- Brands: add/edit (name, logo upload, website, "about us" text DE/EN). Referral link + QR per brand.
- Challenges: add/edit (brand, title + description DE/EN, rules: stamps, min spots, discipline minimums, shared code,
  unique code list, shop link, active).
- Live dashboard: total sign-ups (no goal bar), sign-ups per day, check-ins per studio, first-timers per studio,
  finishers per challenge, sign-ups per referral source.
- CSV exports: users, check-ins, challenge enrolments.

### 7. Public start page
- Headline "The Munich Circuit – the healthy pub crawl", 3-step how-it-works, **brand logos only** as teaser
  (no challenge details before sign-up), list of partner spots with address + Google Maps link, big sign-up CTA.
- Each studio and brand has its own referral link + QR (`/?ref=studio-<slug>` / `/?ref=brand-<slug>`).

### 8. Logged-in user area (3 tabs)
- **My cards** (main view): an **Apple-Wallet-style stack of stamp cards**, one per started challenge. Each card shows the
  brand, challenge title, stamps (6 slots) and the rule checklist (spots, discipline minimums). Like Apple Pay, tapping
  a card **focuses** it: the card moves up on its own, the other cards drop into a slim pile below, and **only then** the
  "Stempel holen" camera button appears (see 1). "Fertig" or tapping the card again returns to the stack. If the user hasn't started a challenge yet, show a note that they need to pick one, linking to the
  Challenges tab. Below the stack: check-in history.
- **Challenges**: browse all active challenges, join with one tap, see status (joined x/6, finished).
- **Finished**: finished challenges with their voucher code, copy button and shop link.
- **Challenge page** (`/challenges/<slug>`, from the Challenges tab or a card): description, rules, reward text (code only
  for finishers), the user's stamp card, and an **"About <brand>" section** where the brand introduces itself
  (brand field "about", DE + EN, edited in admin).

### 8b. Spots (big round button at the bottom)
- One **big round button** centred at the bottom (separate from the 3 tabs at the top) switches between the two parts of
  the app: on the Circuit pages (stamp cards, challenges) it reads **"Spots"** and opens the map; on the Spots pages it
  reads **"Challenges"** and goes back to the stamp cards (start page when logged out).
- **Spots** (`/spots`, public): a map (MapLibre with the free OpenFreeMap "Liberty" style on OpenStreetMap data, Google-Maps-like look, no API key) with a pin for every active studio, plus a
  list with photo, district, disciplines and star rating. The address is turned into a map pin automatically when the studio is saved
  (OpenStreetMap geocoder); the admin can correct the coordinates by hand.
- **Studio profile** (`/spots/<slug>`), like a Google Maps entry: photo, name, district, rating, "Directions" (Google Maps),
  website, Instagram, the offer for Circuit members (e.g. "first class €15 · Wellpass & USC"), disciplines, description,
  address with a small map, and reviews.
- **Reviews:** 1–5 stars + optional text. Only users who have **checked in at that studio** can review it (verified
  reviews); one review per user per studio, editable. Shown with first name + last initial. Admin can hide reviews; hidden
  reviews don't count toward the rating.

### 9. Legal
- Impressum (Patrick Düll, Rosenbuschstraße 6, 80538 München, patrickduell24@gmail.com).
- Datenschutzerklärung drafted from standard German templates: controller, data collected, purposes, legal bases (consent,
  contract), processors (Supabase, Vercel, email provider), **aggregated anonymous reporting to partner studios and brands**,
  retention, user rights, complaint authority (BayLDA). Mark as draft to be checked by a lawyer.

## Out of scope
Finale, automated insights reports, payments, native apps, bring-a-friend bonus, studio/brand logins.

## Data model (Postgres)
`profiles`, `login_tokens`, `studios`, `brands`, `challenges`, `voucher_codes`, `enrollments`, `checkins`
(unique per user + studio + day), `events`. Schema lives in `src/lib/schema.ts` and is applied automatically on start.

## Seed data
3 sample studios (Pilates, run club, bouldering), 1 sample brand ("Sample Drinks") with one challenge
(6 stamps, ≥3 spots, ≥1 Pilates). Seeded only when the database is empty.
