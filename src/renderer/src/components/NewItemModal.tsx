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
      <div className="bg-[#0e1117] border border-[#1e2430] w-full max-w-sm rounded-lg shadow-2xl overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#121620] border-b border-[#1e2430]">
          <div className="flex items-center space-x-2 text-xs font-semibold text-gray-200">
            {type === 'file' ? (
              <FilePlus className="w-4 h-4 text-indigo-400" />
            ) : (
              <FolderPlus className="w-4 h-4 text-amber-400" />
            )}
            <span>Create New {type === 'file' ? 'File' : 'Folder'}</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3 text-xs">
          <div>
            <label className="block text-gray-400 mb-1">
              Destination: <span className="text-gray-200 font-mono text-[11px] truncate">{parentPath?.split('/').pop() || 'Root'}</span>
            </label>
            <input
              ref={inputRef}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={type === 'file' ? 'e.g., App.tsx, style.css, script.py' : 'e.g., components, assets'}
              className="w-full bg-[#090a0f] border border-[#1e2430] focus:border-indigo-500 rounded px-2.5 py-1.5 text-xs text-gray-200 outline-none"
            />
          </div>

          <div className="flex items-center justify-end space-x-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1 bg-[#161a23] hover:bg-[#1e2430] text-gray-300 rounded text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="px-3.5 py-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded text-xs font-medium"
            >
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
