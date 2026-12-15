const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('browser', {
    go: (text) => ipcRenderer.send('go', text),
    back: () => ipcRenderer.send('back'),
    forward: () => ipcRenderer.send('forward'),
    reload: () => ipcRenderer.send('reload'),
    onURL: (show) => ipcRenderer.on('url', (e, url) => show(url)),
});