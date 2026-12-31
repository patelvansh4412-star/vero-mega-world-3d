/**
 * VERO 06012012 - Mobile Portrait Layout Fix v2
 * Clean spacing for FUEL, CAR HP, GEAR N, and R/V/B touch buttons
 */
(function () {
    const style = document.createElement('style');
    style.id = 'vero-mobile-layout-css';
    style.textContent = `
        @media (max-width: 900px) {
            #device-switch-badge {
                top: 6px !important;
                left: 50% !important;
                transform: translateX(-50%) !important;
                font-size: 10px !important;
                padding: 3px 10px !important;
                z-index: 2500 !important;
            }

            /* Left-side neat vertical stack */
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

            /* Move CAR HP bar cleanly ABOVE FUEL bar (no overlap!) */
            #damage-box {
                right: 12px !important;
                bottom: 222px !important;
                width: 140px !important;
                font-size: 10px !important;
                padding: 5px 8px !important;
                z-index: 1300 !important;
            }

            /* Clean Mobile Touch Controls */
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
            /* Move R / V / B pills ABOVE the GEAR N box */
            #mobile-touch-pad > div:nth-child(3) {
                bottom: 274px !important;
                right: 12px !important;
                gap: 6px !important;
            }
            #mobile-touch-pad #t-race,
            #mobile-touch-pad #t-drone,
            #mobile-touch-pad #t-dealer {
                padding: 5px 10px !important;
                font-size: 10px !important;
            }
        }
    `;
    document.head.appendChild(style);

    function cleanMobileHUD() {
        if (window.innerWidth > 900) return;

        document.querySelectorAll('div, span, button').forEach((el) => {
            const txt = (el.innerText || '').trim();
            if (el.id === 'mobile-touch-pad' || el.closest('#mobile-touch-pad')) return;
            if (el.id === 'damage-box' || el.closest('#damage-box')) return;

            if (
                txt.includes('W A S D: Drive') ||
                txt.includes('WASD: Drive') ||
                txt.includes('Press F to Exit Car') ||
                txt.includes('NITRO (SHIFT)') ||
                txt.includes('East Avenue Delivery') ||
                txt.includes('Ch 1: The Morning Call')
            ) {
                if (el.style.position === 'fixed') el.style.display = 'none';
            }

            // Stack FUEL cleanly below CAR HP
            if (txt.includes('FUEL') && el.style.position === 'fixed') {
                el.style.right = '12px';
                el.style.bottom = '170px';
                el.style.width = '140px';
                el.style.transform = 'scale(0.92)';
                el.style.transformOrigin = 'bottom right';
            }

            // Keep GEAR N neatly above the right touch buttons
            if (txt.includes('GEAR') && el.style.position === 'fixed') {
                el.style.right = '12px';
                el.style.bottom = '96px';
                el.style.transform = 'scale(0.82)';
                el.style.transformOrigin = 'bottom right';
            }

            // Compact top-right Time/Cash/Speed panel
            if (txt.includes('TIME:') && txt.includes('SPEED:') && el.style.position === 'fixed') {
                el.style.top = '30px';
                el.style.right = '8px';
                el.style.transform = 'scale(0.68)';
                el.style.transformOrigin = 'top right';
            }

            // Shrink GFX & Coins pills on top-left
            if ((txt.includes('GFX:') || txt.includes('Coins:')) && el.style.position === 'fixed') {
                el.style.transform = 'scale(0.75)';
                el.style.transformOrigin = 'top left';
            }
        });
    }

    setTimeout(cleanMobileHUD, 500);
    setTimeout(cleanMobileHUD, 1500);
    setInterval(cleanMobileHUD, 3000);
})();

(function fixStretchedPill() {
    const style = document.createElement('style');
    style.id = 'vero-pill-fix';
    style.textContent = `
        #device-switch-badge {
            top: auto !important;
            bottom: 12px !important;
            left: 50% !important;
            right: auto !important;
            transform: translateX(-50%) !important;
            height: auto !important;
            min-height: 0 !important;
            max-height: 32px !important;
            width: auto !important;
            display: inline-block !important;
            padding: 5px 14px !important;
            line-height: 1.2 !important;
            border-radius: 16px !important;
            font-size: 11px !important;
            z-index: 2500 !important;
        }
    `;
    document.head.appendChild(style);
})();
