const { app, BaseWindow, WebContentsView, ipcMain } = require('electron');
const path = require('path');

function toURL(text) {
    if (/^https?:\/\//i.test(text)) return text;
    if (text.includes('.') && !text.includes(' ')) return 'https://' + text;
    return 'https://duckduckgo.com/?q=' + encodeURIComponent(text);
}

app.whenReady().then(() => {
    const win = new BaseWindow({ width: 1200, height: 800 });
    const bar = new WebContentsView({
        webPreferences: { preload: path.join(__dirname, 'preload.js') }
    });
    const page = new WebContentsView();
    win.contentView.addChildView(bar);
    win.contentView.addChildView(page);

    const layout = () => {
        const { width, height } = win.getContentBounds();
        bar.setBounds({ x: 0, y: 0, width, height: 50 });
        page.setBounds({ x: 0, y: 50, width, height: height - 50 });
    };
    layout();
    win.on('resize', layout);

    const web = page.webContents;
    web.openDevTools({ mode: 'detach' });
    web.on('did-navigate', (e, url) => bar.webContents.send('url', url.startsWith('file:') ? '' : url));
    ipcMain.on('go', (e, text) => web.loadURL(toURL(text)).catch(() => { }));
    ipcMain.on('back', () => web.navigationHistory.goBack());
    ipcMain.on('forward', () => web.navigationHistory.goForward());
    ipcMain.on('reload', () => web.reload());


    bar.webContents.loadFile('index.html');
    web.loadFile('home/home.html');
});

app.on('window-all-closed', () => app.quit());