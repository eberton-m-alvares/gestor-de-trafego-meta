import { useState, useRef, useCallback } from 'react'
import { GeneratedImage } from '../types'

interface Props {
  images: GeneratedImage[]
  onImageAdded: (img: GeneratedImage) => void
}

const SIZES = [
  { label: 'Feed (1:1)', value: '1024x1024' },
  { label: 'Stories / Reels (9:16)', value: '1024x1792' },
  { label: 'Banner (16:9)', value: '1792x1024' },
]

const STYLES = [
  { label: 'Vivid — dramático e saturado', value: 'vivid' },
  { label: 'Natural — realista e suave', value: 'natural' },
]

type Tab = 'generate' | 'upload'

export default function CreativeStudio({ images, onImageAdded }: Props) {
  const [tab, setTab] = useState<Tab>('generate')
  const [prompt, setPrompt] = useState('')
  const [size, setSize] = useState('1024x1024')
  const [style, setStyle] = useState('vivid')
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [selectedImage, setSelectedImage] = useState<GeneratedImage | null>(null)
  const [copied, setCopied] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const generateImage = async () => {
    if (!prompt.trim() || isGenerating) return
    setIsGenerating(true)
    setError('')

    try {
      const res = await fetch('/api/images/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, size, style }),
      })
      const data = await res.json()

      if (data.error) {
        setError(data.error)
        return
      }

      const img: GeneratedImage = {
        id: Date.now().toString(),
        dataUrl: `data:image/png;base64,${data.image}`,
        prompt,
        revised_prompt: data.revised_prompt,
        size,
        timestamp: new Date(),
      }
      onImageAdded(img)
      setSelectedImage(img)
    } catch {
      setError('Erro ao gerar imagem. Verifique a OPENAI_API_KEY no .env.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleUpload = useCallback(
    async (file: File) => {
      if (!file.type.startsWith('image/')) {
        setError('Apenas imagens são aceitas.')
        return
      }
      setError('')

      const formData = new FormData()
      formData.append('file', file)

      try {
        const res = await fetch('/api/images/upload', {
          method: 'POST',
          body: formData,
        })
        const data = await res.json()

        if (data.error) {
          setError(data.error)
          return
        }

        const img: GeneratedImage = {
          id: Date.now().toString(),
          dataUrl: `data:${data.content_type};base64,${data.image}`,
          prompt: data.filename,
          size: 'upload',
          timestamp: new Date(),
        }
        onImageAdded(img)
        setSelectedImage(img)
      } catch {
        setError('Erro ao fazer upload da imagem.')
      }
    },
    [onImageAdded]
  )

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      const file = e.dataTransfer.files[0]
      if (file) handleUpload(file)
    },
    [handleUpload]
  )

  const downloadImage = (img: GeneratedImage) => {
    const a = document.createElement('a')
    a.href = img.dataUrl
    a.download = `nanobot-criativo-${img.id}.png`
    a.click()
  }

  const copyDataUrl = async (img: GeneratedImage) => {
    await navigator.clipboard.writeText(img.dataUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const sizeLabel = (value: string) =>
    SIZES.find((s) => s.value === value)?.label ?? value

  return (
    <div className="flex flex-col w-[380px] min-w-[320px] flex-shrink-0 bg-slate-900">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-700 bg-slate-800/40 flex-shrink-0">
        <span className="text-slate-400 text-xs uppercase tracking-wider font-medium">
          Creative Studio
        </span>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-700 px-4 pt-2 gap-1 flex-shrink-0">
        {(['generate', 'upload'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => { setTab(t); setError('') }}
            className={`px-4 py-2 text-sm rounded-t-lg transition-colors ${
              tab === t
                ? 'bg-slate-800 text-indigo-400 border-x border-t border-slate-700'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            {t === 'generate' ? 'Gerar com IA' : 'Upload'}
          </button>
        ))}
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {tab === 'generate' ? (
          <>
            {/* Prompt */}
            <div>
              <label className="block text-slate-400 text-xs mb-1.5 font-medium">
                Prompt
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ex: produto de skincare em fundo branco clean, estilo editorial, alta qualidade, iluminação suave"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 resize-none outline-none focus:border-indigo-500 transition-colors leading-relaxed"
                rows={4}
              />
            </div>

            {/* Size + Style */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 text-xs mb-1.5 font-medium">
                  Formato
                </label>
                <select
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-100 outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                >
                  {SIZES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 text-xs mb-1.5 font-medium">
                  Estilo
                </label>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-100 outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                >
                  {STYLES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.value === 'vivid' ? 'Vivid' : 'Natural'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {error && (
              <div className="bg-red-900/30 border border-red-800/50 rounded-xl px-3 py-2.5 text-red-400 text-xs leading-relaxed">
                {error}
              </div>
            )}

            <button
              onClick={generateImage}
              disabled={!prompt.trim() || isGenerating}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Gerando imagem HD...
                </>
              ) : (
                <>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                  Gerar Criativo
                </>
              )}
            </button>
          </>
        ) : (
          <>
            {/* Upload drop zone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all ${
                isDragging
                  ? 'border-indigo-500 bg-indigo-900/20'
                  : 'border-slate-700 hover:border-slate-500 hover:bg-slate-800/30'
              }`}
            >
              <svg
                className="mx-auto mb-3 text-slate-500"
                width="36"
                height="36"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
              <p className="text-slate-300 text-sm font-medium">
                Arraste uma imagem aqui
              </p>
              <p className="text-slate-500 text-xs mt-1">
                ou clique para selecionar
              </p>
              <p className="text-slate-600 text-xs mt-3">
                PNG, JPG, WebP · Max 10MB
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) handleUpload(file)
                  e.target.value = ''
                }}
              />
            </div>

            {error && (
              <div className="bg-red-900/30 border border-red-800/50 rounded-xl px-3 py-2.5 text-red-400 text-xs">
                {error}
              </div>
            )}
          </>
        )}

        {/* Gallery */}
        {images.length > 0 && (
          <div>
            <h3 className="text-slate-400 text-xs uppercase tracking-wider mb-3 font-medium">
              Criativos ({images.length})
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {images.map((img) => (
                <button
                  key={img.id}
                  onClick={() =>
                    setSelectedImage(selectedImage?.id === img.id ? null : img)
                  }
                  className={`relative rounded-xl overflow-hidden border-2 transition-all aspect-square ${
                    selectedImage?.id === img.id
                      ? 'border-indigo-500 ring-2 ring-indigo-500/30'
                      : 'border-transparent hover:border-slate-600'
                  }`}
                >
                  <img
                    src={img.dataUrl}
                    alt={img.prompt}
                    className="w-full h-full object-cover"
                  />
                  {img.size === 'upload' && (
                    <span className="absolute bottom-1 left-1 bg-slate-900/80 text-slate-400 text-[9px] px-1.5 py-0.5 rounded">
                      upload
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Selected image detail */}
        {selectedImage && (
          <div className="bg-slate-800 rounded-xl p-3 space-y-3 border border-slate-700">
            <img
              src={selectedImage.dataUrl}
              alt={selectedImage.prompt}
              className="w-full rounded-lg"
            />

            <div className="space-y-1">
              <p className="text-slate-400 text-xs font-medium truncate">
                {selectedImage.prompt}
              </p>
              {selectedImage.size !== 'upload' && (
                <p className="text-slate-600 text-xs">
                  {sizeLabel(selectedImage.size)}
                </p>
              )}
              {selectedImage.revised_prompt && (
                <p className="text-slate-600 text-xs leading-relaxed line-clamp-2">
                  <span className="text-slate-500">Revisado:</span>{' '}
                  {selectedImage.revised_prompt}
                </p>
              )}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => downloadImage(selectedImage)}
                className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs py-2 rounded-lg transition-colors font-medium"
              >
                Download
              </button>
              <button
                onClick={() => copyDataUrl(selectedImage)}
                className="flex-1 bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-400 text-xs py-2 rounded-lg transition-colors border border-indigo-600/30 font-medium"
              >
                {copied ? 'Copiado!' : 'Copiar'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
