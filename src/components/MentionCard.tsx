'use client'

import { Mention } from '@/lib/types'
import { ExternalLink } from 'lucide-react'

const SOURCE_CONFIG: Record<string, { icon: string; color: string }> = {
  'Twitter/X':    { icon: '𝕏',  color: '#1D9BF0' },
  'Reddit':       { icon: 'R',  color: '#FF4500' },
  'YouTube':      { icon: '▶',  color: '#FF0000' },
  'TikTok':       { icon: '♪',  color: '#69C9D0' },
  'Instagram':    { icon: '◉',  color: '#E1306C' },
  'Facebook':     { icon: 'f',  color: '#1877F2' },
  'Google News':  { icon: 'G',  color: '#4285F4' },
  'App Store':    { icon: '',  color: '#0D96F6' },
  'Play Store':   { icon: '▶',  color: '#01875F' },
  'Product Hunt': { icon: '●',  color: '#DA552F' },
  'Hacker News':  { icon: 'Y',  color: '#FF6600' },
  'LinkedIn':     { icon: 'in', color: '#0A66C2' },
  'Blogs/Medium': { icon: 'M',  color: '#00AB6C' },
  'Reviews':      { icon: '★',  color: '#FFD700' },
  'Web':          { icon: '◈',  color: '#8B5CF6' },
}

const SENTIMENT_CONFIG = {
  positive: { label: 'POSITIVE', classes: 'bg-green-500/10 text-green-400 border-green-500/20' },
  negative: { label: 'NEGATIVE', classes: 'bg-brand/10 text-brand border-brand/20' },
  neutral:  { label: 'NEUTRAL',  classes: 'bg-white/5 text-white/40 border-white/10' },
}

function formatRelativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const s = Math.floor(diff / 1000)
  if (s < 60) return `${s}s ago`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  if (d < 30) return `${d}d ago`
  return new Date(iso).toLocaleDateString()
}

interface Props {
  mention: Mention
}

export default function MentionCard({ mention }: Props) {
  const source = SOURCE_CONFIG[mention.source] ?? { icon: '○', color: '#666666' }
  const sentiment = SENTIMENT_CONFIG[mention.sentiment] ?? SENTIMENT_CONFIG.neutral

  return (
    <div className="bg-black border border-white/6 hover:border-white/12 rounded-lg p-4 transition-all duration-200 animate-fade-in">
      <div className="flex items-center gap-2 mb-3">
        <div
          className="flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-mono font-medium"
          style={{ backgroundColor: `${source.color}18`, color: source.color }}
        >
          <span className="text-[11px]">{source.icon}</span>
          <span>{mention.source}</span>
        </div>

        <span className={`text-[10px] font-mono px-2 py-0.5 rounded border tracking-widest ${sentiment.classes}`}>
          {sentiment.label}
        </span>

        <span className="ml-auto text-white/25 text-xs font-mono">
          {formatRelativeTime(mention.created_at)}
        </span>
      </div>

      <p className="text-white/70 text-sm font-mono leading-relaxed mb-3">
        {mention.snippet ?? '(no excerpt)'}
      </p>

      {mention.url && (
        <a
          href={mention.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-xs font-mono text-white/30 hover:text-brand transition-colors w-fit"
        >
          View original
          <ExternalLink className="w-3 h-3" />
        </a>
      )}
    </div>
  )
}
