// ====== مصفوفة الـ 58 ولاية جزائرية كاملة وصحيحة 100% ======
const algeriaWilayas = [
    "01- أدرار", "02- الشلف", "03- الأغواط", "04- أم البواقي", "05- باتنة", 
    "06- بجاية", "07- بسكرة", "08- بشار", "09- البليدة", "10- البويرة",
    "11- تمنراست", "12- تبسة", "13- تلمسان", "14- تيارت", "15- تيزي وزو", 
    "16- الجزائر العاصمة", "17- الجلفة", "18- جيجل", "19- سطيف", "20- سعيدة",
    "21- سكيكدة", "22- سيدي بلعباس", "23- عنابة", "24- قالمة", "25- قسنطينة", 
    "26- المدية", "27- مستغانم", "28- المسيلة", "29- معسكر", "30- ورقلة",
    "31- وهران", "32- البيض", "33- إليزي", "34- برج بوعريريج", "35- بومرداس", 
    "36- الطارف", "37- تندوف", "38- تسمسيلت", "39- الوادي", "40- خنشلة",
    "41- سوق أهراس", "42- تيبازة", "43- ميلة", "44- عين الدفلى", "45- النعامة", 
    "46- عين تموشنت", "47- غرداية", "48- غليزان", "49- تيميمون", "50- برج باجي مختار", 
    "51- أولاد جلال", "52- بني عباس", "53- عين صالح", "54- عين قزام", "55- تقرت", 
    "56- جانت", "57- المغير", "58- المنيعة"
];

// كلمة سر الإدارة الخاصة بحماية المنصة والمقرة من طرفك
const ADMIN_SECRET_PASSWORD = "mohamed16132009";

// متغير وسيط للاحتفاظ بالصورة المرفوعة من المعرض بصيغة النص المشفر
let uploadedProductImageBase64 = "";

// ====== استعادة البيانات من الـ LocalStorage ======
let shops = JSON.parse(localStorage.getItem('alpha_shops_v2')) || {}; 
let currentShop = JSON.parse(localStorage.getItem('alpha_current_shop_v2')) || null;
let globalOrders = JSON.parse(localStorage.getItem('alpha_orders_v2')) || []; 
let cart = []; 
let activeShopView = null; 

// عناصر الربط والتنقل بالواجهة
const navHomeBtn = document.getElementById('nav-home-btn');
const navTrackBtn = document.getElementById('nav-track-btn');
const navVendorBtn = document.getElementById('nav-vendor-btn');
const navAdminBtn = document.getElementById('nav-admin-btn');
const logoRefresh = document.getElementById('logo-refresh');

const customerSection = document.getElementById('customer-section');
const trackingSection = document.getElementById('tracking-section');
const authSection = document.getElementById('auth-section');
const dashboardSection = document.getElementById('dashboard-section');
const adminSection = document.getElementById('admin-section');

const userWilayaSelect = document.getElementById('user-wilaya-select');
const shopWilayaSelect = document.getElementById('shop-wilaya-select');
const mainDisplayGrid = document.getElementById('main-display-grid');
const sectionViewTitle = document.getElementById('section-view-title');
const filterContainerBox = document.getElementById('filter-container-box');
const backToShopsBtn = document.getElementById('back-to-shops-btn');
const statsRibbonBox = document.getElementById('stats-ribbon-box');

// عناصر السلة
const cartToggleBtn = document.getElementById('cart-toggle-btn');
const cartSidebar = document.getElementById('cart-sidebar');
const cartOverlay = document.getElementById('cart-overlay');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartTotalPrice = document.getElementById('cart-total-price');
const cartBadge = document.getElementById('cart-badge');
const checkoutForm = document.getElementById('checkout-form');

const addProductForm = document.getElementById('add-product-form');
const prodImgFileInput = document.getElementById('prod-img-file');
const uploadStatusText = document.getElementById('upload-status-text');

const vendorProductsDisplay = document.getElementById('vendor-products-display');
const vendorOrdersDisplay = document.getElementById('vendor-orders-display');
const ordersCountBadge = document.getElementById('orders-count');
const loginForm = document.getElementById('login-form');

