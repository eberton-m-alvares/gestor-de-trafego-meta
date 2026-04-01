import { useState, useCallback, useEffect } from 'react'
import Chat from './components/Chat'
import CreativeStudio from './components/CreativeStudio'
import Metrics from './components/Metrics'
import { Message, GeneratedImage, Account } from './types'

type View = 'chat' | 'metrics'

const NAV = [
  {
    id: 'chat' as View,
    label: 'Chat',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    id: 'metrics' as View,
    label: 'Métricas',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
      </svg>
    ),
  },
]

export default function App() {
  const [view, setView] = useState<View>('chat')
  const [accounts, setAccounts] = useState<Account[]>([])
  const [accountId, setAccountId] = useState<string>('')
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      role: 'assistant',
      text: 'Olá! Sou o seu Gestor de Tráfego Pessoal, assistente de anúncios Meta. Como posso ajudar hoje?',
      timestamp: new Date(),
    },
  ])
  const [isLoading, setIsLoading] = useState(false)
  const [images, setImages] = useState<GeneratedImage[]>([])

  useEffect(() => {
    fetch('/api/accounts')
      .then(r => r.json())
      .then(data => {
        const list: Account[] = data.accounts ?? []
        setAccounts(list)
        if (list.length > 0) setAccountId(list[0].id)
      })
      .catch(() => {})
  }, [])

  const sendMessage = useCallback(async (text: string) => {
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text,
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, userMsg])
    setIsLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, account_id: accountId }),
      })
      const data = await res.json()

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          text: data.error ? `Erro: ${data.error}` : data.text,
          actions: data.actions,
          timestamp: new Date(),
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          text: 'Erro de conexão com o servidor.',
          timestamp: new Date(),
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }, [accountId])

  const resetChat = useCallback(async () => {
    await fetch(`/api/chat/reset?account_id=${accountId}`, { method: 'POST' })
    setMessages([
      {
        id: Date.now().toString(),
        role: 'assistant',
        text: 'Conversa reiniciada. Como posso ajudar?',
        timestamp: new Date(),
      },
    ])
  }, [accountId])

  const addImage = useCallback((img: GeneratedImage) => {
    setImages((prev) => [img, ...prev])
  }, [])

  return (
    <div className="flex flex-col h-screen bg-slate-900 text-slate-100">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-slate-700 bg-slate-900 z-10 flex-shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-sm">
              G
            </div>
            <span className="font-semibold text-lg tracking-tight">Seu Gestor de Tráfego Pessoal</span>
            <span className="text-slate-500 text-sm hidden sm:block">Meta Ads Manager</span>
          </div>

          {/* Nav tabs */}
          <nav className="flex items-center gap-1 ml-4">
            {NAV.map((item) => (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  view === item.id
                    ? 'bg-slate-800 text-slate-100'
                    : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/50'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {/* Account selector */}
          {accounts.length > 1 && (
            <select
              value={accountId}
              onChange={e => setAccountId(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-slate-200 outline-none focus:border-indigo-500 cursor-pointer"
            >
              {accounts.map(a => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          )}
          {accounts.length === 1 && (
            <span className="text-slate-500 text-xs hidden sm:block">{accounts[0].name}</span>
          )}
          <div className="w-2 h-2 rounded-full bg-emerald-400" />
          <span className="text-slate-400 text-sm">online</span>
        </div>
      </header>

      {/* Main */}
      <div className="flex flex-1 min-h-0">
        {view === 'chat' ? (
          <>
            <Chat
              messages={messages}
              isLoading={isLoading}
              onSend={sendMessage}
              onReset={resetChat}
            />
            <CreativeStudio images={images} onImageAdded={addImage} />
          </>
        ) : (
          <Metrics accountId={accountId} />
        )}
      </div>
    </div>
  )
}
