const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('browser', {
    go: (text) => ipcRenderer.send('go', text),
    back: () => ipcRenderer.send('back'),
    forward: () => ipcRenderer.send('forward'),
    reload: () => ipcRenderer.send('reload'),
    onURL: (show) => ipcRenderer.on('url', (e, url) => show(url)),
    newTab: () => ipcRenderer.send('new-tab'),
    switchTab: (id) => ipcRenderer.send('switch-tab', id),
    closeTab: (id) => ipcRenderer.send('close-tab', id),
    onTabs: (show) => ipcRenderer.on('tabs', (e, list, active) => show(list, active)),
    barFull: (full) => ipcRenderer.send('bar-full', full),
    switchSpace: (id) => ipcRenderer.send('switch-space', id),
    onSpaces: (show) => ipcRenderer.on('spaces', (e, list, active) => show(list, active)),
    addSpace: (icon) => ipcRenderer.send('add-space', icon),
    spaceMenu: (icon) => ipcRenderer.send('space-menu', id),
    sideFull: (full) => ipcRenderer.send('side-full', full),
});