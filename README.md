# Matinee

Films and series to browse, keep, rate and pick up where you left off.

**Live:** https://matinee-phi.vercel.app

## What it does

- The Frontend Mentor design, matched at three sizes, in English and Arabic
- Search as you type, in either language, with the search in the address
- Bookmarks that answer at once, and recommendations that follow what you keep and rate
- A player: subtitles, seeking, keyboard, full screen, the next episode, and your place saved as you watch
- No account needed: a visitor becomes a guest, and keeps everything if they sign up later

## How it is built

- Next.js 16 (App Router): pages are Server Components, changes are server actions, and forms work before the scripts arrive
- Supabase for accounts and data, reached only from the server. The key in `.env.production` is the project's public one, made to be seen: Row Level Security is what protects the data.
- Tailwind CSS 4, Radix UI, Zod
- English and Arabic, light and dark, each language with its own addresses
- What somebody keeps, rates and watches can be read by them alone; `scores()` gives averages without names
- The design’s files are not in this repository, and some of its photos were swapped for others from Unsplash

## Run it

```bash
pnpm install
cp .env.example .env.local   # your Supabase project's URL and publishable key
pnpm dev
```

Run `supabase/migrations` on the project, add the `matinee` schema under **Settings → Data API → Exposed schemas**, and turn on **Authentication → Sign In / Up → Allow anonymous sign-ins**.

`pnpm check` runs the formatting, lint, type and test checks.
