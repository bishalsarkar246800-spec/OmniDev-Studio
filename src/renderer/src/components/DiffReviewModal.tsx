import React from 'react'
import { DiffEditor } from '@monaco-editor/react'
import { Check, X, Undo2, FileCode } from 'lucide-react'

interface DiffReviewModalProps {
  isOpen: boolean
  filePath: string
  originalContent: string
  modifiedContent: string
  onAccept: () => void
  onReject: () => void
}

export const DiffReviewModal: React.FC<DiffReviewModalProps> = ({
  isOpen,
  filePath,
  originalContent,
  modifiedContent,
  onAccept,
  onReject
}) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-6">
      <div className="bg-[#0e1117] border border-[#1e2430] w-full max-w-5xl h-[85vh] rounded-lg shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#121620] border-b border-[#1e2430]">
          <div className="flex items-center space-x-2">
            <FileCode className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-semibold text-gray-200">Review AI Agent Proposed Changes</span>
            <span className="text-xs text-gray-400">({filePath})</span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={onReject}
              className="flex items-center space-x-1 px-3 py-1 bg-red-950/60 hover:bg-red-900 border border-red-800/50 text-red-300 rounded text-xs font-medium"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reject Changes</span>
            </button>
            <button
              onClick={onAccept}
              className="flex items-center space-x-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-medium"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Accept & Save to Disk</span>
            </button>
          </div>
        </div>

        {/* Diff Monaco View */}
        <div className="flex-1 w-full bg-[#090a0f]">
          <DiffEditor
            original={originalContent}
            modified={modifiedContent}
            language="typescript"
            theme="vs-dark"
            options={{
              readOnly: true,
              renderSideBySide: true,
              automaticLayout: true,
              fontSize: 12.5,
              minimap: { enabled: false },
              scrollBeyondLastLine: false
            }}
          />
        </div>
      </div>
    </div>
  )
}
