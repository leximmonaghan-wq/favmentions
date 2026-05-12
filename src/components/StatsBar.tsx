'use client'

import { StatsData } from '@/lib/types'

function formatTime(date: string | null): string {
  if (!date) return 'Never'
  const diff = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return new Date(date).toLocaleDateString()
}

interface Props {
  stats: StatsData | null
  loading: boolean
}

export default function StatsBar({ stats, loading }: Props) {
  const pct = (n: number) => (stats?.total ? Math.round((n / stats.total) * 100) : 0)

  const topSources = stats
    ? Object.entries(stats.by_source)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 8)
    : []

  return (
    <div className="border-b border-white/5 flex-shrink-0">
      {/* Sentiment tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-white/5">
        <div className="bg-black px-4 py-3">
          <p className="text-white/30 text-[10px] font-mono tracking-widest mb-1">TOTAL MENTIONS</p>
          <p className="font-mono font-semibold text-lg text-white">
            {loading ? '—' : (stats?.total ?? 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-black px-4 py-3">
          <p className="text-white/30 text-[10px] font-mono tracking-widest mb-1">POSITIVE</p>
          <p className="font-mono font-semibold text-lg text-green-400">
            {loading ? '—' : `${pct(stats?.positive ?? 0)}%`}
          </p>
          {!loading && <p className="text-white/25 text-[10px] font-mono mt-0.5">{(stats?.positive ?? 0).toLocaleString()} mentions</p>}
        </div>
        <div className="bg-black px-4 py-3">
          <p className="text-white/30 text-[10px] font-mono tracking-widest mb-1">NEGATIVE</p>
          <p className="font-mono font-semibold text-lg text-brand">
            {loading ? '—' : `${pct(stats?.negative ?? 0)}%`}
          </p>
          {!loading && <p className="text-white/25 text-[10px] font-mono mt-0.5">{(stats?.negative ?? 0).toLocaleString()} mentions</p>}
        </div>
        <div className="bg-black px-4 py-3">
          <p className="text-white/30 text-[10px] font-mono tracking-widest mb-1">LAST SCAN</p>
          <p className="font-mono font-semibold text-lg text-white/70">
            {loading ? '—' : formatTime(stats?.last_scan ?? null)}
          </p>
          {stats?.scanning && (
            <p className="text-brand text-[10px] font-mono mt-0.5 animate-pulse">SCANNING NOW</p>
          )}
        </div>
      </div>

      {/* Source breakdown */}
      {!loading && topSources.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2 bg-black">
          <span className="text-white/20 text-[10px] font-mono tracking-widest">BY SOURCE</span>
          {topSources.map(([src, count]) => (
            <span key={src} className="text-[11px] font-mono text-white/40">
              <span className="text-white/60">{src}</span>
              <span className="text-white/20 ml-1">{count}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
