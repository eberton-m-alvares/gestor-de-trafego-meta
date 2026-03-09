import { useState } from 'react'
import { InsightRow, AdCreative, MetricAction } from '../types'

interface Props {
  row: InsightRow
  level: string
  creative: AdCreative | null
  onClose: () => void
  datePreset: string
}

// ── Performance levels ────────────────────────────────────────────────────────

type PL = 'excellent' | 'good' | 'average' | 'poor' | 'critical'

const PL_CFG: Record<PL, { label: string; cls: string; dot: string }> = {
  excellent: { label: 'Excelente', cls: 'bg-emerald-900/40 text-emerald-400 border-emerald-800/50', dot: 'bg-emerald-400' },
  good:      { label: 'Bom',       cls: 'bg-blue-900/40 text-blue-400 border-blue-800/50',         dot: 'bg-blue-400' },
  average:   { label: 'Médio',     cls: 'bg-yellow-900/40 text-yellow-400 border-yellow-800/50',   dot: 'bg-yellow-400' },
  poor:      { label: 'Atenção',   cls: 'bg-orange-900/40 text-orange-400 border-orange-800/50',   dot: 'bg-orange-400' },
  critical:  { label: 'Crítico',   cls: 'bg-red-900/40 text-red-400 border-red-800/50',            dot: 'bg-red-400' },
}

// ── Benchmark functions (Brazilian Meta Ads market) ───────────────────────────

const ctrLevel  = (v: number): PL => v >= 4 ? 'excellent' : v >= 2 ? 'good' : v >= 1 ? 'average' : v >= 0.5 ? 'poor' : 'critical'
const cpmLevel  = (v: number): PL => v < 10 ? 'excellent' : v < 20 ? 'good' : v < 35 ? 'average' : v < 50 ? 'poor' : 'critical'
const cpcLevel  = (v: number): PL => v < 0.5 ? 'excellent' : v < 1.5 ? 'good' : v < 3 ? 'average' : v < 5 ? 'poor' : 'critical'
const freqLevel = (v: number): PL => v === 0 ? 'average' : v <= 2.5 ? 'good' : v <= 4 ? 'average' : v <= 5 ? 'poor' : 'critical'
const roasLevel = (v: number): PL => v >= 4 ? 'excellent' : v >= 2 ? 'good' : v >= 1 ? 'average' : v > 0 ? 'poor' : 'critical'
const compRate  = (v: number): PL => v >= 25 ? 'excellent' : v >= 15 ? 'good' : v >= 8 ? 'average' : 'poor'
const rankLevel = (s: string): PL => s.includes('above') ? 'good' : s.includes('below') ? 'poor' : 'average'

// ── Helpers ───────────────────────────────────────────────────────────────────

const n = (v?: string) => parseFloat(v || '0') || 0

function sumAct(acts: MetricAction[] | undefined, types: string[]): number {
  return acts?.filter(a => types.includes(a.action_type)).reduce((s, a) => s + parseFloat(a.value || '0'), 0) ?? 0
}
function firstAct(acts: MetricAction[] | undefined, types: string[]): number {
  const f = acts?.find(a => types.includes(a.action_type))
  return f ? parseFloat(f.value || '0') : 0
}
function vidAct(acts: MetricAction[] | undefined): number {
  const f = acts?.find(a => ['video_view', 'post_video_view'].includes(a.action_type))
  return f ? parseFloat(f.value || '0') : 0
}

const PURCHASE_TYPES = ['purchase', 'omni_purchase', 'offsite_conversion.fb_pixel_purchase']
const LEAD_TYPES     = ['lead', 'onsite_conversion.lead_grouped', 'offsite_conversion.fb_pixel_lead']
const ROAS_TYPES     = ['omni_purchase', 'website_purchase_roas', 'offsite_conversion.fb_pixel_purchase']

