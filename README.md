# OmniDev Studio

<p align="center">
  <strong>The All-in-One AI Coding, Chat, Terminal & Live Preview Desktop Workspace for macOS</strong>
</p>

---

## 🌟 Overview
**OmniDev Studio** is a unified, high-performance developer workspace designed from the ground up for macOS (Apple Silicon `arm64`). It seamlessly converges four distinct developer environments into a single, cohesive, resizable dark-mode IDE:

1. **Monaco Code Editor & Visual File Explorer**: Full multi-tab syntax highlighting, direct disk synchronization, and inline Diff Review (Accept / Reject / Revert).
2. **Real macOS Zsh Terminal (`node-pty` + `xterm.js`)**: Real interactive shell inheriting host `PATH`, SSH keys, Docker, and developer runtimes.
3. **Live Webview Preview (`<webview>`)**: Instant embedded browser preview with responsive viewports (Desktop / Tablet / Mobile) and automatic terminal `localhost` port detection.
4. **Multi-Model AI Engine (BYOK)**: Integrated streaming support for **Google Gemini**, **OpenAI / ChatGPT**, **DeepSeek**, **Anthropic Claude**, and **Local Ollama** (`http://localhost:11434`) with hardware-backed `safeStorage` encryption.

---

## 🚀 Key Features

### 1. Unified 4-Pane Obsidian Layout
- **Left Panel**: Project explorer tree with file/folder creation, renaming, and deletion.
- **Center-Top**: Multi-tab Monaco Editor with auto-saving and full language tokenization.
- **Center-Bottom**: Real `/bin/zsh` terminal with multi-tab support and ANSI color support.
- **Right Panel (Dual Mode)**: Instant toggle between **Live Webview Preview** and **Multi-Model AI Chat & Diff Review**.

### 2. Live Preview with Auto-Port Detection
- Scans terminal output for development servers (`http://localhost:5173`, `3000`, `8000`, `8501`).
- Surfacing a 1-click **"Load in Preview"** banner.
- Responsive viewports: Desktop (100%), Tablet (768px), and Mobile (390px).
- Built-in navigation controls (Back, Forward, Reload, Open Externally, and DevTools inspection).

### 3. Integrated Git & GitHub Workflow
- Real-time Git status bar tracking current branch and modified file count.
- One-click **Auto-Commit** with AI-generated conventional commit messages.
- One-click **Push to GitHub** (`git push`).

### 4. Zero Vendor Lock-in (BYOK)
- Bring your own API keys for **Gemini**, **OpenAI**, **DeepSeek**, and **Claude**.
- Run 100% free, private local models using **Ollama** (`llama3`, `mistral`, `deepseek-r1`, etc.).
- Keys are encrypted locally using Electron's `safeStorage` (macOS Keychain) and never leaked to the renderer or Git.

---

## 🛠️ Technology Stack
- **Desktop Runtime**: Electron 39 (`contextIsolation: true`, `nodeIntegration: false`, `webviewTag: true`)
- **Build Tool**: `electron-vite`
- **Frontend Framework**: React 19 + TypeScript + Tailwind CSS
- **Code Editor**: `@monaco-editor/react`
- **Terminal Engine**: `node-pty` (compiled natively for `arm64`) + `@xterm/xterm` + `@xterm/addon-fit` + `@xterm/addon-web-links`
- **UI Icons**: `lucide-react`

---

## 💻 Development & Build

### Prerequisites
- macOS (Apple Silicon `arm64`)
- Node.js >= 20.x
- Git

### Quick Start
```bash
# Clone or navigate to the repository
cd ~/Documents/"CSE PROJECT"/OmniDev-Studio

# Install dependencies
npm install

# Start development workspace
npm run dev

# Build production bundle
npm run build
```

---

## 🔒 Security Architecture
Audited for Electron security standards:
- **Zero Node Primitives Leaked**: The renderer is completely isolated from Node.js globals.
- **Typed ContextBridge**: Strict unidirectional IPC messaging via `window.electronAPI`.
- **Encrypted Keychain Storage**: Sensitive AI credentials never touch plaintext config files.
