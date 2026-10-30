# Changelog

All notable changes to **OmniDev Studio** are documented in this file.

## [1.1.0] - 2026-12-07

### Added
- **Native macOS Menu Bar & Multi-Window Support**: Added full VS Code–style `OmniDev Studio`, `File` (`New File...`, `New Folder...`, `New Window`, `Open File...`, `Open Folder...`, `Save`, `Close Editor`), `Edit`, `View`, `Terminal`, `Window`, and `Help` menus in `src/main/menu.ts` alongside Dock right-click quick actions.
- **Retro CRT Workstation App Icon**: Replaced the legacy neon placeholder with a crisp 1024×1024 transparent macOS squircle CRT monitor icon (`build/icon.png`) and native `.icns` asset (`build/icon.icns`).
- **Obsidian Zinc Workspace UI**: Harmonized sidebar, editor tabs, `DockerPanel`, `LivePreview`, `ChatSidebar`, `ExtensionsPanel`, `ExtensionDetailView`, and `TerminalPane` onto a cohesive Obsidian Zinc dark surface palette.
- **In-App OTA Updater**: Added VS Code–style update detection, progress notifications, Zip Slip archive validation (`validateZipSafe`), and one-click macOS restart-to-update in `src/main/index.ts`.
- **Developer Tooling & Docs**: Added GitHub Actions typecheck/build CI workflow (`.github/workflows/ci.yml`), `.editorconfig`, `SECURITY.md`, and `CONTRIBUTING.md`.

## [1.0.0] - 2026-11-30

### Added
- Initial release of OmniDev Studio featuring Monaco Editor, real PTY `xterm.js` terminal tabs, GitLens commit graph, Open-VSX marketplace extensions, Docker container controls, embedded Free Web AI workspace, and live localhost preview.
