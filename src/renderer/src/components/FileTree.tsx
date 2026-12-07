import React, { useState, useMemo } from 'react'
import {
  Folder,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  Plus,
  Trash2,
  FileText,
  Braces,
  Terminal,
  Database,
  Code2,
  Atom,
  FileJson
} from 'lucide-react'

export interface FileNode {
  name: string
  path: string
  isDirectory: boolean
  children?: FileNode[]
}

export interface GitFileChange {
  path: string
  status: string
  staged: boolean
  unstaged: boolean
}

interface FileTreeProps {
  files: FileNode[]
  projectPath?: string | null
  gitChanges?: GitFileChange[]
  activeFilePath: string | null
  onSelectFile: (path: string) => void
  onCreateFile: (parentPath: string) => void
  onDeleteFile: (path: string) => void
}

function getFileIcon(filename: string) {
  const lower = filename.toLowerCase()
  if (lower.endsWith('.tsx') || lower.endsWith('.jsx')) {
    return <Atom className="w-3.5 h-3.5 text-zinc-400 shrink-0" strokeWidth={1.65} />
  }
  if (lower.endsWith('.ts')) {
    return <span className="text-[9px] font-mono font-semibold text-sky-400/75 w-3.5 text-center shrink-0">TS</span>
  }
  if (lower.endsWith('.js') || lower.endsWith('.mjs')) {
    return <span className="text-[9px] font-mono font-semibold text-amber-300/75 w-3.5 text-center shrink-0">JS</span>
  }
  if (lower.endsWith('.css') || lower.endsWith('.scss')) {
    return <Braces className="w-3.5 h-3.5 text-zinc-400 shrink-0" strokeWidth={1.65} />
  }
  if (lower.endsWith('.json')) {
    return <FileJson className="w-3.5 h-3.5 text-zinc-400 shrink-0" strokeWidth={1.65} />
  }
  if (lower.endsWith('.py')) {
    return <span className="text-[9px] font-mono font-semibold text-zinc-300 w-3.5 text-center shrink-0">PY</span>
  }
  if (lower.endsWith('.java')) {
    return <span className="text-[9px] font-mono font-semibold text-zinc-400 w-3.5 text-center shrink-0">JV</span>
  }
  if (lower.endsWith('.c') || lower.endsWith('.cpp') || lower.endsWith('.h')) {
    return <span className="text-[9px] font-mono font-semibold text-zinc-400 w-3.5 text-center shrink-0">C+</span>
  }
  if (lower.endsWith('.sql')) {
    return <Database className="w-3.5 h-3.5 text-zinc-400 shrink-0" strokeWidth={1.65} />
  }
  if (lower.endsWith('.sh') || lower.endsWith('.zsh')) {
    return <Terminal className="w-3.5 h-3.5 text-zinc-400 shrink-0" strokeWidth={1.65} />
  }
  if (lower.endsWith('.md')) {
    return <FileText className="w-3.5 h-3.5 text-zinc-400 shrink-0" strokeWidth={1.65} />
  }
  return <Code2 className="w-3.5 h-3.5 text-zinc-500 shrink-0" strokeWidth={1.65} />
}

function getStatusColor(status: string | undefined) {
  if (!status) return ''
  switch (status) {
    case 'M':
      return 'text-[#e2c08d]'
    case 'U':
    case 'A':
      return 'text-[#73c991]'
    case 'D':
      return 'text-[#c74e39]'
    default:
      return 'text-[#e2c08d]'
  }
}

export const FileTree: React.FC<FileTreeProps> = ({
  files,
  projectPath,
  gitChanges = [],
  activeFilePath,
  onSelectFile,
  onCreateFile,
  onDeleteFile
}) => {
  // Build map of relative paths & folder containment for git indicators
  const { exactMap, folderSet } = useMemo(() => {
    const exact = new Map<string, string>()
    const folders = new Map<string, string>()
    const rootPrefix = projectPath ? `${projectPath.replace(/\/$/, '')}/` : ''

    for (const ch of gitChanges) {
      const full = rootPrefix ? `${rootPrefix}${ch.path}` : ch.path
      exact.set(full, ch.status)
      exact.set(ch.path, ch.status)

      const parts = ch.path.split('/')
      let accum = rootPrefix.replace(/\/$/, '')
      for (let i = 0; i < parts.length - 1; i++) {
        accum = accum ? `${accum}/${parts[i]}` : parts[i]
        // Prefer 'M' over 'U' if any modified exists inside
        const prev = folders.get(accum)
        if (!prev || ch.status === 'M') {
          folders.set(accum, ch.status)
        }
      }
    }
    return { exactMap: exact, folderSet: folders }
  }, [gitChanges, projectPath])

  return (
    <div className="flex flex-col text-xs select-none">
      {files.map((node) => (
        <FileTreeItem
          key={node.path}
          node={node}
          activeFilePath={activeFilePath}
          exactMap={exactMap}
          folderSet={folderSet}
          onSelectFile={onSelectFile}
          onCreateFile={onCreateFile}
          onDeleteFile={onDeleteFile}
          depth={0}
        />
      ))}
    </div>
  )
}

