/**
 * VERO 06012012 - Mobile Portrait Layout Fix (HUD & Touch Controls)
 * Auto-scales HUD and hides PC-only overlays when MOBILE PLAY is active
 */
(function () {
    const style = document.createElement('style');
    style.id = 'vero-mobile-layout-css';
    style.textContent = `
        @media (max-width: 900px) {
            /* Compact top-center device switch pill */
            #device-switch-badge {
                top: 6px !important;
                left: 50% !important;
                transform: translateX(-50%) !important;
                font-size: 10px !important;
                padding: 3px 10px !important;
                z-index: 2500 !important;
            }

            /* Shrink left-side action pills into a clean, tiny column */
            #radio-badge, #cam-mode-badge, #weather-badge, #race-badge, #drone-badge {
                left: 8px !important;
                font-size: 10px !important;
                padding: 4px 8px !important;
                border-radius: 10px !important;
                z-index: 1200 !important;
            }
            #radio-badge { top: 88px !important; }
            #cam-mode-badge { top: 116px !important; }
            #weather-badge { top: 144px !important; }
            #race-badge { top: 172px !important; }
            #drone-badge { top: 200px !important; }

            /* Move Damage (HP) bar neatly above right touch buttons */
            #damage-box {
                right: 8px !important;
                bottom: 165px !important;
                width: 130px !important;
                font-size: 10px !important;
                padding: 4px 8px !important;
                z-index: 1200 !important;
            }

            /* Clean, non-overlapping Mobile Touch Controls */
            #mobile-touch-pad #t-left,
            #mobile-touch-pad #t-right {
                width: 56px !important;
                height: 56px !important;
                font-size: 20px !important;
            }
            #mobile-touch-pad #t-gas {
                width: 64px !important;
                height: 64px !important;
                font-size: 22px !important;
            }
            #mobile-touch-pad #t-rev {
                width: 52px !important;
                height: 52px !important;
                font-size: 18px !important;
            }
            #mobile-touch-pad #t-brake {
                width: 48px !important;
                height: 48px !important;
                font-size: 11px !important;
            }
            #mobile-touch-pad > div:nth-child(1) {
                bottom: 18px !important;
                left: 14px !important;
                gap: 10px !important;
            }
            #mobile-touch-pad > div:nth-child(2) {
                bottom: 18px !important;
                right: 14px !important;
                gap: 8px !important;
            }
            #mobile-touch-pad > div:nth-child(3) {
                bottom: 94px !important;
                right: 14px !important;
                gap: 6px !important;
            }
            #mobile-touch-pad #t-race,
            #mobile-touch-pad #t-drone,
            #mobile-touch-pad #t-dealer {
                padding: 5px 10px !important;
                font-size: 10px !important;
            }

            /* Hide PC-only keyboard control hint bar on phone */
            #dealer-hint {
                bottom: 132px !important;
                font-size: 11px !important;
                padding: 5px 12px !important;
            }
        }
    `;
    document.head.appendChild(style);

    function cleanMobileHUD() {
        if (window.innerWidth > 900) return;

        // Hide PC-only text hints ("WASD: Drive", "Press F to Exit Car", "NITRO (SHIFT)")
        document.querySelectorAll('div, span, button').forEach((el) => {
            const txt = (el.innerText || '').trim();
            if (el.id === 'mobile-touch-pad' || el.closest('#mobile-touch-pad')) return;

            if (
                txt.includes('W A S D: Drive') ||
                txt.includes('WASD: Drive') ||
                txt.includes('Press F to Exit Car') ||
                txt.includes('NITRO (SHIFT)')
            ) {
                el.style.display = 'none';
            }

            // Compact top-right Time/Cash/Speed panel
            if (txt.includes('TIME:') && txt.includes('SPEED:') && el.style.position === 'fixed') {
                el.style.top = '30px';
                el.style.right = '8px';
                el.style.transform = 'scale(0.68)';
                el.style.transformOrigin = 'top right';
            }

            // Hide overlapping yellow East Avenue mission banner on tiny portrait screens
            if (txt.includes('East Avenue Delivery') && el.style.position === 'fixed') {
                el.style.display = 'none';
            }

            // Hide overlapping Ch 1 story box on portrait phones to keep road visible
            if (txt.includes('Ch 1: The Morning Call') && el.style.position === 'fixed') {
                el.style.display = 'none';
            }

            // Shrink GFX & Coins pills on top-left
            if ((txt.includes('GFX:') || txt.includes('Coins:')) && el.style.position === 'fixed') {
                el.style.transform = 'scale(0.75)';
                el.style.transformOrigin = 'top left';
            }
        });
    }

    setTimeout(cleanMobileHUD, 600);
    setTimeout(cleanMobileHUD, 1800);
    setInterval(cleanMobileHUD, 3000);
})();
