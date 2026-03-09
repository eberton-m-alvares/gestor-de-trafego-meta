import { useState, useEffect, useCallback } from 'react'
import { InsightRow, MetricAction, AdCreative } from '../types'
import AdDetailPanel from './AdDetailPanel'

const DATE_PRESETS = [
  { label: 'Hoje', value: 'today' },
  { label: 'Ontem', value: 'yesterday' },
  { label: 'Últimos 3d', value: 'last_3d' },
  { label: 'Últimos 7d', value: 'last_7d' },
  { label: 'Últimos 14d', value: 'last_14d' },
  { label: 'Últimos 28d', value: 'last_28d' },
  { label: 'Últimos 30d', value: 'last_30d' },
  { label: 'Últimos 90d', value: 'last_90d' },
  { label: 'Este mês', value: 'this_month' },
  { label: 'Mês passado', value: 'last_month' },
]

const LEVELS = [
  { label: 'Campanhas', value: 'campaign' },
  { label: 'Ad Sets', value: 'adset' },
  { label: 'Anúncios', value: 'ad' },
]

const BREAKDOWNS = [
  { label: 'Nenhum', value: '' },
  { label: 'Idade', value: 'age' },
  { label: 'Gênero', value: 'gender' },
  { label: 'Plataforma', value: 'publisher_platform' },
  { label: 'Dispositivo', value: 'device_platform' },
  { label: 'País', value: 'country' },
  { label: 'Região', value: 'region' },
  { label: 'Idade + Gênero', value: 'age,gender' },
]

const PURCHASE_TYPES = ['purchase', 'omni_purchase', 'offsite_conversion.fb_pixel_purchase']
const LEAD_TYPES = ['lead', 'onsite_conversion.lead_grouped', 'offsite_conversion.fb_pixel_lead']
const ADD_CART_TYPES = ['add_to_cart', 'omni_add_to_cart', 'offsite_conversion.fb_pixel_add_to_cart']
const CHECKOUT_TYPES = ['initiate_checkout', 'omni_initiated_checkout', 'offsite_conversion.fb_pixel_initiate_checkout']
const REGISTER_TYPES = ['complete_registration', 'omni_complete_registration', 'offsite_conversion.fb_pixel_complete_registration']
const VIEW_CONTENT_TYPES = ['view_content', 'omni_view_content', 'offsite_conversion.fb_pixel_view_content']
const VIDEO_VIEW_TYPES = ['video_view', 'post_video_view']

function sumActions(actions: MetricAction[] | undefined, types: string[]): number {
  if (!actions) return 0
  return actions.filter(a => types.includes(a.action_type)).reduce((s, a) => s + parseFloat(a.value || '0'), 0)
}

function firstAction(list: MetricAction[] | undefined, types: string[]): number {
  if (!list) return 0
  const found = list.find(a => types.includes(a.action_type))
  return found ? parseFloat(found.value || '0') : 0
}

function videoAction(list: MetricAction[] | undefined): number {
  if (!list) return 0
  const found = list.find(a => ['video_view', 'post_video_view'].includes(a.action_type))
  return found ? parseFloat(found.value || '0') : 0
}

const n = (v: string | undefined) => parseFloat(v || '0') || 0

