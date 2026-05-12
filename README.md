# Favorited Mention Monitor

Brand mention tracking for [Favorited](https://favorited.tv). Scans 15+ platforms on demand using Claude's web search and stores results in Vercel Postgres.

## Stack

- **Next.js 14** (App Router, TypeScript)
- **Tailwind CSS** — black + #FF4E6A accent, IBM Plex Mono + Syne fonts
- **Vercel Postgres** — mention storage with URL deduplication
- **Anthropic API** — `claude-sonnet-4-20250514` with `web_search_20250305` tool
- **Vercel** — hosting

---

## Setup

### 1. Install

```bash
npm install
```

### 2. Add Vercel Postgres

1. Deploy to Vercel (or open your project at [vercel.com](https://vercel.com))
2. Go to **Storage** → **Create Database** → **Postgres**
3. Connect it to your project — Vercel auto-injects the `POSTGRES_*` env vars

### 3. Run the schema

In the Vercel Postgres query editor (or any connected Postgres client), run [`schema.sql`](./schema.sql):

```sql
CREATE TABLE IF NOT EXISTS mentions (
  id         SERIAL PRIMARY KEY,
  source     TEXT NOT NULL,
  url        TEXT UNIQUE,
  snippet    TEXT,
  sentiment  TEXT CHECK (sentiment IN ('positive', 'neutral', 'negative')) DEFAULT 'neutral',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 4. Set environment variables

The only variable you set manually:

```env
ANTHROPIC_API_KEY=sk-ant-...
```

The `POSTGRES_*` vars are injected automatically by Vercel. For local dev:

```bash
vercel env pull .env.local
```

Then add `ANTHROPIC_API_KEY` to `.env.local`.

### 5. Run locally

```bash
npm run dev
```

---

## Deploy

1. Push to GitHub
2. Import at [vercel.com/new](https://vercel.com/new)
3. Add `ANTHROPIC_API_KEY` in project env vars
4. Connect Vercel Postgres storage
5. Deploy

> The scan route uses `maxDuration: 300` (5 min). This requires **Vercel Pro**. On Hobby the function times out at 60s — reduce `batchSize` in `scanner.ts` or scan fewer sources per call.

---

## How It Works

`/api/scan` (POST) launches 15 Claude API calls in batches of 4, each targeting a platform:

Twitter/X · Reddit · YouTube · TikTok · Instagram · Facebook · Google News · App Store · Play Store · Product Hunt · Hacker News · LinkedIn · Blogs/Medium · Reviews · Web

Each call uses the `web_search_20250305` tool and returns:
```json
{"source": "Reddit", "url": "https://...", "snippet": "...", "sentiment": "positive"}
```

Results are upserted into Postgres — same URL is never stored twice.

---

## File Structure

```
src/
├── app/
│   ├── api/
│   │   ├── scan/route.ts       POST — run scan
│   │   ├── mentions/route.ts   GET — list mentions (filter by source/sentiment)
│   │   └── stats/route.ts      GET — totals + source breakdown
│   └── page.tsx
├── components/
│   ├── Dashboard.tsx
│   ├── MentionCard.tsx
│   └── StatsBar.tsx
└── lib/
    ├── db.ts          Vercel Postgres client
    ├── scanner.ts     Anthropic scan logic
    └── types.ts       TypeScript types
```

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | ✅ | [console.anthropic.com](https://console.anthropic.com/settings/keys) |
| `POSTGRES_URL` | auto | Injected by Vercel Postgres integration |
