const { app, BaseWindow, WebContentsView, ipcMain, Menu } = require('electron');
const path = require('path');

const barHeight = 120;
let win, bar;
let tabs = [];
let activeId = null;
let nextId = 1;
let barFull = false;

function toURL(text) {
    if (/^https?:\/\//i.test(text)) return text;
    if (text.includes('.') && !text.includes(' ')) return 'https://' + text;
    return 'https://duckduckgo.com/?q=' + encodeURIComponent(text);
}

function current() {
    return tabs.find((t) => t.id === activeId);
}

function layout() {
    const { width, height } = win.getContentBounds();
    bar.setBounds({ x: 0, y: 0, width, height: barFull ? height : barHeight });
    tabs.forEach((t) => {
        t.view.setBounds({ x: 0, y: barHeight, width, height: height - barHeight });
    });
}


function sendTabs() {
    const list = tabs.map((t) => ({ id: t.id, title: t.title }));
    bar.webContents.send('tabs', list, activeId);
}


function sendURL() {
    const tab = current();
    if (!tab) return;
    const url = tab.view.webContents.getURL();
    bar.webContents.send('url', url.startsWith('file:') ? '' : url);
}

function newTab(url) {
    const view = new WebContentsView();
    const tab = { id: nextId++, view: view, title: 'new tab' };
    tabs.push(tab);
    win.contentView.addChildView(view);

    const web = view.webContents;

    web.on('page-title-updated', (e, title) => {
        tab.title = title;
        sendTabs();
    });
    web.on('did-navigate', () => { if (tab.id === activeId) sendURL(); });
    web.on('did-navigate-in-page', () => { if (tab.id === activeId) sendURL(); });

    web.setWindowOpenHandler((details) => {
        newTab(details.url);
        return { action: 'deny' };
    });

    if (url) web.loadURL(url);
    else web.loadFile('home/home.html');

    switchTab(tab.id);
}

function switchTab(id) {
    activeId = id;
    tabs.forEach((t) => t.view.setVisible(t.id === id));
    layout();
    sendTabs();
    sendURL();
}

function closeTab(id) {
    const index = tabs.findIndex((t) => t.id === id);
    if (index === -1) return;

    const tab = tabs[index];
    win.contentView.removeChildView(tab.view);
    tab.view.webContents.close();
    tabs.splice(index, 1);

    if (tabs.length === 0) newTab();
    else if (id === activeId) switchTab(tabs[Math.max(0, index - 1)].id);
    else sendTabs();
}

app.whenReady().then(() => {
    Menu.setApplicationMenu(null);

    win = new BaseWindow({
        width: 1200,
        height: 800,
        titleBarStyle: 'hidden',
        titleBarOverlay: {
            color: '#1f2022',
            symbolColor: '#dddddd',
            height: 40
        }
    });


    bar = new WebContentsView({
        webPreferences: { preload: path.join(__dirname, 'preload.js') }
    });
    bar.setBackgroundColor('#00000000');
    win.contentView.addChildView(bar);
    win.on('resize', layout);

    bar.webContents.loadFile('index.html');
    bar.webContents.on('did-finish-load', () => newTab());

    ipcMain.on('go', (e, text) => current().view.webContents.loadURL(toURL(text)).catch(() => { }));
    ipcMain.on('back', () => current().view.webContents.navigationHistory.goBack());
    ipcMain.on('forward', () => current().view.webContents.navigationHistory.goForward());
    ipcMain.on('reload', () => current().view.webContents.reload());
    ipcMain.on('new-tab', () => newTab());
    ipcMain.on('switch-tab', (e, id) => switchTab(id));
    ipcMain.on('close-tab', (e, id) => closeTab(id));
    ipcMain.on('bar-full', (e, full) => {
        barFull = full;
        if (full) win.contentView.addChildView(bar);
        layout();
    })
});

app.on('window-all-closed', () => app.quit());