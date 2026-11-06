import React, { useState, useRef, useEffect } from 'react'
import {
  Send,
  Sparkles,
  Bot,
  User,
  Copy,
  Check,
  FileText,
  RotateCw,
  FolderSync
} from 'lucide-react'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface ChatSidebarProps {
  activeFilePath: string | null
  activeFileContent: string
  projectPath: string | null
  onApplyCodeToFile: (code: string) => void
  onOpenDiffReview: (proposedContent: string) => void
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({
  activeFilePath,
  activeFileContent,
  projectPath,
  onApplyCodeToFile,
  onOpenDiffReview
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        'Hello! I am your OmniDev AI Assistant. Select any model (Gemini, DeepSeek, ChatGPT, Claude, or Ollama) or tag `@file` in your prompt to get started.'
    }
  ])
  const [input, setInput] = useState('')
  const [provider, setProvider] = useState('gemini')
  const [model, setModel] = useState('gemini-1.5-flash')
  const [isStreaming, setIsStreaming] = useState(false)
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Update default model on provider change
  const handleProviderChange = (newProvider: string) => {
    setProvider(newProvider)
    switch (newProvider) {
      case 'gemini':
        setModel('gemini-1.5-flash')
        break
      case 'openai':
        setModel('gpt-4o')
        break
      case 'deepseek':
        setModel('deepseek-chat')
        break
      case 'claude':
        setModel('claude-3-5-sonnet-20241022')
        break
      case 'ollama':
        setModel('llama3')
        break
    }
  }

  const handleSend = () => {
    if (!input.trim() || isStreaming) return

    let promptText = input.trim()

    // Handle @file tagging
    if (promptText.includes('@file') && activeFilePath) {
      promptText = promptText.replace(
        '@file',
        `\n[Context: Active File (${activeFilePath})]:\n\`\`\`\n${activeFileContent.slice(0, 4000)}\n\`\`\`\n`
      )
    }

    const newMessages: Message[] = [...messages, { role: 'user', content: promptText }]
    setMessages(newMessages)
    setInput('')
    setIsStreaming(true)

    // Add placeholder assistant message
    setMessages((prev) => [...prev, { role: 'assistant', content: '' }])

    let accumulatedResponse = ''

    window.electronAPI?.aiChatStream(
      {
        provider,
        model,
        messages: newMessages.map((m) => ({ role: m.role, content: m.content }))
      },
      (chunk) => {
        accumulatedResponse += chunk
        setMessages((prev) => {
          const updated = [...prev]
          updated[updated.length - 1] = {
            role: 'assistant',
            content: accumulatedResponse
          }
          return updated
        })
      },
      (fullResponse) => {
        setIsStreaming(false)
      },
      (error) => {
        setIsStreaming(false)
        setMessages((prev) => {
          const updated = [...prev]
          updated[updated.length - 1] = {
            role: 'assistant',
            content: `⚠️ ${error}`
          }
          return updated
        })
      }
    )
  }

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text)
    setCopiedIndex(index)
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  const extractCodeBlock = (markdown: string): string | null => {
    const match = markdown.match(/```(?:[a-zA-Z]*\n)?([\s\S]*?)```/)
    return match ? match[1].trim() : null
  }

  return (
    <div className="flex flex-col h-full w-full bg-[#111317] border-l border-zinc-800/80">
      {/* Header controls */}
      <div className="flex items-center justify-between px-3 py-2 bg-[#14171d] border-b border-zinc-800/80">
        <div className="flex items-center space-x-1.5">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-semibold text-zinc-200">AI Assistant</span>
        </div>

        <div className="flex items-center space-x-1">
          <select
            value={provider}
            onChange={(e) => handleProviderChange(e.target.value)}
            className="bg-[#181b21] border border-zinc-700/80 text-zinc-200 text-[11px] rounded px-1.5 py-0.5 outline-none"
          >
            <option value="gemini">Gemini</option>
            <option value="deepseek">DeepSeek</option>
            <option value="openai">OpenAI</option>
            <option value="claude">Claude</option>
            <option value="ollama">Ollama</option>
          </select>

          <input
            type="text"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-24 bg-[#181b21] border border-zinc-700/80 text-zinc-200 text-[11px] rounded px-1.5 py-0.5 outline-none"
            placeholder="model id"
          />
        </div>
      </div>

      {/* Messages list */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.map((m, idx) => {
          const codeBlock = m.role === 'assistant' ? extractCodeBlock(m.content) : null

          return (
            <div
              key={idx}
              className={`flex flex-col space-y-1 text-xs ${
                m.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div className="flex items-center space-x-1 text-gray-500 text-[10px]">
                {m.role === 'user' ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3 text-indigo-400" />}
                <span>{m.role === 'user' ? 'You' : `${provider} (${model})`}</span>
              </div>

              <div
                className={`p-2.5 rounded-lg max-w-[95%] leading-relaxed break-words whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-[#121620] text-gray-200 border border-[#1e2430]'
                }`}
              >
                {m.content}
              </div>

              {codeBlock && (
                <div className="flex items-center space-x-2 pt-1">
                  <button
                    onClick={() => copyToClipboard(codeBlock, idx)}
                    className="flex items-center space-x-1 text-[11px] text-gray-400 hover:text-white px-2 py-0.5 bg-[#161a23] border border-[#1e2430] rounded"
                  >
                    {copiedIndex === idx ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy Code</span>
                      </>
                    )}
                  </button>

                  {activeFilePath && (
                    <button
                      onClick={() => onOpenDiffReview(codeBlock)}
                      className="flex items-center space-x-1 text-[11px] text-indigo-300 hover:text-white px-2 py-0.5 bg-indigo-950/60 border border-indigo-800/40 rounded"
                    >
                      <FolderSync className="w-3 h-3" />
                      <span>Review Diff</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input box */}
      <div className="p-2.5 bg-[#0e1117] border-t border-[#1e2430] space-y-1.5">
        {activeFilePath && (
          <div className="flex items-center space-x-1 text-[11px] text-gray-400">
            <FileText className="w-3 h-3 text-indigo-400" />
            <span className="truncate max-w-[200px]">{activeFilePath.split('/').pop()}</span>
            <button
              onClick={() => setInput((prev) => `${prev} @file `)}
              className="text-indigo-400 hover:underline ml-1"
            >
              + Tag @file
            </button>
          </div>
        )}

        <div className="flex items-center space-x-1.5">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSend()
              }
            }}
            placeholder="Ask anything or generate code... (Shift+Enter for newline)"
            rows={2}
            className="flex-1 bg-[#090a0f] border border-[#1e2430] focus:border-indigo-500 rounded p-2 text-xs text-gray-200 outline-none resize-none"
          />
          <button
            onClick={handleSend}
            disabled={isStreaming}
            className="p-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded transition-colors"
          >
            {isStreaming ? <RotateCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  )
}
