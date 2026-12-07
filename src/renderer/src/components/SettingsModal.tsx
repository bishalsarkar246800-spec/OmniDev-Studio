import React, { useState, useEffect } from 'react'
import { X, Key, ShieldCheck, Check, RotateCw } from 'lucide-react'

interface SettingsModalProps {
  isOpen: boolean
  onClose: () => void
  appVersion?: string
  onCheckUpdates?: () => void
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  appVersion = '1.1.0',
  onCheckUpdates
}) => {
  const [keys, setKeys] = useState<{ [provider: string]: string }>({
    gemini: '',
    openai: '',
    deepseek: '',
    claude: ''
  })
  const [savedStatus, setSavedStatus] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen && window.electronAPI) {
      const api = window.electronAPI
      const load = async () => {
        const gemini = await api.getApiKey('gemini')
        const openai = await api.getApiKey('openai')
        const deepseek = await api.getApiKey('deepseek')
        const claude = await api.getApiKey('claude')
        setKeys({ gemini, openai, deepseek, claude })
      }
      load()
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleSave = async (provider: string) => {
    if (!window.electronAPI) return
    await window.electronAPI.saveApiKey(provider, keys[provider])
    setSavedStatus(provider)
    setTimeout(() => setSavedStatus(null), 2500)
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#12141a] border border-white/10 w-full max-w-md rounded-lg shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07]">
          <div className="flex items-center space-x-2">
            <Key className="w-3.5 h-3.5 text-zinc-400" />
            <h3 className="text-xs font-semibold text-zinc-100">Settings &amp; API Keys</h3>
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-4 text-xs">
          <div className="flex items-center space-x-2 p-2.5 bg-emerald-950/40 border border-emerald-800/40 rounded text-emerald-300">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              All API keys are encrypted at rest using macOS <strong>safeStorage Keychain</strong>. They never touch Git or the renderer process.
            </span>
          </div>

          {/* Providers */}
          {[
            { id: 'gemini', name: 'Google Gemini', placeholder: 'AIzaSy...' },
            { id: 'openai', name: 'OpenAI / ChatGPT', placeholder: 'sk-proj-...' },
            { id: 'deepseek', name: 'DeepSeek', placeholder: 'sk-...' },
            { id: 'claude', name: 'Anthropic Claude', placeholder: 'sk-ant-...' }
          ].map((provider) => (
            <div key={provider.id} className="space-y-1">
              <label className="block text-gray-400 font-medium">{provider.name} API Key</label>
              <div className="flex space-x-2">
                <input
                  type="password"
                  value={keys[provider.id] || ''}
                  onChange={(e) => setKeys({ ...keys, [provider.id]: e.target.value })}
                  placeholder={provider.placeholder}
                  className="flex-1 bg-[#090a0f] border border-[#1e2430] focus:border-indigo-500 rounded px-2.5 py-1.5 text-xs text-gray-200 outline-none"
                />
                <button
                  onClick={() => handleSave(provider.id)}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-medium flex items-center space-x-1"
                >
                  {savedStatus === provider.id ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-300" />
                      <span>Saved</span>
                    </>
                  ) : (
                    <span>Save</span>
                  )}
                </button>
              </div>
            </div>
          ))}

          {/* Local Ollama & Updates */}
          <div className="pt-2 border-t border-white/[0.07] text-zinc-400 space-y-2">
            <div>
              <p className="font-medium text-zinc-200 mb-0.5">Local Ollama</p>
              <p>Automatically connected via <code>http://localhost:11434</code> (zero API key required).</p>
            </div>
            <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between">
              <div>
                <p className="font-medium text-zinc-200">OmniDev Studio</p>
                <p className="text-[11px] text-zinc-500 font-mono">Current version: v{appVersion}</p>
              </div>
              {onCheckUpdates && (
                <button
                  onClick={onCheckUpdates}
                  className="flex items-center space-x-1.5 px-2.5 py-1 bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.08] text-zinc-200 rounded text-[11px] font-medium transition-colors"
                >
                  <RotateCw className="w-3 h-3" />
                  <span>Check for Updates</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-[#0d0f13] border-t border-white/[0.07] flex justify-end">
          <button
            onClick={onClose}
            className="px-3 py-1 bg-white/[0.07] hover:bg-white/[0.12] text-zinc-200 rounded text-xs font-medium"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
