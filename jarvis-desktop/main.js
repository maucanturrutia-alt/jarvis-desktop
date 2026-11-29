const { app, BrowserWindow, screen, ipcMain, nativeImage, Tray, Menu, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

// Disable GPU acceleration for transparency
app.disableHardwareAcceleration();
app.commandLine.appendSwitch('enable-transparent-visuals');
app.commandLine.appendSwitch('disable-gpu');

let mainWindow = null;
let tray = null;
let isPanelOpen = false;
let clickThroughEnabled = true;

const IS_DEV = process.argv.includes('--dev');
const USER_DATA = app.getPath('userData');
const CONFIG_FILE = path.join(USER_DATA, 'jarvis-config.json');
const CONVERSATION_FILE = path.join(USER_DATA, 'jarvis-conversation.json');

// Default config
const defaultConfig = {
  wakeWordEnabled: true,
  voiceEnabled: true,
  autoPanel: true,
  notificationsEnabled: true,
  startMinimized: true,
  speechLang: 'es-ES',
  voiceURI: null,
  wakeWord: 'jarvis',
  wakeWordAliases: ['jarvis', 'javis', 'yarvis', 'garvis']
};

function loadConfig() {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      return { ...defaultConfig, ...JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8')) };
    }
  } catch (e) { console.warn('Config load failed:', e); }
  return { ...defaultConfig };
}

function saveConfig(config) {
  try { fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2)); } catch (e) { console.warn('Config save failed:', e); }
}

function createWindow() {
  const { width: screenW, height: screenH } = screen.getPrimaryDisplay().workAreaSize;

  // Island dimensions - compact, camera-position
  const islandW = 400;
  const islandH = 520; // Full height when panel open
  const x = Math.round((screenW - islandW) / 2);
  const y = 0; // TOP - camera position

  mainWindow = new BrowserWindow({
    x,
    y,
    width: islandW,
    height: islandH,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    movable: false,
    fullscreenable: false,
    hasShadow: false,
    focusable: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: false, // Needed for microphone in some cases
      allowRunningInsecureContent: false
    }
  });

  // Click-through when panel closed
  mainWindow.setIgnoreMouseEvents(true, { forward: true });

  // Prevent window from being moved by OS
  mainWindow.setMovable(false);

  // Load renderer
  const rendererPath = path.join(__dirname, 'renderer', 'index.html');
  if (IS_DEV) {
    mainWindow.loadURL('http://localhost:5173'); // Vite dev server
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(rendererPath);
  }

  // Show when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    if (!config.startMinimized) {
      setPanelOpen(true);
    }
  });

  // Handle focus/blur for click-through
  mainWindow.on('blur', () => {
    if (!isPanelOpen) {
      mainWindow.setIgnoreMouseEvents(true, { forward: true });
    }
  });

  mainWindow.on('focus', () => {
    if (!isPanelOpen) {
      mainWindow.setIgnoreMouseEvents(true, { forward: true });
    }
  });

  // IPC handlers
  ipcMain.on('jarvis-panel-toggle', (e, open) => {
    setPanelOpen(open);
  });

  ipcMain.on('jarvis-config-get', (e) => {
    e.returnValue = config;
  });

  ipcMain.on('jarvis-config-set', (e, newConfig) => {
    config = { ...config, ...newConfig };
    saveConfig(config);
  });

  ipcMain.on('jarvis-minimize', () => {
    setPanelOpen(false);
  });

  ipcMain.on('jarvis-quit', () => {
    app.quit();
  });

  ipcMain.handle('jarvis-show-save-dialog', async () => {
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Exportar conversación',
      defaultPath: path.join(app.getPath('downloads'), `jarvis-conversation-${Date.now()}.json`),
      filters: [{ name: 'JSON', extensions: ['json'] }]
    });
    return result;
  });

  ipcMain.handle('jarvis-show-open-dialog', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Importar conversación',
      filters: [{ name: 'JSON', extensions: ['json'] }],
      properties: ['openFile']
    });
    return result;
  });
}

function setPanelOpen(open) {
  isPanelOpen = open;
  if (!mainWindow) return;

  const { height: screenH } = screen.getPrimaryDisplay().workAreaSize;
  const islandW = 400;
  const ringOnlyH = 120; // Just the ring + breathing room
  const panelOpenH = Math.min(680, screenH - 40);

  mainWindow.setIgnoreMouseEvents(!open, { forward: true });

  // Animate height
  const targetHeight = open ? panelOpenH : ringOnlyH;
  animateWindowHeight(targetHeight);

  mainWindow.webContents.send('jarvis-panel-state', { isOpen: open, height: targetHeight });
}

function animateWindowHeight(targetHeight, duration = 280) {
  if (!mainWindow) return;
  const [x, y] = mainWindow.getPosition();
  const currentHeight = mainWindow.getSize()[1];
  const start = Date.now();
  const diff = targetHeight - currentHeight;

  function step() {
    const elapsed = Date.now() - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const newHeight = Math.round(currentHeight + diff * eased);
    mainWindow.setSize(400, newHeight);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function createTray() {
  // Create a simple tray icon programmatically
  const iconSize = 16;
  const canvas = nativeImage.createEmpty();
  // We'll use a simple approach - create from data URL
  const svgIcon = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="10" stroke="#00D4AA" stroke-width="2"/>
      <path d="M8 12h8M12 8v8" stroke="#00D4AA" stroke-width="2" stroke-linecap="round"/>
    </svg>
  `;

  tray = new Tray(nativeImage.createFromDataURL(`data:image/svg+xml;base64,${Buffer.from(svgIcon).toString('base64')}`));

  const contextMenu = Menu.buildFromTemplate([
    { label: 'Mostrar JARVIS', click: () => setPanelOpen(true) },
    { label: 'Ocultar panel', click: () => setPanelOpen(false) },
    { type: 'separator' },
    { label: 'Configuración', click: () => { mainWindow?.webContents.send('jarvis-open-settings'); } },
    { type: 'separator' },
    { label: 'Salir', click: () => app.quit() }
  ]);

  tray.setToolTip('JARVIS — Asistente siempre activo');
  tray.setContextMenu(contextMenu);

  tray.on('double-click', () => setPanelOpen(true));
}

// Single instance lock
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      setPanelOpen(true);
    }
  });
}

let config = loadConfig();

app.whenReady().then(() => {
  createWindow();
  createTray();

  // Global shortcut for toggle (Cmd/Ctrl+Shift+J)
  const { globalShortcut } = require('electron');
  globalShortcut.register('CommandOrControl+Shift+J', () => {
    setPanelOpen(!isPanelOpen);
  });

  // Space key when window focused - handled in renderer
});

app.on('window-all-closed', () => {
  // Don't quit on window close - keep running in tray
});

app.on('before-quit', () => {
  const { globalShortcut } = require('electron');
  globalShortcut.unregisterAll();
});

app.on('will-quit', () => {
  const { globalShortcut } = require('electron');
  globalShortcut.unregisterAll();
});