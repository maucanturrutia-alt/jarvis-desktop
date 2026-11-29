const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Panel state
  onPanelState: (callback) => {
    ipcRenderer.on('jarvis-panel-state', (e, data) => callback(data));
    return () => ipcRenderer.removeAllListeners('jarvis-panel-state');
  },

  // Config
  getConfig: () => ipcRenderer.invoke('jarvis-config-get'),
  setConfig: (config) => ipcRenderer.invoke('jarvis-config-set', config),
  onConfigUpdate: (callback) => {
    // Not implemented as event, but could be added
  },

  // Window controls
  togglePanel: (open) => ipcRenderer.send('jarvis-panel-toggle', open),
  minimize: () => ipcRenderer.send('jarvis-minimize'),
  quit: () => ipcRenderer.send('jarvis-quit'),
  openSettings: () => ipcRenderer.send('jarvis-open-settings'),

  // File dialogs
  showSaveDialog: () => ipcRenderer.invoke('jarvis-show-save-dialog'),
  showOpenDialog: () => ipcRenderer.invoke('jarvis-show-open-dialog'),

  // Platform info
  platform: process.platform,
  isElectron: true
});