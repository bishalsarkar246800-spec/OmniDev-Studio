import React, { useState, useEffect, useMemo, useRef } from 'react'
import {
  Search,
  FileCode,
  Terminal as TerminalIcon,
  Palette,
  Blocks,
  GitBranch,
  Container,
  Globe,
  Home,
  Settings,
  PanelLeft,
  PanelRight,
  RotateCw
} from 'lucide-react'
import type { FileNode } from './FileTree'
import type { ThemeTokens } from '../services/themes'

export interface CommandPaletteAction {
  id: string
  label: string
  category: string
  shortcut?: string
  icon: React.ReactNode
  run: () => void
}

function flattenFiles(nodes: FileNode[], result: FileNode[] = []): FileNode[] {
  for (const node of nodes) {
    if (!node.isDirectory) result.push(node)
    if (node.children) flattenFiles(node.children, result)
  }
  return result
}

export const CommandPalette: React.FC<{
  isOpen: boolean
  initialMode?: 'files' | 'commands'
  onClose: () => void
  fileTree: FileNode[]
  projectPath: string | null
  themes: ThemeTokens[]
  currentThemeId: string
  onSelectFile: (path: string) => void
  onSelectTheme: (themeId: string) => void
  onToggleSidebar: () => void
  onToggleTerminal: () => void
  onToggleRightPane: () => void
  onOpenWelcome: () => void
  onSwitchActivity: (activity: string) => void
  onSwitchRightTab: (tab: 'web_ai' | 'chat' | 'preview') => void
  onOpenSettings: () => void
  onCheckUpdates?: () => void
}> = ({
  isOpen,
  initialMode = 'files',
  onClose,
  fileTree,
  projectPath,
  themes,
  currentThemeId,
  onSelectFile,
  onSelectTheme,
  onToggleSidebar,
  onToggleTerminal,
  onToggleRightPane,
  onOpenWelcome,
  onSwitchActivity,
  onSwitchRightTab,
  onOpenSettings,
  onCheckUpdates
}) => {
  const [query, setQuery] = useState('')
  const [selectedIdx, setSelectedIdx] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen) {
      setQuery(initialMode === 'commands' ? '>' : '')
      setSelectedIdx(0)
      setTimeout(() => inputRef.current?.focus(), 20)
    }
  }, [isOpen, initialMode])

  const allFiles = useMemo(() => flattenFiles(fileTree), [fileTree])

  const commands: CommandPaletteAction[] = useMemo(
    () => [
      {
        id: 'welcome',
        label: 'View: Show Welcome Page',
        category: 'View',
        icon: <Home className="w-3.5 h-3.5 text-sky-400" />,
        run: onOpenWelcome
      },
      {
        id: 'terminal',
        label: 'View: Toggle Terminal',
        category: 'View',
        shortcut: '⌘J',
        icon: <TerminalIcon className="w-3.5 h-3.5 text-emerald-400" />,
        run: onToggleTerminal
      },
      {
        id: 'sidebar',
        label: 'View: Toggle Primary Side Bar',
        category: 'View',
        shortcut: '⌘B',
        icon: <PanelLeft className="w-3.5 h-3.5 text-gray-300" />,
        run: onToggleSidebar
      },
      {
        id: 'rightpane',
        label: 'View: Toggle Agents & Preview Pane',
        category: 'View',
        icon: <PanelRight className="w-3.5 h-3.5 text-indigo-400" />,
        run: onToggleRightPane
      },
      {
        id: 'extensions',
        label: 'View: Show Extensions Marketplace',
        category: 'View',
        icon: <Blocks className="w-3.5 h-3.5 text-sky-400" />,
        run: () => onSwitchActivity('extensions')
      },
      {
        id: 'git',
        label: 'View: Show GitLens & Source Control',
        category: 'Git',
        icon: <GitBranch className="w-3.5 h-3.5 text-teal-400" />,
        run: () => onSwitchActivity('git')
      },
      {
        id: 'docker',
        label: 'View: Show Docker Containers',
        category: 'Docker',
        icon: <Container className="w-3.5 h-3.5 text-blue-400" />,
        run: () => onSwitchActivity('docker')
      },
      {
        id: 'webai',
        label: 'AI: Open Assistant Pane (Gemini / ChatGPT / Claude)',
        category: 'AI',
        icon: <Globe className="w-3.5 h-3.5 text-zinc-400" />,
        run: () => onSwitchRightTab('web_ai')
      },
      {
        id: 'settings',
        label: 'Preferences: Open API Keys & Settings',
        category: 'Preferences',
        icon: <Settings className="w-3.5 h-3.5 text-zinc-400" />,
        run: onOpenSettings
      },
      ...(onCheckUpdates
        ? [
            {
              id: 'check-updates',
              label: 'App: Check for Updates...',
              category: 'App',
              icon: <RotateCw className="w-3.5 h-3.5 text-zinc-400" />,
              run: onCheckUpdates
            }
          ]
        : []),
      ...themes.map((t) => ({
        id: `theme-${t.id}`,
        label: `Preferences: Color Theme — ${t.name}${t.id === currentThemeId ? ' (Active)' : ''}`,
        category: 'Theme',
        icon: (
          <span
            className="w-3.5 h-3.5 rounded-full border border-white/20 shrink-0"
            style={{ backgroundColor: t.accentColor }}
          />
        ),
        run: () => onSelectTheme(t.id)
      }))
    ],
    [
      themes,
      currentThemeId,
      onOpenWelcome,
      onToggleTerminal,
      onToggleSidebar,
      onToggleRightPane,
      onSwitchActivity,
      onSwitchRightTab,
      onOpenSettings,
      onCheckUpdates,
      onSelectTheme
    ]
  )

  const isCommandMode = query.startsWith('>')
  const cleanQuery = (isCommandMode ? query.slice(1) : query).trim().toLowerCase()

  const items = useMemo(() => {
    if (isCommandMode) {
      return commands
        .filter((c) => c.label.toLowerCase().includes(cleanQuery))
        .slice(0, 20)
        .map((c) => ({ type: 'command' as const, data: c }))
    }

    const matchingFiles = allFiles
      .filter((f) => {
        if (!cleanQuery) return true
        return f.name.toLowerCase().includes(cleanQuery) || f.path.toLowerCase().includes(cleanQuery)
      })
      .slice(0, 14)
      .map((f) => ({ type: 'file' as const, data: f }))

    if (!cleanQuery) {
      const topCmds = commands.slice(0, 5).map((c) => ({ type: 'command' as const, data: c }))
      return [...matchingFiles.slice(0, 8), ...topCmds]
    }
    return matchingFiles
  }, [isCommandMode, cleanQuery, allFiles, commands])

  useEffect(() => {
    setSelectedIdx(0)
  }, [query])

  if (!isOpen) return null

  const executeItem = (item: (typeof items)[number]) => {
    if (item.type === 'file') {
      onSelectFile(item.data.path)
    } else {
      item.data.run()
    }
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-start justify-center pt-12"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-lg border border-white/10 bg-[#12141a]/95 backdrop-blur-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center px-3.5 py-2.5 border-b border-white/[0.07] space-x-2.5">
          {isCommandMode ? (
            <Palette className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          ) : (
            <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          )}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                onClose()
              } else if (e.key === 'ArrowDown') {
                e.preventDefault()
                setSelectedIdx((i) => Math.min(items.length - 1, i + 1))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setSelectedIdx((i) => Math.max(0, i - 1))
              } else if (e.key === 'Enter' && items[selectedIdx]) {
                e.preventDefault()
                executeItem(items[selectedIdx])
              }
            }}
            placeholder="Search files by name (type '>' for commands & themes)..."
            className="flex-1 bg-transparent text-xs text-gray-100 placeholder-gray-500 outline-none"
          />
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-gray-400 font-mono">
            ESC
          </span>
        </div>

        <div className="max-h-80 overflow-y-auto py-1">
          {items.length === 0 ? (
            <div className="p-5 text-center text-xs text-gray-500">No matching results.</div>
          ) : (
            items.map((item, idx) => {
              const isSelected = idx === selectedIdx
              if (item.type === 'file') {
                const rel = projectPath
                  ? item.data.path.replace(`${projectPath}/`, '')
                  : item.data.path
                return (
                  <button
                    key={item.data.path}
                    onClick={() => executeItem(item)}
                    onMouseEnter={() => setSelectedIdx(idx)}
                    className={`w-full px-3.5 py-2 flex items-center justify-between text-left text-xs transition-colors ${
                      isSelected ? 'bg-[#094771] text-white' : 'text-gray-300 hover:bg-white/[0.05]'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <FileCode className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      <span className="font-medium truncate">{item.data.name}</span>
                      <span className="text-[11px] text-gray-400 truncate">{rel}</span>
                    </div>
                  </button>
                )
              }

              return (
                <button
                  key={item.data.id}
                  onClick={() => executeItem(item)}
                  onMouseEnter={() => setSelectedIdx(idx)}
                  className={`w-full px-3.5 py-2 flex items-center justify-between text-left text-xs transition-colors ${
                    isSelected ? 'bg-[#094771] text-white' : 'text-gray-300 hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    {item.data.icon}
                    <span className="truncate">{item.data.label}</span>
                  </div>
                  {item.data.shortcut && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-gray-300">
                      {item.data.shortcut}
                    </span>
                  )}
                </button>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
