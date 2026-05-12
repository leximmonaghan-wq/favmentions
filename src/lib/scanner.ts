import Anthropic from '@anthropic-ai/sdk'
import { sql } from './db'
import { MentionRaw } from './types'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! })

interface ScanSource {
  id: string
  name: string
  searchTerms: string[]
}

const SCAN_SOURCES: ScanSource[] = [
  {
    id: 'twitter',
    name: 'Twitter/X',
    searchTerms: [
      '"Favorited app" site:twitter.com OR site:x.com',
      '"getfavorited" site:x.com',
      '"favorited.tv" site:x.com',
      '"Favorited live" site:twitter.com',
    ],
  },
  {
    id: 'reddit',
    name: 'Reddit',
    searchTerms: [
      '"Favorited app" site:reddit.com',
      '"getfavorited" site:reddit.com',
      '"favorited.tv" site:reddit.com',
      'Favorited live streaming site:reddit.com',
    ],
  },
  {
    id: 'youtube',
    name: 'YouTube',
    searchTerms: [
      '"Favorited app" site:youtube.com',
      '"Favorited live streaming" site:youtube.com',
      '"getfavorited" site:youtube.com',
    ],
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    searchTerms: [
      '"Favorited app" site:tiktok.com',
      '"getfavorited" tiktok',
      'favorited.tv tiktok',
    ],
  },
  {
    id: 'instagram',
    name: 'Instagram',
    searchTerms: [
      '"Favorited app" site:instagram.com',
      '"getfavorited" site:instagram.com',
      'favorited live streaming instagram',
    ],
  },
  {
    id: 'facebook',
    name: 'Facebook',
    searchTerms: [
      '"Favorited app" site:facebook.com',
      '"getfavorited" site:facebook.com',
      '"favorited.tv" site:facebook.com',
    ],
  },
  {
    id: 'google_news',
    name: 'Google News',
    searchTerms: [
      '"Favorited" live streaming app news',
      '"getfavorited" app news',
      '"favorited.tv" press coverage',
    ],
  },
  {
    id: 'app_store',
    name: 'App Store',
    searchTerms: [
      '"Favorited" app site:apps.apple.com',
      'Favorited live streaming app store review',
      '"getfavorited" apple',
    ],
  },
  {
    id: 'play_store',
    name: 'Play Store',
    searchTerms: [
      '"Favorited" app site:play.google.com',
      'Favorited live streaming google play review',
    ],
  },
  {
    id: 'product_hunt',
    name: 'Product Hunt',
    searchTerms: [
      '"Favorited" site:producthunt.com',
      '"getfavorited" producthunt',
      'Favorited live streaming producthunt',
    ],
  },
  {
    id: 'hacker_news',
    name: 'Hacker News',
    searchTerms: [
      '"Favorited" site:news.ycombinator.com',
      '"getfavorited" hacker news',
      'favorited.tv ycombinator',
    ],
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    searchTerms: [
      '"Favorited app" site:linkedin.com',
      '"getfavorited" site:linkedin.com',
      'Favorited live streaming linkedin',
    ],
  },
  {
    id: 'blogs',
    name: 'Blogs/Medium',
    searchTerms: [
      '"Favorited app" site:medium.com',
      '"getfavorited" site:substack.com',
      'Favorited live streaming app review blog',
      '"favorited.tv" site:medium.com',
    ],
  },
  {
    id: 'reviews',
    name: 'Reviews',
    searchTerms: [
      '"Favorited" site:trustpilot.com',
      '"Favorited" site:g2.com',
      '"Favorited" site:capterra.com',
      '"getfavorited" review site:quora.com',
    ],
  },
  {
    id: 'web',
    name: 'Web',
    searchTerms: [
      '"Favorited" live streaming app -site:favorited.tv',
      '"favorited.tv" -site:favorited.tv',
      '"getfavorited" -site:favorited.tv',
      '"Favorited app" review',
    ],
  },
]

