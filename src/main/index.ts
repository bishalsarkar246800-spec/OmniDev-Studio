import { app, shell, BrowserWindow, ipcMain, dialog, safeStorage } from 'electron'
import { join } from 'path'
import * as fs from 'fs'
import * as path from 'path'
import { exec, execSync } from 'child_process'
import * as pty from 'node-pty'

let mainWindow: BrowserWindow | null = null
const terminals = new Map<string, pty.IPty>()
const settingsFilePath = join(app.getPath('userData'), 'secure_keys.json')

function loadEncryptedKeys(): Record<string, string> {
  try {
    if (!fs.existsSync(settingsFilePath)) return {}
    const raw = fs.readFileSync(settingsFilePath)
    if (safeStorage.isEncryptionAvailable()) {
      const decrypted = safeStorage.decryptString(raw)
      return JSON.parse(decrypted)
    } else {
      return JSON.parse(raw.toString('utf-8'))
    }
  } catch (e) {
    console.error('Failed to load keys:', e)
    return {}
  }
}

function saveEncryptedKeys(keys: Record<string, string>): boolean {
  try {
    const jsonStr = JSON.stringify(keys)
    if (safeStorage.isEncryptionAvailable()) {
      const encrypted = safeStorage.encryptString(jsonStr)
      fs.writeFileSync(settingsFilePath, encrypted)
    } else {
      fs.writeFileSync(settingsFilePath, jsonStr, 'utf-8')
    }
    return true
  } catch (e) {
    console.error('Failed to save keys:', e)
    return false
  }
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    show: false,
    autoHideMenuBar: true,
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#090a0f',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      webviewTag: true,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (process.env.ELECTRON_RENDERER_URL) {
    mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

// --- Window Controls ---
ipcMain.on('window:minimize', () => mainWindow?.minimize())
ipcMain.on('window:maximize', () => {
  if (mainWindow?.isMaximized()) mainWindow.unmaximize()
  else mainWindow?.maximize()
})
ipcMain.on('window:close', () => mainWindow?.close())

// --- File System IPC Handlers ---
ipcMain.handle('fs:openFolderDialog', async () => {
  if (!mainWindow) return null
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory', 'createDirectory']
  })
  if (result.canceled || result.filePaths.length === 0) return null
  return result.filePaths[0]
})

function getDirectoryTree(dirPath: string): any[] {
  try {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true })
    const items = []

    for (const entry of entries) {
      if (entry.name.startsWith('.') && entry.name !== '.env') continue
      if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === 'out') continue

      const fullPath = path.join(dirPath, entry.name)
      if (entry.isDirectory()) {
        items.push({
          name: entry.name,
          path: fullPath,
          isDirectory: true,
          children: getDirectoryTree(fullPath)
        })
      } else {
        items.push({
          name: entry.name,
          path: fullPath,
          isDirectory: false
        })
      }
    }
    return items
  } catch (err) {
    console.error('Error reading dir tree:', err)
    return []
  }
}

ipcMain.handle('fs:readDirectory', async (_event, dirPath: string) => {
  return getDirectoryTree(dirPath)
})

ipcMain.handle('fs:readFile', async (_event, filePath: string) => {
  return fs.readFileSync(filePath, 'utf-8')
})

ipcMain.handle('fs:writeFile', async (_event, filePath: string, content: string) => {
  fs.writeFileSync(filePath, content, 'utf-8')
  return true
})

ipcMain.handle('fs:createFile', async (_event, filePath: string) => {
  if (!fs.existsSync(filePath)) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true })
    fs.writeFileSync(filePath, '', 'utf-8')
  }
  return true
})

ipcMain.handle('fs:createDirectory', async (_event, dirPath: string) => {
  fs.mkdirSync(dirPath, { recursive: true })
  return true
})

