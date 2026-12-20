if (require('electron-squirrel-startup')) process.exit(0);


const { app, BaseWindow, WebContentsView, ipcMain, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

const barHeight = 120;
const sidewidth = 58;

let win, bar, side;
let tabs = [];
let activeId = null;
let nextId = 1;
let barFull = false;
let sideFull = false;
let activeSpace = 1;
const spaces = [
    { id: 1, icon: 'spaces/home.svg', last: null },
    { id: 2, icon: 'spaces/work.svg', last: null },
    { id: 3, icon: 'spaces/study.svg', last: null },
];

const spacesFile = path.join(app.getPath('userData'), 'spaces.json');


try {
    const saved = JSON.parse(fs.readFileSync(spacesFile, 'utf8'));
    if (saved.length) {
        spaces.splice(0, spaces.length, ...saved.map((s) => ({ id: s.id, icon: s.icon, last: null })));
        activeSpace = spaces[0].id;
    }
} catch (err) {

}

function saveSpaces() {
    const data = spaces.map((s) => ({ id: s.id, icon: s.icon }));
    fs.writeFileSync(spacesFile, JSON.stringify(data));
}

function addSpace(icon) {
    const id = Math.max(...spaces.map((s) => s.id)) + 1;
    spaces.push({ id: id, icon: icon || 'spaces/home.svg', last: null });
    saveSpaces();
    switchSpace(id);
}

function deleteSpace(id) {
    if (spaces.length === 1) return;

    tabs.filter((t) => t.space === id).forEach((t) => {
        win.contentView.removeChildView(t.view);
        t.view.webContents.close();
    });
    tabs = tabs.filter((t) => t.space !== id);

    spaces.splice(spaces.findIndex((s) => s.id === id), 1);
    saveSpaces();

    if (activeSpace === id) switchSpace(spaces[0].id);
    else sendSpaces();
}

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
    side.setBounds({ x: 0, y: 0, width: sideFull ? 300 : sidewidth, height });
    bar.setBounds({ x: sidewidth, y: 0, width: width - sidewidth, height: barFull ? height : barHeight });
    tabs.forEach((t) => {
        t.view.setBounds({ x: sidewidth, y: barHeight, width: width - sidewidth, height: height - barHeight });
    });
}


function sendTabs() {
    const list = tabs
        .filter((t) => t.space === activeSpace)
        .map((t) => ({ id: t.id, title: t.title }));
    bar.webContents.send('tabs', list, activeId);
}

function sendSpaces() {
    side.webContents.send('spaces', spaces, activeSpace);
}


function sendURL() {
    const tab = current();
    if (!tab) return;
    const url = tab.view.webContents.getURL();
    bar.webContents.send('url', url.startsWith('file:') ? '' : url);
}

function newTab(url) {
    const view = new WebContentsView();
    const tab = { id: nextId++, view: view, title: 'new tab', space: activeSpace };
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
    const space = spaces.find((s) => s.id === current().space);
    space.last = id;

    tabs.forEach((t) => t.view.setVisible(t.id === id));
    layout();
    sendTabs();
    sendURL();
}

function closeTab(id) {
    const index = tabs.findIndex((t) => t.id === id);
    if (index === -1) return;

    const tab = tabs[index];
    const space = tab.space;

    win.contentView.removeChildView(tab.view);
    tab.view.webContents.close();
    tabs.splice(index, 1);

    const sameSpace = tabs.filter((t) => t.space === space);

    if (sameSpace.length === 0) newTab();
    else if (id === activeId) switchTab(sameSpace[sameSpace.length - 1].id);
    else sendTabs();
}

function switchSpace(id) {
    activeSpace = id;
    sendSpaces();

    const inSpace = tabs.filter((t) => t.space === id);
    if (inSpace.length === 0) {
        newTab();
        return;
    }

    const space = spaces.find((s) => s.id === id);
    const last = inSpace.find((t) => t.id === space.last) || inSpace[0];
    switchTab(last.id);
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
    side = new WebContentsView({
        webPreferences: { preload: path.join(__dirname, 'preload.js') }
    });
    win.contentView.addChildView(side);
    side.setBackgroundColor('#00000000');
    side.webContents.loadFile('sidebar.html');
    side.webContents.on('did-finish-load', sendSpaces);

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
    ipcMain.on('switch-space', (e, id) => switchSpace(id));
    ipcMain.on('add-space', (e, icon) => addSpace(icon));
    ipcMain.on('side-full', (e, full) => {
        sideFull = full;
        if (full) win.contentView.addChildView(side);
        layout();
    });
    ipcMain.on('space-menu', (e, id) => {
        Menu.buildFromTemplate([
            { label: 'delete Workspace', click: () => deleteSpace(id) }
        ]).popup({ window: win });
    });
});

app.on('window-all-closed', () => app.quit());