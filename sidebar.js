const box = document.getElementById('spaces');

browser.onSpaces((list, activeId) => {
    box.innerHTML = '';

    list.forEach((space) => {
        const button = document.createElement('button');
        button.className = 'space';
        if (space.id === activeId) button.classList.add('active');

        if (space.icon.endsWith('svg')) {
            const img = document.createElement('img');
            img.src = 'icons/' + space.icon;
            button.append(img);
        } else {
            button.textContent = space.icon;
        }

        button.title = 'workspace ' + space.id;

        button.onclick = () => browser.switchSpace(space.id);
        button.oncontextmenu = (e) => {
            e.preventDefault();
            browser.spaceMenu(space.id);
        };
        box.append(button);
    });
});

const choices = ['home.svg', 'work.svg', 'study.svg', 'game.svg', 'music.svg', 'shopping.svg'];

const picker = document.getElementById('picker');
const choiceBox = document.getElementById('choices');

function openPicker() {
    choiceBox.innerHTML = '';

    choices.forEach((name) => {
        const button = document.createElement('button');
        const img = document.createElement('img');
        img.src = 'icons/spaces/' + name;
        button.append(img);

        button.onclick = () => {
            browser.addSpace('spaces/' + name);
            closePicker();
        };

        choiceBox.append(button);
    });

    picker.hidden = false;
    browser.sideFull(true);

}

function closePicker() {
    picker.hidden = true;
    browser.sideFull(false);


}

document.getElementById('add-space').onclick = openPicker;
document.getElementById('picker-cancel').onclick = closePicker

picker.onclick = (e) => {
    if (e.target === picker) closePicker();
};