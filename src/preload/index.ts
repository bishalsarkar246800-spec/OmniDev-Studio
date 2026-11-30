import { contextBridge, ipcRenderer } from 'electron'

export interface FileItem {
  name: string
  path: string
  isDirectory: boolean
  children?: FileItem[]
}

export interface ElectronAPI {
  // Window controls
  minimize: () => void
  maximize: () => void
  close: () => void

  // File System Operations
  openFolderDialog: () => Promise<string | null>
  readDirectory: (dirPath: string) => Promise<FileItem[]>
  readFile: (filePath: string) => Promise<string>
  writeFile: (filePath: string, content: string) => Promise<boolean>
  createFile: (filePath: string) => Promise<boolean>
  createDirectory: (dirPath: string) => Promise<boolean>
  deleteItem: (targetPath: string) => Promise<boolean>
  renameItem: (oldPath: string, newPath: string) => Promise<boolean>

  // Terminal PTY
  terminalCreate: (options?: { cols?: number; rows?: number }) => Promise<string>
  terminalWrite: (id: string, data: string) => void
  terminalResize: (id: string, cols: number, rows: number) => void
  terminalKill: (id: string) => void
  onTerminalData: (callback: (id: string, data: string) => void) => () => void

  // Git & GitHub
  gitGetStatus: (projectPath: string) => Promise<{ branch: string; modified: number; files: string[] }>
  gitCommit: (projectPath: string, message: string) => Promise<boolean>
  gitPush: (projectPath: string) => Promise<{ success: boolean; output: string }>
  gitGenerateCommitMessage: (projectPath: string) => Promise<string>

  // Safe Storage (Encrypted Settings)
  saveApiKey: (provider: string, key: string) => Promise<boolean>
  getApiKey: (provider: string) => Promise<string>

  // AI Chat & Agent Streaming
  aiChatStream: (
    payload: {
      provider: string
      model: string
      messages: { role: string; content: string }[]
      temperature?: number
    },
    onChunk: (chunk: string) => void,
    onComplete: (fullResponse: string) => void,
    onError: (err: string) => void
  ) => () => void

  // Local URL detection event
  onLocalUrlDetected: (callback: (url: string) => void) => () => void
}

const api: ElectronAPI = {
  minimize: () => ipcRenderer.send('window:minimize'),
  maximize: () => ipcRenderer.send('window:maximize'),
  close: () => ipcRenderer.send('window:close'),

  openFolderDialog: () => ipcRenderer.invoke('fs:openFolderDialog'),
  readDirectory: (dirPath: string) => ipcRenderer.invoke('fs:readDirectory', dirPath),
  readFile: (filePath: string) => ipcRenderer.invoke('fs:readFile', filePath),
  writeFile: (filePath: string, content: string) => ipcRenderer.invoke('fs:writeFile', filePath, content),
  createFile: (filePath: string) => ipcRenderer.invoke('fs:createFile', filePath),
  createDirectory: (dirPath: string) => ipcRenderer.invoke('fs:createDirectory', dirPath),
  deleteItem: (targetPath: string) => ipcRenderer.invoke('fs:deleteItem', targetPath),
  renameItem: (oldPath: string, newPath: string) => ipcRenderer.invoke('fs:renameItem', oldPath, newPath),

  terminalCreate: (options) => ipcRenderer.invoke('terminal:create', options),
  terminalWrite: (id, data) => ipcRenderer.send('terminal:write', { id, data }),
  terminalResize: (id, cols, rows) => ipcRenderer.send('terminal:resize', { id, cols, rows }),
  terminalKill: (id) => ipcRenderer.send('terminal:kill', id),
  onTerminalData: (callback) => {
    const handler = (_event: any, { id, data }: { id: string; data: string }) => callback(id, data)
    ipcRenderer.on('terminal:data', handler)
    return () => ipcRenderer.removeListener('terminal:data', handler)
  },

  gitGetStatus: (projectPath) => ipcRenderer.invoke('git:getStatus', projectPath),
  gitCommit: (projectPath, message) => ipcRenderer.invoke('git:commit', projectPath, message),
  gitPush: (projectPath) => ipcRenderer.invoke('git:push', projectPath),
  gitGenerateCommitMessage: (projectPath) => ipcRenderer.invoke('git:generateCommitMessage', projectPath),

  saveApiKey: (provider, key) => ipcRenderer.invoke('settings:saveApiKey', provider, key),
  getApiKey: (provider) => ipcRenderer.invoke('settings:getApiKey', provider),

  aiChatStream: (payload, onChunk, onComplete, onError) => {
    const streamId = Math.random().toString(36).substring(7)
    
    const chunkHandler = (_event: any, { id, chunk }: { id: string; chunk: string }) => {
      if (id === streamId) onChunk(chunk)
    }
    const completeHandler = (_event: any, { id, response }: { id: string; response: string }) => {
      if (id === streamId) {
        onComplete(response)
        cleanup()
      }
    }
    const errorHandler = (_event: any, { id, error }: { id: string; error: string }) => {
      if (id === streamId) {
        onError(error)
        cleanup()
      }
    }

    const cleanup = () => {
      ipcRenderer.removeListener('ai:chunk', chunkHandler)
      ipcRenderer.removeListener('ai:complete', completeHandler)
      ipcRenderer.removeListener('ai:error', errorHandler)
    }

    ipcRenderer.on('ai:chunk', chunkHandler)
    ipcRenderer.on('ai:complete', completeHandler)
    ipcRenderer.on('ai:error', errorHandler)

    ipcRenderer.send('ai:startStream', { ...payload, streamId })
    return cleanup
  },

  onLocalUrlDetected: (callback) => {
    const handler = (_event: any, url: string) => callback(url)
    ipcRenderer.on('terminal:urlDetected', handler)
    return () => ipcRenderer.removeListener('terminal:urlDetected', handler)
  }
}

try {
  contextBridge.exposeInMainWorld('electronAPI', api)
} catch (error) {
  console.error('Failed to expose electronAPI to preload:', error)
}
