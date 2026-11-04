import React, { useState, useEffect } from 'react'
import { Container, Play, Square, RotateCw, Trash2, Box, Layers } from 'lucide-react'

export interface DockerContainer {
  id: string
  image: string
  command: string
  created: string
  status: string
  ports: string
  names: string
}

export const DockerPanel: React.FC = () => {
  const [containers, setContainers] = useState<DockerContainer[]>([])
  const [loading, setLoading] = useState(false)
  const [dockerAvailable, setDockerAvailable] = useState(true)

  const fetchContainers = async () => {
    setLoading(true)
    if (!window.electronAPI) {
      setLoading(false)
      return
    }
    try {
      const res = await window.electronAPI.dockerGetContainers()
      if (res.error) {
        setDockerAvailable(false)
        setContainers([])
      } else {
        setDockerAvailable(true)
        setContainers(res.containers || [])
      }
    } catch {
      setDockerAvailable(false)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchContainers()
  }, [])

  const handleStart = async (id: string) => {
    await window.electronAPI?.dockerAction('start', id)
    fetchContainers()
  }

  const handleStop = async (id: string) => {
    await window.electronAPI?.dockerAction('stop', id)
    fetchContainers()
  }

  const handleRemove = async (id: string) => {
    if (confirm('Delete container?')) {
      await window.electronAPI?.dockerAction('rm', id)
      fetchContainers()
    }
  }

  return (
    <div className="flex flex-col h-full w-full select-none text-xs">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-white/10">
        <div className="flex items-center space-x-1.5 font-semibold text-gray-200 uppercase tracking-wider text-[10px]">
          <Container className="w-3.5 h-3.5 text-blue-400" />
          <span>Docker Containers</span>
        </div>
        <button
          onClick={fetchContainers}
          className="p-1 text-gray-400 hover:text-white rounded"
          title="Refresh Containers"
        >
          <RotateCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {!dockerAvailable ? (
          <div className="p-3 bg-red-950/30 border border-red-800/40 rounded text-red-300 space-y-1">
            <p className="font-medium">Docker daemon is not running</p>
            <p className="text-[11px] text-gray-400">Please start Docker Desktop on your Mac to manage containers directly.</p>
          </div>
        ) : containers.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-gray-500 space-y-2">
            <Box className="w-8 h-8 text-gray-600" />
            <p>No active or stopped containers found.</p>
          </div>
        ) : (
          containers.map((c) => {
            const isRunning = c.status.toLowerCase().includes('up')
            return (
              <div
                key={c.id}
                className="p-2.5 rounded border border-zinc-800/80 bg-[#14171d] hover:bg-[#181b21] flex flex-col space-y-1.5 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1.5">
                    <span
                      className={`w-2 h-2 rounded-full ${isRunning ? 'bg-emerald-400' : 'bg-zinc-500'}`}
                    />
                    <span className="font-semibold text-zinc-200 truncate max-w-[140px]">{c.names}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    {isRunning ? (
                      <button
                        onClick={() => handleStop(c.id)}
                        title="Stop"
                        className="p-1 text-amber-400 hover:text-amber-300 rounded"
                      >
                        <Square className="w-3 h-3" />
                      </button>
                    ) : (
                      <button
                        onClick={() => handleStart(c.id)}
                        title="Start"
                        className="p-1 text-emerald-400 hover:text-emerald-300 rounded"
                      >
                        <Play className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      onClick={() => handleRemove(c.id)}
                      title="Remove"
                      className="p-1 text-red-400 hover:text-red-300 rounded"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div className="text-[11px] text-zinc-400 space-y-0.5">
                  <p className="truncate">Image: {c.image}</p>
                  <p>Status: {c.status}</p>
                  {c.ports && <p className="text-sky-400 truncate">Ports: {c.ports}</p>}
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
