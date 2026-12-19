const address = document.getElementById('address');
const tabsBox = document.getElementById('tabs');

address.addEventListener('focus', () => address.select());


address.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') browser.go(address.value.trim());
});


browser.onURL((url) => address.value = url);


browser.onTabs((list, activeId) => {
    tabsBox.innerHTML = '';

    list.forEach((tab) => {
        const item = document.createElement('div');
        item.className = 'tab';
        if (tab.id === activeId) item.classList.add('active');

        const title = document.createElement('span');
        title.textContent = tab.title;

        const close = document.createElement('button');
        const closeIcon = document.createElement('img');
        closeIcon.src = 'icons/close.svg';
        closeIcon.alt = 'close tab';
        close.append(closeIcon);

        item.onclick = () => browser.switchTab(tab.id);
        close.onclick = (e) => {
            e.stopPropagation();
            browser.closeTab(tab.id);
        };

        item.append(title, close);
        tabsBox.append(item);
    });

    const plus = document.createElement('button');

    const plusIcon = document.createElement('img');
    plusIcon.src = 'icons/add.svg';
    plusIcon.alt = 'new tab';
    plus.title = 'new tab';
    plus.append(plusIcon);

    plus.onclick = () => browser.newTab();
    tabsBox.append(plus);
});

// bookmark stuff :D, I forgot it,

const staricon = document.getElementById('star-icon')

const star = document.getElementById('star');
const bookmarksBox = document.getElementById('bookmarks');

const overlay = document.getElementById('overlay');
const nameBox = document.getElementById('mark-name');
const urlBox = document.getElementById('mark-url');
const descriptionBox = document.getElementById('mark-description');
const deletebutton = document.getElementById('delete');


let bookmarks = JSON.parse(localStorage.getItem('bookmarks') || '[]');
let pageTitle = '';
let editing = -1;


browser.onTabs((list, activeId) => {
    const tab = list.find((t) => t.id === activeId);
    pageTitle = tab ? tab.title : '';

});

function iconFor(url) {
    try {
        return 'https://www.google.com/s2/favicons?sz=32&domain=' + new URL(url).hostname;
    } catch (err) {
        return '';
    }
}

function updateStar() {
    const saved = bookmarks.some((mark) => mark.url === address.value.trim());
    staricon.src = saved ? 'icons/saved_star.svg' : 'icons/unsaved_star.svg'
}

function saveBookmarks() {
    localStorage.setItem('bookmarks', JSON.stringify(bookmarks));
    updateStar();
    showBookmarks();
}

function showBookmarks() {
    bookmarksBox.innerHTML = '';

    bookmarks.forEach((mark, index) => {
        const button = document.createElement('button');

        const icon = document.createElement('img');
        icon.src = iconFor(mark.url);

        const name = document.createElement('span');
        name.textContent = mark.title;

        button.append(icon, name);
        button.title = mark.title + '\n' + mark.url + (mark.description ? '\n' + mark.description : '');

        button.onclick = () => browser.go(mark.url);
        button.oncontextmenu = (e) => {
            e.preventDefault();
            openDialog(mark, index);
        };

        bookmarksBox.append(button);
    });

    updateStar();
}

function openDialog(mark, index) {
    editing = index;
    document.getElementById('dialog-title').textContent =
        index === -1 ? 'save bookmark' : 'edit bookmark';

    nameBox.value = mark.title;
    urlBox.value = mark.url;
    descriptionBox.value = mark.description || '';
    deletebutton.hidden = index === -1;

    overlay.hidden = false;
    overlay.style.display = 'flex';
    browser.barFull(true);
    nameBox.focus();
    nameBox.select();
}

function closeDialog() {
    overlay.hidden = true;
    overlay.style.display = 'none'
    browser.barFull(false);
}

star.onclick = () => {
    const url = address.value.trim();
    if (!url) return;

    const index = bookmarks.findIndex((mark) => mark.url == url);
    if (index !== -1) openDialog(bookmarks[index], index);
    else openDialog({ title: pageTitle || url, url: url, description: '' }, -1);
};

document.getElementById('save').onclick = () => {
    const mark = {
        title: nameBox.value.trim() || urlBox.value,
        url: urlBox.value,
        description: descriptionBox.value.trim()
    };

    if (editing === -1) bookmarks.push(mark);
    else bookmarks[editing] = mark;

    closeDialog();
    saveBookmarks();

};

deletebutton.onclick = () => {
    bookmarks.splice(editing, 1);
    closeDialog();
    saveBookmarks();

};

document.getElementById('cancel').onclick = closeDialog;

nameBox.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') document.getElementById('save').click();
    if (e.key === 'Escape') closeDialog();
});

browser.onURL(() => updateStar());

showBookmarks();