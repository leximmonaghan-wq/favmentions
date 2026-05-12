export interface Mention {
  id: number
  source: string
  url: string | null
  snippet: string | null
  sentiment: 'positive' | 'neutral' | 'negative'
  created_at: string
}

export interface MentionRaw {
  source: string
  url: string
  snippet: string
  sentiment: 'positive' | 'neutral' | 'negative'
}

export interface StatsData {
  total: number
  positive: number
  negative: number
  neutral: number
  last_scan: string | null
  scanning: boolean
  by_source: Record<string, number>
}
