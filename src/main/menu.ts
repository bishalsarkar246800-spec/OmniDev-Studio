import { app, Menu, BrowserWindow, MenuItemConstructorOptions } from 'electron'

export type MenuAction =
  | 'app:settings'
  | 'app:check-updates'
  | 'app:welcome'
  | 'file:new-file'
  | 'file:new-folder'
  | 'file:open-file'
  | 'file:open-folder'
  | 'file:save'
  | 'file:close-editor'
  | 'view:command-palette'
  | 'view:quick-open'
  | 'view:explorer'
  | 'view:search'
  | 'view:git'
  | 'view:extensions'
  | 'view:toggle-sidebar'
  | 'view:move-sidebar'
  | 'view:toggle-terminal'
  | 'view:split-editor'
  | 'view:toggle-zen'
  | 'terminal:new'

export interface AppMenuHandlers {
  onNewWindow: () => BrowserWindow | void
  onOpenFolderAction: () => void
  onOpenRepo: () => void
  onSendAction: (action: MenuAction) => void
}

export function setupApplicationMenu(handlers: AppMenuHandlers): void {
  const isMac = process.platform === 'darwin'

  app.setAboutPanelOptions({
    applicationName: 'OmniDev Studio',
    applicationVersion: app.getVersion(),
    version: `v${app.getVersion()}`,
    copyright: 'Copyright © 2026 Bishal Sarkar'
  })

  const send = (action: MenuAction) => () => handlers.onSendAction(action)

  const template: MenuItemConstructorOptions[] = [
    ...(isMac
      ? [
          {
            label: 'OmniDev Studio',
            submenu: [
              { role: 'about' as const, label: 'About OmniDev Studio' },
              {
                label: 'Check for Updates...',
                click: send('app:check-updates')
              },
              { type: 'separator' as const },
              {
                label: 'Settings...',
                accelerator: 'CmdOrCtrl+,',
                click: send('app:settings')
              },
              { type: 'separator' as const },
              { role: 'services' as const },
              { type: 'separator' as const },
              { role: 'hide' as const, label: 'Hide OmniDev Studio' },
              { role: 'hideOthers' as const },
              { role: 'unhide' as const },
              { type: 'separator' as const },
              { role: 'quit' as const, label: 'Quit OmniDev Studio' }
            ]
          }
        ]
      : []),
    {
      label: 'File',
      submenu: [
        {
          label: 'New File...',
          accelerator: 'CmdOrCtrl+N',
          click: send('file:new-file')
        },
        {
          label: 'New Folder...',
          accelerator: 'CmdOrCtrl+Shift+N',
          click: send('file:new-folder')
        },
        {
          label: 'New Window',
          accelerator: 'CmdOrCtrl+Alt+N',
          click: () => handlers.onNewWindow()
        },
        { type: 'separator' },
        {
          label: 'Open File...',
          accelerator: 'CmdOrCtrl+O',
          click: send('file:open-file')
        },
        {
          label: 'Open Folder...',
          accelerator: 'CmdOrCtrl+Shift+O',
          click: send('file:open-folder')
        },
        { type: 'separator' },
        {
          label: 'Save',
          accelerator: 'CmdOrCtrl+S',
          click: send('file:save')
        },
        { type: 'separator' },
        {
          label: 'Close Editor',
          accelerator: 'CmdOrCtrl+W',
          click: send('file:close-editor')
        },
        {
          role: 'close',
          label: 'Close Window',
          accelerator: 'CmdOrCtrl+Shift+W'
        },
        ...(!isMac
          ? [
              { type: 'separator' as const },
              {
                label: 'Settings...',
                accelerator: 'Ctrl+,',
                click: send('app:settings')
              },
              { role: 'quit' as const, label: 'Exit' }
            ]
          : [])
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        ...(isMac ? [{ role: 'pasteAndMatchStyle' as const }] : []),
        { role: 'delete' },
        { type: 'separator' },
        { role: 'selectAll' }
      ]
    },
    {
      label: 'View',
      submenu: [
        {
          label: 'Command Palette...',
          accelerator: 'CmdOrCtrl+Shift+P',
          click: send('view:command-palette')
        },
        {
          label: 'Quick Open...',
          accelerator: 'CmdOrCtrl+P',
          click: send('view:quick-open')
        },
        { type: 'separator' },
        {
          label: 'Explorer',
          accelerator: 'CmdOrCtrl+Shift+E',
          click: send('view:explorer')
        },
        {
          label: 'Search in Files',
          accelerator: 'CmdOrCtrl+Shift+F',
          click: send('view:search')
        },
        {
          label: 'Source Control',
          accelerator: 'Ctrl+Shift+G',
          click: send('view:git')
        },
        {
          label: 'Extensions',
          accelerator: 'CmdOrCtrl+Shift+X',
          click: send('view:extensions')
        },
        { type: 'separator' },
        {
          label: 'Toggle Primary Side Bar',
          accelerator: 'CmdOrCtrl+B',
          click: send('view:toggle-sidebar')
        },
        {
          label: 'Move Primary Side Bar Left / Right',
          click: send('view:move-sidebar')
        },
        {
          label: 'Split Editor Right',
          accelerator: 'CmdOrCtrl+\\',
          click: send('view:split-editor')
        },
        {
          label: 'Toggle Panel',
          accelerator: 'CmdOrCtrl+J',
          click: send('view:toggle-terminal')
        },
        {
          label: 'Toggle Zen Mode',
          click: send('view:toggle-zen')
        },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' }
      ]
    },
    {
      label: 'Terminal',
      submenu: [
        {
          label: 'New Terminal',
          accelerator: 'Ctrl+Shift+`',
          click: send('terminal:new')
        },
        {
          label: 'Toggle Terminal Panel',
          click: send('view:toggle-terminal')
        }
      ]
    },
    {
      label: 'Window',
      role: 'windowMenu'
    },
    {
      label: 'Help',
      role: 'help',
      submenu: [
        {
          label: 'Welcome',
          click: send('app:welcome')
        },
        {
          label: 'Check for Updates...',
          click: send('app:check-updates')
        },
        {
          label: 'Open GitHub Repository',
          click: () => handlers.onOpenRepo()
        },
        { type: 'separator' },
        { role: 'toggleDevTools' }
      ]
    }
  ]

  Menu.setApplicationMenu(Menu.buildFromTemplate(template))

  if (isMac && app.dock) {
    const dockMenu = Menu.buildFromTemplate([
      {
        label: 'New Window',
        click: () => handlers.onNewWindow()
      },
      {
        label: 'New File...',
        click: send('file:new-file')
      },
      {
        label: 'Open Folder...',
        click: () => handlers.onOpenFolderAction()
      }
    ])
    app.dock.setMenu(dockMenu)
  }
}
