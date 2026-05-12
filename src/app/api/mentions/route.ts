import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const source = searchParams.get('source')
  const sentiment = searchParams.get('sentiment')
  const limit = Math.min(parseInt(searchParams.get('limit') ?? '100'), 500)
  const offset = parseInt(searchParams.get('offset') ?? '0')

  try {
    let rows
    let countRow

    if (source && sentiment) {
      ;({ rows } = await sql`
        SELECT * FROM mentions
        WHERE source = ${source} AND sentiment = ${sentiment}
        ORDER BY created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `)
      ;({ rows: [countRow] } = await sql`
        SELECT COUNT(*)::int AS total FROM mentions
        WHERE source = ${source} AND sentiment = ${sentiment}
      `)
    } else if (source) {
      ;({ rows } = await sql`
        SELECT * FROM mentions
        WHERE source = ${source}
        ORDER BY created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `)
      ;({ rows: [countRow] } = await sql`
        SELECT COUNT(*)::int AS total FROM mentions WHERE source = ${source}
      `)
    } else if (sentiment) {
      ;({ rows } = await sql`
        SELECT * FROM mentions
        WHERE sentiment = ${sentiment}
        ORDER BY created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `)
      ;({ rows: [countRow] } = await sql`
        SELECT COUNT(*)::int AS total FROM mentions WHERE sentiment = ${sentiment}
      `)
    } else {
      ;({ rows } = await sql`
        SELECT * FROM mentions
        ORDER BY created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `)
      ;({ rows: [countRow] } = await sql`
        SELECT COUNT(*)::int AS total FROM mentions
      `)
    }

    return NextResponse.json({ mentions: rows, total: countRow?.total ?? 0 })
  } catch (err) {
    console.error('Mentions query error:', err)
    return NextResponse.json({ error: 'Database error' }, { status: 500 })
  }
}