function extractJSON(text: string): { mentions: MentionRaw[] } | null {
  try {
    const parsed = JSON.parse(text.trim())
    if (parsed && Array.isArray(parsed.mentions)) return parsed
  } catch {}

  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/)
  if (fenced) {
    try {
      const parsed = JSON.parse(fenced[1].trim())
      if (parsed && Array.isArray(parsed.mentions)) return parsed
    } catch {}
  }

  const obj = text.match(/\{[\s\S]*?"mentions"\s*:\s*\[[\s\S]*?\]\s*\}/)
  if (obj) {
    try {
      const parsed = JSON.parse(obj[0])
      if (parsed && Array.isArray(parsed.mentions)) return parsed
    } catch {}
  }

  return null
}

async function scanSource(source: ScanSource): Promise<MentionRaw[]> {
  const prompt = `You are a brand monitoring researcher. Search for public mentions of "Favorited" — a live streaming app.
Brand details: website favorited.tv, social handle @getfavorited.

Search specifically on ${source.name} using these queries:
${source.searchTerms.map((q) => `  • ${q}`).join('\n')}

Run multiple searches and compile ALL mentions you find. For each mention extract:
- url: the direct link (must be a real URL)
- snippet: 1–3 sentence excerpt that mentions Favorited
- sentiment: "positive", "neutral", or "negative" based on tone toward the app

Respond with ONLY valid JSON — no markdown, no explanation:
{"mentions":[{"source":"${source.name}","url":"https://...","snippet":"...","sentiment":"positive"}]}

If no results found: {"mentions":[]}

Only include genuinely found results. Do not fabricate.`

  const messages: Anthropic.MessageParam[] = [{ role: 'user', content: prompt }]

  for (let i = 0; i < 10; i++) {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      tools: [{ type: 'web_search_20250305', name: 'web_search' }] as any,
      messages,
    })

    if (response.stop_reason === 'end_turn') {
      const text = response.content
        .filter((b) => b.type === 'text')
        .map((b) => (b as Anthropic.TextBlock).text)
        .join('')

      const parsed = extractJSON(text)
      return parsed?.mentions ?? []
    }

    if (response.stop_reason === 'tool_use') {
      messages.push({ role: 'assistant', content: response.content })

      const toolResults: Anthropic.ToolResultBlockParam[] = response.content
        .filter((b) => b.type === 'tool_use')
        .map((b) => ({
          type: 'tool_result' as const,
          tool_use_id: (b as Anthropic.ToolUseBlock).id,
          content: '',
        }))

      if (toolResults.length > 0) {
        messages.push({ role: 'user', content: toolResults })
      }
      continue
    }

    break
  }

  return []
}

async function upsertMentions(mentions: MentionRaw[]): Promise<number> {
  const valid = mentions.filter((m) => m.url && m.url.startsWith('http'))
  if (valid.length === 0) return 0

  let inserted = 0
  for (const m of valid) {
    try {
      const result = await sql`
        INSERT INTO mentions (source, url, snippet, sentiment)
        VALUES (${m.source}, ${m.url}, ${m.snippet}, ${m.sentiment})
        ON CONFLICT (url) DO NOTHING
      `
      inserted += result.rowCount ?? 0
    } catch (err) {
      console.error('Insert error:', err)
    }
  }
  return inserted
}

export async function runScan(): Promise<{ total: number }> {
  let totalInserted = 0

  const batchSize = 4
  for (let i = 0; i < SCAN_SOURCES.length; i += batchSize) {
    const batch = SCAN_SOURCES.slice(i, i + batchSize)

    const results = await Promise.allSettled(
      batch.map((source) =>
        Promise.race([
          scanSource(source),
          new Promise<MentionRaw[]>((_, reject) =>
            setTimeout(() => reject(new Error('Source timeout')), 55000)
          ),
        ])
      )
    )

    const allMentions: MentionRaw[] = []
    for (const result of results) {
      if (result.status === 'fulfilled') {
        allMentions.push(...result.value)
      } else {
        console.warn('Source scan failed:', result.reason)
      }
    }

    const inserted = await upsertMentions(allMentions)
    totalInserted += inserted
  }

  return { total: totalInserted }
}
