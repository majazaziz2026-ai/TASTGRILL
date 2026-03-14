let cart = {};
let flatItems = {};

document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    // Flatten item data
    menuData.forEach(cat => {
        cat.items.forEach(item => {
            flatItems[item.id] = item;
        });
    });

    renderMenu();
}

function navigate(targetScreenId, direction) {
    const screens = document.querySelectorAll('.screen');

    // Smooth transitions depending on direction
    screens.forEach(s => {
        if (s.id === targetScreenId) {
            s.classList.remove('hide-left', 'hide-right');
            s.classList.add('active');
        } else {
            s.classList.remove('active');
            if (direction === 'forward') {
                s.classList.add('hide-left');
            } else {
                s.classList.add('hide-right');
            }
        }
    });

    if (targetScreenId === 'cart') {
        renderCart();
        document.getElementById('floating-cart').classList.add('hidden');
    } else if (targetScreenId === 'menu') {
        updateCartBadge();
    }
}

function renderMenu() {
    const catContainer = document.getElementById('categories-wrapper');
    const menuList = document.getElementById('menu-list');

    catContainer.innerHTML = '';
    menuList.innerHTML = '';

    menuData.forEach((cat, index) => {
        // Category Chips
        const chip = document.createElement('div');
        chip.className = `cat-chip ${index === 0 ? 'active' : ''}`;
        chip.textContent = cat.category;
        chip.onclick = () => scrollToCat(cat.id, chip);
        catContainer.appendChild(chip);

        // Menu Section
        const section = document.createElement('div');
        section.id = `cat-${cat.id}`;

        const title = document.createElement('h3');
        title.className = 'fw-title';
        title.textContent = cat.category;
        section.appendChild(title);

        cat.items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'food-card';
            card.innerHTML = `
                <img src="${item.image}" alt="${item.name}" class="food-img">
                <div class="food-info">
                    <h4 class="food-name">${item.name}</h4>
                    <p class="food-desc">${item.description}</p>
                    <div class="food-bottom">
                        <span class="price">${item.price} ₪</span>
                        <div class="actions" id="action-${item.id}">
                            <button class="add-btn" onclick="addToCart('${item.id}')">
                                <i class="fas fa-plus"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;
            section.appendChild(card);
        });

        menuList.appendChild(section);
    });
}

function scrollToCat(catId, chipEl) {
    document.querySelectorAll('.cat-chip').forEach(c => c.classList.remove('active'));
    chipEl.classList.add('active');

    const sec = document.getElementById(`cat-${catId}`);
    if (sec) {
        // Scroll to element accounting for visually sticky elements
        const scrollContainer = document.getElementById('menu-list');
        scrollContainer.scrollTo({
            top: sec.offsetTop - 150,
            behavior: 'smooth'
        });
    }
}

function addToCart(itemId) {
    if (!cart[itemId]) cart[itemId] = 0;
    cart[itemId]++;

    // Animate cart icon
    const cartIcon = document.getElementById('floating-cart');
    cartIcon.classList.remove('bounce-in');

    // Trigger reflow to restart animation
    void cartIcon.offsetWidth;

    cartIcon.classList.add('bounce-in');

    updateCartBadge();
    showNotification();
}

function updateCartBadge() {
    let totalItems = 0;
    for (let id in cart) totalItems += cart[id];

    const badge = document.getElementById('cart-badge');
    badge.textContent = totalItems;

    const floating = document.getElementById('floating-cart');
    const currentScreen = document.querySelector('.screen.active').id;

    if (totalItems > 0 && currentScreen === 'menu') {
        floating.classList.remove('hidden');
    } else {
        floating.classList.add('hidden');
    }
}

function renderCart() {
    const list = document.getElementById('cart-items');
    const emptyState = document.getElementById('empty-cart');
    const checkoutSec = document.getElementById('checkout-section');
    const totalEl = document.getElementById('total-price');

    list.innerHTML = '';
    let total = 0;
    let hasItems = false;

    for (let id in cart) {
        if (cart[id] > 0) {
            hasItems = true;
            const item = flatItems[id];
            total += item.price * cart[id];

            const el = document.createElement('div');
            el.className = 'cart-item';
            el.innerHTML = `
                <img src="${item.image}" class="cart-item-img">
                <div class="cart-item-info">
                    <div class="cart-title">${item.name}</div>
                    <div class="cart-price" style="font-size: 0.85rem; color: var(--text-sec); margin-top: 4px;">
                        ${cart[id]} × ${item.price} = <span style="color: var(--fire-yellow); font-size: 1rem;">${item.price * cart[id]} ₪</span>
                    </div>
                </div>
                <div class="qty-area">
                    <button class="qty-btn" onclick="updateQty('${id}', 1)"><i class="fas fa-plus"></i></button>
                    <span class="qty-val">${cart[id]}</span>
                    <button class="qty-btn" onclick="updateQty('${id}', -1)"><i class="fas fa-minus"></i></button>
                </div>
                <button class="rm-btn" onclick="removeItem('${id}')"><i class="fas fa-trash"></i></button>
            `;
            list.appendChild(el);
        }
    }

    if (hasItems) {
        emptyState.classList.add('hidden');
        checkoutSec.classList.remove('hidden');
        totalEl.textContent = total;
    } else {
        emptyState.classList.remove('hidden');
        checkoutSec.classList.add('hidden');
    }
}

function updateQty(id, change) {
    if (cart[id]) {
        cart[id] += change;
        if (cart[id] <= 0) delete cart[id];
        renderCart();
    }
}

function removeItem(id) {
    delete cart[id];
    renderCart();
}

function showNotification() {
    const noti = document.getElementById('notification');
    noti.classList.add('show');
    setTimeout(() => {
        noti.classList.remove('show');
    }, 2000);
}

function sendOrder() {
    const name = document.getElementById('cust-name').value.trim();
    const address = document.getElementById('cust-address').value.trim();
    const phone = document.getElementById('cust-phone').value.trim();
    const notes = document.getElementById('cust-notes').value.trim();

    // Validations
    const nameWords = name.split(/\s+/).filter(word => word.length > 0);
    if (nameWords.length < 3) {
        alert("الرجاء إدخال الاسم الكامل (3 مقاطع على الأقل)");
        return;
    }

    if (!address) {
        alert("الرجاء إدخال العنوان وتحديد موقع التوصيل");
        return;
    }

    const phoneRegex = /^05[96]\d{7}$/;
    if (!phoneRegex.test(phone)) {
        alert("خطأ: يرجى إدخال رقم جوال فلسطيني صحيح (10 خانات تبدأ بـ 059 أو 056)");
        document.getElementById('cust-phone').focus();
        return;
    }

    let itemsText = "";
    let total = 0;

    for (let id in cart) {
        const qty = cart[id];
        if (qty > 0) {
            const item = flatItems[id];
            const itemTotal = item.price * qty;
            total += itemTotal;
            itemsText += `${qty} × ${item.name} = ${itemTotal} شيكل\n`;
        }
    }

    // Invoice formatting
    let template = `طلب جديد من تطبيق TASTY GRILL\n\n`;
    template += `السلام عليكم،\nأرغب في طلب الوجبات التالية:\n\n`;
    template += `الطلبات:\n\n${itemsText}\n`;
    template += `إجمالي الطلب:\n${total} شيكل\n\n`;
    template += `معلومات الزبون:\n\n`;
    template += `الاسم الكامل:\n${name}\n\n`;
    template += `العنوان:\n${address}\n\n`;
    template += `رقم التواصل:\n${phone}\n\n`;

    if (notes) {
        template += `ملاحظات:\n${notes}\n\n`;
    }

    template += `شكراً لكم،\nيرجى تأكيد الطلب عند الاستلام.`;

    const encoded = encodeURIComponent(template);
    window.open(`https://wa.me/972598001109?text=${encoded}`, '_blank');
}
