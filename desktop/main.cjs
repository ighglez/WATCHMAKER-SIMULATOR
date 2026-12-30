// Desktop shell. Offline: the page may not open windows or reach the network, and source links open in the browser.
const { app, BrowserWindow, shell, Menu, session } = require('electron'); const path = require('path');
app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  session.defaultSession.webRequest.onBeforeRequest((d, cb) => cb({ cancel: /^(https?|wss?):/.test(d.url) }));
  const w = new BrowserWindow({ width: 1600, height: 940, minWidth: 900, minHeight: 600, backgroundColor: '#17211d', title: 'Watchmaker Simulator', webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false } });
  w.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  w.webContents.on('will-navigate', e => e.preventDefault());
  w.webContents.on('before-input-event', (_e, i) => { if (i.type === 'keyDown' && i.key === 'F11') w.setFullScreen(!w.isFullScreen()); });
  w.loadFile(path.join(__dirname, 'index.html'));
  if (process.env.WS_SMOKE) w.webContents.on('did-finish-load', () => setTimeout(async () => { console.log('SMOKE', await w.webContents.executeJavaScript('JSON.stringify([!!window.__ws, __ws.cmd("timegrapher",{lift:44}).amplitude])')); app.quit(); }, 6000));
});
app.on('window-all-closed', () => app.quit());
