import React, { useState, useEffect, useRef } from 'react'
import { FilePlus, FolderPlus, X } from 'lucide-react'

interface NewItemModalProps {
  isOpen: boolean
  parentPath: string | null
  type: 'file' | 'folder'
  onClose: () => void
  onCreate: (name: string, type: 'file' | 'folder') => void
}

export const NewItemModal: React.FC<NewItemModalProps> = ({
  isOpen,
  parentPath,
  type,
  onClose,
  onCreate
}) => {
  const [name, setName] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen) {
      setName('')
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim()) {
      onCreate(name.trim(), type)
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-[#14171d] border border-zinc-800 w-full max-w-sm rounded-lg shadow-2xl overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#181b21] border-b border-zinc-800">
          <div className="flex items-center space-x-2 text-xs font-semibold text-zinc-200">
            {type === 'file' ? (
              <FilePlus className="w-4 h-4 text-sky-400" />
            ) : (
              <FolderPlus className="w-4 h-4 text-amber-400" />
            )}
            <span>Create New {type === 'file' ? 'File' : 'Folder'}</span>
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3 text-xs">
          <div>
            <label className="block text-zinc-400 mb-1">
              Destination: <span className="text-zinc-200 font-mono text-[11px] truncate">{parentPath?.split('/').pop() || 'Root'}</span>
            </label>
            <input
              ref={inputRef}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={type === 'file' ? 'e.g., App.tsx, style.css, script.py' : 'e.g., components, assets'}
              className="w-full bg-[#111317] border border-zinc-800 focus:border-blue-500 rounded px-2.5 py-1.5 text-xs text-zinc-200 outline-none"
            />
          </div>

          <div className="flex items-center justify-end space-x-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1 bg-[#181b21] hover:bg-zinc-800 text-zinc-300 rounded text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="px-3.5 py-1 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white rounded text-xs font-medium"
            >
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
