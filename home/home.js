const search = document.getElementById('search');

function showTime() {
    const now = new Date();
    const hour = now.getHours();

    document.getElementById('time').textContent =
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    document.getElementById('date').textContent =
        now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

    let greet = 'good evening';
    if (hour < 12) greet = 'good morning';
    else if (hour < 17) greet = 'good afternoon';
    document.getElementById('greet').textContent = greet;
}

showTime();
setInterval(showTime, 1000);

