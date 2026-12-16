/* =========================================================
   MBORMC Toolkit Store — 商城交互
   购物车（localStorage）+ 抽屉 + Payhip 结账 + 筛选排序
   ========================================================= */
(function () {
    'use strict';

    var CART_KEY = 'mbormc_cart_v1';
    var STORE_BASE = 'https://store.mbormc.com';

    /* ---------------- 商品数据（与页面价格同源） ----------------
       唯一数据源：/data/catalog.js
       若该脚本未加载成功，回退到内联副本，保证商城始终可用。
    */
    var CATALOG = (window.MBORMC_CATALOG && window.MBORMC_CATALOG.length)
        ? window.MBORMC_CATALOG
        : [
            { slug: 'homeowner-diy-kit', code: 'SKU 05', name: 'Homeowner Window & Screen DIY Planning Kit', price: 27,  badge: 'For homeowners', count: '12 worksheets', img: '/images/toolkits/homeowner-diy-kit.webp', buy: 'https://payhip.com/buy?link=PiEtl', cat: 'homeowner' },
            { slug: 'shop-operation-kit', code: 'SKU 01', name: 'Local Window & Screen Shop Operation Kit', price: 97,  badge: 'Start here', count: '13 forms', img: '/images/toolkits/shop-operation-kit.webp', buy: 'https://payhip.com/buy?link=ASu9w', cat: 'shop' },
            { slug: 'factory-qc-kit', code: 'SKU 02', name: 'Small-Medium Factory Production & QC Toolkit', price: 167, badge: 'ISO quality', count: '20 forms', img: '/images/toolkits/factory-qc-kit.webp', buy: 'https://payhip.com/buy?link=K1qh2', cat: 'factory' },
            { slug: 'large-scale-factory-suite', code: 'SKU 03', name: 'Large-Scale Window Factory Full-Process Management Suite', price: 247, badge: 'For export', count: '43 forms', img: '/images/toolkits/large-scale-factory-suite.webp', buy: 'https://payhip.com/buy?link=rYKV0', cat: 'factory' },
            { slug: 'master-bundle', code: 'SKU 04', name: 'Global Window & Screen Industry Master Bundle', price: 327, badge: 'Best value', count: '43 forms + 5 guides', img: '/images/toolkits/master-bundle.webp', buy: 'https://payhip.com/buy?link=lyNP6', cat: 'bundle' },
            { slug: 'complete-archive', code: 'SKU 06', name: 'Complete Archive — All 5 Toolkits', price: 497, badge: 'All 5 · save 42%', count: '5 kits · 60 documents', img: '/images/toolkits/complete-archive.webp', buy: 'https://payhip.com/buy?link=mw13Z', cat: 'bundle' }
        ];

    function bySlug(slug) {
        for (var i = 0; i < CATALOG.length; i++) {
            if (CATALOG[i].slug === slug) return CATALOG[i];
        }
        return null;
    }

    function money(n) {
        return '$' + Number(n).toFixed(0);
    }

    /* ---------------- 购物车存储 ---------------- */
    function readCart() {
        try {
            var raw = localStorage.getItem(CART_KEY);
            var arr = raw ? JSON.parse(raw) : [];
            if (!Array.isArray(arr)) return [];
            return arr.filter(function (it) { return it && it.slug && bySlug(it.slug); })
                      .map(function (it) {
                          return { slug: it.slug, qty: Math.max(1, parseInt(it.qty, 10) || 1) };
                      });
        } catch (e) {
            return [];
        }
    }

    function writeCart(items) {
        try { localStorage.setItem(CART_KEY, JSON.stringify(items)); } catch (e) { /* 隐私模式忽略 */ }
        paint();
    }

    function cartCount(items) {
        items = items || readCart();
        return items.reduce(function (s, it) { return s + it.qty; }, 0);
    }

    function cartTotal(items) {
        items = items || readCart();
        return items.reduce(function (s, it) {
            var p = bySlug(it.slug);
            return s + (p ? p.price * it.qty : 0);
        }, 0);
    }

    function addToCart(slug, qty) {
        var p = bySlug(slug);
        if (!p) return;
        qty = Math.max(1, parseInt(qty, 10) || 1);
        var items = readCart();
        var found = null;
        for (var i = 0; i < items.length; i++) {
            if (items[i].slug === slug) { found = items[i]; break; }
        }
        if (found) found.qty += qty;
        else items.push({ slug: slug, qty: qty });
        writeCart(items);
        toast(p.name + ' added to cart');
    }

    function setQty(slug, qty) {
        var items = readCart();
        for (var i = 0; i < items.length; i++) {
            if (items[i].slug === slug) {
                if (qty <= 0) { items.splice(i, 1); }
                else { items[i].qty = qty; }
                break;
            }
        }
        writeCart(items);
    }

    function removeItem(slug) {
        writeCart(readCart().filter(function (it) { return it.slug !== slug; }));
    }

    /* ---------------- 抽屉 UI ---------------- */
    function ensureCartUI() {
        if (document.getElementById('st-cart')) return;
        var d = document.createElement('div');
        d.innerHTML =
            '<div class="st-cart-overlay" id="st-cart-overlay"></div>' +
            '<aside class="st-cart" id="st-cart" aria-label="Shopping cart">' +
                '<div class="st-cart-head">' +
                    '<h3>Your cart</h3>' +
                    '<button class="st-cart-close" id="st-cart-close" aria-label="Close cart">&times;</button>' +
                '</div>' +
                '<div class="st-cart-body" id="st-cart-body"></div>' +
                '<div class="st-cart-foot">' +
                    '<div class="st-cart-total"><span>Subtotal</span><b id="st-cart-total">$0</b></div>' +
                    '<p class="st-cart-note">One-time payment. Files download instantly by email after checkout, via Payhip. VAT/GST collected by Payhip where required.</p>' +
                    '<button class="st-btn st-btn-gold st-btn-block" id="st-cart-checkout">Checkout</button>' +
                '</div>' +
            '</aside>' +
            '<div class="st-toast" id="st-toast"></div>';
        document.body.appendChild(d);

        document.getElementById('st-cart-close').addEventListener('click', closeCart);
        document.getElementById('st-cart-overlay').addEventListener('click', closeCart);
        document.getElementById('st-cart-checkout').addEventListener('click', checkout);
    }

    function openCart() {
        ensureCartUI();
        renderCart();
        document.getElementById('st-cart').classList.add('is-open');
        document.getElementById('st-cart-overlay').classList.add('is-open');
        document.body.style.overflow = 'hidden';
    }

    function closeCart() {
        var c = document.getElementById('st-cart');
        var o = document.getElementById('st-cart-overlay');
        if (c) c.classList.remove('is-open');
        if (o) o.classList.remove('is-open');
        document.body.style.overflow = '';
    }

    function renderCart() {
        var body = document.getElementById('st-cart-body');
        if (!body) return;
        var items = readCart();
        if (!items.length) {
            body.innerHTML = '<div class="st-cart-empty"><i class="fas fa-shopping-bag"></i>Your cart is empty.<br>Add a toolkit to get started.</div>';
            return;
        }
        var html = '';
        items.forEach(function (it) {
            var p = bySlug(it.slug);
            if (!p) return;
            html +=
                '<div class="st-cart-line">' +
                    '<img class="st-cart-thumb" src="' + p.img + '" alt="' + p.name + '" loading="lazy">' +
                    '<div class="st-cart-line-body">' +
                        '<h4>' + p.name + '</h4>' +
                        '<div class="st-cart-line-meta">' + p.code + ' · ' + p.count + ' · instant download</div>' +
                        '<div class="st-cart-line-foot">' +
                            '<div class="st-qty">' +
                                '<button type="button" data-act="dec" data-slug="' + p.slug + '" aria-label="Decrease quantity">&minus;</button>' +
                                '<span>' + it.qty + '</span>' +
                                '<button type="button" data-act="inc" data-slug="' + p.slug + '" aria-label="Increase quantity">+</button>' +
                            '</div>' +
                            '<div class="st-cart-line-price">' + money(p.price * it.qty) + '</div>' +
                        '</div>' +
                        '<button class="st-cart-remove" type="button" data-act="rm" data-slug="' + p.slug + '">Remove</button>' +
                    '</div>' +
                '</div>';
        });
        body.innerHTML = html;
        var total = document.getElementById('st-cart-total');
        if (total) total.textContent = money(cartTotal(items));
    }

    /* Payhip：单商品直接结账；多商品引导到合集包（覆盖全部） */
    function checkout() {
        var items = readCart();
        if (!items.length) { closeCart(); return; }
        if (items.length === 1) {
            var p = bySlug(items[0].slug);
            window.open(p.buy, '_blank', 'noopener');
            closeCart();
            return;
        }
        var archive = bySlug('complete-archive');
        var body = document.getElementById('st-cart-body');
        if (body) {
            body.innerHTML =
                '<div class="st-note" style="margin-bottom:16px;"><b>Multiple items selected.</b> Payhip checks out one product per order, so the bundle is the faster route — ' +
                '<b>Complete Archive ($497)</b> contains every toolkit in the store, including all five below, and saves 42%.</div>' +
                '<div class="st-cart-line">' +
                    '<img class="st-cart-thumb" src="' + archive.img + '" alt="' + archive.name + '" loading="lazy">' +
                    '<div class="st-cart-line-body"><h4>' + archive.name + '</h4>' +
                    '<div class="st-cart-line-meta">5 kits · 60 documents · covers every item in your cart</div>' +
                    '<button class="st-btn st-btn-gold st-btn-sm" id="st-buy-archive">Buy the archive · $497</button></div>' +
                '</div>' +
                '<div style="margin-top:16px;"><b style="font-size:13.5px;color:#1e2a3a;">Or buy each separately</b></div>' +
                items.map(function (it) {
                    var q = bySlug(it.slug);
                    return '<div class="st-cart-line"><img class="st-cart-thumb" src="' + q.img + '" alt="' + q.name + '" loading="lazy">' +
                        '<div class="st-cart-line-body"><h4>' + q.name + '</h4>' +
                        '<div class="st-cart-line-meta">' + q.code + ' · ' + money(q.price) + '</div>' +
                        '<button class="st-btn st-btn-ghost st-btn-sm" data-buy="' + q.buy + '">Buy ' + money(q.price) + '</button></div></div>';
                }).join('');
            var ba = document.getElementById('st-buy-archive');
            if (ba) ba.addEventListener('click', function () { window.open(archive.buy, '_blank', 'noopener'); });
        }
    }

    /* ---------------- 提示条 ---------------- */
    var toastTimer = null;
    function toast(msg) {
        ensureCartUI();
        var t = document.getElementById('st-toast');
        if (!t) return;
        t.textContent = msg;
        t.classList.add('is-on');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { t.classList.remove('is-on'); }, 2400);
    }

    /* ---------------- 渲染计数 ---------------- */
    function paint() {
        var n = cartCount();
        document.querySelectorAll('.st-cart-count').forEach(function (el) {
            el.textContent = n;
            el.setAttribute('data-empty', n === 0 ? '1' : '0');
        });
        var cart = document.getElementById('st-cart');
        if (cart && cart.classList.contains('is-open')) renderCart();
    }

    /* ---------------- 全局事件（购物车 + 加购 + 移动导航） ---------------- */
    document.addEventListener('click', function (e) {
        var t = e.target;

        var cartBtn = t.closest && t.closest('[data-st-cart-open]');
        if (cartBtn) { e.preventDefault(); openCart(); return; }

        var addBtn = t.closest && t.closest('[data-st-add]');
        if (addBtn) {
            e.preventDefault();
            addToCart(addBtn.getAttribute('data-st-add'), addBtn.getAttribute('data-st-qty') || 1);
            openCart();
            return;
        }

        var act = t.closest && t.closest('[data-act]');
        if (act) {
            e.preventDefault();
            var slug = act.getAttribute('data-slug');
            var a = act.getAttribute('data-act');
            if (a === 'inc') setQty(slug, (readCart().filter(function (i) { return i.slug === slug; })[0] || { qty: 0 }).qty + 1);
            else if (a === 'dec') setQty(slug, (readCart().filter(function (i) { return i.slug === slug; })[0] || { qty: 1 }).qty - 1);
            else if (a === 'rm') removeItem(slug);
            return;
        }

        var buy = t.closest && t.closest('[data-buy]');
        if (buy) {
            e.preventDefault();
            window.open(buy.getAttribute('data-buy'), '_blank', 'noopener');
            return;
        }

        var burger = t.closest && t.closest('.st-burger');
        if (burger) {
            e.preventDefault();
            var links = document.querySelector('.st-links');
            if (links) links.classList.toggle('is-open');
            return;
        }

        if (t.closest && t.closest('#st-cart-close')) closeCart();
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeCart();
    });

    /* ---------------- 商品列表页：筛选 + 排序 ---------------- */
    function initFilters() {
        var grid = document.querySelector('[data-st-grid]');
        if (!grid) return;
        var cards = Array.prototype.slice.call(grid.querySelectorAll('[data-st-card]'));
        var chips = Array.prototype.slice.call(document.querySelectorAll('.st-chip[data-st-filter]'));
        var sortSel = document.querySelector('[data-st-sort]');
        var empty = document.querySelector('[data-st-empty]');
        var active = 'all';

        function apply() {
            var shown = 0;
            cards.forEach(function (c) {
                var ok = active === 'all' || c.getAttribute('data-st-cat') === active;
                c.style.display = ok ? '' : 'none';
                if (ok) shown++;
            });
            if (empty) empty.style.display = shown ? 'none' : '';
        }

        chips.forEach(function (ch) {
            ch.addEventListener('click', function () {
                chips.forEach(function (x) { x.classList.remove('is-on'); });
                ch.classList.add('is-on');
                active = ch.getAttribute('data-st-filter');
                apply();
            });
        });

        if (sortSel) {
            sortSel.addEventListener('change', function () {
                var mode = sortSel.value;
                var sorted = cards.slice().sort(function (a, b) {
                    var pa = parseFloat(a.getAttribute('data-st-price')) || 0;
                    var pb = parseFloat(b.getAttribute('data-st-price')) || 0;
                    var na = a.getAttribute('data-st-name') || '';
                    var nb = b.getAttribute('data-st-name') || '';
                    if (mode === 'price-asc') return pa - pb;
                    if (mode === 'price-desc') return pb - pa;
                    if (mode === 'name') return na.localeCompare(nb);
                    return 0;
                });
                sorted.forEach(function (c) { grid.appendChild(c); });
            });
        }
        apply();
    }

    function boot() {
        ensureCartUI();
        paint();
        initFilters();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }

    /* 暴露给 brand.js：内容页的数字产品模块复用同一购物车 */
    window.__mbormcAdd = addToCart;
    window.__mbormcOpenCart = openCart;
    window.__mbormcCATALOG = CATALOG;
})();
