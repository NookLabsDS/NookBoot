const { contextBridge, ipcRenderer } = require('electron');
const names = ['info', 'save-cfg', 'printers', 'pick-image', 'pick-exe', 'pick-audio', 'open-folder', 'open-site', 'quit', 'kiosk', 'cam-start', 'cam-stop', 'cam-release', 'cam-capture',
  'save-session', 'sessions', 'delete-session', 'qr', 'update-ready', 'desktop-icon', 'auto-start', 'update-check', 'update-install', 'open-release', 'print', 'papers', 'print-prefs', 'print-clear', 'print-pdf', 'gpu'];
const api = {
  onFrame: (fn) => ipcRenderer.on('frame', (e, d) => fn(d)),
  onUpdateProgress: (fn) => ipcRenderer.on('update-progress', (e, d) => fn(d)),
  onCamStatus: (fn) => ipcRenderer.on('cam-status', (e, d) => fn(d)),
};
for (const n of names) api[n.replace(/-(\w)/g, (m, c) => c.toUpperCase())] = (...a) => ipcRenderer.invoke(n, ...a);
contextBridge.exposeInMainWorld('booth', api);