// تعبئة الولايات عند تحميل الصفحة
function initializeWilayaLists() {
    if (!userWilayaSelect || !shopWilayaSelect) return;
    let optionsHTML = '';
    algeriaWilayas.forEach(w => { optionsHTML += `<option value="${w}">${w}</option>`; });
    userWilayaSelect.innerHTML = optionsHTML;
    shopWilayaSelect.innerHTML = optionsHTML;
    
    userWilayaSelect.value = "39- الوادي";
    shopWilayaSelect.value = "39- الوادي";
}

// ====== معالجة مراقبة فتح معرض الصور وتحويل الملف لـ Base64 ======
if (prodImgFileInput) {
    prodImgFileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            // التحقق من أن حجم الصورة مناسب للاستخدام البرمجي المتنقل
            if (file.size > 2 * 1024 * 1024) { 
                alert("⚠️ الصورة المختارة حجمها كبير جداً! يرجى اختيار صورة أصغر من 2 ميغابايت لضمان سرعة تحميل الموقع.");
                this.value = "";
                uploadStatusText.innerText = "اضغط هنا لإعادة فتح المعرض واختيار صورة";
                uploadedProductImageBase64 = "";
                return;
            }
            const reader = new FileReader();
            reader.onload = function(event) {
                uploadedProductImageBase64 = event.target.result; // الاحتفاظ بكود الصورة المشفر
                uploadStatusText.innerHTML = `<span style="color:var(--success); font-weight:700;"><i class="fas fa-check-circle"></i> تم التقاط الصورة من المعرض بنجاح!</span>`;
            };
            reader.readAsDataURL(file);
        }
    });
}

// ====== نظام التنقل الملاحي والسلس للموقع ======
navHomeBtn.addEventListener('click', () => { activeShopView = null; switchSection('customer'); });
navTrackBtn.addEventListener('click', () => switchSection('tracking'));
navVendorBtn.addEventListener('click', () => currentShop ? { ...switchSection('dashboard'), ...renderVendorDashboard() } : switchSection('auth'));
navAdminBtn.addEventListener('click', () => switchSection('admin'));
logoRefresh.addEventListener('click', () => { activeShopView = null; switchSection('customer'); });
backToShopsBtn.addEventListener('click', () => { activeShopView = null; renderShopsByWilaya(); });

function switchSection(target) {
    [customerSection, trackingSection, authSection, dashboardSection, adminSection].forEach(s => { if(s) s.classList.add('hidden'); });
    [navHomeBtn, navTrackBtn, navVendorBtn, navAdminBtn].forEach(n => { if(n) n.classList.remove('active'); });

    if (target === 'customer') { customerSection.classList.remove('hidden'); navHomeBtn.classList.add('active'); activeShopView ? renderSingleShopProducts(activeShopView) : renderShopsByWilaya(); }
    else if (target === 'tracking') { trackingSection.classList.remove('hidden'); navTrackBtn.classList.add('active'); }
    else if (target === 'auth') { authSection.classList.remove('hidden'); navVendorBtn.classList.add('active'); }
    else if (target === 'dashboard') { dashboardSection.classList.remove('hidden'); navVendorBtn.classList.add('active'); }
    else if (target === 'admin') { adminSection.classList.remove('hidden'); navAdminBtn.classList.add('active'); renderAdminDashboard(); }
}

userWilayaSelect.addEventListener('change', () => { activeShopView = null; renderShopsByWilaya(); });

