import React, { useState } from 'react'
import { RotateCw, ExternalLink } from 'lucide-react'

export interface WebAIProvider {
  id: string
  name: string
  url: string
  dot: string
}

export const WEB_AI_PROVIDERS: WebAIProvider[] = [
  { id: 'gemini', name: 'Gemini', url: 'https://gemini.google.com/app', dot: '#38bdf8' },
  { id: 'chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com', dot: '#10b981' },
  { id: 'claude', name: 'Claude', url: 'https://claude.ai', dot: '#f59e0b' },
  { id: 'deepseek', name: 'DeepSeek', url: 'https://chat.deepseek.com', dot: '#6366f1' },
  { id: 'v0', name: 'v0', url: 'https://v0.dev', dot: '#e5e7eb' }
]

export const WebAIPane: React.FC = () => {
  const [activeProvider, setActiveProvider] = useState<string>('gemini')
  const webviewRef = React.useRef<any>(null)

  const current = WEB_AI_PROVIDERS.find((p) => p.id === activeProvider) || WEB_AI_PROVIDERS[0]

  const handleReload = () => {
    webviewRef.current?.reload()
  }

  const handleOpenExternal = () => {
    window.open(current.url, '_blank')
  }

  return (
    <div className="flex flex-col h-full w-full">
      {/* Hairline Segmented Provider Strip */}
      <div className="flex items-center justify-between px-2 py-1.5 border-b border-white/[0.06] shrink-0">
        <div className="flex items-center space-x-0.5 overflow-x-auto bg-black/25 p-0.5 rounded-md border border-white/[0.06]">
          {WEB_AI_PROVIDERS.map((p) => {
            const isActive = activeProvider === p.id
            return (
              <button
                key={p.id}
                onClick={() => setActiveProvider(p.id)}
                className={`flex items-center space-x-1.5 px-2 py-1 text-[10.5px] rounded transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-white/[0.1] text-zinc-100 font-medium border border-white/[0.08]'
                    : 'text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0 opacity-85"
                  style={{ backgroundColor: p.dot }}
                />
                <span>{p.name}</span>
              </button>
            )
          })}
        </div>

        <div className="flex items-center space-x-0.5 shrink-0 ml-1.5">
          <button
            onClick={handleReload}
            title="Reload Web View"
            className="p-1.5 text-zinc-500 hover:text-zinc-100 hover:bg-white/[0.07] rounded transition-colors"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleOpenExternal}
            title="Open in Browser"
            className="p-1.5 text-zinc-500 hover:text-zinc-100 hover:bg-white/[0.07] rounded transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Embedded Webview Pane */}
      <div className="flex-1 w-full h-full bg-[#0b0d13] relative">
        <webview
          key={current.url}
          ref={webviewRef}
          src={current.url}
          className="w-full h-full border-0"
          // @ts-ignore
          allowpopups="true"
          partition="persist:omni_web_ai"
          useragent="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
        />
      </div>
    </div>
  )
}