const fmtBRL = (v: number) => v ? `R$${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '-'
const fmtNum = (v: number) => v ? v.toLocaleString('pt-BR') : '-'
const fmtPct = (v: number) => v ? `${v.toFixed(2)}%` : '-'
const fmtX   = (v: number) => v ? `${v.toFixed(2)}x` : '-'
const fmtSec = (v: number) => v ? `${Math.round(v)}s` : '-'

// ── Sub-components ────────────────────────────────────────────────────────────

function Badge({ level }: { level: PL }) {
  const { label, cls } = PL_CFG[level]
  return <span className={`text-xs px-1.5 py-0.5 rounded border font-medium ${cls}`}>{label}</span>
}

function Section({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <div className="border border-slate-700/50 rounded-xl p-4">
      <h3 className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-3 flex items-center gap-1.5">
        <span>{icon}</span> {title}
      </h3>
      <div className="space-y-2.5">{children}</div>
    </div>
  )
}

function MRow({ label, value, level, note }: { label: string; value: string; level?: PL; note?: string }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-slate-400 text-sm shrink-0">{label}</span>
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-slate-200 font-medium text-sm tabular-nums">{value}</span>
          {level && <Badge level={level} />}
        </div>
      </div>
      {note && <p className="text-slate-600 text-xs mt-0.5 leading-snug">{note}</p>}
    </div>
  )
}

// ── Simple markdown renderer ──────────────────────────────────────────────────

function renderMd(text: string) {
  return text.split('\n').map((line, i) => {
    if (line.startsWith('## '))
      return <h3 key={i} className="text-slate-200 font-semibold text-sm mt-4 mb-1 first:mt-0">{line.slice(3)}</h3>
    if (line.startsWith('### '))
      return <h4 key={i} className="text-slate-300 font-medium text-sm mt-3 mb-0.5">{line.slice(4)}</h4>
    if (line === '')
      return <div key={i} className="h-1" />
    const parts = line.split(/\*\*(.*?)\*\*/)
    const content = parts.length > 1
      ? parts.map((p, j) => j % 2 === 1 ? <strong key={j} className="text-slate-200 font-semibold">{p}</strong> : p)
      : line
    const isListItem = /^[-*•]\s|^\d+\.\s/.test(line)
    return (
      <p key={i} className={`text-slate-300 text-sm leading-relaxed ${isListItem ? 'pl-3' : ''}`}>
        {isListItem ? '· ' : ''}{isListItem ? (Array.isArray(content) ? content : line.replace(/^[-*•\d.]\s*/, '')) : content}
      </p>
    )
  })
}

// ── Main component ────────────────────────────────────────────────────────────

export default function AdDetailPanel({ row, level, creative, onClose, datePreset }: Props) {
  const [analysisText, setAnalysisText] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  // Entity name
  const entityName = level === 'campaign' ? row.campaign_name : level === 'adset' ? row.adset_name : row.ad_name
  const entityLabel = level === 'campaign' ? 'Campanha' : level === 'adset' ? 'Conjunto' : 'Anúncio'

  // Metrics
  const impressions  = n(row.impressions)
  const reach        = n(row.reach)
  const freq         = n(row.frequency)
  const clicks       = n(row.clicks)
  const ctr          = n(row.ctr)
  const cpm          = n(row.cpm)
  const cpc          = n(row.cpc)
  const spend        = n(row.spend)
  const inlineClicks = n(row.inline_link_clicks)
  const outClicks    = sumAct(row.outbound_clicks, ['outbound_click'])
  const purchases    = sumAct(row.actions, PURCHASE_TYPES)
  const purchaseVal  = sumAct(row.action_values, PURCHASE_TYPES)
  const leads        = sumAct(row.actions, LEAD_TYPES)
  const roas         = firstAct(row.purchase_roas, ROAS_TYPES)
  const cpa          = purchases > 0 ? spend / purchases : 0
  const cpl          = leads > 0 ? spend / leads : 0
  const videoViews   = vidAct(row.video_play_actions)
  const v25          = vidAct(row.video_p25_watched_actions)
  const v50          = vidAct(row.video_p50_watched_actions)
  const v75          = vidAct(row.video_p75_watched_actions)
  const v100         = vidAct(row.video_p100_watched_actions)
  const avgTime      = vidAct(row.video_avg_time_watched_actions)
  const completion   = videoViews > 0 && v100 > 0 ? (v100 / videoViews) * 100 : 0

  const hasConversions = purchases > 0 || leads > 0
  const hasVideo       = videoViews > 0
  const hasQuality     = !!(row.quality_ranking || row.engagement_rate_ranking || row.conversion_rate_ranking)

  // Creative copy (try multiple sources)
  const spec         = creative?.effective_object_story_spec as Record<string, Record<string, unknown>> | undefined
  const linkData     = spec?.link_data as Record<string, string> | undefined
  const creativeBody = creative?.body ?? (linkData?.message as string) ?? null
  const creativeTitle= creative?.title ?? (linkData?.name as string) ?? null
  const creativeImg  = creative?.image_url ?? creative?.thumbnail_url ?? null
  const creativeLink = linkData?.link as string | undefined

  const analyze = async () => {
    setIsAnalyzing(true)
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rows: [row], level, date_preset: datePreset }),
      })
      const data = await res.json()
      setAnalysisText(data.analysis ?? `Erro: ${data.error}`)
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 z-20 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div className="fixed right-0 top-0 h-full w-[500px] bg-slate-900 border-l border-slate-700 z-30 flex flex-col shadow-2xl">

        {/* Header */}
        <div className="flex items-start justify-between px-5 py-4 border-b border-slate-700 flex-shrink-0">
          <div className="min-w-0 flex-1">
            <p className="text-slate-500 text-xs mb-0.5 uppercase tracking-wider font-medium">{entityLabel}</p>
            <h2 className="text-slate-100 font-semibold text-sm leading-tight">{entityName ?? 'Sem nome'}</h2>
            {row.date_start && (
              <p className="text-slate-600 text-xs mt-0.5">{row.date_start} — {row.date_stop}</p>
            )}
          </div>
          <button onClick={onClose} className="ml-3 flex-shrink-0 text-slate-500 hover:text-slate-200 transition-colors p-1 -mr-1">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">

          {/* ── Criativo ───────────────────────────────────────────────────── */}
          {creative && (
            <Section title="Criativo" icon="🎨">
              {creativeImg && (
                <div className="rounded-xl overflow-hidden bg-slate-800 border border-slate-700/50">
                  <img
                    src={creativeImg}
                    alt="Criativo"
                    className="w-full max-h-72 object-contain"
                    onError={e => { (e.target as HTMLImageElement).parentElement!.style.display = 'none' }}
                  />
                </div>
              )}
              {creativeBody && (
                <div className="bg-slate-800/60 rounded-xl p-3 border border-slate-700/30">
                  <p className="text-xs text-slate-500 mb-1 font-medium">Texto principal</p>
                  <p className="text-slate-300 text-sm leading-relaxed">{creativeBody}</p>
                </div>
              )}
              {creativeTitle && (
                <div className="bg-slate-800/60 rounded-xl p-3 border border-slate-700/30">
                  <p className="text-xs text-slate-500 mb-1 font-medium">Título / Headline</p>
                  <p className="text-slate-200 font-semibold text-sm">{creativeTitle}</p>
                </div>
              )}
              {creative.description && (
                <div className="bg-slate-800/60 rounded-xl p-3 border border-slate-700/30">
                  <p className="text-xs text-slate-500 mb-1 font-medium">Descrição</p>
                  <p className="text-slate-400 text-sm">{creative.description}</p>
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2">
                {creative.call_to_action_type && (
                  <span className="text-xs text-indigo-400 bg-indigo-900/30 border border-indigo-800/50 px-2 py-1 rounded-lg font-medium">
                    {creative.call_to_action_type.replace(/_/g, ' ')}
                  </span>
                )}
                {creativeLink && (
                  <span className="text-xs text-slate-500 bg-slate-800 border border-slate-700 px-2 py-1 rounded-lg truncate max-w-[260px]">
                    {creativeLink}
                  </span>
                )}
              </div>
            </Section>
          )}

          {/* ── Alcance & Frequência ────────────────────────────────────────── */}
          <Section title="Alcance & Frequência" icon="📡">
            <MRow label="Impressões" value={fmtNum(impressions)} />
            <MRow label="Alcance único" value={fmtNum(reach)} />
            <MRow
              label="Frequência média"
              value={freq > 0 ? freq.toFixed(2) : '-'}
              level={freq > 0 ? freqLevel(freq) : undefined}
              note={
                freq > 5  ? 'Frequência muito alta — forte risco de fadiga. Atualize o criativo ou aumente o público urgentemente.' :
                freq > 4  ? 'Frequência alta — risco de fadiga. Considere atualizar o criativo.' :
                freq > 2.5 ? 'Frequência moderada. Monitore de perto e teste novos criativos.' :
                freq > 0  ? 'Frequência saudável (ideal entre 1.5 e 2.5).' : undefined
              }
            />
            <MRow label="Gasto Total" value={fmtBRL(spend)} />
          </Section>

          {/* ── Engajamento ─────────────────────────────────────────────────── */}
          <Section title="Engajamento" icon="👆">
            <MRow
              label="CTR (total)"
              value={fmtPct(ctr)}
              level={ctr > 0 ? ctrLevel(ctr) : undefined}
              note={
                ctr >= 4  ? 'CTR excelente — criativo altamente relevante para o público.' :
                ctr >= 2  ? 'CTR acima da média do mercado BR.' :
                ctr >= 1  ? 'CTR médio. Há espaço para melhorar criativo ou segmentação.' :
                ctr > 0   ? 'CTR baixo. Revisar criativo, copy e público-alvo.' : undefined
              }
            />
            <MRow label="Cliques totais" value={fmtNum(clicks)} />
            {inlineClicks > 0 && (
              <MRow label="Link clicks" value={fmtNum(inlineClicks)} />
            )}
            {outClicks > 0 && (
              <MRow label="Outbound clicks" value={fmtNum(outClicks)} />
            )}
            {inlineClicks > 0 && spend > 0 && (
              <MRow label="Custo por link click" value={fmtBRL(spend / inlineClicks)} />
            )}
          </Section>

          {/* ── Custo & Eficiência ──────────────────────────────────────────── */}
          <Section title="Custo & Eficiência" icon="💰">
            <MRow
              label="CPM"
              value={fmtBRL(cpm)}
              level={cpm > 0 ? cpmLevel(cpm) : undefined}
              note={
                cpm > 50  ? 'CPM muito alto. Verifique concorrência no leilão, amplie público ou mude criativo.' :
                cpm > 35  ? 'CPM alto para o mercado BR. Avalie expandir a segmentação.' :
                cpm < 10  ? 'CPM excelente — boa eficiência no leilão.' : undefined
              }
            />
            <MRow
              label="CPC médio"
              value={fmtBRL(cpc)}
              level={cpc > 0 ? cpcLevel(cpc) : undefined}
              note={
                cpc > 5   ? 'CPC muito alto. Revise criativo e segmentação.' :
                cpc < 0.5 ? 'CPC excelente.' : undefined
              }
            />
            <MRow label="Investimento" value={fmtBRL(spend)} />
          </Section>

          {/* ── Conversões ──────────────────────────────────────────────────── */}
          {hasConversions && (
            <Section title="Conversões" icon="🎯">
              {purchases > 0 && (
                <>
                  <MRow label="Compras" value={fmtNum(purchases)} />
                  {purchaseVal > 0 && <MRow label="Valor de conversão" value={fmtBRL(purchaseVal)} />}
                  {roas > 0 && (
                    <MRow
                      label="ROAS"
                      value={fmtX(roas)}
                      level={roasLevel(roas)}
                      note={
                        roas < 1  ? 'ROAS negativo — gasto maior que receita. Revisar urgentemente.' :
                        roas < 2  ? 'ROAS baixo. Avalie escalabilidade com cautela.' :
                        roas >= 4 ? 'ROAS excelente. Bom candidato para escalar.' :
                        roas >= 2 ? 'ROAS positivo. Considere escalar gradualmente.' : undefined
                      }
                    />
                  )}
                  {cpa > 0 && <MRow label="CPA (custo por compra)" value={fmtBRL(cpa)} />}
                </>
              )}
              {leads > 0 && (
                <>
                  <MRow label="Leads" value={fmtNum(leads)} />
                  {cpl > 0 && <MRow label="CPL (custo por lead)" value={fmtBRL(cpl)} />}
                </>
              )}
            </Section>
          )}

          {/* ── Vídeo ───────────────────────────────────────────────────────── */}
          {hasVideo && (
            <Section title="Vídeo" icon="▶️">
              <MRow label="Visualizações" value={fmtNum(videoViews)} />
              {v25 > 0  && <MRow label="Assistiram 25%" value={`${fmtNum(v25)} (${videoViews > 0 ? ((v25/videoViews)*100).toFixed(0) : 0}%)`} />}
              {v50 > 0  && <MRow label="Assistiram 50%" value={`${fmtNum(v50)} (${videoViews > 0 ? ((v50/videoViews)*100).toFixed(0) : 0}%)`} />}
              {v75 > 0  && <MRow label="Assistiram 75%" value={`${fmtNum(v75)} (${videoViews > 0 ? ((v75/videoViews)*100).toFixed(0) : 0}%)`} />}
              {v100 > 0 && (
                <MRow
                  label="Assistiram 100%"
                  value={`${fmtNum(v100)} (${videoViews > 0 ? ((v100/videoViews)*100).toFixed(0) : 0}%)`}
                  level={completion > 0 ? compRate(completion) : undefined}
                  note={completion < 8 ? 'Taxa de conclusão baixa. Os primeiros 3s do vídeo podem não estar prendendo a atenção.' : completion >= 25 ? 'Excelente taxa de conclusão!' : undefined}
                />
              )}
              {avgTime > 0 && <MRow label="Tempo médio assistido" value={fmtSec(avgTime)} />}
            </Section>
          )}

          {/* ── Qualidade ────────────────────────────────────────────────────── */}
          {hasQuality && (
            <Section title="Ranking de Qualidade (Meta)" icon="⭐">
              {row.quality_ranking && (
                <MRow
                  label="Qualidade do anúncio"
                  value={row.quality_ranking.replace(/_/g, ' ')}
                  level={rankLevel(row.quality_ranking)}
                  note={row.quality_ranking.includes('below') ? 'Ranking baixo indica que o público está vendo este anúncio de forma negativa.' : undefined}
                />
              )}
              {row.engagement_rate_ranking && (
                <MRow
                  label="Taxa de engajamento"
                  value={row.engagement_rate_ranking.replace(/_/g, ' ')}
                  level={rankLevel(row.engagement_rate_ranking)}
                />
              )}
              {row.conversion_rate_ranking && (
                <MRow
                  label="Taxa de conversão"
                  value={row.conversion_rate_ranking.replace(/_/g, ' ')}
                  level={rankLevel(row.conversion_rate_ranking)}
                />
              )}
            </Section>
          )}

          {/* ── Análise com IA ──────────────────────────────────────────────── */}
          <Section title="Análise com IA" icon="🤖">
            {!analysisText && !isAnalyzing && (
              <div className="text-center py-6">
                <p className="text-slate-500 text-sm mb-4 leading-relaxed">
                  Peça uma análise aprofundada com recomendações específicas para {entityLabel === 'Anúncio' ? 'este anúncio' : entityLabel === 'Conjunto' ? 'este conjunto' : 'esta campanha'}.
                </p>
                <button
                  onClick={analyze}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm px-5 py-2.5 rounded-xl transition-colors font-medium"
                >
                  Analisar com Claude
                </button>
              </div>
            )}
            {isAnalyzing && (
              <div className="flex items-center gap-2 text-slate-400 text-sm py-6 justify-center">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin">
                  <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" />
                  <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                </svg>
                Analisando com Claude...
              </div>
            )}
            {analysisText && (
              <div className="space-y-3">
                <div className="space-y-1 bg-slate-800/40 rounded-xl p-4 border border-slate-700/40 max-h-[70vh] overflow-y-auto">
                  {renderMd(analysisText)}
                </div>
                <button
                  onClick={() => { setAnalysisText(''); analyze() }}
                  className="text-slate-500 hover:text-slate-300 text-xs transition-colors flex items-center gap-1"
                >
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" />
                    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                  </svg>
                  Reanalisar
                </button>
              </div>
            )}
          </Section>

        </div>
      </div>
    </>
  )
}
