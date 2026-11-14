# Security Policy & Architecture

## Electron Process Isolation

- `BrowserWindow` runs with `contextIsolation: true` and `nodeIntegration: false` in `src/main/index.ts`.
- Preload bridges expose only explicitly scoped IPC handlers through Electron `contextBridge`.
- External link requests from the renderer are intercepted by `mainWindow.webContents.setWindowOpenHandler` and opened safely via `shell.openExternal` rather than spawning untrusted Chromium windows.

## Encrypted API Key Storage

- Provider API credentials configured in Settings are encrypted at rest via Electron's OS-backed `safeStorage` (`encryptString` / `decryptString`) inside `secure_keys.json` within `app.getPath('userData')` when OS encryption is available.

## OTA Auto-Updater Validation

- Update manifest and archive URLs are validated with `isTrustedUpdateUrl` against GitHub HTTPS release endpoints (`bishalsarkar246800-spec/OmniDev-Studio`) before downloading.
- Downloaded ZIP archives undergo path traversal / Zip Slip validation (`validateZipSafe`) prior to extraction with `ditto` on macOS.
- Updates are only staged into an isolated temporary directory (`fs.mkdtempSync`) and applied atomically after exit.

## Reporting a Vulnerability

Please report security issues privately via GitHub Security Advisories on `bishalsarkar246800-spec/OmniDev-Studio`.
