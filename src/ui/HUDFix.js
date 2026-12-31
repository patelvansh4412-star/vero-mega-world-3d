/**
 * VERO 06012012 - Clean HUD Layout Fix
 * Prevents left-side badges and right-side wanted stars from overlapping HUD text
 */
(function applyHUDFix() {
    const fixPositions = () => {
        // Move Left-Side Pills cleanly into a neat vertical stack BELOW the Story Mission Box
        const radio = document.getElementById('radio-badge');
        if (radio) { radio.style.top = '238px'; radio.style.left = '20px'; }

        const cam = document.getElementById('cam-mode-badge');
        if (cam) { cam.style.top = '274px'; cam.style.left = '20px'; }

        const weather = document.getElementById('weather-badge');
        if (weather) { weather.style.top = '310px'; weather.style.left = '20px'; }

        const race = document.getElementById('race-badge');
        if (race) { race.style.top = '346px'; race.style.left = '20px'; }

        // Move Wanted Stars ABOVE the Speed/Cash panel on the right (no overlap!)
        document.querySelectorAll('div').forEach((el) => {
            const txt = (el.innerText || '').trim();
            if (txt.includes('★') && txt.length <= 12 && el.style.position === 'fixed') {
                el.style.top = '18px';
                el.style.right = '220px';
                el.style.bottom = 'auto';
                el.style.zIndex = '1100';
            }
        });
    };

    // Run on load and keep aligned if modules initialize late
    setTimeout(fixPositions, 400);
    setTimeout(fixPositions, 1500);
    setInterval(fixPositions, 3000);
})();