function fmtBRL(v: number): string {
  if (!v) return '-'
  return `R$${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}
function fmtNum(v: number): string {
  if (!v) return '-'
  return v.toLocaleString('pt-BR')
}
function fmtPct(v: number): string {
  if (!v) return '-'
  return `${v.toFixed(2)}%`
}
function fmtX(v: number): string {
  if (!v) return '-'
  return `${v.toFixed(2)}x`
}
function fmtSec(v: number): string {
  if (!v) return '-'
  return `${v.toFixed(0)}s`
}

function rankColor(rank: string | undefined) {
  if (!rank) return 'text-slate-600'
  const r = rank.toLowerCase()
  if (r.includes('above_average') || r === 'good') return 'text-emerald-400'
  if (r.includes('average')) return 'text-yellow-400'
  if (r.includes('below_average')) return 'text-red-400'
  return 'text-slate-400'
}

function rankLabel(rank: string | undefined) {
  if (!rank) return '-'
  return rank.replace(/_/g, ' ').replace('above average', '▲ acima').replace('average', '~ médio').replace('below average', '▼ abaixo')
}

function entityName(row: InsightRow, level: string) {
  if (level === 'campaign') return row.campaign_name
  if (level === 'adset') return row.adset_name
  return row.ad_name
}

interface KpiCardProps {
  label: string
  value: string
  sub?: string
  highlight?: boolean
}

function KpiCard({ label, value, sub, highlight }: KpiCardProps) {
  return (
    <div className={`rounded-xl p-4 border ${highlight ? 'bg-indigo-900/20 border-indigo-700/40' : 'bg-slate-800/60 border-slate-700/50'}`}>
      <p className="text-slate-500 text-xs font-medium mb-1">{label}</p>
      <p className={`text-xl font-bold tabular-nums ${highlight ? 'text-indigo-300' : 'text-slate-100'}`}>{value}</p>
      {sub && <p className="text-slate-600 text-xs mt-0.5">{sub}</p>}
    </div>
  )
}

type SortDir = 'asc' | 'desc'

interface Props {
  accountId: string
}

export default function Metrics({ accountId }: Props) {
  const [datePreset, setDatePreset] = useState('last_7d')
  const [level, setLevel] = useState('campaign')
  const [breakdown, setBreakdown] = useState('')
  const [rows, setRows] = useState<InsightRow[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [sortCol, setSortCol] = useState('spend')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [creatives, setCreatives] = useState<Record<string, AdCreative>>({})
  const [selectedRow, setSelectedRow] = useState<InsightRow | null>(null)
  const [fullAnalysis, setFullAnalysis] = useState('')
  const [isAnalyzingAll, setIsAnalyzingAll] = useState(false)
  const [showAnalysis, setShowAnalysis] = useState(false)

  const load = useCallback(async () => {
    if (!accountId) return
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams({ date_preset: datePreset, level, breakdown, account_id: accountId })
      const res = await fetch(`/api/metrics?${params}`)
      const data = await res.json()
      if (!res.ok || data.error) {
        const msg = data.error
          ? (typeof data.error === 'string' ? data.error : data.error?.message || JSON.stringify(data.error))
          : (data.detail || `Erro ${res.status}`)
        setError(msg)
        return
      }
      setRows(data.data ?? [])
      setLastUpdated(new Date())
    } catch {
      setError('Erro de conexão com o servidor.')
    } finally {
      setLoading(false)
    }
  }, [datePreset, level, breakdown, accountId])

  useEffect(() => { load() }, [load])

  // Fetch creatives when viewing ad level
  useEffect(() => {
    if (level !== 'ad' || !accountId) { setCreatives({}); return }
    fetch(`/api/ads/creatives?account_id=${accountId}`)
      .then(r => r.json())
      .then(data => {
        const map: Record<string, AdCreative> = {}
        for (const ad of (data.data ?? [])) {
          if (ad.id && ad.creative) map[ad.id] = ad.creative
        }
        setCreatives(map)
      })
      .catch(() => {})
  }, [level, accountId])

  const analyzeAll = useCallback(async () => {
    setIsAnalyzingAll(true)
    setShowAnalysis(true)
    setFullAnalysis('')
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rows, level, date_preset: datePreset }),
      })
      const data = await res.json()
      setFullAnalysis(data.analysis ?? `Erro: ${data.error}`)
    } finally {
      setIsAnalyzingAll(false)
    }
  }, [rows, level, datePreset])

  // Aggregate KPIs
  const totalSpend = rows.reduce((s, r) => s + n(r.spend), 0)
  const totalImpressions = rows.reduce((s, r) => s + n(r.impressions), 0)
  const totalReach = rows.reduce((s, r) => s + n(r.reach), 0)
  const totalClicks = rows.reduce((s, r) => s + n(r.clicks), 0)
  const totalPurchases = rows.reduce((s, r) => s + sumActions(r.actions, PURCHASE_TYPES), 0)
  const totalPurchaseValue = rows.reduce((s, r) => s + sumActions(r.action_values, PURCHASE_TYPES), 0)
  const totalLeads = rows.reduce((s, r) => s + sumActions(r.actions, LEAD_TYPES), 0)
  const totalVideoViews = rows.reduce((s, r) => s + videoAction(r.video_play_actions), 0)
  const totalOutClicks = rows.reduce((s, r) => s + sumActions(r.outbound_clicks, ['outbound_click']), 0)
  const totalAddCart = rows.reduce((s, r) => s + sumActions(r.actions, ADD_CART_TYPES), 0)
  const totalCheckout = rows.reduce((s, r) => s + sumActions(r.actions, CHECKOUT_TYPES), 0)

  const ctr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0
  const cpm = totalImpressions > 0 ? (totalSpend / totalImpressions) * 1000 : 0
  const cpc = totalClicks > 0 ? totalSpend / totalClicks : 0
  const roas = totalSpend > 0 && totalPurchaseValue > 0 ? totalPurchaseValue / totalSpend : 0
  const cpa = totalPurchases > 0 ? totalSpend / totalPurchases : 0
  const cpl = totalLeads > 0 ? totalSpend / totalLeads : 0
  const freq = totalReach > 0 ? totalImpressions / totalReach : 0

  // Sorting
  function getColValue(row: InsightRow, col: string): number {
    switch (col) {
      case 'spend': return n(row.spend)
      case 'impressions': return n(row.impressions)
      case 'reach': return n(row.reach)
      case 'frequency': return n(row.frequency)
      case 'clicks': return n(row.clicks)
      case 'ctr': return n(row.ctr)
      case 'cpm': return n(row.cpm)
      case 'cpc': return n(row.cpc)
      case 'roas': return firstAction(row.purchase_roas, ['omni_purchase', 'website_purchase_roas'])
      case 'purchases': return sumActions(row.actions, PURCHASE_TYPES)
      case 'purchase_value': return sumActions(row.action_values, PURCHASE_TYPES)
      case 'leads': return sumActions(row.actions, LEAD_TYPES)
      case 'add_cart': return sumActions(row.actions, ADD_CART_TYPES)
      case 'checkout': return sumActions(row.actions, CHECKOUT_TYPES)
      case 'video_views': return videoAction(row.video_play_actions)
      case 'out_clicks': return sumActions(row.outbound_clicks, ['outbound_click'])
      case 'inline_clicks': return n(row.inline_link_clicks)
      case 'view_content': return sumActions(row.actions, VIEW_CONTENT_TYPES)
      case 'register': return sumActions(row.actions, REGISTER_TYPES)
      default: return 0
    }
  }

  const sorted = [...rows].sort((a, b) => {
    const av = getColValue(a, sortCol)
    const bv = getColValue(b, sortCol)
    return sortDir === 'desc' ? bv - av : av - bv
  })

  function toggleSort(col: string) {
    if (sortCol === col) setSortDir(d => d === 'desc' ? 'asc' : 'desc')
    else { setSortCol(col); setSortDir('desc') }
  }

  function SortBtn({ col, children }: { col: string; children: React.ReactNode }) {
    const active = sortCol === col
    return (
      <button onClick={() => toggleSort(col)} className={`flex items-center gap-1 whitespace-nowrap ${active ? 'text-indigo-400' : 'text-slate-400 hover:text-slate-200'} transition-colors`}>
        {children}
        <span className="text-[10px]">{active ? (sortDir === 'desc' ? '▼' : '▲') : '⇅'}</span>
      </button>
    )
  }

  const hasVideos = rows.some(r => videoAction(r.video_play_actions) > 0)
  const hasPurchases = rows.some(r => sumActions(r.actions, PURCHASE_TYPES) > 0)
  const hasLeads = rows.some(r => sumActions(r.actions, LEAD_TYPES) > 0)
  const hasQuality = rows.some(r => r.quality_ranking)

  return (
    <>
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-6 py-3 border-b border-slate-700 bg-slate-800/40 flex-shrink-0 flex-wrap">
        <div className="flex items-center gap-2">
          <label className="text-slate-500 text-xs">Período</label>
          <select
            value={datePreset}
            onChange={e => setDatePreset(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-slate-100 outline-none focus:border-indigo-500 cursor-pointer"
          >
            {DATE_PRESETS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-slate-500 text-xs">Nível</label>
          <select
            value={level}
            onChange={e => setLevel(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-slate-100 outline-none focus:border-indigo-500 cursor-pointer"
          >
            {LEVELS.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-slate-500 text-xs">Breakdown</label>
          <select
            value={breakdown}
            onChange={e => setBreakdown(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-slate-100 outline-none focus:border-indigo-500 cursor-pointer"
          >
            {BREAKDOWNS.map(b => <option key={b.value} value={b.value}>{b.label}</option>)}
          </select>
        </div>
        {rows.length > 0 && (
          <button
            onClick={analyzeAll}
            disabled={isAnalyzingAll}
            className="flex items-center gap-2 bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-700/50 text-indigo-300 text-sm px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
          >
            {isAnalyzingAll
              ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin"><polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" /></svg>
              : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" /></svg>
            }
            {isAnalyzingAll ? 'Analisando...' : 'Análise com IA'}
          </button>
        )}
        <button
          onClick={load}
          disabled={loading}
          className="ml-auto flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-sm px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={loading ? 'animate-spin' : ''}>
            <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
          {loading ? 'Carregando...' : 'Atualizar'}
        </button>
        {lastUpdated && (
          <span className="text-slate-600 text-xs">
            {lastUpdated.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        )}
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">

        {error && (
          <div className="bg-red-900/30 border border-red-800/50 rounded-xl px-4 py-3 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* KPI Cards */}
        {rows.length > 0 && (
          <>
            <div>
              <h2 className="text-slate-500 text-xs uppercase tracking-wider font-medium mb-3">Visão Geral</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
                <KpiCard label="Gasto Total" value={fmtBRL(totalSpend)} highlight />
                <KpiCard label="Impressões" value={fmtNum(totalImpressions)} />
                <KpiCard label="Alcance" value={fmtNum(totalReach)} />
                <KpiCard label="Frequência" value={freq > 0 ? freq.toFixed(2) : '-'} sub="média" />
                <KpiCard label="Cliques" value={fmtNum(totalClicks)} />
                <KpiCard label="CTR" value={fmtPct(ctr)} />
                <KpiCard label="CPM" value={fmtBRL(cpm)} sub="por mil imp." />
                <KpiCard label="CPC" value={fmtBRL(cpc)} sub="por clique" />
                {roas > 0 && <KpiCard label="ROAS" value={fmtX(roas)} highlight />}
                {totalPurchases > 0 && <KpiCard label="Compras" value={fmtNum(totalPurchases)} />}
                {totalPurchaseValue > 0 && <KpiCard label="Valor Conv." value={fmtBRL(totalPurchaseValue)} />}
                {cpa > 0 && <KpiCard label="CPA" value={fmtBRL(cpa)} sub="por compra" />}
                {totalLeads > 0 && <KpiCard label="Leads" value={fmtNum(totalLeads)} />}
                {cpl > 0 && <KpiCard label="CPL" value={fmtBRL(cpl)} sub="por lead" />}
                {totalVideoViews > 0 && <KpiCard label="Visualiz. Vídeo" value={fmtNum(totalVideoViews)} />}
                {totalOutClicks > 0 && <KpiCard label="Cliques Out." value={fmtNum(totalOutClicks)} />}
                {totalAddCart > 0 && <KpiCard label="Add ao Carrinho" value={fmtNum(totalAddCart)} />}
                {totalCheckout > 0 && <KpiCard label="Checkouts" value={fmtNum(totalCheckout)} />}
              </div>
            </div>

            {/* Table */}
            <div>
              <h2 className="text-slate-500 text-xs uppercase tracking-wider font-medium mb-3">
                Detalhamento por {LEVELS.find(l => l.value === level)?.label}
                {breakdown && ` · ${BREAKDOWNS.find(b => b.value === breakdown)?.label}`}
                <span className="ml-2 text-slate-600 normal-case tracking-normal font-normal">({rows.length} linhas)</span>
              </h2>

              <div className="overflow-x-auto rounded-xl border border-slate-700">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-slate-800/80 text-xs">
                      <th className="sticky left-0 bg-slate-800 text-left px-4 py-3 font-medium text-slate-400 border-b border-slate-700 border-r border-slate-700/50 min-w-[200px] z-10">
                        Nome
                      </th>
                      {breakdown && (
                        <th className="text-left px-3 py-3 font-medium text-slate-400 border-b border-slate-700 whitespace-nowrap">
                          {BREAKDOWNS.find(b => b.value === breakdown)?.label}
                        </th>
                      )}
                      <th className="text-right px-3 py-3 font-medium border-b border-slate-700">
                        <SortBtn col="spend">Gasto</SortBtn>
                      </th>
                      <th className="text-right px-3 py-3 font-medium border-b border-slate-700">
                        <SortBtn col="impressions">Impressões</SortBtn>
                      </th>
                      <th className="text-right px-3 py-3 font-medium border-b border-slate-700">
                        <SortBtn col="reach">Alcance</SortBtn>
                      </th>
                      <th className="text-right px-3 py-3 font-medium border-b border-slate-700">
                        <SortBtn col="frequency">Freq.</SortBtn>
                      </th>
                      <th className="text-right px-3 py-3 font-medium border-b border-slate-700">
                        <SortBtn col="clicks">Cliques</SortBtn>
                      </th>
                      <th className="text-right px-3 py-3 font-medium border-b border-slate-700">
                        <SortBtn col="inline_clicks">Link Clicks</SortBtn>
                      </th>
                      <th className="text-right px-3 py-3 font-medium border-b border-slate-700">
                        <SortBtn col="out_clicks">Out. Clicks</SortBtn>
                      </th>
                      <th className="text-right px-3 py-3 font-medium border-b border-slate-700">
                        <SortBtn col="ctr">CTR</SortBtn>
                      </th>
                      <th className="text-right px-3 py-3 font-medium border-b border-slate-700">
                        <SortBtn col="cpm">CPM</SortBtn>
                      </th>
                      <th className="text-right px-3 py-3 font-medium border-b border-slate-700">
                        <SortBtn col="cpc">CPC</SortBtn>
                      </th>
                      {hasPurchases && <>
                        <th className="text-right px-3 py-3 font-medium border-b border-slate-700">
                          <SortBtn col="roas">ROAS</SortBtn>
                        </th>
                        <th className="text-right px-3 py-3 font-medium border-b border-slate-700">
                          <SortBtn col="purchases">Compras</SortBtn>
                        </th>
                        <th className="text-right px-3 py-3 font-medium border-b border-slate-700">
                          <SortBtn col="purchase_value">Valor Conv.</SortBtn>
                        </th>
                        <th className="text-right px-3 py-3 font-medium border-b border-slate-700">CPA</th>
                      </>}
                      {hasLeads && <>
                        <th className="text-right px-3 py-3 font-medium border-b border-slate-700">
                          <SortBtn col="leads">Leads</SortBtn>
                        </th>
                        <th className="text-right px-3 py-3 font-medium border-b border-slate-700">CPL</th>
                      </>}
                      <th className="text-right px-3 py-3 font-medium border-b border-slate-700">
                        <SortBtn col="view_content">Ver Conteúdo</SortBtn>
                      </th>
                      <th className="text-right px-3 py-3 font-medium border-b border-slate-700">
                        <SortBtn col="add_cart">Carrinho</SortBtn>
                      </th>
                      <th className="text-right px-3 py-3 font-medium border-b border-slate-700">
                        <SortBtn col="checkout">Checkout</SortBtn>
                      </th>
                      <th className="text-right px-3 py-3 font-medium border-b border-slate-700">
                        <SortBtn col="register">Cadastro</SortBtn>
                      </th>
                      {hasVideos && <>
                        <th className="text-right px-3 py-3 font-medium border-b border-slate-700">
                          <SortBtn col="video_views">Viz. Vídeo</SortBtn>
                        </th>
                        <th className="text-right px-3 py-3 font-medium border-b border-slate-700">25%</th>
                        <th className="text-right px-3 py-3 font-medium border-b border-slate-700">50%</th>
                        <th className="text-right px-3 py-3 font-medium border-b border-slate-700">75%</th>
                        <th className="text-right px-3 py-3 font-medium border-b border-slate-700">100%</th>
                        <th className="text-right px-3 py-3 font-medium border-b border-slate-700">T. Médio</th>
                      </>}
                      {hasQuality && <>
                        <th className="text-center px-3 py-3 font-medium border-b border-slate-700 whitespace-nowrap">Qualidade</th>
                        <th className="text-center px-3 py-3 font-medium border-b border-slate-700 whitespace-nowrap">Engajamento</th>
                        <th className="text-center px-3 py-3 font-medium border-b border-slate-700 whitespace-nowrap">Conversão</th>
                      </>}
                      <th className="text-right px-3 py-3 font-medium border-b border-slate-700 whitespace-nowrap text-slate-500">Período</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sorted.map((row, i) => {
                      const creative = level === 'ad' ? creatives[row.ad_id ?? ''] : undefined
                      const rowSpend = n(row.spend)
                      const rowImpr = n(row.impressions)
                      const rowClicks = n(row.clicks)
                      const rowPurchases = sumActions(row.actions, PURCHASE_TYPES)
                      const rowPurchaseValue = sumActions(row.action_values, PURCHASE_TYPES)
                      const rowLeads = sumActions(row.actions, LEAD_TYPES)
                      const rowRoas = firstAction(row.purchase_roas, ['omni_purchase', 'website_purchase_roas', 'offsite_conversion.fb_pixel_purchase'])
                      const rowOutClicks = sumActions(row.outbound_clicks, ['outbound_click'])
                      const rowAddCart = sumActions(row.actions, ADD_CART_TYPES)
                      const rowCheckout = sumActions(row.actions, CHECKOUT_TYPES)
                      const rowRegister = sumActions(row.actions, REGISTER_TYPES)
                      const rowViewContent = sumActions(row.actions, VIEW_CONTENT_TYPES)
                      const rowVideoViews = videoAction(row.video_play_actions)
                      const rowV25 = videoAction(row.video_p25_watched_actions)
                      const rowV50 = videoAction(row.video_p50_watched_actions)
                      const rowV75 = videoAction(row.video_p75_watched_actions)
                      const rowV100 = videoAction(row.video_p100_watched_actions)
                      const rowAvgTime = videoAction(row.video_avg_time_watched_actions)
                      const rowCpa = rowPurchases > 0 ? rowSpend / rowPurchases : 0
                      const rowCpl = rowLeads > 0 ? rowSpend / rowLeads : 0
                      const breakdownVal = (row as Record<string, unknown>)[breakdown.split(',')[0]] as string | undefined

                      return (
                        <tr key={i} className="border-b border-slate-800 hover:bg-slate-800/40 transition-colors group cursor-pointer" onClick={() => setSelectedRow(row)}>
                          <td className="sticky left-0 bg-slate-900 group-hover:bg-slate-800/40 px-4 py-2.5 border-r border-slate-700/30 z-10">
                            <div className="flex items-center gap-2">
                              {creative?.thumbnail_url && (
                                <img
                                  src={creative.thumbnail_url}
                                  alt=""
                                  className="w-8 h-8 rounded object-cover flex-shrink-0 border border-slate-700/50"
                                  onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
                                />
                              )}
                              <span className="text-slate-200 font-medium text-xs leading-tight">
                                {entityName(row, level) || '—'}
                              </span>
                            </div>
                          </td>
                          {breakdown && (
                            <td className="px-3 py-2.5 text-slate-400 text-xs whitespace-nowrap">
                              {breakdownVal ?? '—'}
                            </td>
                          )}
                          <td className="px-3 py-2.5 text-right text-slate-200 font-medium tabular-nums text-xs">{fmtBRL(rowSpend)}</td>
                          <td className="px-3 py-2.5 text-right text-slate-300 tabular-nums text-xs">{fmtNum(rowImpr)}</td>
                          <td className="px-3 py-2.5 text-right text-slate-300 tabular-nums text-xs">{fmtNum(n(row.reach))}</td>
                          <td className="px-3 py-2.5 text-right text-slate-400 tabular-nums text-xs">{n(row.frequency) ? n(row.frequency).toFixed(2) : '-'}</td>
                          <td className="px-3 py-2.5 text-right text-slate-300 tabular-nums text-xs">{fmtNum(rowClicks)}</td>
                          <td className="px-3 py-2.5 text-right text-slate-400 tabular-nums text-xs">{fmtNum(n(row.inline_link_clicks))}</td>
                          <td className="px-3 py-2.5 text-right text-slate-400 tabular-nums text-xs">{fmtNum(rowOutClicks)}</td>
                          <td className="px-3 py-2.5 text-right text-slate-400 tabular-nums text-xs">{n(row.ctr) ? `${n(row.ctr).toFixed(2)}%` : '-'}</td>
                          <td className="px-3 py-2.5 text-right text-slate-400 tabular-nums text-xs">{fmtBRL(n(row.cpm))}</td>
                          <td className="px-3 py-2.5 text-right text-slate-400 tabular-nums text-xs">{fmtBRL(n(row.cpc))}</td>
                          {hasPurchases && <>
                            <td className="px-3 py-2.5 text-right tabular-nums text-xs">
                              <span className={rowRoas >= 3 ? 'text-emerald-400 font-medium' : rowRoas >= 1 ? 'text-yellow-400' : 'text-slate-400'}>
                                {fmtX(rowRoas)}
                              </span>
                            </td>
                            <td className="px-3 py-2.5 text-right text-slate-300 tabular-nums text-xs">{fmtNum(rowPurchases)}</td>
                            <td className="px-3 py-2.5 text-right text-slate-300 tabular-nums text-xs">{fmtBRL(rowPurchaseValue)}</td>
                            <td className="px-3 py-2.5 text-right text-slate-400 tabular-nums text-xs">{fmtBRL(rowCpa)}</td>
                          </>}
                          {hasLeads && <>
                            <td className="px-3 py-2.5 text-right text-slate-300 tabular-nums text-xs">{fmtNum(rowLeads)}</td>
                            <td className="px-3 py-2.5 text-right text-slate-400 tabular-nums text-xs">{fmtBRL(rowCpl)}</td>
                          </>}
                          <td className="px-3 py-2.5 text-right text-slate-500 tabular-nums text-xs">{fmtNum(rowViewContent)}</td>
                          <td className="px-3 py-2.5 text-right text-slate-500 tabular-nums text-xs">{fmtNum(rowAddCart)}</td>
                          <td className="px-3 py-2.5 text-right text-slate-500 tabular-nums text-xs">{fmtNum(rowCheckout)}</td>
                          <td className="px-3 py-2.5 text-right text-slate-500 tabular-nums text-xs">{fmtNum(rowRegister)}</td>
                          {hasVideos && <>
                            <td className="px-3 py-2.5 text-right text-slate-400 tabular-nums text-xs">{fmtNum(rowVideoViews)}</td>
                            <td className="px-3 py-2.5 text-right text-slate-500 tabular-nums text-xs">{fmtNum(rowV25)}</td>
                            <td className="px-3 py-2.5 text-right text-slate-500 tabular-nums text-xs">{fmtNum(rowV50)}</td>
                            <td className="px-3 py-2.5 text-right text-slate-500 tabular-nums text-xs">{fmtNum(rowV75)}</td>
                            <td className="px-3 py-2.5 text-right text-slate-500 tabular-nums text-xs">{fmtNum(rowV100)}</td>
                            <td className="px-3 py-2.5 text-right text-slate-500 tabular-nums text-xs">{fmtSec(rowAvgTime)}</td>
                          </>}
                          {hasQuality && <>
                            <td className={`px-3 py-2.5 text-center text-xs ${rankColor(row.quality_ranking)}`}>
                              {rankLabel(row.quality_ranking)}
                            </td>
                            <td className={`px-3 py-2.5 text-center text-xs ${rankColor(row.engagement_rate_ranking)}`}>
                              {rankLabel(row.engagement_rate_ranking)}
                            </td>
                            <td className={`px-3 py-2.5 text-center text-xs ${rankColor(row.conversion_rate_ranking)}`}>
                              {rankLabel(row.conversion_rate_ranking)}
                            </td>
                          </>}
                          <td className="px-3 py-2.5 text-right text-slate-600 text-xs whitespace-nowrap">
                            {row.date_start} — {row.date_stop}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {!loading && rows.length === 0 && !error && (
          <div className="flex flex-col items-center justify-center h-64 text-slate-600">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="mb-4 opacity-40">
              <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
            </svg>
            <p className="text-sm">Nenhum dado encontrado para o período selecionado.</p>
          </div>
        )}

        {loading && rows.length === 0 && (
          <div className="flex items-center justify-center h-64">
            <div className="flex gap-2 items-center text-slate-500">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin">
                <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" />
                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
              </svg>
              Carregando métricas...
            </div>
          </div>
        )}
      </div>
    </div>

    {/* ── Row detail panel ──────────────────────────────────────────────── */}
    {selectedRow && (
      <AdDetailPanel
        row={selectedRow}
        level={level}
        creative={level === 'ad' ? (creatives[selectedRow.ad_id ?? ''] ?? null) : null}
        onClose={() => setSelectedRow(null)}
        datePreset={datePreset}
      />
    )}

    {/* ── Full analysis modal ──────────────────────────────────────────── */}
    {showAnalysis && (
      <>
        <div className="fixed inset-0 bg-black/60 z-20 backdrop-blur-sm" onClick={() => setShowAnalysis(false)} />
        <div className="fixed inset-x-4 top-12 bottom-12 max-w-3xl mx-auto bg-slate-900 border border-slate-700 rounded-2xl z-30 flex flex-col shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700 flex-shrink-0">
            <div>
              <h2 className="text-slate-100 font-semibold">Análise Geral com IA</h2>
              <p className="text-slate-500 text-xs mt-0.5">
                {rows.length} {LEVELS.find(l => l.value === level)?.label.toLowerCase()} · {DATE_PRESETS.find(d => d.value === datePreset)?.label}
              </p>
            </div>
            <button onClick={() => setShowAnalysis(false)} className="text-slate-500 hover:text-slate-200 transition-colors p-1">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6">
            {isAnalyzingAll && (
              <div className="flex items-center gap-3 text-slate-400 py-16 justify-center">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin">
                  <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" />
                  <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                </svg>
                Analisando com Claude...
              </div>
            )}
            {fullAnalysis && (
              <div className="space-y-1 text-sm leading-relaxed">
                {fullAnalysis.split('\n').map((line, i) => {
                  if (line.startsWith('## '))
                    return <h3 key={i} className="text-slate-100 font-bold text-base mt-6 mb-2 first:mt-0">{line.slice(3)}</h3>
                  if (line.startsWith('### '))
                    return <h4 key={i} className="text-slate-200 font-semibold mt-4 mb-1">{line.slice(4)}</h4>
                  if (line === '')
                    return <div key={i} className="h-1" />
                  const parts = line.split(/\*\*(.*?)\*\*/)
                  const isListItem = /^[-*•]\s|^\d+\.\s/.test(line)
                  const content = parts.length > 1
                    ? parts.map((p, j) => j % 2 === 1 ? <strong key={j} className="text-slate-200 font-semibold">{p}</strong> : p)
                    : line.replace(/^[-*•\d.]\s*/, '')
                  return (
                    <p key={i} className={`text-slate-300 ${isListItem ? 'pl-4' : ''}`}>
                      {isListItem ? '· ' : ''}{content}
                    </p>
                  )
                })}
              </div>
            )}
          </div>
          {fullAnalysis && (
            <div className="px-6 py-3 border-t border-slate-700 flex-shrink-0">
              <button
                onClick={analyzeAll}
                disabled={isAnalyzingAll}
                className="text-slate-500 hover:text-slate-300 text-xs transition-colors flex items-center gap-1.5"
              >
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" /></svg>
                Reanalisar
              </button>
            </div>
          )}
        </div>
      </>
    )}
    </>
  )
}