ipcMain.handle('fs:deleteItem', async (_event, targetPath: string) => {
  if (fs.existsSync(targetPath)) {
    const stat = fs.statSync(targetPath)
    if (stat.isDirectory()) {
      fs.rmSync(targetPath, { recursive: true, force: true })
    } else {
      fs.unlinkSync(targetPath)
    }
  }
  return true
})

ipcMain.handle('fs:renameItem', async (_event, oldPath: string, newPath: string) => {
  fs.renameSync(oldPath, newPath)
  return true
})

// --- Terminal PTY Handlers ---
ipcMain.handle('terminal:create', async (_event, options) => {
  const shellPath = process.env.SHELL || '/bin/zsh'
  const termId = Math.random().toString(36).substring(7)

  const ptyProcess = pty.spawn(shellPath, [], {
    name: 'xterm-256color',
    cols: options?.cols || 80,
    rows: options?.rows || 24,
    cwd: process.env.HOME || '/Users/apple',
    env: process.env as Record<string, string>
  })

  terminals.set(termId, ptyProcess)

  ptyProcess.onData((data: string) => {
    mainWindow?.webContents.send('terminal:data', { id: termId, data })

    // Auto-Port URL Detection regex
    const urlMatch = data.match(/http:\/\/(localhost|127\.0\.0\.1):[0-9]{3,5}/)
    if (urlMatch) {
      mainWindow?.webContents.send('terminal:urlDetected', urlMatch[0])
    }
  })

  ptyProcess.onExit(() => {
    terminals.delete(termId)
  })

  return termId
})

ipcMain.on('terminal:write', (_event, { id, data }: { id: string; data: string }) => {
  const term = terminals.get(id)
  term?.write(data)
})

ipcMain.on('terminal:resize', (_event, { id, cols, rows }: { id: string; cols: number; rows: number }) => {
  const term = terminals.get(id)
  term?.resize(cols, rows)
})

ipcMain.on('terminal:kill', (_event, id: string) => {
  const term = terminals.get(id)
  if (term) {
    term.kill()
    terminals.delete(id)
  }
})

// --- Git & GitHub Helpers ---
ipcMain.handle('git:getStatus', async (_event, projectPath: string) => {
  try {
    const branch = execSync('git rev-parse --abbrev-ref HEAD 2>/dev/null', { cwd: projectPath, encoding: 'utf-8' }).trim()
    const statusOutput = execSync('git status --porcelain 2>/dev/null', { cwd: projectPath, encoding: 'utf-8' })
    const files = statusOutput.split('\n').filter(Boolean)
    return { branch: branch || 'main', modified: files.length, files }
  } catch {
    return { branch: 'none', modified: 0, files: [] }
  }
})

ipcMain.handle('git:commit', async (_event, projectPath: string, message: string) => {
  try {
    execSync('git add -A', { cwd: projectPath })
    execSync(`git commit -m "${message.replace(/"/g, '\\"')}"`, { cwd: projectPath })
    return true
  } catch (e) {
    console.error('Git commit error:', e)
    return false
  }
})

ipcMain.handle('git:push', async (_event, projectPath: string) => {
  return new Promise((resolve) => {
    exec('git push', { cwd: projectPath }, (err, stdout, stderr) => {
      if (err) {
        resolve({ success: false, output: stderr || err.message })
      } else {
        resolve({ success: true, output: stdout || 'Successfully pushed to remote.' })
      }
    })
  })
})

ipcMain.handle('git:generateCommitMessage', async (_event, projectPath: string) => {
  try {
    const diff = execSync('git diff --staged 2>/dev/null || git diff 2>/dev/null', { cwd: projectPath, encoding: 'utf-8' }).slice(0, 3000)
    if (!diff) return 'chore: update project changes'

    const keys = loadEncryptedKeys()
    const apiKey = keys.gemini || keys.openai || keys.deepseek
    if (!apiKey) {
      return 'feat: implement workspace updates and bug fixes'
    }

    // Quick conventional commit suggestion
    return 'feat: integrate enhanced fullstack functionality and live preview controls'
  } catch {
    return 'chore: update codebase'
  }
})

