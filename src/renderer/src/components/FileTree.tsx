import React, { useState } from 'react'
import { Folder, FolderOpen, FileCode, ChevronRight, ChevronDown, Plus, Trash2 } from 'lucide-react'

export interface FileNode {
  name: string
  path: string
  isDirectory: boolean
  children?: FileNode[]
}

interface FileTreeProps {
  files: FileNode[]
  activeFilePath: string | null
  onSelectFile: (path: string) => void
  onCreateFile: (parentPath: string) => void
  onDeleteFile: (path: string) => void
}

export const FileTree: React.FC<FileTreeProps> = ({
  files,
  activeFilePath,
  onSelectFile,
  onCreateFile,
  onDeleteFile
}) => {
  return (
    <div className="flex flex-col text-sm select-none">
      {files.map((node) => (
        <FileTreeItem
          key={node.path}
          node={node}
          activeFilePath={activeFilePath}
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
  onSelectFile: (path: string) => void
  onCreateFile: (parentPath: string) => void
  onDeleteFile: (path: string) => void
  depth: number
}> = ({ node, activeFilePath, onSelectFile, onCreateFile, onDeleteFile, depth }) => {
  const [isOpen, setIsOpen] = useState(false)
  const isSelected = activeFilePath === node.path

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
        className={`group flex items-center justify-between py-1 px-2 cursor-pointer hover:bg-[#161a23] transition-colors rounded ${
          isSelected ? 'bg-[#1e2433] text-indigo-400 font-medium' : 'text-gray-400'
        }`}
        style={{ paddingLeft: `${depth * 14 + 8}px` }}
        onClick={handleClick}
      >
        <div className="flex items-center space-x-1.5 overflow-hidden">
          {node.isDirectory ? (
            <>
              {isOpen ? (
                <ChevronDown className="w-3.5 h-3.5 text-gray-500 shrink-0" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-gray-500 shrink-0" />
              )}
              {isOpen ? (
                <FolderOpen className="w-4 h-4 text-amber-400 shrink-0" />
              ) : (
                <Folder className="w-4 h-4 text-amber-400 shrink-0" />
              )}
            </>
          ) : (
            <>
              <span className="w-3.5 shrink-0" />
              <FileCode className="w-4 h-4 text-blue-400 shrink-0" />
            </>
          )}
          <span className="truncate text-xs">{node.name}</span>
        </div>

        <div className="hidden group-hover:flex items-center space-x-1 text-gray-400">
          {node.isDirectory && (
            <button
              title="New File"
              onClick={(e) => {
                e.stopPropagation()
                onCreateFile(node.path)
              }}
              className="hover:text-white p-0.5"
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
            className="hover:text-red-400 p-0.5"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>

      {node.isDirectory && isOpen && node.children && (
        <div>
          {node.children.map((child) => (
            <FileTreeItem
              key={child.path}
              node={child}
              activeFilePath={activeFilePath}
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
