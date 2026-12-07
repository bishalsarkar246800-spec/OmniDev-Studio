import React from 'react'
import {
  BadgeCheck,
  Star,
  Download,
  Settings,
  Check,
  Trash2,
  Compass,
  Package,
  Clock
} from 'lucide-react'
import type { VSCodeExtensionItem } from '../types/extensions'

function formatCount(n?: number): string {
  if (!n) return ''
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`
  return `${n}`
}

export const ExtensionDetailView: React.FC<{
  extension: VSCodeExtensionItem
  onInstall: (ext: VSCodeExtensionItem) => void
  onToggleEnable: (id: string, enabled: boolean) => void
  onUninstall: (id: string) => void
  onOpenWalkthrough?: (walkthroughId: string) => void
  onApplyTheme?: (extId: string) => void
}> = ({
  extension,
  onInstall,
  onToggleEnable,
  onUninstall,
  onOpenWalkthrough,
  onApplyTheme
}) => {
  const isTheme =
    extension.categories?.includes('Themes') ||
    extension.id.includes('theme') ||
    extension.id.includes('jellyfish') ||
    extension.id.includes('tokyo-night')

  return (
    <div className="h-full w-full overflow-y-auto text-gray-200 select-text p-8 max-w-4xl mx-auto">
      {/* Top Banner */}
      <div className="flex items-start space-x-6 pb-6 border-b border-white/10">
        <div className="w-24 h-24 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center shrink-0 overflow-hidden p-2">
          {extension.iconUrl ? (
            <img
              src={extension.iconUrl}
              alt={extension.name}
              className="w-full h-full object-contain"
            />
          ) : (
            <Package className="w-12 h-12 text-sky-400" />
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-center space-x-3 flex-wrap gap-y-1">
            <h1 className="text-2xl font-semibold text-white">{extension.name}</h1>
            <span className="px-2 py-0.5 rounded bg-white/10 text-xs font-mono text-gray-300">
              v{extension.version}
            </span>
            {extension.packCount ? (
              <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 text-xs font-medium">
                Extension Pack ({extension.packCount})
              </span>
            ) : null}
          </div>

          <div className="flex items-center space-x-4 text-xs text-gray-400 flex-wrap gap-y-1">
            <span className="flex items-center space-x-1 text-gray-200 font-medium">
              {extension.verified && <BadgeCheck className="w-4 h-4 text-[#3794ff]" />}
              <span>{extension.publisher}</span>
            </span>

            {extension.downloadCount ? (
              <span className="flex items-center space-x-1">
                <Download className="w-3.5 h-3.5" />
                <span>{formatCount(extension.downloadCount)}</span>
              </span>
            ) : null}

            {extension.rating ? (
              <span className="flex items-center space-x-1 text-amber-400">
                <Star className="w-3.5 h-3.5 fill-amber-400" />
                <span>{extension.rating.toFixed(1)}</span>
              </span>
            ) : null}

            {extension.activationMs ? (
              <span className="flex items-center space-x-1 text-gray-400">
                <Clock className="w-3.5 h-3.5" />
                <span>{extension.activationMs}ms activation</span>
              </span>
            ) : null}

            <span className="font-mono text-[11px] text-gray-500">{extension.id}</span>
          </div>

          <p className="text-sm text-gray-300 pt-1">{extension.description}</p>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2 pt-2 flex-wrap gap-y-2">
            {extension.installed ? (
              <>
                <button
                  onClick={() => onToggleEnable(extension.id, !extension.enabled)}
                  className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded text-xs font-medium transition-colors ${
                    extension.enabled
                      ? 'bg-white/10 hover:bg-white/20 text-gray-200'
                      : 'bg-[#007acc] hover:bg-[#0062a3] text-white'
                  }`}
                >
                  {extension.enabled ? <Settings className="w-3.5 h-3.5" /> : <Check className="w-3.5 h-3.5" />}
                  <span>{extension.enabled ? 'Disable' : 'Enable'}</span>
                </button>

                <button
                  onClick={() => onUninstall(extension.id)}
                  className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded text-xs font-medium bg-white/10 hover:bg-red-500/20 text-gray-300 hover:text-red-300 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Uninstall</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => onInstall(extension)}
                className="flex items-center space-x-1.5 px-4 py-1.5 rounded text-xs font-medium bg-[#007acc] hover:bg-[#0062a3] text-white transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Install</span>
              </button>
            )}

            {isTheme && onApplyTheme && (
              <button
                onClick={() => onApplyTheme(extension.id)}
                className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded text-xs font-medium bg-indigo-600/80 hover:bg-indigo-500 text-white transition-colors"
              >
                <span>Set Color Theme</span>
              </button>
            )}

            {extension.walkthroughs && extension.walkthroughs.length > 0 && onOpenWalkthrough && (
              <button
                onClick={() => onOpenWalkthrough(extension.walkthroughs![0].id)}
                className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded text-xs font-medium bg-white/10 hover:bg-white/20 text-sky-300 transition-colors"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Open Walkthrough</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Categories & Metadata */}
      <div className="py-4 border-b border-white/10 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center space-x-2 flex-wrap gap-y-1">
          <span className="text-xs text-gray-400">Categories:</span>
          {(extension.categories || ['Other']).map((cat) => (
            <span
              key={cat}
              className="px-2 py-0.5 rounded bg-white/[0.07] border border-white/10 text-[11px] text-gray-300"
            >
              {cat}
            </span>
          ))}
        </div>
        <span className="text-[11px] text-gray-500">
          Source: {extension.source === 'vscode-local' ? 'Synced from VS Code (~/.vscode/extensions)' : extension.source === 'vsix' ? 'Installed from VSIX' : 'Open-VSX Marketplace'}
        </span>
      </div>

      {/* Walkthrough Steps Preview (if present) */}
      {extension.walkthroughs && extension.walkthroughs.length > 0 && (
        <div className="py-5 border-b border-white/10 space-y-3">
          <h2 className="text-sm font-semibold text-white uppercase tracking-wider">
            Included Walkthroughs
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {extension.walkthroughs.map((w) => (
              <div
                key={w.id}
                className="p-3 rounded-lg bg-white/[0.04] border border-white/10 space-y-1.5"
              >
                <div className="text-xs font-semibold text-white">{w.title}</div>
                {w.description && <p className="text-[11px] text-gray-400">{w.description}</p>}
                <div className="text-[10px] text-sky-400">{w.steps.length} interactive steps</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* README / Details */}
      <div className="py-6 space-y-3">
        <h2 className="text-sm font-semibold text-white uppercase tracking-wider">Details</h2>
        {extension.readme ? (
          <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-gray-300 bg-black/20 p-4 rounded-lg border border-white/10">
            {extension.readme}
          </pre>
        ) : (
          <div className="text-xs text-gray-400 space-y-2 bg-black/20 p-4 rounded-lg border border-white/10">
            <p>
              <strong>{extension.name}</strong> ({extension.id}) by{' '}
              <strong>{extension.publisher}</strong>.
            </p>
            <p>{extension.description}</p>
          </div>
        )}
      </div>
    </div>
  )
}
