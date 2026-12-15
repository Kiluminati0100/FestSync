# FestSync

**One calendar. Every campus event.**

FestSync is India's campus event platform — a single clean calendar where student clubs and local organisers post college fests, hackathons, open mics, workshops and sports tournaments, and collect registrations in two minutes.

## Features

- **Dark + neon campus theme** with custom glossy purple F Play emblem logo
- **Two-step email verification login** (credentials → 6-digit email code via Mailjet SMTP)
- **Google reCAPTCHA v2** on login + signup (bot protection)
- **22 Indian cities** with location-based event discovery (haversine "Near me")
- **College fest microsite** — roadmap, prizes, committee, sponsors, FAQ, prospectus, contact
- **Three roles**: Guest, Organizer, Admin/Developer
- **Promotion tiers** (₹199 / ₹399 / ₹999) — organizer dashboard only
- **Platform fee** (configurable 3–5%, default 4%) on paid tickets
- **Responsive** — mobile + desktop

## Tech Stack

- Next.js 16 (App Router, Turbopack)
- React 19 + TypeScript 5
- Prisma 6 + SQLite (dev) / PostgreSQL (production)
- NextAuth 4 (credentials + optional Google OAuth)
- Tailwind CSS 4 + shadcn/ui (New York style)
- Nodemailer 10 (Mailjet SMTP)
- react-google-recaptcha 3

## Quick Start

```bash
# 1. Clone

git clone https://github.com/Kiluminati0100/FestSync.git
cd FestSync

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your SMTP, reCAPTCHA, and database settings

# 4. Set up the database
npx prisma db push
npx prisma generate
npx tsx prisma/seed.ts   # or: npm run db:push && npx prisma db seed

# 5. Install shadcn/ui components (if not already present)
npx shadcn@latest add button input label card dialog dropdown-menu avatar \
  select tabs toast tooltip popover scroll-area separator badge table \
  accordion progress sheet skeleton switch command calendar

# 6. Add the logo
# Place logo.png (200KB, the glossy purple emblem with transparent background)
# in the public/ directory. The app references it as /logo.png.

# 7. Run the dev server
npm run dev
```

Open http://localhost:3000

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `DATABASE_URL` | SQLite (dev) or PostgreSQL (prod) connection string | `file:./db/custom.db` |
| `NEXTAUTH_SECRET` | Random 32+ char string for JWT signing | Generate with `openssl rand -base64 32` |
| `NEXTAUTH_URL` | App URL | `http://localhost:3000` |
| `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` | Google reCAPTCHA v2 site key | Test key (always passes) |
| `RECAPTCHA_SECRET_KEY` | Google reCAPTCHA v2 secret key | Test key (always passes) |
| `SMTP_HOST` | Mailjet SMTP host | `in-v3.mailjet.com` |
| `SMTP_PORT` | SMTP port | `587` |
| `SMTP_USER` | Mailjet API key | — |
| `SMTP_PASS` | Mailjet secret key | — |
| `SMTP_FROM` | From address | `FestSync <noreply@festsync.in>` |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID (optional) | — |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret (optional) | — |

## Deploy to Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import the `Kiluminati0100/FestSync` repo
3. **Important**: The app uses SQLite for dev. For Vercel, switch to PostgreSQL:
   - In `prisma/schema.prisma`, change `provider = "sqlite"` to `provider = "postgresql"`
   - Use Vercel Postgres, Neon, or Supabase for the `DATABASE_URL`
   - Run `npx prisma db push` against the new database after deploy
4. Add all environment variables (see table above) in Vercel → Settings → Environment Variables
5. Deploy

## Seeded Login Credentials

| Role | Email | Password |
|---|---|---|
| Admin / Developer | `dev@festsync.in` | `festsync123` |
| Organizer | `aisha@bitfest.in` | `organizer123` |
| Organizer | `rohan@vidyutx.in` | `organizer123` |
| Organizer | `sneha@campusconnect.in` | `organizer123` |
| Guest | `kriti@guest.in` | `guest123` |

> These are seeded in the database. They are NOT shown in the app UI.

## Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout (dark theme, header, footer)
│   ├── page.tsx             # Home page (hero, featured, upcoming)
│   ├── globals.css          # Dark + neon theme, purple #6C19F8
│   ├── login/page.tsx       # Two-step login (credentials → email code)
│   ├── signup/page.tsx      # Two-step signup (create → verify email)
│   ├── calendar/page.tsx    # Month/list calendar view
│   ├── discover/page.tsx    # Location-based event discovery
│   ├── events/[id]/page.tsx # Event microsite (roadmap, prizes, etc.)
│   ├── dashboard/           # Guest + Organizer dashboards
│   ├── admin/               # Admin/Developer panel
│   └── api/                 # Auth, events, admin API routes
├── components/
│   ├── festsync/            # Custom components (logo, header, footer, etc.)
│   ├── ui/                  # shadcn/ui components
│   └── providers/           # Session + Theme providers
├── lib/
│   ├── auth.ts              # NextAuth config (credentials + Google)
│   ├── db.ts                # Prisma client
│   ├── email.ts             # Email validation
│   ├── email-server.ts      # Nodemailer SMTP sending
│   ├── email-config.ts      # isSmtpConfigured()
│   ├── verification.ts      # 6-digit code generation + verification
│   ├── recaptcha.ts         # Server-side reCAPTCHA verification
│   ├── cities.ts            # 22 Indian cities + haversine
│   ├── queries.ts           # DB query helpers
│   ├── format.ts            # INR/date formatting + promotion tiers
│   ├── session.ts           # Server-side session helper
│   └── utils.ts             # cn() class merger
├── hooks/                   # use-toast, use-mobile
└── types/                   # NextAuth type augmentations
```

## License

© 2026 FestSync. Built for campus India.
