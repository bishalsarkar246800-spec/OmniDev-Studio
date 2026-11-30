import React, { useState, useEffect } from 'react'
import Editor, { useMonaco } from '@monaco-editor/react'
import {
  Files,
  Search,
  GitFork,
  Bug,
  LayoutGrid,
  Settings,
  ChevronRight,
  ChevronDown,
  X,
  Play,
  RotateCw,
  Terminal as TerminalIcon,
  Maximize2,
  Trash2,
  FilePlus,
  FolderPlus,
  Palette,
  Globe,
  Radio,
  CheckCheck
} from 'lucide-react'
import { FileTree, FileNode } from './components/FileTree'
import { TerminalPane } from './components/TerminalPane'
import { LivePreview } from './components/LivePreview'
import { ChatSidebar } from './components/ChatSidebar'
import { WebAIPane } from './components/WebAIPane'
import { SettingsModal } from './components/SettingsModal'
import { DiffReviewModal } from './components/DiffReviewModal'
import { NewItemModal } from './components/NewItemModal'
import { POPULAR_THEMES, registerAllThemes, applyMonacoTheme } from './services/themes'

export default function App() {
  const [projectPath, setProjectPath] = useState<string | null>('/Users/apple/Documents/CSE PROJECT/OmniDev-Studio')
  const [fileTree, setFileTree] = useState<FileNode[]>([])
  const [openTabs, setOpenTabs] = useState<string[]>([])
  const [activeFilePath, setActiveFilePath] = useState<string | null>(null)
  const [fileContents, setFileContents] = useState<{ [path: string]: string }>({})
  const [detectedUrl, setDetectedUrl] = useState<string | null>(null)
  
  // Theme state: defaults to user's favorite JellyFish
  const [selectedTheme, setSelectedTheme] = useState<string>(() => {
    return localStorage.getItem('omnidev_theme') || 'jellyfish'
  })
  
  const monaco = useMonaco()

  // Full Chrome Theme Tokens
  const theme = POPULAR_THEMES.find((t) => t.id === selectedTheme) || POPULAR_THEMES[0]

  // Activity Bar Navigation: 'files' | 'search' | 'git' | 'web_ai' | 'preview'
  const [activeSidebarNav, setActiveSidebarNav] = useState<'files' | 'search' | 'git' | 'web_ai' | 'preview'>('files')
  const [showSidebar, setShowSidebar] = useState(true)
  const [showTerminal, setShowTerminal] = useState(true)
  const [terminalTab, setTerminalTab] = useState<'terminal' | 'problems' | 'output' | 'ports'>('terminal')
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)

  // New Item Modal
  const [newItemModal, setNewItemModal] = useState<{
    isOpen: boolean
    parentPath: string | null
    type: 'file' | 'folder'
  }>({
    isOpen: false,
    parentPath: null,
    type: 'file'
  })

  // Git state
  const [gitStatus, setGitStatus] = useState<{ branch: string; modified: number; files: string[] }>({
    branch: 'main',
    modified: 0,
    files: []
  })
  const [isPushing, setIsPushing] = useState(false)

  // Diff Review Modal state
  const [diffModal, setDiffModal] = useState<{
    isOpen: boolean
    proposedContent: string
  }>({ isOpen: false, proposedContent: '' })

  const refreshFiles = async () => {
    if (!projectPath || !window.electronAPI) return
    const tree = await window.electronAPI.readDirectory(projectPath)
    setFileTree(tree)
    const status = await window.electronAPI.gitGetStatus(projectPath)
    setGitStatus(status)
  }

  useEffect(() => {
    refreshFiles()

    const removeUrlListener = window.electronAPI?.onLocalUrlDetected((url) => {
      setDetectedUrl(url)
    })

    return () => {
      removeUrlListener?.()
    }
  }, [projectPath])

  // Apply Monaco Theme and Sync Colors
  useEffect(() => {
    if (monaco) {
      registerAllThemes(monaco)
      applyMonacoTheme(monaco, selectedTheme)
      localStorage.setItem('omnidev_theme', selectedTheme)
    }
  }, [monaco, selectedTheme])

  const handleOpenFolder = async () => {
    if (!window.electronAPI) return
    const path = await window.electronAPI.openFolderDialog()
    if (path) {
      setProjectPath(path)
      setOpenTabs([])
      setActiveFilePath(null)
    }
  }

  const handleSelectFile = async (path: string) => {
    if (!openTabs.includes(path)) {
      setOpenTabs((prev) => [...prev, path])
    }
    setActiveFilePath(path)

    if (fileContents[path] === undefined && window.electronAPI) {
      const content = await window.electronAPI.readFile(path)
      setFileContents((prev) => ({ ...prev, [path]: content }))
    }
  }

  const handleCloseTab = (path: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const remaining = openTabs.filter((t) => t !== path)
    setOpenTabs(remaining)
    if (activeFilePath === path) {
      setActiveFilePath(remaining.length > 0 ? remaining[remaining.length - 1] : null)
    }
  }

  const handleSaveActiveFile = async () => {
    if (!activeFilePath || !window.electronAPI) return
    const content = fileContents[activeFilePath] || ''
    await window.electronAPI.writeFile(activeFilePath, content)
    refreshFiles()
  }

  const handleTriggerNewItem = (parentPath: string | null, type: 'file' | 'folder') => {
    setNewItemModal({
      isOpen: true,
      parentPath: parentPath || projectPath,
      type
    })
  }

  const handleConfirmCreateItem = async (name: string, type: 'file' | 'folder') => {
    if (!window.electronAPI) return
    const targetParent = newItemModal.parentPath || projectPath
    if (!targetParent) return

    const fullPath = `${targetParent}/${name}`
    if (type === 'file') {
      await window.electronAPI.createFile(fullPath)
      await refreshFiles()
      handleSelectFile(fullPath)
    } else {
      await window.electronAPI.createDirectory(fullPath)
      await refreshFiles()
    }
  }

  const handleDeleteFile = async (targetPath: string) => {
    if (!window.electronAPI || !confirm(`Delete ${targetPath.split('/').pop()}?`)) return
    await window.electronAPI.deleteItem(targetPath)
    setOpenTabs((prev) => prev.filter((t) => t !== targetPath))
    if (activeFilePath === targetPath) setActiveFilePath(null)
    refreshFiles()
  }

  const handleGitPush = async () => {
    if (!projectPath || !window.electronAPI || isPushing) return
    setIsPushing(true)
    const commitMsg = await window.electronAPI.gitGenerateCommitMessage(projectPath)
    await window.electronAPI.gitCommit(projectPath, commitMsg)
    const pushResult = await window.electronAPI.gitPush(projectPath)
    setIsPushing(false)
    alert(pushResult.output)
    refreshFiles()
  }

  return (
    <div
      className="flex flex-col h-screen w-screen overflow-hidden font-sans select-none text-[#cccccc]"
      style={{ backgroundColor: theme.editorBg }}
    >
      {/* 1. VS CODE TITLE BAR */}
      <div
        className="h-[35px] flex items-center justify-between px-3 border-b text-xs shrink-0 select-none z-10"
        style={{
          backgroundColor: theme.titleBarBg,
          borderColor: theme.borderColor,
          color: '#cccccc'
        }}
      >
        {/* macOS traffic light spacing & Center Title Search Bar */}
        <div className="flex items-center space-x-4">
          <div className="w-14" /> {/* Traffic lights offset */}
          <div className="flex items-center space-x-1.5 text-gray-400">
            <span className="font-semibold text-gray-200">OmniDev Studio</span>
            <span>—</span>
            <span className="truncate max-w-[280px]">
              {activeFilePath ? activeFilePath.replace('/Users/apple/', '~/') : projectPath?.replace('/Users/apple/', '~/')}
            </span>
          </div>
        </div>

        {/* Global Search Bar (VS Code Style) */}
        <div className="flex-1 max-w-md mx-4">
          <div
            className="flex items-center justify-center space-x-2 py-1 px-4 rounded-md border text-xs cursor-pointer hover:border-gray-500 transition-colors"
            style={{
              backgroundColor: theme.editorBg,
              borderColor: theme.borderColor
            }}
          >
            <Search className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-gray-400">OmniDev Studio (Search files, commands...)</span>
          </div>
        </div>

        {/* Right Quick Controls & Theme Selector */}
        <div className="flex items-center space-x-3">
          {/* Theme Dropdown */}
          <div
            className="flex items-center space-x-1.5 px-2 py-0.5 rounded border text-xs"
            style={{
              backgroundColor: theme.sideBarBg,
              borderColor: theme.borderColor
            }}
          >
            <Palette className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
            <select
              value={selectedTheme}
              onChange={(e) => {
                const nextTheme = e.target.value
                setSelectedTheme(nextTheme)
                if (monaco) {
                  applyMonacoTheme(monaco, nextTheme)
                }
              }}
              className="bg-transparent text-xs text-gray-200 outline-none cursor-pointer"
            >
              {POPULAR_THEMES.map((t) => (
                <option key={t.id} value={t.id} className="bg-[#121620] text-gray-200">
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-1 hover:text-white rounded"
            title="Settings (BYOK API Keys)"
          >
            <Settings className="w-4 h-4 text-gray-400 hover:text-white" />
          </button>
        </div>
      </div>

      {/* 2. MAIN HORIZONTAL BODY (ACTIVITY BAR + SIDEBAR + WORKSPACE) */}
      <div className="flex-1 flex overflow-hidden">
        {/* A. VS CODE ACTIVITY BAR (FAR LEFT) */}
        <div
          className="w-[48px] flex flex-col justify-between items-center py-2 border-r shrink-0 z-20"
          style={{
            backgroundColor: theme.activityBarBg,
            borderColor: theme.borderColor
          }}
        >
          {/* Top Activity Icons */}
          <div className="flex flex-col space-y-4">
            <button
              onClick={() => {
                if (activeSidebarNav === 'files') setShowSidebar(!showSidebar)
                else {
                  setActiveSidebarNav('files')
                  setShowSidebar(true)
                }
              }}
              title="Explorer (Cmd+Shift+E)"
              className={`p-2 rounded relative ${
                activeSidebarNav === 'files' && showSidebar
                  ? 'text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {activeSidebarNav === 'files' && showSidebar && (
                <span
                  className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-r"
                  style={{ backgroundColor: theme.accentColor }}
                />
              )}
              <Files className="w-5 h-5" />
            </button>

            <button
              onClick={() => {
                if (activeSidebarNav === 'git') setShowSidebar(!showSidebar)
                else {
                  setActiveSidebarNav('git')
                  setShowSidebar(true)
                }
              }}
              title="Source Control"
              className={`p-2 rounded relative ${
                activeSidebarNav === 'git' && showSidebar
                  ? 'text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {activeSidebarNav === 'git' && showSidebar && (
                <span
                  className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-r"
                  style={{ backgroundColor: theme.accentColor }}
                />
              )}
              <GitFork className="w-5 h-5" />
              {gitStatus.modified > 0 && (
                <span
                  className="absolute top-1 right-1 px-1 rounded-full text-[9px] font-bold text-white"
                  style={{ backgroundColor: theme.accentColor }}
                >
                  {gitStatus.modified}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                if (activeSidebarNav === 'web_ai') setShowSidebar(!showSidebar)
                else {
                  setActiveSidebarNav('web_ai')
                  setShowSidebar(true)
                }
              }}
              title="Web AI (Gemini, ChatGPT, Claude)"
              className={`p-2 rounded relative ${
                activeSidebarNav === 'web_ai' && showSidebar
                  ? 'text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {activeSidebarNav === 'web_ai' && showSidebar && (
                <span
                  className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-r"
                  style={{ backgroundColor: theme.accentColor }}
                />
              )}
              <Globe className="w-5 h-5 text-indigo-400" />
            </button>

            <button
              onClick={() => {
                if (activeSidebarNav === 'preview') setShowSidebar(!showSidebar)
                else {
                  setActiveSidebarNav('preview')
                  setShowSidebar(true)
                }
              }}
              title="Live Browser Preview"
              className={`p-2 rounded relative ${
                activeSidebarNav === 'preview' && showSidebar
                  ? 'text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {activeSidebarNav === 'preview' && showSidebar && (
                <span
                  className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-r"
                  style={{ backgroundColor: theme.accentColor }}
                />
              )}
              <Radio className="w-5 h-5 text-emerald-400" />
            </button>
          </div>

          {/* Bottom Settings Icon */}
          <div className="flex flex-col space-y-3">
            <button
              onClick={() => setIsSettingsOpen(true)}
              title="Settings"
              className="p-2 text-gray-400 hover:text-white"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* B. VS CODE PRIMARY SIDEBAR */}
        {showSidebar && (
          <div
            className="w-64 flex flex-col border-r shrink-0 select-none"
            style={{
              backgroundColor: theme.sideBarBg,
              borderColor: theme.borderColor
            }}
          >
            {activeSidebarNav === 'files' && (
              <>
                <div
                  className="flex items-center justify-between px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-gray-400 border-b"
                  style={{ borderColor: theme.borderColor }}
                >
                  <span>Explorer</span>
                  <div className="flex items-center space-x-1">
                    {projectPath && (
                      <>
                        <button
                          onClick={() => handleTriggerNewItem(projectPath, 'file')}
                          title="New File"
                          className="p-1 hover:text-white rounded"
                        >
                          <FilePlus className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleTriggerNewItem(projectPath, 'folder')}
                          title="New Folder"
                          className="p-1 hover:text-white rounded"
                        >
                          <FolderPlus className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    <button
                      onClick={handleOpenFolder}
                      title="Open Folder"
                      className="p-1 hover:text-white rounded"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-1.5">
                  <FileTree
                    files={fileTree}
                    activeFilePath={activeFilePath}
                    onSelectFile={handleSelectFile}
                    onCreateFile={(parent) => handleTriggerNewItem(parent, 'file')}
                    onDeleteFile={handleDeleteFile}
                  />
                </div>
              </>
            )}

            {activeSidebarNav === 'git' && (
              <div className="p-3 flex flex-col space-y-3 text-xs">
                <span className="uppercase tracking-wider font-semibold text-gray-400">Source Control</span>
                <div
                  className="p-2 rounded border"
                  style={{ backgroundColor: theme.editorBg, borderColor: theme.borderColor }}
                >
                  <p className="font-medium text-gray-200">Branch: {gitStatus.branch}</p>
                  <p className="text-gray-400 mt-1">{gitStatus.modified} modified files</p>
                </div>
                <button
                  onClick={handleGitPush}
                  disabled={isPushing}
                  className="w-full py-1.5 rounded font-medium text-white shadow transition-all"
                  style={{ backgroundColor: theme.accentColor }}
                >
                  {isPushing ? 'Pushing...' : 'Commit & Push to GitHub'}
                </button>
              </div>
            )}

            {activeSidebarNav === 'web_ai' && (
              <div className="flex-1 h-full">
                <WebAIPane />
              </div>
            )}

            {activeSidebarNav === 'preview' && (
              <div className="flex-1 h-full">
                <LivePreview detectedUrl={detectedUrl} />
              </div>
            )}
          </div>
        )}

        {/* C. CENTER WORKSPACE (TABS + MONACO EDITOR + TERMINAL DOCK) */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Tab Bar */}
          <div
            className="h-[35px] flex items-center justify-between border-b overflow-x-auto shrink-0 select-none"
            style={{
              backgroundColor: theme.tabsBg,
              borderColor: theme.borderColor
            }}
          >
            <div className="flex items-center h-full">
              {openTabs.map((tabPath) => (
                <div
                  key={tabPath}
                  onClick={() => setActiveFilePath(tabPath)}
                  className={`flex items-center space-x-2 px-3.5 h-full text-xs cursor-pointer border-r ${
                    activeFilePath === tabPath
                      ? 'text-white font-medium border-t-2'
                      : 'text-gray-400 hover:text-gray-200'
                  }`}
                  style={{
                    backgroundColor: activeFilePath === tabPath ? theme.editorBg : 'transparent',
                    borderColor: theme.borderColor,
                    borderTopColor: activeFilePath === tabPath ? theme.accentColor : 'transparent'
                  }}
                >
                  <span>{tabPath.split('/').pop()}</span>
                  <button
                    onClick={(e) => handleCloseTab(tabPath, e)}
                    className="p-0.5 hover:text-red-400 rounded"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Breadcrumb Bar */}
          {activeFilePath && (
            <div
              className="h-[22px] px-4 flex items-center text-[11px] text-gray-400 border-b space-x-1"
              style={{
                backgroundColor: theme.editorBg,
                borderColor: theme.borderColor
              }}
            >
              <span>{projectPath?.split('/').pop()}</span>
              <span>›</span>
              <span className="text-gray-200 font-medium">{activeFilePath.split('/').pop()}</span>
            </div>
          )}

          {/* Editor Canvas */}
          <div className="flex-1 w-full overflow-hidden" style={{ backgroundColor: theme.editorBg }}>
            {activeFilePath ? (
              <Editor
                height="100%"
                path={activeFilePath}
                value={fileContents[activeFilePath] || ''}
                onChange={(value) => {
                  setFileContents((prev) => ({ ...prev, [activeFilePath]: value || '' }))
                }}
                theme={selectedTheme}
                beforeMount={(m) => {
                  registerAllThemes(m)
                  applyMonacoTheme(m, selectedTheme)
                }}
                options={{
                  fontFamily: 'Menlo, Monaco, "Courier New", monospace',
                  fontSize: 13,
                  automaticLayout: true,
                  minimap: { enabled: true },
                  scrollBeyondLastLine: false,
                  lineNumbers: 'on',
                  cursorBlinking: 'smooth',
                  smoothScrolling: true,
                  padding: { top: 12 }
                }}
              />
            ) : (
              /* VS Code Watermark Welcome Screen */
              <div
                className="h-full flex flex-col items-center justify-center space-y-4 select-none"
                style={{ backgroundColor: theme.editorBg }}
              >
                {/* VS Code Large Watermark Logo */}
                <div className="opacity-15">
                  <svg width="180" height="180" viewBox="0 0 100 100" fill="currentColor">
                    <path d="M72.1 13.9L53.9 31.4 34.6 16.6c-2.3-1.8-5.6-1.3-7.4 1L12.5 35.8c-1.8 2.3-1.3 5.6 1 7.4l15.9 12.2L13.5 67.6c-2.3 1.8-2.8 5.1-1 7.4l14.7 18.2c1.8 2.3 5.1 2.8 7.4 1l19.3-14.8 18.2 17.5c2.1 2 5.5 1.7 7.4-.5l13.9-15.5c1.9-2.1 1.7-5.5-.4-7.4L78.6 60.1 94 48.3c2.3-1.8 2.8-5.1 1-7.4L81.1 25.4c-1.9-2.2-5.3-2.5-7.4-.5zM71.5 50.1l-18.4 14.1L36.3 51.2l16.8-13 18.4 11.9z" />
                  </svg>
                </div>

                {/* Keyboard Shortcuts List */}
                <div className="flex flex-col space-y-2 text-xs text-gray-400">
                  <div className="flex items-center justify-between space-x-12">
                    <span>Open File or Folder</span>
                    <span className="font-mono text-gray-500">⌘ O</span>
                  </div>
                  <div className="flex items-center justify-between space-x-12">
                    <span>Toggle Terminal</span>
                    <span className="font-mono text-gray-500">⌘ J</span>
                  </div>
                  <div className="flex items-center justify-between space-x-12">
                    <span>Toggle Sidebar</span>
                    <span className="font-mono text-gray-500">⌘ B</span>
                  </div>
                  <div className="flex items-center justify-between space-x-12">
                    <span>Save File</span>
                    <span className="font-mono text-gray-500">⌘ S</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* D. VS CODE BOTTOM PANEL (TERMINAL / PROBLEMS / OUTPUT) */}
          {showTerminal && (
            <div
              className="h-64 flex flex-col border-t select-none"
              style={{
                backgroundColor: theme.terminalBg,
                borderColor: theme.borderColor
              }}
            >
              {/* Bottom Panel Header */}
              <div
                className="h-[30px] flex items-center justify-between px-3 border-b text-xs shrink-0"
                style={{
                  backgroundColor: theme.tabsBg,
                  borderColor: theme.borderColor
                }}
              >
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => setTerminalTab('problems')}
                    className={`uppercase text-[11px] font-semibold tracking-wider ${
                      terminalTab === 'problems' ? 'text-white border-b-2' : 'text-gray-400 hover:text-white'
                    }`}
                    style={{ borderBottomColor: theme.accentColor }}
                  >
                    Problems
                  </button>
                  <button
                    onClick={() => setTerminalTab('output')}
                    className={`uppercase text-[11px] font-semibold tracking-wider ${
                      terminalTab === 'output' ? 'text-white border-b-2' : 'text-gray-400 hover:text-white'
                    }`}
                    style={{ borderBottomColor: theme.accentColor }}
                  >
                    Output
                  </button>
                  <button
                    onClick={() => setTerminalTab('terminal')}
                    className={`uppercase text-[11px] font-semibold tracking-wider ${
                      terminalTab === 'terminal' ? 'text-white border-b-2' : 'text-gray-400 hover:text-white'
                    }`}
                    style={{ borderBottomColor: theme.accentColor }}
                  >
                    Terminal
                  </button>
                  <button
                    onClick={() => setTerminalTab('ports')}
                    className={`uppercase text-[11px] font-semibold tracking-wider ${
                      terminalTab === 'ports' ? 'text-white border-b-2' : 'text-gray-400 hover:text-white'
                    }`}
                    style={{ borderBottomColor: theme.accentColor }}
                  >
                    Ports
                  </button>
                </div>

                <div className="flex items-center space-x-2">
                  <button onClick={() => setShowTerminal(false)} className="hover:text-white">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Panel Content */}
              <div className="flex-1 w-full overflow-hidden">
                {terminalTab === 'terminal' ? (
                  <TerminalPane />
                ) : (
                  <div className="p-4 text-xs text-gray-400">
                    {terminalTab === 'problems' && 'No problems detected in workspace.'}
                    {terminalTab === 'output' && 'Ready.'}
                    {terminalTab === 'ports' && (detectedUrl ? `Active port: ${detectedUrl}` : 'No active forwarded ports.')}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. VS CODE STATUS BAR (BOTTOM) */}
      <div
        className="h-[22px] flex items-center justify-between px-3 text-[11px] text-white select-none shrink-0"
        style={{ backgroundColor: theme.statusBarBg }}
      >
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1 cursor-pointer">
            <GitFork className="w-3 h-3" />
            <span>{gitStatus.branch}</span>
          </div>
          <div className="flex items-center space-x-1">
            <CheckCheck className="w-3 h-3" />
            <span>0</span>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <span>UTF-8</span>
          <span>Spaces: 2</span>
          <span>TypeScript React</span>
          <span className="font-semibold">{theme.name}</span>
        </div>
      </div>

      {/* Modals */}
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      <NewItemModal
        isOpen={newItemModal.isOpen}
        parentPath={newItemModal.parentPath}
        type={newItemModal.type}
        onClose={() => setNewItemModal({ ...newItemModal, isOpen: false })}
        onCreate={handleConfirmCreateItem}
      />
    </div>
  )
}
