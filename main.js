// Windows-versie: opent de webapp uit de map www in een eigen venster.
const { app, BrowserWindow, Menu, shell, session } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 760,
    minHeight: 520,
    title: 'Keyboard Hulp',
    backgroundColor: '#1c1d21',
    autoHideMenuBar: true,
    icon: path.join(__dirname, 'app-icon.png'),
    webPreferences: {
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false
    }
  });

  win.loadFile(path.join(__dirname, 'www', 'index.html'));

  // Externe links openen in de gewone browser, nooit in de app.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('file://')) { e.preventDefault(); if (/^https?:/i.test(url)) shell.openExternal(url); }
  });
}

Menu.setApplicationMenu(null);

app.whenReady().then(() => {
  // Alleen MIDI (voor een aangesloten keyboard) toestaan; al de rest weigeren.
  session.defaultSession.setPermissionRequestHandler((wc, permission, callback) => {
    callback(permission === 'midi');
  });
  session.defaultSession.setPermissionCheckHandler((wc, permission) => permission === 'midi');

  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => app.quit());
