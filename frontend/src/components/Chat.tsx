import { useState, useRef, useEffect } from 'react'
import { Message } from '../types'

interface Props {
  messages: Message[]
  isLoading: boolean
  onSend: (text: string) => void
  onReset: () => void
}

const TOOL_LABELS: Record<string, string> = {
  list_campaigns: 'Listando campanhas',
  get_campaign_insights: 'Buscando insights de campanha',
  get_account_insights: 'Buscando insights da conta',
  list_adsets: 'Listando ad sets',
  get_adset_insights: 'Buscando insights de ad set',
  list_ads: 'Listando anúncios',
  get_ad_insights: 'Buscando insights de anúncio',
  update_campaign_status: 'Status de campanha alterado',
  update_campaign_budget: 'Orçamento de campanha atualizado',
  update_adset_status: 'Status de ad set alterado',
  update_ad_status: 'Status de anúncio alterado',
  create_campaign: 'Campanha criada',
  create_adset: 'Ad set criado',
}

export default function Chat({ messages, isLoading, onSend, onReset }: Props) {
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  const handleSubmit = () => {
    const text = input.trim()
    if (!text || isLoading) return
    setInput('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
    onSend(text)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="flex flex-col flex-1 min-w-0 border-r border-slate-700">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-700 bg-slate-800/40 flex-shrink-0">
        <span className="text-slate-400 text-xs uppercase tracking-wider font-medium">
          Chat
        </span>
        <button
          onClick={onReset}
          className="text-slate-500 hover:text-slate-300 text-xs px-2 py-1 rounded-lg hover:bg-slate-700 transition-colors"
        >
          Resetar conversa
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className="max-w-[85%] space-y-1.5">
              {msg.role === 'assistant' && (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded bg-indigo-600 flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                    G
                  </div>
                  <span className="text-slate-500 text-xs">Gestor de Tráfego</span>
                </div>
              )}

              <div
                className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white rounded-tr-sm'
                    : 'bg-slate-800 text-slate-100 rounded-tl-sm'
                }`}
              >
                {msg.text}
              </div>

              {/* Tool actions */}
              {msg.actions && msg.actions.length > 0 && (
                <div className="space-y-1 pl-1">
                  {msg.actions.map((action, i) => (
                    <div
                      key={i}
                      className={`flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg ${
                        action.is_write
                          ? 'bg-amber-900/30 text-amber-400 border border-amber-800/40'
                          : 'bg-slate-800/60 text-slate-500'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${action.is_write ? 'bg-amber-400' : 'bg-slate-600'}`}
                      />
                      <span>{TOOL_LABELS[action.tool] ?? action.tool}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Loading indicator */}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-800 rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1.5 items-center">
                {[0, 150, 300].map((delay) => (
                  <span
                    key={delay}
                    className="w-2 h-2 rounded-full bg-slate-500 animate-bounce"
                    style={{ animationDelay: `${delay}ms` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div className="p-4 border-t border-slate-700 bg-slate-900 flex-shrink-0">
        <div className="flex gap-3 items-end bg-slate-800 rounded-2xl border border-slate-700 focus-within:border-indigo-500 transition-colors px-4 py-3">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onInput={(e) => {
              const t = e.target as HTMLTextAreaElement
              t.style.height = 'auto'
              t.style.height = `${Math.min(t.scrollHeight, 128)}px`
            }}
            placeholder="Digite um comando ou pergunta..."
            className="flex-1 bg-transparent resize-none outline-none text-sm text-slate-100 placeholder-slate-500 leading-relaxed"
            rows={1}
          />
          <button
            onClick={handleSubmit}
            disabled={!input.trim() || isLoading}
            className="flex-shrink-0 w-8 h-8 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
        <p className="text-slate-600 text-xs mt-2 text-center">
          Enter para enviar · Shift+Enter para nova linha
        </p>
      </div>
    </div>
  )
}
