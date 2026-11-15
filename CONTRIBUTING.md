# Contributing to OmniDev Studio

Thank you for contributing to **OmniDev Studio**.

## Prerequisites

- **Node.js** 20+ and **npm**
- **macOS** (Apple Silicon or Intel) for `.app` packaging with `electron-builder` and Xcode Command Line Tools (`node-pty` native compilation)

## Local Development

```bash
npm install
npm run dev
```

## Verification Before Opening a PR

1. Verify all TypeScript targets (`tsconfig.node.json` and `tsconfig.web.json`):
   ```bash
   npm run typecheck
   ```
2. Build the production Electron main, preload, and renderer bundles:
   ```bash
   npm run build
   ```
3. Generate an unpacked desktop app bundle for local testing:
   ```bash
   npm run build:unpack
   ```

## Icon Assets

Application icons live in `build/`:
- `build/icon.png` — 1024×1024 transparent retro CRT workstation squircle
- `build/icon.icns` — Multi-resolution macOS icon bundle
- `src/renderer/public/icon.png` — 128×128 renderer favicon
