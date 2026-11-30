# OmniDev Studio — Competitive & Architecture Audit

## 1. Market & Open-Source Competitive Landscape

| Tool | Core Strengths | Key Flaws & User Pain Points | OmniDev Studio Strategy |
| :--- | :--- | :--- | :--- |
| **Cursor** | High-speed AI autocomplete, `@file` & `@codebase` semantic indexing, Composer multi-file edit. | Heavy subscription paywall ($20/mo + usage limits), opaque credit burns, closed source, closed ecosystem, overwrites code unpredictably without granular rollback. | **BYOK (Bring Your Own Key)** for Gemini, DeepSeek, Claude, OpenAI, Ollama. Zero subscription lock-in. Transparent inline diff review. |
| **Windsurf / Devin Desktop** | Cascade flow, step-by-step agent tracking, clean multi-file coordination. | Locked into proprietary backend, high latency on complex tools, high memory usage, closed-source runtime. | Local transparent tool step cards with pause/cancel controls, step logs, and full inspectability. |
| **Google Antigravity** | Agentic workflows, subagent mesh, native terminal execution, rich artifacts. | Geared primarily toward cloud/IDE extension workflows; lacks an embedded instant visual webview preview for local web servers. | Native integrated `<webview>` pane with automatic localhost port detection and responsive viewports. |
| **Claude Code** | High-precision CLI terminal agent, deep Git awareness, bash-centric problem solving. | Zero visual file tree, no rich syntax-highlighted editor, no live browser preview; users must switch between terminal and external browser/editor. | Unify the raw power of `/bin/zsh` with Monaco Editor, visual file explorer, and live `<webview>`. |
| **Zed** | Rust-based extreme performance, low memory footprint, crisp minimalist UI. | Agentic tooling ecosystem is still nascent; lacks built-in live web sandbox/preview pane. | Match Zed's obsidian minimalist aesthetics (Linear/Zed dark theme) while packing complete fullstack AI tooling. |
| **Bolt.new / Replit / v0** | Instant fullstack web sandbox in browser, real-time preview, high-velocity prototyping. | Web-only sandbox limitations, no native macOS terminal, cannot run local Docker/SSH, hard to connect to local databases or push to custom GitHub repos smoothly. | Native desktop application with real `/bin/zsh` access to host macOS Docker, SSH keys, CLI tools, and local Git repositories. |
| **Cline / Roo Code** | Open-source VS Code extension, step-by-step diff approval, BYOK support. | Trapped inside VS Code's extension sandbox limitations (cannot easily manage external native processes or isolated webview rendering). | Standalone, lightweight Electron desktop app with direct PTY integration and hardware-accelerated preview. |

---

## 2. Local Reference Projects Inspection (`CSE PROJECT`)
Inspecting projects in `~/Documents/CSE PROJECT`:
- **`get-shit-done-antigravity`**: Provides spec-driven GSD lifecycle templates (`CONTEXT.md`, `STATE.md`, roadmap tracking, and atomic milestones).
- **`SourceCode_Vision` & `containerized secure vault`**: Demonstrate clean TypeScript interfaces, secure IPC token storage, and Docker containerization workflows.

---

## 3. Core Architectural Synthesis for OmniDev Studio

1. **4-Pane Obsidian Layout**:
   - **Left**: File Explorer + Git Status bar + Settings trigger.
   - **Center-Left**: Multi-tab Monaco Code Editor with Diff view.
   - **Center-Right / Bottom**: Real macOS `/bin/zsh` terminal (via `node-pty` + `xterm.js`).
   - **Right**: Dual-mode panel toggling between **Live Webview Preview** (with responsive viewports & auto-port detection) and **Multi-Model AI Chat & Agent** (Gemini, DeepSeek, OpenAI, Claude, Ollama).

2. **Security & Performance**:
   - `contextIsolation: true`, `nodeIntegration: false`, zero exposed `require` or `process` in renderer.
   - `safeStorage` for encrypted API key storage in macOS Keychain.
   - Native Apple Silicon (`arm64`) compilation for `node-pty`.
   - Granular Accept / Reject inline diffs before saving agent edits.
