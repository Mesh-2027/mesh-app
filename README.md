# Mesh app · The Munich Circuit

Web app for Mesh campaigns. The first campaign is **The Munich Circuit** ("the healthy pub crawl"):
users collect 6 stamps at partner studios and run clubs in Munich and unlock a brand voucher.
The full product spec (also usable as a Claude Code prompt) is in [SPEC.md](SPEC.md).

---

## For Patrick: everyday admin

Log in at **/login** with `patrickduell24@gmail.com`. You'll see an **Admin** link at the top.

### Add a studio and print its QR poster
1. Admin → **Studios** → **+ Add studio**.
2. Fill in name, address (street, postcode, city), district, and tick the disciplines (Pilates, Running, …).
   The Google Maps link on the start page is created from the address automatically.
3. **Save**. The studio now shows on the start page.
4. Click **QR poster (PDF)** next to the studio → print it on A4 (colour, "actual size") and hang it at reception.
   The QR code opens the check-in for exactly this studio.
5. Under each studio there's also a **referral link** and a **QR (PNG)** for its Instagram story / newsletter.
   Sign-ups that come through it are counted in the dashboard under `studio-<name>`.

The studio's **profile** (tab "Spots" at the bottom of the app) uses the same form: add a photo, a short description,
the Circuit offer ("Erste Stunde 15 € · Wellpass & USC") and Instagram. The map pin is set from the address automatically;
if it lands in the wrong place, paste the coordinates from Google Maps into the two map-pin fields.
Reviews can only be written by people who checked in at that studio. Hide unfair ones under Admin → **Reviews**.

Don't change a studio's "link name" after printing its poster, or the printed QR code stops working.
To pause a studio, untick **Active** instead of deleting it.

### Add a brand and its challenge
1. Admin → **Brands** → **+ Add brand**: name, website, logo (PNG/SVG, max 400 KB), and a short "about us" text
   (shown on the challenge page).
2. Admin → **Challenges** → **+ Add challenge**: pick the brand, title and description (German, English optional),
   rules (stamps, minimum different spots, discipline minimums such as 2× Pilates), the shared discount code, the voucher
   text ("20 % Rabatt …") and the shop link. If the brand gives you single-use codes, paste them one per line.
3. The brand's logo appears on the start page as soon as it has an active challenge.

### Dashboard and exports
Admin → **Dashboard**: sign-ups (total, today, per day), check-ins and first-timers per studio, finishers per
challenge, sign-ups per referral source. CSV buttons download users, check-ins and enrolments (open in Excel/Sheets).

---

## How it works (tech)

- Next.js 16 (App Router) on Vercel, Postgres on Supabase, plain SQL (`src/lib/db.ts`).
- Without `DATABASE_URL` the app uses an embedded Postgres (PGlite) in `.data/` with sample data, so it runs with zero setup.
- The schema (`src/lib/schema.ts`) is applied automatically on start; it's idempotent. RLS is on for every table with no
  public policies, so Supabase's public API exposes nothing; the app connects server-side.
- Login: passwordless magic link sent over SMTP (Gmail app password); session = signed cookie (90 days).
- Admin access: emails in `ADMIN_EMAILS` (default: Patrick's).

### Run locally
```bash
npm install
npm run dev        # http://localhost:3000 – login links are shown on screen
```
Log in as `patrickduell24@gmail.com` (sign up first) to see the admin.

### Environment variables (Vercel → Settings → Environment Variables)
| Name | What |
|---|---|
| `DATABASE_URL` | Supabase "Transaction pooler" connection string (port 6543) with your database password filled in |
| `SMTP_USER` | Gmail address that sends the emails |
| `SMTP_PASS` | Gmail app password (16 letters, no spaces) |

Optional ones are listed in `.env.example`.

### Main routes
| Route | What |
|---|---|
| `/` | Public start page (`?ref=` is remembered for 30 days) |
| `/signup`, `/login` | Sign-up and magic-link login |
| `/me`, `/me/challenges`, `/me/finished` | Wallet of stamp cards, all challenges, finished challenges with codes |
| `/challenges/<slug>` | Challenge page with rules, reward and the brand's intro |
| `/spots`, `/spots/<studio-slug>` | Map of all spots, studio profiles with reviews |
| `/c/<studio-slug>` | Check-in (target of the QR poster) |
| `/voucher/<challenge-slug>` | Voucher screen (finishers only) |
| `/admin` | Admin (dashboard, studios, brands, challenges, posters, CSV) |
