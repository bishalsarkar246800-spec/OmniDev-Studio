import React, { useState, useEffect } from 'react'
import Editor, { useMonaco } from '@monaco-editor/react'
import {
  Files,
  Search,
  Bug,
  Blocks,
  Container,
  GitBranch,
  Settings,
  FolderOpen,
  UploadCloud,
  FilePlus,
  FolderPlus,
  Layers,
  Sparkles,
  Terminal as TerminalIcon,
  Eye,
  PanelLeftClose,
  PanelLeft,
  X,
  Save,
  Check,
  Palette,
  Globe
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
  
  // Theme state: defaults to JellyFish (persisted to localStorage)
  const [selectedTheme, setSelectedTheme] = useState<string>(() => {
    return localStorage.getItem('omnidev_theme') || 'jellyfish'
  })
  
  const monaco = useMonaco()
  const theme = POPULAR_THEMES.find((t) => t.id === selectedTheme) || POPULAR_THEMES[0]

  // Left Activity Bar active tab: 'files' | 'search' | 'git' | 'docker' | 'extensions'
  const [activeActivity, setActiveActivity] = useState<string>('files')
  const [showLeftSidebar, setShowLeftSidebar] = useState(true)

  // Right panel view: 'web_ai' | 'chat' | 'preview'
  const [rightTab, setRightTab] = useState<'web_ai' | 'chat' | 'preview'>('web_ai')
  const [showTerminal, setShowTerminal] = useState(true)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  // New Item (File/Folder) Modal State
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

  // Apply Monaco Theme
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
    setSaveSuccess(true)
    setTimeout(() => setSaveSuccess(false), 2000)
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
      className="flex flex-col h-screen w-screen overflow-hidden font-sans select-none text-gray-200"
      style={{ backgroundColor: theme.editorBg }}
    >
      {/* 1. TOP HEADER TITLEBAR */}
      <div
        className="h-9 border-b flex items-center justify-between px-3 select-none shrink-0"
        style={{ backgroundColor: theme.titleBarBg, borderColor: theme.borderColor }}
      >
        {/* Left window actions */}
        <div className="flex items-center space-x-3">
          <div className="flex space-x-1.5 ml-14">
            <button
              onClick={() => setShowLeftSidebar(!showLeftSidebar)}
              className="p-1 hover:bg-white/10 text-gray-400 hover:text-white rounded"
              title="Toggle Sidebar (Cmd+B)"
            >
              {showLeftSidebar ? <PanelLeftClose className="w-3.5 h-3.5" /> : <PanelLeft className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => setShowTerminal(!showTerminal)}
              className="p-1 hover:bg-white/10 text-gray-400 hover:text-white rounded"
              title="Toggle Terminal (Cmd+J)"
            >
              <TerminalIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center space-x-1 text-xs text-gray-400">
            <span className="font-semibold text-gray-200">OmniDev Studio</span>
            <span className="text-gray-600">/</span>
            <span className="truncate max-w-[180px]">{projectPath ? projectPath.split('/').pop() : 'No Project'}</span>
          </div>
        </div>

        {/* Center: Theme Selector & Git Actions */}
        <div className="flex items-center space-x-2">
          {/* Theme Dropdown */}
          <div
            className="flex items-center space-x-1 border rounded px-2 py-0.5 text-xs text-gray-300"
            style={{ backgroundColor: theme.sideBarBg, borderColor: theme.borderColor }}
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
              className="bg-transparent text-gray-200 text-xs outline-none cursor-pointer"
              title="Change Editor Theme"
            >
              {POPULAR_THEMES.map((t) => (
                <option key={t.id} value={t.id} className="bg-[#121620] text-gray-200">
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          {/* Git Branch Badge */}
          <div
            className="flex items-center space-x-1 px-2 py-0.5 border rounded text-xs text-gray-300"
            style={{ backgroundColor: theme.sideBarBg, borderColor: theme.borderColor }}
          >
            <GitBranch className="w-3 h-3" style={{ color: theme.accentColor }} />
            <span>{gitStatus.branch}</span>
            {gitStatus.modified > 0 && (
              <span className="ml-1 px-1 bg-amber-500/20 text-amber-300 rounded text-[10px]">
                {gitStatus.modified} modified
              </span>
            )}
          </div>

          {/* Git Push Button */}
          <button
            onClick={handleGitPush}
            disabled={isPushing}
            className="flex items-center space-x-1 px-2.5 py-0.5 text-white rounded text-xs font-medium shadow"
            style={{ backgroundColor: theme.accentColor }}
            title="Auto-Commit & Push to GitHub"
          >
            <UploadCloud className="w-3 h-3" />
            <span>{isPushing ? 'Pushing...' : 'Push GitHub'}</span>
          </button>
        </div>

        {/* Right Settings */}
        <div className="flex items-center space-x-1">
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded"
            title="Settings (BYOK API Keys)"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. MAIN WORKSPACE (VS CODE ACTIVITY STRIP + SIDEBAR + EDITOR/TERMINAL + RIGHT DUAL PANE) */}
      <div className="flex-1 flex overflow-hidden">
        {/* VS CODE ACTIVITY BAR STRIP (The iconic vertical bar user requested) */}
        <div
          className="w-12 border-r flex flex-col justify-between items-center py-2 shrink-0 select-none"
          style={{ backgroundColor: theme.activityBarBg, borderColor: theme.borderColor }}
        >
          {/* Top Activity Icons */}
          <div className="flex flex-col space-y-3">
            <button
              onClick={() => {
                if (activeActivity === 'files') setShowLeftSidebar(!showLeftSidebar)
                else {
                  setActiveActivity('files')
                  setShowLeftSidebar(true)
                }
              }}
              title="Explorer"
              className={`p-2 rounded relative ${
                activeActivity === 'files' && showLeftSidebar ? 'text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {activeActivity === 'files' && showLeftSidebar && (
                <span
                  className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-r"
                  style={{ backgroundColor: theme.accentColor }}
                />
              )}
              <Files className="w-5 h-5" />
            </button>

            <button
              onClick={() => {
                if (activeActivity === 'search') setShowLeftSidebar(!showLeftSidebar)
                else {
                  setActiveActivity('search')
                  setShowLeftSidebar(true)
                }
              }}
              title="Search"
              className={`p-2 rounded relative ${
                activeActivity === 'search' && showLeftSidebar ? 'text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {activeActivity === 'search' && showLeftSidebar && (
                <span
                  className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-r"
                  style={{ backgroundColor: theme.accentColor }}
                />
              )}
              <Search className="w-5 h-5" />
            </button>

            <button
              onClick={() => {
                if (activeActivity === 'debug') setShowLeftSidebar(!showLeftSidebar)
                else {
                  setActiveActivity('debug')
                  setShowLeftSidebar(true)
                }
              }}
              title="Run and Debug"
              className={`p-2 rounded relative ${
                activeActivity === 'debug' && showLeftSidebar ? 'text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {activeActivity === 'debug' && showLeftSidebar && (
                <span
                  className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-r"
                  style={{ backgroundColor: theme.accentColor }}
                />
              )}
              <Bug className="w-5 h-5" />
            </button>

            <button
              onClick={() => {
                if (activeActivity === 'extensions') setShowLeftSidebar(!showLeftSidebar)
                else {
                  setActiveActivity('extensions')
                  setShowLeftSidebar(true)
                }
              }}
              title="Extensions"
              className={`p-2 rounded relative ${
                activeActivity === 'extensions' && showLeftSidebar ? 'text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {activeActivity === 'extensions' && showLeftSidebar && (
                <span
                  className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-r"
                  style={{ backgroundColor: theme.accentColor }}
                />
              )}
              <Blocks className="w-5 h-5" />
            </button>

            <button
              onClick={() => {
                if (activeActivity === 'docker') setShowLeftSidebar(!showLeftSidebar)
                else {
                  setActiveActivity('docker')
                  setShowLeftSidebar(true)
                }
              }}
              title="Containers / Docker"
              className={`p-2 rounded relative ${
                activeActivity === 'docker' && showLeftSidebar ? 'text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {activeActivity === 'docker' && showLeftSidebar && (
                <span
                  className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-r"
                  style={{ backgroundColor: theme.accentColor }}
                />
              )}
              <Container className="w-5 h-5" />
            </button>

            <button
              onClick={() => {
                if (activeActivity === 'git') setShowLeftSidebar(!showLeftSidebar)
                else {
                  setActiveActivity('git')
                  setShowLeftSidebar(true)
                }
              }}
              title="Source Control"
              className={`p-2 rounded relative ${
                activeActivity === 'git' && showLeftSidebar ? 'text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {activeActivity === 'git' && showLeftSidebar && (
                <span
                  className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-r"
                  style={{ backgroundColor: theme.accentColor }}
                />
              )}
              <GitBranch className="w-5 h-5" />
              {gitStatus.modified > 0 && (
                <span
                  className="absolute top-1 right-1 px-1 rounded-full text-[9px] font-bold text-white"
                  style={{ backgroundColor: theme.accentColor }}
                >
                  {gitStatus.modified}
                </span>
              )}
            </button>
          </div>

          {/* Bottom Settings Icon */}
          <button
            onClick={() => setIsSettingsOpen(true)}
            title="Settings"
            className="p-2 text-gray-400 hover:text-white"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>

        {/* Left Sidebar Pane: File Tree or Tools */}
        {showLeftSidebar && (
          <div
            className="w-56 border-r flex flex-col shrink-0 select-none"
            style={{ backgroundColor: theme.sideBarBg, borderColor: theme.borderColor }}
          >
            {activeActivity === 'files' && (
              <>
                <div
                  className="flex items-center justify-between px-3 py-2 border-b text-xs font-semibold text-gray-300"
                  style={{ borderColor: theme.borderColor }}
                >
                  <span className="uppercase tracking-wider text-[10px] text-gray-400">Explorer</span>
                  <div className="flex items-center space-x-1">
                    {projectPath && (
                      <>
                        <button
                          onClick={() => handleTriggerNewItem(projectPath, 'file')}
                          title="New File"
                          className="p-1 hover:bg-white/10 rounded text-gray-400 hover:text-white"
                        >
                          <FilePlus className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
                        </button>
                        <button
                          onClick={() => handleTriggerNewItem(projectPath, 'folder')}
                          title="New Folder"
                          className="p-1 hover:bg-white/10 rounded text-gray-400 hover:text-white"
                        >
                          <FolderPlus className="w-3.5 h-3.5 text-amber-400" />
                        </button>
                      </>
                    )}
                    <button
                      onClick={handleOpenFolder}
                      title="Open Local Folder"
                      className="p-1 hover:bg-white/10 rounded text-gray-400 hover:text-white"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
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

            {activeActivity === 'git' && (
              <div className="p-3 text-xs space-y-3">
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
                  className="w-full py-1.5 rounded font-medium text-white shadow"
                  style={{ backgroundColor: theme.accentColor }}
                >
                  {isPushing ? 'Pushing...' : 'Commit & Push GitHub'}
                </button>
              </div>
            )}

            {['search', 'debug', 'extensions', 'docker'].includes(activeActivity) && (
              <div className="p-3 text-xs text-gray-400 space-y-2">
                <span className="uppercase tracking-wider font-semibold text-gray-300">{activeActivity}</span>
                <p>Native macOS {activeActivity} panel active.</p>
              </div>
            )}
          </div>
        )}

        {/* Center: Monaco Editor & Terminal */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Editor Tab Bar */}
          <div
            className="h-8 border-b flex items-center justify-between px-2 overflow-x-auto shrink-0"
            style={{ backgroundColor: theme.tabsBg, borderColor: theme.borderColor }}
          >
            <div className="flex items-center space-x-1">
              {openTabs.map((tabPath) => (
                <div
                  key={tabPath}
                  onClick={() => setActiveFilePath(tabPath)}
                  className={`flex items-center space-x-1.5 px-3 py-1 text-xs cursor-pointer border-t-2 rounded-t ${
                    activeFilePath === tabPath
                      ? 'text-white font-medium'
                      : 'border-transparent text-gray-400 hover:text-gray-200'
                  }`}
                  style={{
                    backgroundColor: activeFilePath === tabPath ? theme.editorBg : 'transparent',
                    borderTopColor: activeFilePath === tabPath ? theme.accentColor : 'transparent'
                  }}
                >
                  <span>{tabPath.split('/').pop()}</span>
                  <button
                    onClick={(e) => handleCloseTab(tabPath, e)}
                    className="hover:text-red-400 p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>

            {activeFilePath && (
              <button
                onClick={handleSaveActiveFile}
                className="flex items-center space-x-1 px-2.5 py-0.5 bg-white/10 hover:bg-white/20 text-gray-300 rounded text-xs"
                title="Save File (Cmd+S)"
              >
                {saveSuccess ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span className="text-emerald-400">Saved</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3 h-3" />
                    <span>Save</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Monaco Editor Pane */}
          <div
            className="flex-1 w-full overflow-hidden transition-colors duration-200"
            style={{ backgroundColor: theme.editorBg }}
          >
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
                  padding: { top: 10 }
                }}
              />
            ) : (
              <div
                className="h-full flex flex-col items-center justify-center space-y-2 select-none"
                style={{ backgroundColor: theme.editorBg }}
              >
                <Layers className="w-8 h-8 text-gray-500/70" />
                <p className="text-xs text-gray-400">Select or create a file in Explorer to start coding</p>
                <span className="text-[11px] px-2 py-0.5 rounded bg-black/30 text-gray-300 border border-white/10">
                  Theme: {theme.name}
                </span>
              </div>
            )}
          </div>

          {/* Bottom macOS Terminal */}
          {showTerminal && (
            <div className="h-56">
              <TerminalPane />
            </div>
          )}
        </div>

        {/* Right Panel: Triple Mode (Web AI Free vs Custom Chat vs Live Preview) */}
        <div
          className="w-[480px] border-l flex flex-col shrink-0"
          style={{ backgroundColor: theme.sideBarBg, borderColor: theme.borderColor }}
        >
          {/* Right Mode Toggle */}
          <div
            className="h-8 border-b flex items-center justify-around px-2"
            style={{ backgroundColor: theme.titleBarBg, borderColor: theme.borderColor }}
          >
            <button
              onClick={() => setRightTab('web_ai')}
              className={`flex items-center space-x-1.5 px-3 py-1 text-xs rounded font-medium ${
                rightTab === 'web_ai'
                  ? 'text-white shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
              style={{ backgroundColor: rightTab === 'web_ai' ? theme.accentColor : 'transparent' }}
              title="Use Free Gemini, ChatGPT, Claude in Web View (No API Key Required!)"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Web AI (Free)</span>
            </button>

            <button
              onClick={() => setRightTab('chat')}
              className={`flex items-center space-x-1.5 px-3 py-1 text-xs rounded font-medium ${
                rightTab === 'chat'
                  ? 'text-white shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
              style={{ backgroundColor: rightTab === 'chat' ? theme.accentColor : 'transparent' }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>API Chat</span>
            </button>

            <button
              onClick={() => setRightTab('preview')}
              className={`flex items-center space-x-1.5 px-3 py-1 text-xs rounded font-medium ${
                rightTab === 'preview'
                  ? 'text-white shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
              style={{ backgroundColor: rightTab === 'preview' ? theme.accentColor : 'transparent' }}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Live Preview</span>
            </button>
          </div>

          {/* Right Content */}
          <div className="flex-1 overflow-hidden">
            {rightTab === 'web_ai' ? (
              <WebAIPane />
            ) : rightTab === 'chat' ? (
              <ChatSidebar
                activeFilePath={activeFilePath}
                activeFileContent={activeFilePath ? fileContents[activeFilePath] || '' : ''}
                projectPath={projectPath}
                onApplyCodeToFile={(code) => {
                  if (activeFilePath) {
                    setFileContents((prev) => ({ ...prev, [activeFilePath]: code }))
                  }
                }}
                onOpenDiffReview={(proposed) => {
                  setDiffModal({ isOpen: true, proposedContent: proposed })
                }}
              />
            ) : (
              <LivePreview detectedUrl={detectedUrl} />
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />

      {/* In-App Modal for Creating Files / Folders */}
      <NewItemModal
        isOpen={newItemModal.isOpen}
        parentPath={newItemModal.parentPath}
        type={newItemModal.type}
        onClose={() => setNewItemModal({ ...newItemModal, isOpen: false })}
        onCreate={handleConfirmCreateItem}
      />

      {activeFilePath && (
        <DiffReviewModal
          isOpen={diffModal.isOpen}
          filePath={activeFilePath}
          originalContent={fileContents[activeFilePath] || ''}
          modifiedContent={diffModal.proposedContent}
          onAccept={async () => {
            if (activeFilePath && window.electronAPI) {
              setFileContents((prev) => ({ ...prev, [activeFilePath]: diffModal.proposedContent }))
              await window.electronAPI.writeFile(activeFilePath, diffModal.proposedContent)
              setDiffModal({ isOpen: false, proposedContent: '' })
              refreshFiles()
            }
          }}
          onReject={() => setDiffModal({ isOpen: false, proposedContent: '' })}
        />
      )}
    </div>
  )
}
