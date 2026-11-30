import React, { useEffect, useRef, useState } from 'react'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import { WebLinksAddon } from '@xterm/addon-web-links'
import '@xterm/xterm/css/xterm.css'
import { Plus, X, Terminal as TerminalIcon } from 'lucide-react'

interface TerminalTab {
  id: string
  name: string
}

export const TerminalPane: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [tabs, setTabs] = useState<TerminalTab[]>([])
  const [activeTabId, setActiveTabId] = useState<string | null>(null)
  
  const terminalInstances = useRef<Map<string, { term: Terminal; fit: FitAddon }>>(new Map())

  const createNewTab = async () => {
    if (!window.electronAPI) return
    const id = await window.electronAPI.terminalCreate({ cols: 80, rows: 20 })
    const newTab: TerminalTab = { id, name: `zsh (${tabs.length + 1})` }
    setTabs((prev) => [...prev, newTab])
    setActiveTabId(id)
  }

  const closeTab = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    window.electronAPI?.terminalKill(id)
    terminalInstances.current.delete(id)
    setTabs((prev) => {
      const remaining = prev.filter((t) => t.id !== id)
      if (activeTabId === id && remaining.length > 0) {
        setActiveTabId(remaining[0].id)
      } else if (remaining.length === 0) {
        setActiveTabId(null)
      }
      return remaining
    })
  }

  useEffect(() => {
    if (tabs.length === 0) {
      createNewTab()
    }
  }, [])

  useEffect(() => {
    if (!activeTabId || !containerRef.current) return

    // Hide all existing terminals
    terminalInstances.current.forEach((instance) => {
      if (instance.term.element) {
        instance.term.element.style.display = 'none'
      }
    })

    if (!terminalInstances.current.has(activeTabId)) {
      const term = new Terminal({
        theme: {
          background: '#090a0f',
          foreground: '#f3f4f6',
          cursor: '#6366f1',
          black: '#1f242f',
          red: '#f87171',
          green: '#4ade80',
          yellow: '#facc15',
          blue: '#60a5fa',
          magenta: '#c084fc',
          cyan: '#38bdf8',
          white: '#f3f4f6'
        },
        fontFamily: 'Menlo, Monaco, "Courier New", monospace',
        fontSize: 12.5,
        cursorBlink: true,
        allowProposedApi: true
      })

      const fitAddon = new FitAddon()
      term.loadAddon(fitAddon)
      term.loadAddon(new WebLinksAddon())

      term.open(containerRef.current)
      fitAddon.fit()

      term.onData((data) => {
        window.electronAPI?.terminalWrite(activeTabId, data)
      })

      terminalInstances.current.set(activeTabId, { term, fit: fitAddon })
    } else {
      const instance = terminalInstances.current.get(activeTabId)
      if (instance?.term.element) {
        instance.term.element.style.display = 'block'
        instance.fit.fit()
        instance.term.focus()
      }
    }

    const removeListener = window.electronAPI?.onTerminalData((id, data) => {
      const target = terminalInstances.current.get(id)
      target?.term.write(data)
    })

    const handleResize = () => {
      const instance = terminalInstances.current.get(activeTabId)
      if (instance) {
        instance.fit.fit()
        window.electronAPI?.terminalResize(activeTabId, instance.term.cols, instance.term.rows)
      }
    }
    window.addEventListener('resize', handleResize)

    return () => {
      removeListener?.()
      window.removeEventListener('resize', handleResize)
    }
  }, [activeTabId])

  return (
    <div className="flex flex-col h-full w-full bg-[#090a0f] border-t border-[#1e2430]">
      {/* Terminal tab bar */}
      <div className="flex items-center justify-between px-3 py-1 bg-[#0e1117] border-b border-[#1e2430]">
        <div className="flex items-center space-x-1 overflow-x-auto">
          {tabs.map((tab) => (
            <div
              key={tab.id}
              onClick={() => setActiveTabId(tab.id)}
              className={`flex items-center space-x-1.5 px-2.5 py-1 text-xs cursor-pointer rounded-t ${
                activeTabId === tab.id
                  ? 'bg-[#090a0f] text-indigo-400 font-medium border-t-2 border-indigo-500'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-[#161a23]'
              }`}
            >
              <TerminalIcon className="w-3 h-3" />
              <span>{tab.name}</span>
              {tabs.length > 1 && (
                <button onClick={(e) => closeTab(tab.id, e)} className="hover:text-red-400">
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
          <button
            onClick={createNewTab}
            title="New Terminal Tab"
            className="p-1 hover:text-white text-gray-400 hover:bg-[#1e2430] rounded transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Terminal Canvas */}
      <div ref={containerRef} className="flex-1 w-full overflow-hidden p-2" />
    </div>
  )
}