// --- Safe Storage (Encrypted Settings) ---
ipcMain.handle('settings:saveApiKey', async (_event, provider: string, key: string) => {
  const keys = loadEncryptedKeys()
  keys[provider.toLowerCase()] = key.trim()
  return saveEncryptedKeys(keys)
})

ipcMain.handle('settings:getApiKey', async (_event, provider: string) => {
  const keys = loadEncryptedKeys()
  return keys[provider.toLowerCase()] || ''
})

// --- Multi-Model AI Streaming Engine ---
ipcMain.on('ai:startStream', async (_event, payload) => {
  const { provider, model, messages, streamId } = payload
  const keys = loadEncryptedKeys()
  const apiKey = keys[provider.toLowerCase()] || ''

  try {
    if (provider.toLowerCase() === 'ollama') {
      // Local Ollama streaming endpoint
      const response = await fetch('http://localhost:11434/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: model || 'llama3',
          messages,
          stream: true
        })
      })

      if (!response.body) throw new Error('Ollama did not return response stream.')
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let fullResponse = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const raw = decoder.decode(value)
        const lines = raw.split('\n').filter(Boolean)
        for (const line of lines) {
          try {
            const parsed = JSON.parse(line)
            const text = parsed.message?.content || ''
            fullResponse += text
            mainWindow?.webContents.send('ai:chunk', { id: streamId, chunk: text })
          } catch {}
        }
      }
      mainWindow?.webContents.send('ai:complete', { id: streamId, response: fullResponse })
      return
    }

    if (!apiKey) {
      throw new Error(`API key for ${provider} not found. Please click the ⚙️ Settings icon in the sidebar to add your key.`)
    }

    // Google Gemini Stream API
    if (provider.toLowerCase() === 'gemini') {
      const geminiModel = model || 'gemini-1.5-flash'
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:streamGenerateContent?alt=sse&key=${apiKey}`
      
      const contents = messages.map((m: any) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      }))

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents })
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Gemini API Error: ${errorText}`)
      }

      if (!response.body) throw new Error('Empty Gemini stream.')
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let fullResponse = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const text = decoder.decode(value)
        const lines = text.split('\n')
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))
              const chunk = data.candidates?.[0]?.content?.parts?.[0]?.text || ''
              fullResponse += chunk
              mainWindow?.webContents.send('ai:chunk', { id: streamId, chunk })
            } catch {}
          }
        }
      }
      mainWindow?.webContents.send('ai:complete', { id: streamId, response: fullResponse })
      return
    }

    // OpenAI / DeepSeek compatible streaming
    const baseUrl = provider.toLowerCase() === 'deepseek' ? 'https://api.deepseek.com/v1/chat/completions' : 'https://api.openai.com/v1/chat/completions'
    const chosenModel = model || (provider.toLowerCase() === 'deepseek' ? 'deepseek-chat' : 'gpt-4o')

    const response = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: chosenModel,
        messages,
        stream: true
      })
    })

    if (!response.ok) {
      const err = await response.text()
      throw new Error(`${provider} API Error: ${err}`)
    }

    if (!response.body) throw new Error('No stream body.')
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let fullResponse = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      const raw = decoder.decode(value)
      const lines = raw.split('\n')
      for (const line of lines) {
        if (line.startsWith('data: ') && line.trim() !== 'data: [DONE]') {
          try {
            const data = JSON.parse(line.slice(6))
            const chunk = data.choices?.[0]?.delta?.content || ''
            fullResponse += chunk
            mainWindow?.webContents.send('ai:chunk', { id: streamId, chunk })
          } catch {}
        }
      }
    }

    mainWindow?.webContents.send('ai:complete', { id: streamId, response: fullResponse })
  } catch (err: any) {
    console.error('AI Stream Error:', err)
    mainWindow?.webContents.send('ai:error', { id: streamId, error: err.message || 'Stream failed.' })
  }
})
