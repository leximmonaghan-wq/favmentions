import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const [totals, sources, lastScan] = await Promise.all([
      sql`
        SELECT
          COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE sentiment = 'positive')::int AS positive,
          COUNT(*) FILTER (WHERE sentiment = 'negative')::int AS negative,
          COUNT(*) FILTER (WHERE sentiment = 'neutral')::int  AS neutral
        FROM mentions
      `,
      sql`
        SELECT source, COUNT(*)::int AS count
        FROM mentions
        GROUP BY source
        ORDER BY count DESC
      `,
      sql`SELECT MAX(created_at) AS last_scan FROM mentions`,
    ])

    const { total, positive, negative, neutral } = totals.rows[0]
    const by_source: Record<string, number> = {}
    for (const row of sources.rows) {
      by_source[row.source] = row.count
    }

    return NextResponse.json({
      total,
      positive,
      negative,
      neutral,
      last_scan: lastScan.rows[0]?.last_scan ?? null,
      scanning: false,
      by_source,
    })
  } catch (err) {
    console.error('Stats query error:', err)
    return NextResponse.json(
      { total: 0, positive: 0, negative: 0, neutral: 0, last_scan: null, scanning: false, by_source: {} }
    )
  }
}
