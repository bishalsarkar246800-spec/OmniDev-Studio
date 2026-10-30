# OmniDev Studio

All-in-One Desktop AI Coding, Terminal, Git Graph & Live Preview Workspace built with Electron, React, TypeScript, Monaco Editor, and `xterm.js`.

## Key Features

- **Retro CRT Identity & Obsidian Zinc UI**: Custom retro CRT terminal macOS app icon (`build/icon.png`, `build/icon.icns`) paired with an Obsidian Zinc surface palette (`#111317` / `#14171d` / `#181b21`) and full VS Code community theme support (Obsidian Zinc, JellyFish, Tokyo Night, Dracula, One Dark, Monokai, Night Owl, Nord, Cobalt2, GitHub Dark).
- **Monaco Code Editor & Command Palette**: Syntax highlighting, multi-tab editing, quick file finder & command palette (`Cmd+K` / `Cmd+Shift+P`), and dedicated `NewItemModal` creation workflow.
- **GitLens-Style Commit Graph & Diff Review**: Live commit graph visualization, branch status tracking, staged/unstaged changes, and side-by-side diff inspection.
- **Integrated PTY Terminal**: Multi-tab native `zsh` shells powered by `node-pty` and `@xterm/xterm` with responsive fit sizing and clickable links.
- **Free Web AI & Multi-Provider API Chat**: Embedded Web AI pane (Gemini, ChatGPT, Claude, DeepSeek, v0) alongside configurable API Chat using OS Keychain (`safeStorage`) encrypted key storage.
- **VS Code Extensions & VSIX Support**: Sync local `~/.vscode/extensions`, search the Open-VSX Marketplace live, inspect walkthroughs/READMEs, or install `.vsix` packages directly.
- **Live Browser Preview & Docker Panel**: Built-in localhost dev server detection with Desktop (`100%`), Tablet (`768px`), and Mobile (`390px`) viewport toggles plus Docker container lifecycle controls.
- **In-App OTA Auto-Updater**: Built-in Check for Updates menu/command bar with download progress, Zip Slip archive verification, and seamless macOS restart-to-update.
- **Native macOS Application Menu**: Full macOS `OmniDev Studio`, `File`, `Edit`, `View`, `Terminal`, `Window`, and `Help` menu bar plus Dock menu quick actions.

## Native Menu & Keyboard Shortcuts

| Action | Shortcut |
| --- | --- |
| New File... | `Cmd+N` |
| New Folder... | `Cmd+Shift+N` |
| New Window | `Cmd+Option+N` |
| Open File... | `Cmd+O` |
| Open Folder... | `Cmd+Shift+O` |
| Save Active File | `Cmd+S` |
| Quick Open | `Cmd+P` |
| Command Palette | `Cmd+Shift+P` |
| Toggle Sidebar / Terminal | `Cmd+B` / `Cmd+J` |
| Settings... | `Cmd+,` |

## Tech Stack

- **Shell**: Electron 39 + `electron-vite` + `electron-builder`
- **Frontend**: React 19, TypeScript 5.9, Tailwind CSS v4, Lucide Icons, `react-resizable-panels`
- **Editor & Terminal**: `@monaco-editor/react`, `monaco-editor`, `@xterm/xterm`, `node-pty`

## Quick Start

```bash
npm install
npm run dev
```

## Build & Package

```bash
# Typecheck main, preload, and renderer targets
npm run typecheck

# Build production bundle
npm run build

# Build unpacked macOS .app bundle into dist/mac-arm64/
npm run build:unpack
```

## Documentation

- [CONTRIBUTING.md](./CONTRIBUTING.md)
- [SECURITY.md](./SECURITY.md)
- [CHANGELOG.md](./CHANGELOG.md)
