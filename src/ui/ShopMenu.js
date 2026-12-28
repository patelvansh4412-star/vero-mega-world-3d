/**
 * VERO 06012012 - Car Showroom & Upgrade Shop (Module 9)
 * Press 'B' to toggle Shop Menu
 */

class ShopMenu {
    constructor(engine) {
        this.engine = engine;
        this.isOpen = false;
        this.engineLevel = 1;
        this.turboLevel = 1;

        this.createShopUI();
        this.bindEvents();
    }

    createShopUI() {
        // Floating Shop Toggle Button
        const btn = document.createElement('button');
        btn.id = 'shop-toggle-btn';
        btn.innerHTML = '🛒 Shop (B)';
        btn.style.cssText = `
            position: fixed; bottom: 268px; left: 20px; z-index: 1000;
            padding: 10px 16px; border-radius: 25px; border: 2px solid #f1c40f;
            background: rgba(0,0,0,0.8); color: #f1c40f; font-weight: bold;
            cursor: pointer; font-family: 'Segoe UI', sans-serif;
            box-shadow: 0 0 10px rgba(241,196,15,0.3);
        `;
        btn.onclick = () => this.toggle();
        document.body.appendChild(btn);

        // Shop Modal
        const modal = document.createElement('div');
        modal.id = 'vero-shop';
        modal.style.cssText = `
            position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
            width: 340px; background: rgba(15, 20, 28, 0.96);
            border: 2px solid #f1c40f; border-radius: 16px; padding: 20px;
            color: #fff; font-family: 'Segoe UI', sans-serif; z-index: 1002;
            display: none; box-shadow: 0 15px 40px rgba(0,0,0,0.85);
        `;

        modal.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
                <h2 style="color:#f1c40f; font-size:18px;">🏁 VERO Auto Showroom</h2>
                <button id="shop-close-x" style="background:none; border:none; color:#fff; font-size:18px; cursor:pointer;">✖</button>
            </div>
            <div id="shop-balance" style="margin-bottom:12px; color:#2ecc71; font-weight:bold;">Cash: ₹ 50,000</div>
            <div id="shop-msg" style="font-size:12px; color:#00ffcc; min-height:18px; margin-bottom:8px;"></div>

            <div style="display:flex; flex-direction:column; gap:10px;">
                <div style="background:rgba(255,255,255,0.06); padding:10px; border-radius:10px; display:flex; justify-content:space-between; align-items:center;">
                    <div>
                        <b id="eng-lbl">Engine Lv.1</b><br>
                        <small style="color:#aaa;">+25% Top Speed</small>
                    </div>
                    <button id="buy-engine" style="background:#f1c40f; color:#000; border:none; padding:8px 12px; border-radius:8px; font-weight:bold; cursor:pointer;">₹15,000</button>
                </div>

                <div style="background:rgba(255,255,255,0.06); padding:10px; border-radius:10px; display:flex; justify-content:space-between; align-items:center;">
                    <div>
                        <b id="turbo-lbl">Turbo Lv.1</b><br>
                        <small style="color:#aaa;">Faster Acceleration</small>
                    </div>
                    <button id="buy-turbo" style="background:#00ffcc; color:#000; border:none; padding:8px 12px; border-radius:8px; font-weight:bold; cursor:pointer;">₹10,000</button>
                </div>

                <div style="background:rgba(255,255,255,0.06); padding:10px; border-radius:10px;">
                    <b>Custom Paints (₹5,000)</b>
                    <div style="display:flex; gap:6px; margin-top:8px; flex-wrap:wrap;">
                        <button class="paint-btn" data-color="0xf1c40f" style="background:#f1c40f; color:#000;">Gold</button>
                        <button class="paint-btn" data-color="0x111111" style="background:#222; color:#fff; border:1px solid #555;">Black</button>
                        <button class="paint-btn" data-color="0x2ecc71" style="background:#2ecc71; color:#000;">Neon</button>
                        <button class="paint-btn" data-color="0x3498db" style="background:#3498db; color:#fff;">Blue</button>
                        <button class="paint-btn" data-color="0xff2244" style="background:#ff2244; color:#fff;">Red</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        const style = document.createElement('style');
        style.innerHTML = `.paint-btn { flex:1; padding:6px; border:none; border-radius:6px; font-weight:bold; cursor:pointer; font-size:12px; }`;
        document.head.appendChild(style);

        document.getElementById('shop-close-x').onclick = () => this.toggle();
        document.getElementById('buy-engine').onclick = () => this.buyEngine();
        document.getElementById('buy-turbo').onclick = () => this.buyTurbo();
        document.querySelectorAll('.paint-btn').forEach(b => {
            b.onclick = () => this.buyPaint(parseInt(b.getAttribute('data-color'), 16));
        });
    }

    bindEvents() {
        window.addEventListener('keydown', (e) => {
            if (e.code === 'KeyB') this.toggle();
        });
    }

    toggle() {
        this.isOpen = !this.isOpen;
        document.getElementById('vero-shop').style.display = this.isOpen ? 'block' : 'none';
        if (this.isOpen) this.refreshBalance();
    }

    refreshBalance() {
        const cash = this.engine.phone ? this.engine.phone.cash : 0;
        document.getElementById('shop-balance').innerText = `Cash: ₹ ${cash.toLocaleString()}`;
    }

    spend(amount) {
        if (!this.engine.phone || this.engine.phone.cash < amount) {
            document.getElementById('shop-msg').innerText = '❌ Not enough cash!';
            return false;
        }
        this.engine.phone.cash -= amount;
        document.getElementById('cash-display').innerText = `₹ ${this.engine.phone.cash.toLocaleString()}`;
        this.refreshBalance();
        return true;
    }

    buyEngine() {
        if (this.spend(15000)) {
            this.engineLevel++;
            this.engine.player.maxSpeed += 0.4;
            document.getElementById('eng-lbl').innerText = `Engine Lv.${this.engineLevel}`;
            document.getElementById('shop-msg').innerText = '✅ Engine upgraded!';
        }
    }

    buyTurbo() {
        if (this.spend(10000)) {
            this.turboLevel++;
            this.engine.player.acceleration += 0.012;
            document.getElementById('turbo-lbl').innerText = `Turbo Lv.${this.turboLevel}`;
            document.getElementById('shop-msg').innerText = '✅ Turbo installed!';
        }
    }

    buyPaint(hex) {
        if (this.spend(5000)) {
            this.engine.player.mesh.children[0].material.color.setHex(hex);
            document.getElementById('shop-msg').innerText = '✅ New paint applied!';
        }
    }
}