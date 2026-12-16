const picker = document.getElementById('picker');

function setWallpaper(data) {
    document.body.style.backgroundImage = 'url("' + data + '")';
}

const saved = localStorage.getItem('wallpaper');
if (saved) setWallpaper(saved);

picker.addEventListener('change', () => {
    const file = picker.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
        setWallpaper(reader.result);
        try {
            localStorage.setItem('wallpaper', reader.result);
        } catch (err) {
            console.log('image is too big to save');
        }
    };
    reader.readAsDataURL(file);
});