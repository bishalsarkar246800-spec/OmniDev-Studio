# OmniDev Studio — System Architecture & Context

## Project Specification
OmniDev Studio is an all-in-one AI coding desktop workspace built on Electron, React 19, TypeScript, and Tailwind CSS for macOS (Apple Silicon arm64).

## 4 Core Pillars

### 1. File Explorer & Monaco Editor
- Real filesystem binding: Open any directory, read directory tree, create/rename/delete files and directories.
- Monaco Editor: Full syntax highlighting for JS/TS, Python, HTML/CSS, JSON, Markdown, Rust, Go, SQL. Multi-tab management and Cmd+S disk persistence.
- Inline Diff Review UI: Compare AI-suggested edits with active disk files; granular Accept / Reject / Revert buttons.

### 2. Real macOS Zsh Terminal (`node-pty` + `xterm.js`)
- Spawns `/bin/zsh` with full user environment (`PATH`, SSH, Git, Docker, Node, Python).
- PTY resize handling, clean ANSI escape sequences, multi-tab terminal support.
- Git Quick Bar: Branch name, modified status, AI Commit Message generator, 1-click Push to GitHub.

### 3. Live Demo Preview Pane (`<webview>`)
- High-performance Electron `<webview>` bypassing CORS / `X-Frame-Options`.
- Navigation toolbar: Address bar, Back, Forward, Reload, Open in Browser, Toggle DevTools.
- Terminal Output Port Watcher: Scans terminal stdout regex for `http://localhost:[0-9]+` and triggers a 1-click "Open in Preview" banner.
- Responsive viewports: Desktop (100%), Tablet (768px), Mobile (390px).

### 4. Multi-Model AI Engine & Autonomous Tool Loop
- Providers: Google Gemini, OpenAI, Anthropic Claude, DeepSeek, Local Ollama (`http://localhost:11434`).
- Bring-Your-Own-Key (BYOK) with encrypted `safeStorage` in main process.
- Modes:
  - **Chat Mode**: Multi-turn conversation with `@file` context injection and syntax-highlighted code blocks with "Apply to Active File".
  - **Agent Mode**: Structured tool loop (`list_files`, `read_file`, `write_file`, `run_terminal_command`, `search_project`) with transparent step cards and user approval.

## Directory Structure
```
OmniDev-Studio/
├── src/
│   ├── main/           # Electron main process (PTY, IPC, SafeStorage, AI providers)
│   ├── preload/        # ContextBridge secure API contract
│   └── renderer/       # React 19 UI (Monaco, xterm, webview, chat, layout)
├── package.json
├── electron-builder.yml
├── vite.config.ts
└── tsconfig.json
```
