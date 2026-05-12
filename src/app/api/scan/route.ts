import { NextResponse } from 'next/server'
import { runScan } from '@/lib/scanner'

export const maxDuration = 300

export async function POST() {
  try {
    const { total } = await runScan()
    return NextResponse.json({ ok: true, total })
  } catch (err) {
    console.error('Scan failed:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Scan failed' },
      { status: 500 }
    )
  }
}
