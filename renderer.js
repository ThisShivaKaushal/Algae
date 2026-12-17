const address = document.getElementById('address');
const tabsBox = document.getElementById('tabs');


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
        close.textContent = 'close';

        item.onclick = () => browser.switchTab(tab.id);
        close.onclick = (e) => {
            e.stopPropagation();
            browser.closeTab(tab.id);
        };

        item.append(title, close);
        tabsBox.append(item);
    });

    const plus = document.createElement('button');
    plus.textContent = 'add';
    plus.onclick = () => browser.newTab();
    tabsBox.append(plus);
});