const FileTreeItem: React.FC<{
  node: FileNode
  activeFilePath: string | null
  exactMap: Map<string, string>
  folderSet: Map<string, string>
  onSelectFile: (path: string) => void
  onCreateFile: (parentPath: string) => void
  onDeleteFile: (path: string) => void
  depth: number
}> = ({ node, activeFilePath, exactMap, folderSet, onSelectFile, onCreateFile, onDeleteFile, depth }) => {
  const [isOpen, setIsOpen] = useState(node.name === 'src' || node.name === 'renderer')
  const isSelected = activeFilePath === node.path
  const fileStatus = exactMap.get(node.path)
  const folderStatus = node.isDirectory ? folderSet.get(node.path) : undefined

  const handleClick = () => {
    if (node.isDirectory) {
      setIsOpen(!isOpen)
    } else {
      onSelectFile(node.path)
    }
  }

  return (
    <div>
      <div
        className={`group flex items-center justify-between py-[3px] pr-2 cursor-pointer transition-colors ${
          isSelected
            ? 'bg-white/15 text-white font-medium'
            : 'hover:bg-white/[0.06] text-[#cccccc]'
        }`}
        style={{ paddingLeft: `${depth * 12 + 6}px` }}
        onClick={handleClick}
      >
        <div className="flex items-center space-x-1.5 overflow-hidden min-w-0">
          {node.isDirectory ? (
            <>
              {isOpen ? (
                <ChevronDown className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              )}
              {isOpen ? (
                <FolderOpen className="w-3.5 h-3.5 text-zinc-400 shrink-0" strokeWidth={1.6} />
              ) : (
                <Folder className="w-3.5 h-3.5 text-zinc-500 shrink-0" strokeWidth={1.6} />
              )}
            </>
          ) : (
            <>
              <span className="w-3.5 shrink-0" />
              {getFileIcon(node.name)}
            </>
          )}
          <span
            className={`truncate text-[12px] leading-tight ${
              fileStatus
                ? getStatusColor(fileStatus)
                : folderStatus
                ? getStatusColor(folderStatus)
                : ''
            }`}
          >
            {node.name}
          </span>
        </div>

        <div className="flex items-center space-x-1.5 shrink-0">
          <div className="hidden group-hover:flex items-center space-x-0.5 text-gray-400">
            {node.isDirectory && (
              <button
                title="New File"
                onClick={(e) => {
                  e.stopPropagation()
                  onCreateFile(node.path)
                }}
                className="hover:text-white p-0.5 rounded"
              >
                <Plus className="w-3 h-3" />
              </button>
            )}
            <button
              title="Delete"
              onClick={(e) => {
                e.stopPropagation()
                onDeleteFile(node.path)
              }}
              className="hover:text-red-400 p-0.5 rounded"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>

          {fileStatus && (
            <span className={`text-[10px] font-bold w-3 text-right ${getStatusColor(fileStatus)}`}>
              {fileStatus}
            </span>
          )}
          {!fileStatus && folderStatus && (
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                folderStatus === 'U' ? 'bg-[#73c991]' : 'bg-[#e2c08d]'
              }`}
            />
          )}
        </div>
      </div>

      {node.isDirectory && isOpen && node.children && (
        <div className="relative">
          <div
            className="pointer-events-none absolute top-0 bottom-0 w-px bg-white/[0.06]"
            style={{ left: `${depth * 12 + 12}px` }}
          />
          {node.children.map((child) => (
            <FileTreeItem
              key={child.path}
              node={child}
              activeFilePath={activeFilePath}
              exactMap={exactMap}
              folderSet={folderSet}
              onSelectFile={onSelectFile}
              onCreateFile={onCreateFile}
              onDeleteFile={onDeleteFile}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  )
}
