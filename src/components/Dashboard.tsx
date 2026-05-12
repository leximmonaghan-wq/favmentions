'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Mention, StatsData } from '@/lib/types'
import StatsBar from './StatsBar'
import MentionCard from './MentionCard'
import { Loader2, Radio } from 'lucide-react'

const PAGE_SIZE = 50

const SOURCES = [
  'Twitter/X', 'Reddit', 'YouTube', 'TikTok', 'Instagram', 'Facebook',
  'Google News', 'App Store', 'Play Store', 'Product Hunt', 'Hacker News',
  'LinkedIn', 'Blogs/Medium', 'Reviews', 'Web',
]

export default function Dashboard() {
  const [mentions, setMentions] = useState<Mention[]>([])
  const [total, setTotal] = useState(0)
  const [stats, setStats] = useState<StatsData | null>(null)
  const [source, setSource] = useState('')
  const [sentiment, setSentiment] = useState('')
  const [loading, setLoading] = useState(true)
  const [scanning, setScanning] = useState(false)
  const [scanMessage, setScanMessage] = useState('')
  const pageRef = useRef(0)
  const [hasMore, setHasMore] = useState(false)
  const loaderRef = useRef<HTMLDivElement>(null)

  const sourceRef = useRef(source)
  const sentimentRef = useRef(sentiment)
  sourceRef.current = source
  sentimentRef.current = sentiment

  function buildQuery(offset: number) {
    const p = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String(offset) })
    if (sourceRef.current) p.set('source', sourceRef.current)
    if (sentimentRef.current) p.set('sentiment', sentimentRef.current)
    return p.toString()
  }

  const fetchMentions = useCallback(async (reset = true) => {
    if (reset) {
      setLoading(true)
      pageRef.current = 0
    }
    const offset = pageRef.current * PAGE_SIZE
    try {
      const res = await fetch(`/api/mentions?${buildQuery(offset)}`)
      const data = await res.json()
      if (reset) {
        setMentions(data.mentions ?? [])
      } else {
        setMentions((prev) => [...prev, ...(data.mentions ?? [])])
      }
      pageRef.current += 1
      setTotal(data.total ?? 0)
      setHasMore((data.mentions?.length ?? 0) === PAGE_SIZE)
    } finally {
      if (reset) setLoading(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const fetchStats = useCallback(async () => {
    const res = await fetch('/api/stats')
    const data = await res.json()
    setStats(data)
  }, [])

  useEffect(() => {
    fetchMentions(true)
    fetchStats()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, sentiment])

  useEffect(() => {
    const id = setInterval(fetchStats, 30000)
    return () => clearInterval(id)
  }, [fetchStats])

  useEffect(() => {
    const el = loaderRef.current
    if (!el) return
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          fetchMentions(false)
        }
      },
      { threshold: 0.1 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [hasMore, loading, fetchMentions])

  async function runScan() {
    setScanning(true)
    setScanMessage('')
    try {
      const res = await fetch('/api/scan', { method: 'POST' })
      const data = await res.json()
      if (res.ok) {
        setScanMessage(`Scan complete — ${data.total} new mention${data.total !== 1 ? 's' : ''} found`)
        await Promise.all([fetchMentions(true), fetchStats()])
      } else {
        setScanMessage(`Scan failed: ${data.error}`)
      }
    } catch {
      setScanMessage('Scan failed — check console')
    } finally {
      setScanning(false)
      setTimeout(() => setScanMessage(''), 8000)
    }
  }

  return (
    <div className="flex flex-col h-screen bg-black overflow-hidden">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3 border-b border-white/5 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-brand/15 border border-brand/30 flex items-center justify-center">
            <span className="text-brand text-xs font-bold font-syne">F</span>
          </div>
          <h1 className="font-syne font-bold text-sm text-white tracking-tight">
            MENTION MONITOR
          </h1>
          <span className="text-white/20 text-xs font-mono hidden sm:inline">
            — FAVORITED BRAND INTELLIGENCE
          </span>
        </div>

        <div className="ml-auto flex items-center gap-2">
          {scanMessage && (
            <span
              className={`text-xs font-mono hidden sm:inline ${
                scanMessage.includes('failed') ? 'text-brand' : 'text-green-400'
              }`}
            >
              {scanMessage}
            </span>
          )}

          <button
            onClick={runScan}
            disabled={scanning}
            className="flex items-center gap-2 bg-brand hover:bg-brand-hover disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs font-mono font-medium px-4 py-2 rounded-lg transition-colors"
          >
            {scanning ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                SCANNING…
              </>
            ) : (
              <>
                <Radio className="w-3.5 h-3.5" />
                RUN SCAN
              </>
            )}
          </button>
        </div>
      </header>

      {/* Stats bar */}
      <StatsBar stats={stats} loading={!stats} />

      {/* Filter row */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black">
        <select
          value={source}
          onChange={(e) => setSource(e.target.value)}
          className="bg-black border border-white/10 text-white/70 text-xs font-mono px-3 py-1.5 rounded-lg focus:outline-none focus:border-brand/60 hover:border-white/20 transition-colors appearance-none cursor-pointer"
        >
          <option value="">All Sources</option>
          {SOURCES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          value={sentiment}
          onChange={(e) => setSentiment(e.target.value)}
          className="bg-black border border-white/10 text-white/70 text-xs font-mono px-3 py-1.5 rounded-lg focus:outline-none focus:border-brand/60 hover:border-white/20 transition-colors appearance-none cursor-pointer"
        >
          <option value="">All Sentiments</option>
          <option value="positive">Positive</option>
          <option value="neutral">Neutral</option>
          <option value="negative">Negative</option>
        </select>

        {(source || sentiment) && (
          <button
            onClick={() => { setSource(''); setSentiment('') }}
            className="text-xs font-mono text-white/30 hover:text-white/60 transition-colors px-2"
          >
            × Clear
          </button>
        )}

        <span className="ml-auto text-white/25 text-xs font-mono">
          {total.toLocaleString()} result{total !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Mentions feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {loading ? (
          <div className="space-y-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-24 bg-white/3 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : mentions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <div className="w-12 h-12 rounded-full bg-white/3 flex items-center justify-center mb-4">
              <Radio className="w-5 h-5 text-white/20" />
            </div>
            <p className="text-white/30 text-sm font-mono">No mentions found</p>
            <p className="text-white/15 text-xs font-mono mt-1">
              {source || sentiment ? 'Try adjusting your filters' : 'Run a scan to start collecting mentions'}
            </p>
          </div>
        ) : (
          <>
            {mentions.map((mention) => (
              <MentionCard key={mention.id} mention={mention} />
            ))}
            <div ref={loaderRef} className="h-4 flex items-center justify-center">
              {hasMore && <Loader2 className="w-4 h-4 text-white/20 animate-spin" />}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
