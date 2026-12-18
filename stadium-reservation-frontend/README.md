# Statium Frontend

Next.js 15 (App Router) frontend for the Statium reservation API. Designed with
the [taste-skill](https://github.com/Leonxlnx/taste-skill) anti-slop rules.

## Stack

- **Next.js 15** App Router (React 19 RC)
- **Tailwind CSS v4** via `@tailwindcss/postcss`
- **Motion** (`motion/react`) for animation
- **Phosphor Icons** (no Lucide)
- `next/font` Geist + Geist Mono (no Inter, no Fraunces)

## Design read

> B2B/consumer ticketing platform for football fans and stadium operators,
> with a Linear-clean + modern-sports language, leaning toward Tailwind utilities
> + Geist + Cobalt-on-Cream palette.

Dials: VARIANCE 7 / MOTION 5 / DENSITY 4.

Hard rules respected:
- Anti-center hero (split layout, left-aligned headline).
- One accent color locked (cobalt `#1b3aff`), no AI-purple, no beige+brass.
- One radius scale (16px cards, 10px inputs, full pill on buttons).
- Eyebrow budget max 1 per 3 sections.
- Hero ≤ 4 text elements (eyebrow + headline + subtext + 2 CTAs).
- Real images via `picsum.photos` (no div-screenshots).
- Form labels above inputs, error text below.
- WCAG AA contrast on every button.

## Run

```bash
# 1. start the backend (separate folder)
cd ../stadium-reservation-backend
SERVER_PORT=8081 ./mvnw spring-boot:run

# 2. start the frontend
cd ../stadium-reservation-frontend
cp .env.example .env.local            # NEXT_PUBLIC_API_URL=http://localhost:8081
npm install
npm run dev                            # http://localhost:3000
```

## Routes

| Path                | Purpose                                                       |
| ------------------- | ------------------------------------------------------------- |
| `/`                 | Home — hero + featured match + value strip + fixtures + stadiums |
| `/matches`          | All upcoming matches, search                                  |
| `/matches/[id]`     | Match detail + seat picker + reserve                          |
| `/stadiums`         | Stadium catalog with bloc info                                |
| `/login`            | Sign-in (demo accounts shown on the page)                     |
| `/register`         | Create a fan or operator account                              |
| `/my-tickets`       | Logged-in user's tickets                                      |
| `/admin`            | Operators only: create stadiums, create matches, list users, list tickets |

## Demo accounts

| Email             | Password   | Role  |
| ----------------- | ---------- | ----- |
| admin@test.com    | adminpass  | ADMIN |
| user@test.com     | userpass   | USER  |

## Auth flow

`AuthContext` stores `{ token, refreshToken, role, email, userId }` in
`localStorage` under `statium_auth`. The userId is decoded from the JWT
payload. The API client (`lib/api.js`) automatically attaches
`Authorization: Bearer <token>` to every request.
