/**
 * VERO 06012012 - In-Game Smartphone System (Module 2)
 * Press 'P' to toggle phone open/close
 */

class PhoneSystem {
    constructor(engine) {
        this.engine = engine;
        this.isOpen = false;
        this.cash = 50000;
        this.createPhoneUI();
        this.bindEvents();
    }

    createPhoneUI() {
        // Floating Phone Toggle Button
        const btn = document.createElement('button');
        btn.id = 'phone-toggle-btn';
        btn.innerHTML = '📱 Phone (P)';
        btn.style.cssText = `
            position: fixed; bottom: 220px; left: 20px; z-index: 1000;
            padding: 10px 16px; border-radius: 25px; border: 2px solid #00ffcc;
            background: rgba(0,0,0,0.8); color: #00ffcc; font-weight: bold;
            cursor: pointer; font-family: 'Segoe UI', sans-serif;
            box-shadow: 0 0 10px rgba(0,255,204,0.3);
        `;
        btn.onclick = () => this.toggle();
        document.body.appendChild(btn);

        // Phone Body
        const phone = document.createElement('div');
        phone.id = 'vero-phone';
        phone.style.cssText = `
            position: fixed; bottom: 20px; right: 20px; width: 270px; height: 480px;
            background: #11161f; border: 6px solid #2b323d; border-radius: 32px;
            box-shadow: 0 15px 40px rgba(0,0,0,0.8), 0 0 15px rgba(0,255,204,0.2);
            color: #fff; font-family: 'Segoe UI', sans-serif; z-index: 1001;
            display: none; flex-direction: column; overflow: hidden;
        `;

        phone.innerHTML = `
            <!-- Notch / Status Bar -->
            <div style="background:#0a0d12; padding:10px 18px; display:flex; justify-content:space-between; font-size:12px; color:#aaa;">
                <span>VERO 5G</span>
                <span id="phone-time">10:00</span>
                <span>🔋 100%</span>
            </div>

            <!-- Screen Content -->
            <div id="phone-screen" style="flex:1; padding:15px; overflow-y:auto;">
                <h3 style="text-align:center; color:#00ffcc; margin-bottom:15px; font-size:16px;">VERO OS v2.0</h3>
                
                <!-- App Grid -->
                <div style="display:grid; grid-template-columns: 1fr 1fr; gap:10px; margin-bottom:15px;">
                    <button class="p-app" data-app="bank" style="background:#1e3a2f; border:1px solid #2ecc71;">💰<br>Bank</button>
                    <button class="p-app" data-app="garage" style="background:#3a1e2e; border:1px solid #e74c3c;">🚗<br>Garage</button>
                    <button class="p-app" data-app="weather" style="background:#1e2f3a; border:1px solid #3498db;">🌤️<br>Time</button>
                    <button class="p-app" data-app="missions" style="background:#3a321e; border:1px solid #f1c40f;">🎯<br>Missions</button>
                </div>

                <!-- Dynamic App Panel -->
                <div id="phone-app-view" style="background:rgba(255,255,255,0.05); padding:12px; border-radius:12px; font-size:13px;">
                    Select an app above!
                </div>
            </div>

            <!-- Home Bar -->
            <div style="padding:10px; text-align:center; background:#0a0d12;">
                <button id="phone-close-btn" style="background:#2b323d; color:#fff; border:none; width:90px; height:6px; border-radius:4px; cursor:pointer;"></button>
            </div>
        `;

        document.body.appendChild(phone);

        // App button styling
        const style = document.createElement('style');
        style.innerHTML = `
            .p-app {
                padding: 12px 5px; border-radius: 12px; color: #fff; font-weight: bold;
                cursor: pointer; font-size: 13px; transition: 0.2s;
            }
            .p-app:hover { transform: scale(1.05); filter: brightness(1.2); }
            .p-action {
                width: 100%; padding: 8px; margin-top: 8px; border-radius: 8px;
                border: none; font-weight: bold; cursor: pointer;
            }
        `;
        document.head.appendChild(style);

        document.getElementById('phone-close-btn').onclick = () => this.toggle();
        document.querySelectorAll('.p-app').forEach(b => {
            b.onclick = () => this.openApp(b.getAttribute('data-app'));
        });
    }

    bindEvents() {
        window.addEventListener('keydown', (e) => {
            if (e.code === 'KeyP') this.toggle();
        });
    }

    toggle() {
        this.isOpen = !this.isOpen;
        document.getElementById('vero-phone').style.display = this.isOpen ? 'flex' : 'none';
    }

    updateClock(timeText) {
        const el = document.getElementById('phone-time');
        if (el) el.innerText = timeText.replace('TIME: ', '');
    }

    openApp(appName) {
        const view = document.getElementById('phone-app-view');

        if (appName === 'bank') {
            view.innerHTML = `
                <b>💰 VERO Bank</b><br><br>
                Balance: <span style="color:#2ecc71; font-size:16px;">₹ ${this.cash.toLocaleString()}</span>
                <button class="p-action" style="background:#2ecc71; color:#000;" id="claim-bonus">Claim Daily ₹10,000</button>
            `;
            document.getElementById('claim-bonus').onclick = () => {
                this.cash += 10000;
                document.getElementById('cash-display').innerText = `₹ ${this.cash.toLocaleString()}`;
                this.openApp('bank');
            };
        }

        if (appName === 'garage') {
            view.innerHTML = `
                <b>🚗 Car Paint Shop</b><br>
                <div style="display:flex; gap:6px; margin-top:10px; flex-wrap:wrap;">
                    <button class="p-action" style="background:#ff2244; color:#fff; width:47%;" data-color="0xff2244">Red</button>
                    <button class="p-action" style="background:#00ffcc; color:#000; width:47%;" data-color="0x00ffcc">Cyan</button>
                    <button class="p-action" style="background:#f1c40f; color:#000; width:47%;" data-color="0xf1c40f">Gold</button>
                    <button class="p-action" style="background:#ffffff; color:#000; width:47%;" data-color="0xffffff">White</button>
                </div>
            `;
            view.querySelectorAll('[data-color]').forEach(btn => {
                btn.onclick = () => {
                    const hex = parseInt(btn.getAttribute('data-color'), 16);
                    this.engine.player.mesh.children[0].material.color.setHex(hex);
                };
            });
        }

        if (appName === 'weather') {
            view.innerHTML = `
                <b>🌤️ Time Control</b>
                <button class="p-action" style="background:#f39c12; color:#000;" data-t="7">Morning (07:00)</button>
                <button class="p-action" style="background:#3498db; color:#fff;" data-t="13">Noon (13:00)</button>
                <button class="p-action" style="background:#e67e22; color:#fff;" data-t="17.5">Sunset (17:30)</button>
                <button class="p-action" style="background:#2c3e50; color:#fff;" data-t="22">Night (22:00)</button>
            `;
            view.querySelectorAll('[data-t]').forEach(btn => {
                btn.onclick = () => {
                    this.engine.weather.timeOfDay = parseFloat(btn.getAttribute('data-t'));
                };
            });
        }

        if (appName === 'missions') {
            view.innerHTML = `
                <b>🎯 Active Missions</b><br><br>
                • Drive to City Center<br>
                • Avoid Traffic Cars<br><br>
                <button class="p-action" style="background:#00ffcc; color:#000;" id="tp-center">Teleport to Center</button>
            `;
            document.getElementById('tp-center').onclick = () => {
                this.engine.player.mesh.position.set(0, 0, 0);
                this.engine.player.speed = 0;
            };
        }
    }
}