import React, { useRef, useState, useEffect } from 'react'
import {
  RotateCw,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Laptop,
  Tablet,
  Smartphone,
  Code2
} from 'lucide-react'

interface LivePreviewProps {
  detectedUrl: string | null
}

export const LivePreview: React.FC<LivePreviewProps> = ({ detectedUrl }) => {
  const [url, setUrl] = useState('http://localhost:5173')
  const [inputUrl, setInputUrl] = useState('http://localhost:5173')
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')
  const webviewRef = useRef<any>(null)

  useEffect(() => {
    if (detectedUrl) {
      setUrl(detectedUrl)
      setInputUrl(detectedUrl)
    }
  }, [detectedUrl])

  const handleNavigate = (e: React.FormEvent) => {
    e.preventDefault()
    let target = inputUrl.trim()
    if (!target.startsWith('http://') && !target.startsWith('https://')) {
      target = 'http://' + target
    }
    setUrl(target)
    setInputUrl(target)
  }

  const handleReload = () => {
    webviewRef.current?.reload()
  }

  const handleBack = () => {
    webviewRef.current?.goBack()
  }

  const handleForward = () => {
    webviewRef.current?.goForward()
  }

  const handleOpenExternal = () => {
    window.open(url, '_blank')
  }

  const handleToggleDevTools = () => {
    if (webviewRef.current?.isDevToolsOpened()) {
      webviewRef.current?.closeDevTools()
    } else {
      webviewRef.current?.openDevTools()
    }
  }

  const getViewportWidth = () => {
    switch (viewport) {
      case 'mobile':
        return '390px'
      case 'tablet':
        return '768px'
      case 'desktop':
      default:
        return '100%'
    }
  }

  return (
    <div className="flex flex-col h-full w-full bg-[#090a0f] border-l border-[#1e2430]">
      {/* Auto-detected URL banner */}
      {detectedUrl && detectedUrl !== url && (
        <div className="flex items-center justify-between px-3 py-1.5 bg-indigo-950/60 border-b border-indigo-800/50 text-xs text-indigo-300">
          <span>Active server detected at {detectedUrl}</span>
          <button
            onClick={() => {
              setUrl(detectedUrl)
              setInputUrl(detectedUrl)
            }}
            className="px-2 py-0.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[11px] font-medium"
          >
            Load in Preview
          </button>
        </div>
      )}

      {/* Browser Controls Toolbar */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#0e1117] border-b border-[#1e2430] space-x-2">
        <div className="flex items-center space-x-1">
          <button
            onClick={handleBack}
            title="Back"
            className="p-1 text-gray-400 hover:text-white hover:bg-[#1e2430] rounded"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleForward}
            title="Forward"
            className="p-1 text-gray-400 hover:text-white hover:bg-[#1e2430] rounded"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleReload}
            title="Reload"
            className="p-1 text-gray-400 hover:text-white hover:bg-[#1e2430] rounded"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Address Bar */}
        <form onSubmit={handleNavigate} className="flex-1 max-w-lg">
          <input
            type="text"
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            className="w-full bg-[#090a0f] border border-[#1e2430] focus:border-indigo-500 rounded px-2.5 py-0.5 text-xs text-gray-200 outline-none"
            placeholder="http://localhost:5173"
          />
        </form>

        {/* Viewport Toggles and Tools */}
        <div className="flex items-center space-x-1">
          <div className="flex items-center bg-[#161a23] rounded p-0.5 border border-[#1e2430]">
            <button
              onClick={() => setViewport('desktop')}
              title="Desktop View (100%)"
              className={`p-1 rounded ${
                viewport === 'desktop' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Laptop className="w-3 h-3" />
            </button>
            <button
              onClick={() => setViewport('tablet')}
              title="Tablet View (768px)"
              className={`p-1 rounded ${
                viewport === 'tablet' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Tablet className="w-3 h-3" />
            </button>
            <button
              onClick={() => setViewport('mobile')}
              title="Mobile View (390px)"
              className={`p-1 rounded ${
                viewport === 'mobile' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-3 h-3" />
            </button>
          </div>

          <button
            onClick={handleToggleDevTools}
            title="Toggle DevTools"
            className="p-1 text-gray-400 hover:text-white hover:bg-[#1e2430] rounded"
          >
            <Code2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleOpenExternal}
            title="Open in default browser"
            className="p-1 text-gray-400 hover:text-white hover:bg-[#1e2430] rounded"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Embedded Webview Container */}
      <div className="flex-1 flex justify-center items-stretch bg-[#050608] overflow-hidden p-2">
        <div
          className="h-full bg-white rounded-md shadow-2xl overflow-hidden transition-all duration-200"
          style={{ width: getViewportWidth() }}
        >
          <webview
            ref={webviewRef}
            src={url}
            className="w-full h-full border-0"
            // @ts-ignore
            allowpopups="true"
          />
        </div>
      </div>
    </div>
  )
}
