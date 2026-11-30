import React, { useState, useEffect } from 'react'
import { X, Key, ShieldCheck, Check } from 'lucide-react'

interface SettingsModalProps {
  isOpen: boolean
  onClose: () => void
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const [keys, setKeys] = useState<{ [provider: string]: string }>({
    gemini: '',
    openai: '',
    deepseek: '',
    claude: ''
  })
  const [savedStatus, setSavedStatus] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen && window.electronAPI) {
      const load = async () => {
        const gemini = await window.electronAPI.getApiKey('gemini')
        const openai = await window.electronAPI.getApiKey('openai')
        const deepseek = await window.electronAPI.getApiKey('deepseek')
        const claude = await window.electronAPI.getApiKey('claude')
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
      <div className="bg-[#0e1117] border border-[#1e2430] w-full max-w-md rounded-lg shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#1e2430]">
          <div className="flex items-center space-x-2">
            <Key className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-semibold text-gray-200">AI Provider Settings (BYOK)</h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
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

          {/* Local Ollama Info */}
          <div className="pt-2 border-t border-[#1e2430] text-gray-400">
            <p className="font-medium text-gray-300 mb-1">Local Ollama</p>
            <p>Automatically connected via <code>http://localhost:11434</code> (zero API key required).</p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-[#090a0f] border-t border-[#1e2430] flex justify-end">
          <button
            onClick={onClose}
            className="px-3 py-1 bg-[#1e2430] hover:bg-[#283142] text-gray-200 rounded text-xs font-medium"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