// ====== تصفية وعرض المتاجر المعتمدة حسب الولاية المختارة وسجل الموافقة الإدارية ======
function renderShopsByWilaya(categoryFilter = 'all') {
    if (!mainDisplayGrid) return;
    backToShopsBtn.classList.add('hidden');
    filterContainerBox.classList.remove('hidden');
    statsRibbonBox.classList.remove('hidden');
    
    const selectedWilaya = userWilayaSelect.value;
    sectionViewTitle.innerText = `المتاجر المعتمدة حالياً في ولاية: (${selectedWilaya})`;
    mainDisplayGrid.innerHTML = '';
    
    let shopsCount = 0;

    Object.keys(shops).forEach(shopName => {
        const shopInfo = shops[shopName];
        if (shopInfo.status === 'approved' && shopInfo.wilaya === selectedWilaya) {
            if (categoryFilter === 'all' || shopInfo.type === categoryFilter) {
                shopsCount++;
                let icon = shopInfo.type === 'مطاعم' ? 'fa-utensils' : (shopInfo.type === 'خضار وفواكه' ? 'fa-apple-alt' : 'fa-store');

                mainDisplayGrid.innerHTML += `
                    <div class="shop-card animate-fade" onclick="renderSingleShopProducts('${shopName}')">
                        <div class="shop-card-icon"><i class="fas ${icon}"></i></div>
                        <h3>${shopName}</h3>
                        <div class="shop-card-meta">
                            <span>📍 ${shopInfo.wilaya} | بلدية ${shopInfo.commune}</span>
                            <span><i class="fas fa-tags"></i> النشاط: ${shopInfo.type}</span>
                            <span><i class="fas fa-phone-alt"></i> هاتف المحل: ${shopInfo.phone}</span>
                        </div>
                        <button class="btn-visit-shop">زيارة المتجر واطلب الآن <i class="fas fa-chevron-left"></i></button>
                    </div>
                `;
            }
        }
    });

    document.getElementById('stat-shops-count').innerText = shopsCount;

    if (shopsCount === 0) {
        mainDisplayGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">
                <i class="fas fa-map-marker-alt" style="font-size: 50px; margin-bottom: 15px; color:#bdc3c7;"></i>
                <p>لا توجد متاجر معتمدة ومسجلة في هذه الولاية حالياً.</p>
            </div>
        `;
    }
}

// عرض منتجات المتجر وتفاصيلها الفنية الفاخرة للطلب المباشر
function renderSingleShopProducts(shopName) {
    activeShopView = shopName;
    backToShopsBtn.classList.remove('hidden');
    filterContainerBox.classList.add('hidden');
    statsRibbonBox.classList.add('hidden');
    sectionViewTitle.innerText = `قائمة منتجات متجر: ${shopName}`;
    mainDisplayGrid.innerHTML = '';

    const shopInfo = shops[shopName];
    const products = shopInfo.products || [];

    if (products.length === 0) {
        mainDisplayGrid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:40px; color:var(--text-muted);"><p>لا توجد منتجات منشورة في هذا المحل حالياً.</p></div>`;
        return;
    }

    products.forEach(prod => {
        // إذا لم تكن الصورة مرفوعة محلياً، نضع الصورة الافتراضية الأنيقة من Unsplash
        let displayImg = prod.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500';
        mainDisplayGrid.innerHTML += `
            <div class="product-card animate-fade">
                <img src="${displayImg}" class="product-img" alt="${prod.name}">
                <div class="product-info">
                    <span class="shop-badge"><i class="fas fa-store"></i> ${shopName}</span>
                    <h3 class="product-title">${prod.name}</h3>
                    <p class="product-desc">${prod.desc ? prod.desc : 'منتج محلي مميز وعالي الجودة تم فحصه فنيّاً.'}</p>
                    <div class="product-footer">
                        <span class="product-price">${prod.price} د.ج</span>
                        <button class="btn-order" onclick="addToCart('${shopName}', '${prod.name}', '${prod.price}')">
                            <i class="fas fa-cart-plus"></i> إضافة للسلة
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
}

// ====== التحكم وإدارة سلة المشتريات والطلبات النظيفة ======
if (cartToggleBtn) {
    cartToggleBtn.addEventListener('click', () => { cartSidebar.classList.toggle('open'); cartOverlay.classList.toggle('show'); });
}
const closeCartBtn = document.getElementById('close-cart-btn');
if (closeCartBtn) {
    closeCartBtn.addEventListener('click', () => { cartSidebar.classList.remove('open'); cartOverlay.classList.remove('show'); });
}

function addToCart(shopName, prodName, prodPrice) {
    const found = cart.find(item => item.shop === shopName && item.name === prodName);
    found ? found.qty++ : cart.push({ shop: shopName, name: prodName, price: parseFloat(prodPrice), qty: 1 });
    updateCartUI();
    if (!cartSidebar.classList.contains('open')) { cartSidebar.classList.add('open'); cartOverlay.classList.add('show'); }
}

function changeQty(index, amt) {
    cart[index].qty += amt;
    if (cart[index].qty <= 0) cart.splice(index, 1);
    updateCartUI();
}

function removeFromCart(index) { cart.splice(index, 1); updateCartUI(); }

function updateCartUI() {
    if (!cartItemsContainer) return;
    cartItemsContainer.innerHTML = '';
    let total = 0, qtyCount = 0;

    cart.forEach((item, index) => {
        total += item.price * item.qty;
        qtyCount += item.qty;
        cartItemsContainer.innerHTML += `
            <div class="cart-item">
                <div class="cart-item-details">
                    <h5>${item.name}</h5>
                    <p>المتجر: ${item.shop}</p>
                    <div class="qty-controls">
                        <button class="qty-btn" onclick="changeQty(${index}, -1)">-</button>
                        <span class="qty-val">${item.qty}</span>
                        <button class="qty-btn" onclick="changeQty(${index}, 1)">+</button>
                    </div>
                </div>
                <div style="text-align:left;">
                    <span class="product-price" style="font-size:14px; display:block; margin-bottom:5px;">${item.price * item.qty} د.ج</span>
                    <button class="remove-item-btn" onclick="removeFromCart(${index})"><i class="fas fa-trash-alt"></i></button>
                </div>
            </div>
        `;
    });
    cartTotalPrice.innerText = `${total} د.ج`;
    cartBadge.innerText = qtyCount;
    if(cart.length === 0) cartItemsContainer.innerHTML = '<p style="text-align:center; color:var(--text-muted); margin-top:20px;">سلة المشتريات فارغة.</p>';
}

if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if(cart.length === 0) return alert('سلتك فارغة!');
        const orderId = 'ORD-' + Math.floor(10000 + Math.random() * 90000);
        const customer = {
            name: document.getElementById('cust-name').value.trim(),
            phone: document.getElementById('cust-phone').value.trim(),
            address: document.getElementById('cust-address').value.trim()
        };

        const shopsInCart = [...new Set(cart.map(i => i.shop))];
        shopsInCart.forEach(sName => {
            const items = cart.filter(i => i.shop === sName);
            globalOrders.push({
                id: orderId, shop: sName, customer, items,
                total: items.reduce((sum, i) => sum + (i.price * i.qty), 0),
                status: 'قيد المعاينة', date: new Date().toLocaleString('ar-DZ')
            });
        });

        localStorage.setItem('alpha_orders_v2', JSON.stringify(globalOrders));
        cart = []; updateCartUI(); checkoutForm.reset();
        cartSidebar.classList.remove('open'); cartOverlay.classList.remove('show');
        alert(`🎉 ممتاز جداً! تم إرسال طلبك بنجاح. رقم التتبع الموحد الخاص بك هو: ${orderId}`);
    });
}

// تتبع حالة الطلب بالهاتف
const searchTrackBtn = document.getElementById('search-track-btn');
if (searchTrackBtn) {
    searchTrackBtn.addEventListener('click', () => {
        const phone = document.getElementById('track-phone-input').value.trim();
        const res = document.getElementById('tracking-results'); res.innerHTML = '';
        if(!phone) return alert('يرجى إدخال رقم الهاتف المسجل لتتبع طلبيتك.');

        const filtered = globalOrders.filter(o => o.customer.phone === phone);
        if(filtered.length === 0) return res.innerHTML = '<p style="color:var(--danger); text-align:center;">لا توجد أي طلبات مسجلة بهذا الرقم حالياً.</p>';

        filtered.forEach(o => {
            let col = o.status === 'تم التوصيل' ? 'var(--success)' : (o.status === 'قيد التوصيل' ? '#3498db' : 'var(--accent-color)');
            res.innerHTML += `
                <div class="card" style="border-right: 5px solid ${col}; margin: 0; max-width: 100%;">
                    <div style="display:flex; justify-content:space-between; font-size:13px;"><strong>الرقم الموحد: ${o.id}</strong><span style="color:${col}; font-weight:bold;">${o.status}</span></div>
                    <p style="margin-top:5px; font-size:14px;">🏪 المتجر: ${o.shop} | 💰 المجموع: ${o.total} د.ج</p>
                    <small style="color:var(--text-muted);">التاريخ: ${o.date}</small>
                </div>
            `;
        });
    });
}

// ====== التسجيل وإنشاء حساب معلق ======
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('shop-name').value.trim();
        const phone = document.getElementById('shop-phone').value.trim();
        const wilaya = document.getElementById('shop-wilaya-select').value;
        const commune = document.getElementById('shop-commune').value.trim();
        const type = document.getElementById('shop-type').value;
        const password = document.getElementById('shop-pass').value;

        if (shops[name]) {
            if (shops[name].password === password) {
                currentShop = { name, type, wilaya: shops[name].wilaya, commune: shops[name].commune, phone: shops[name].phone };
            } else {
                return alert('❌ خطأ في كلمة المرور المخصصة لهذا المتجر!');
            }
        } else {
            // يتم تخزين الحساب بحالة معلقة pending لحين الموافقة عبر الإدارة المشرفة لشخصك
            shops[name] = { password, type, phone, wilaya, commune, status: 'pending', products: [] };
            currentShop = { name, type, wilaya, commune, phone };
            localStorage.setItem('alpha_shops_v2', JSON.stringify(shops));
            alert('📋 تم تسجيل طلب إنشاء متجرك الجديد بنجاح!\nحسابك الآن قيد المعاينة والتدقيق الأمني من طرف الإدارة وسيتم تفعيله لتظهر منتجاتك للعملاء فوراً.');
        }

        localStorage.setItem('alpha_current_shop_v2', JSON.stringify(currentShop));
        loginForm.reset();
        switchSection('dashboard');
        renderVendorDashboard();
    });
}

const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => { currentShop = null; localStorage.removeItem('alpha_current_shop_v2'); switchSection('customer'); });
}

// إضافة منتج جديد باستخدام كود الـ Base64 المرفوع من المعرض
if (addProductForm) {
    addProductForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if(shops[currentShop.name].status === 'pending') return alert('⚠️ الحساب معلق! حسابك التجاري قيد المراجعة الإدارية حالياً ولا يمكنك إضافة أو نشر منتجات حتى يوافق المدير العام للمنصة على التفعيل.');
        
        const pName = document.getElementById('prod-name').value.trim();
        const pPrice = document.getElementById('prod-price').value;
        const pDesc = document.getElementById('prod-desc').value.trim();

        // استخدام الصورة المرفوعة من المعرض، وإذا كانت فارغة نضع صورة افتراضية
        let finalImage = uploadedProductImageBase64 || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500';

        shops[currentShop.name].products.push({ 
            id: Date.now().toString(), 
            name: pName, 
            price: pPrice, 
            image: finalImage, 
            desc: pDesc 
        });

        localStorage.setItem('alpha_shops_v2', JSON.stringify(shops));
        
        // إعادة تعيين الاستمارة ومتغير الصورة المرفوعة
        addProductForm.reset();
        uploadedProductImageBase64 = "";
        if(uploadStatusText) uploadStatusText.innerText = "اضغط هنا لفتح معرض الصور";
        
        renderVendorDashboard();
    });
}

function deleteProduct(id) {
    if(confirm('هل تود حذف هذا المنتج نهائياً من متجرك؟')) { 
        shops[currentShop.name].products = shops[currentShop.name].products.filter(p => p.id !== id); 
        localStorage.setItem('alpha_shops_v2', JSON.stringify(shops)); 
        renderVendorDashboard(); 
    }
}

function updateOrderStatus(oId, stat) {
    globalOrders = globalOrders.map(o => { if(o.id === oId && o.shop === currentShop.name) o.status = stat; return o; });
    localStorage.setItem('alpha_orders_v2', JSON.stringify(globalOrders)); renderVendorDashboard();
}

function printInvoice(oId) {
    const o = globalOrders.find(order => order.id === oId && order.shop === currentShop.name); if(!o) return;
    let text = `========================================\n       ALFA DELIVERY - فاتورة طلب       \n========================================\nرقم الطلب : ${o.id}\nالتاريخ    : ${o.date}\nالمتجر    : ${o.shop}\n----------------------------------------\n👤 العميل   : ${o.customer.name}\n📞 الهاتف  : ${o.customer.phone}\n📍 العنوان  : ${o.customer.address}\n----------------------------------------\nالمنتجات المطلوبة:\n` + o.items.map(i => `- ${i.name} (x${i.qty}) : ${i.price * i.qty} د.ج`).join('\n') + `\n----------------------------------------\n💰 الإجمالي الصافي: ${o.total} د.ج\n========================================\n\n  COMPANY ALPHA HOME DZ - بوابة التشغيل  `;
    const w = window.open('', '_blank'); w.document.write('<pre dir="rtl" style="font-family:monospace; padding:20px; font-size:16px;">' + text + '</pre>'); w.document.close(); w.print();
}

function renderVendorDashboard() {
    if (!currentShop) return;
    const dbContent = document.getElementById('vendor-dashboard-content');
    const badgeBox = document.getElementById('shop-status-badge-container');
    const shopStatus = shops[currentShop.name].status;

    document.getElementById('current-shop-title').innerText = currentShop.name;
    document.getElementById('current-shop-meta-text').innerText = `النشاط: ${currentShop.type} | 📍 ${currentShop.wilaya} (${currentShop.commune})`;

    if(shopStatus === 'pending') {
        if(badgeBox) badgeBox.innerHTML = '<span class="shop-badge" style="background:var(--danger); color:white; padding: 6px 12px;"><i class="fas fa-hourglass-half"></i> الحساب معلق ومخفي (قيد المراجعة الإدارية)</span>';
    } else {
        if(badgeBox) badgeBox.innerHTML = '<span class="shop-badge" style="background:var(--success); color:white; padding: 6px 12px;"><i class="fas fa-check-circle"></i> حساب نشط وموثق رسميّاً</span>';
    }

    if(vendorProductsDisplay) {
        vendorProductsDisplay.innerHTML = '';
        (shops[currentShop.name].products || []).forEach(p => {
            vendorProductsDisplay.innerHTML += `<div class="vendor-item"><div><h4>${p.name}</h4><span>${p.price} د.ج</span></div><button class="btn-danger" style="padding:4px 8px;" onclick="deleteProduct('${p.id}')"><i class="fas fa-trash-alt"></i></button></div>`;
        });
    }

    if(vendorOrdersDisplay) {
        vendorOrdersDisplay.innerHTML = '';
        const myOrders = globalOrders.filter(o => o.shop === currentShop.name);
        if(ordersCountBadge) ordersCountBadge.innerText = myOrders.length;
        myOrders.forEach(o => {
            let list = ''; o.items.forEach(i => list += `<li>${i.name} (x${i.qty}) - ${i.price * i.qty} د.ج</li>`);
            vendorOrdersDisplay.innerHTML += `<div class="order-card" style="border: 1px solid #eee; padding:15px; border-radius:8px; margin-bottom:15px; background:white;"><div style="display:flex; justify-content:space-between; font-size:12px; color:var(--text-muted);"><span>الرقم: ${o.id}</span><span>${o.date}</span></div><div style="margin: 8px 0; font-size:13px; background:#f9f9f9; padding:8px; border-radius:6px;">👤 العميل: ${o.customer.name}<br>📞 الهاتف: ${o.customer.phone}<br>📍 العنوان: ${o.customer.address}</div><ul style="padding-right:20px; font-size:13px; margin:10px 0;">${list}</ul><div style="margin:8px 0;"><strong>الإجمالي: ${o.total} د.ج</strong></div><button class="btn-visit-shop" style="background:#7f8c8d; padding:5px 10px; font-size:12px; display:inline-flex; width:auto; margin-bottom:8px;" onclick="printInvoice('${o.id}')"><i class="fas fa-print"></i> طباعة الفاتورة</button><div style="margin-top:5px;"><select onchange="updateOrderStatus('${o.id}', this.value)" style="padding:5px; font-size:12px;"><option value="قيد المعاينة" ${o.status==='قيد المعاينة'?'selected':''}>قيد المعاينة</option><option value="قيد التوصيل" ${o.status==='قيد التوصيل'?'selected':''}>قيد التوصيل</option><option value="تم التوصيل" ${o.status==='تم التوصيل'?'selected':''}>تم التوصيل</option></select></div></div>`;
        });
    }
}

// ====== لوحة تحكم الإدارة العليا والموافقة الفورية ======
const adminLoginBtn = document.getElementById('admin-login-btn');
if (adminLoginBtn) {
    adminLoginBtn.addEventListener('click', () => {
        const inputPass = document.getElementById('admin-password-input').value;
        if (inputPass === ADMIN_SECRET_PASSWORD) {
            document.getElementById('admin-auth-box').classList.add('hidden');
            document.getElementById('admin-dashboard-box').classList.remove('hidden');
            renderAdminDashboard();
        } else {
            alert('❌ خطأ أمني: كلمة سر المشرفين خاطئة!');
        }
    });
}

const adminLogoutBtn = document.getElementById('admin-logout-btn');
if (adminLogoutBtn) {
    adminLogoutBtn.addEventListener('click', () => {
        document.getElementById('admin-password-input').value = '';
        document.getElementById('admin-dashboard-box').classList.add('hidden');
        document.getElementById('admin-auth-box').classList.remove('hidden');
    });
}

function approveShop(shopName) {
    if(shops[shopName]) {
        shops[shopName].status = 'approved';
        localStorage.setItem('alpha_shops_v2', JSON.stringify(shops));
        alert(`✅ ممتاز! تم تفعيل متجر [${shopName}]، وهو يظهر الآن للزبائن بشكل رسمي.`);
        renderAdminDashboard();
        renderShopsByWilaya();
    }
}

function rejectShop(shopName) {
    if(confirm(`هل أنت متأكد من تعطيل/رفض متجر [${shopName}] وحذفه؟`)) {
        delete shops[shopName];
        localStorage.setItem('alpha_shops_v2', JSON.stringify(shops));
        renderAdminDashboard();
        renderShopsByWilaya();
    }
}

function renderAdminDashboard() {
    const pendingDisplay = document.getElementById('admin-pending-display');
    const approvedDisplay = document.getElementById('admin-approved-display');
    if(!pendingDisplay || !approvedDisplay) return;
    
    pendingDisplay.innerHTML = '';
    approvedDisplay.innerHTML = '';

    let pendingCount = 0;

    Object.keys(shops).forEach(name => {
        const s = shops[name];
        if (s.status === 'pending') {
            pendingCount++;
            pendingDisplay.innerHTML += `
                <div class="vendor-item animate-fade" style="border-right-color: var(--danger)">
                    <div>
                        <strong>🏢 اسم المحل: ${name}</strong><br>
                        <small>📍 الموقع: ${s.wilaya} (بلدية ${s.commune}) | 📞 الهاتف: ${s.phone}</small><br>
                        <small>🏷️ النشاط: ${s.type}</small>
                    </div>
                    <div style="display:flex; gap:5px;">
                        <button class="btn-approve" onclick="approveShop('${name}')"><i class="fas fa-check"></i> تفعيل</button>
                        <button class="btn-danger" style="padding:4px 8px; font-size:12px;" onclick="rejectShop('${name}')"><i class="fas fa-times"></i> رفض</button>
                    </div>
                </div>
            `;
        } else {
            approvedDisplay.innerHTML += `
                <div class="vendor-item" style="border-right-color: var(--success)">
                    <div>
                        <strong>🟢 ${name} [نشط حالياً]</strong><br>
                        <small>📍 ${s.wilaya} - بلدية ${s.commune} | 📞 الهاتف: ${s.phone}</small>
                    </div>
                    <button class="btn-danger" style="padding:4px 8px; font-size:12px;" onclick="rejectShop('${name}')"><i class="fas fa-trash-alt"></i> إيقاف</button>
                </div>
            `;
        }
    });

    const pCountBadge = document.getElementById('pending-count');
    if(pCountBadge) pCountBadge.innerText = pendingCount;
    if(pendingCount === 0) pendingDisplay.innerHTML = '<p style="color:var(--success); text-align:center; font-weight:bold; padding:10px;">✨ لا توجد طلبات متاجر معلقة حالياً.</p>';
}

// أزرار تصفية التصنيفات العلوية
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        // معالجة الضغط على الأيقونة بداخل الزر لضمان القراءة الصحيحة للتصنيف
        let targetBtn = e.target.closest('.filter-btn');
        targetBtn.classList.add('active');
        renderShopsByWilaya(targetBtn.getAttribute('data-category'));
    });
});

// تشغيل الفلاتر والقوائم فور التحميل
initializeWilayaLists();
renderShopsByWilaya();