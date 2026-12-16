/* =========================================================
   MBORMC 广告嵌入组件 — embed.js
   一行代码在任意网站插入 MBORMC 商品卡片：
     <script src="https://store.mbormc.com/ads/embed.js" data-product="master-bundle" data-style="embed" async></script>
   支持参数：data-product / data-style / data-base / data-theme
   ========================================================= */
(function () {
    'use strict';
    // async 加载时 document.currentScript 已失效，先行固化脚本元素引用
    window.__mbormcEmbedScript = document.currentScript;
    var BRAND = { navy: '#0f1c2e', gold: '#e3a018', goldSoft: '#fdf6e7', ink: '#111827', muted: '#5b6b7f', line: '#e2e8f0' };
    var FALLBACK = [
        { slug: 'homeowner-diy-kit', code: 'SKU 05', name: 'Homeowner Window & Screen DIY Planning Kit', price: 27, img: '/images/toolkits/homeowner-diy-kit.webp', tagline: 'Plan the job before you pay anyone.', badge: 'For homeowners', count: '12 worksheets' },
        { slug: 'shop-operation-kit', code: 'SKU 01', name: 'Local Window & Screen Shop Operation Kit', price: 97, img: '/images/toolkits/shop-operation-kit.webp', tagline: 'From inquiry to after-sales, already written.', badge: 'Start here', count: '13 forms' },
        { slug: 'factory-qc-kit', code: 'SKU 02', name: 'Small-Medium Factory Production & QC Toolkit', price: 167, img: '/images/toolkits/factory-qc-kit.webp', tagline: 'A QC closed loop you can hand to an auditor.', badge: 'ISO quality', count: '20 forms' },
        { slug: 'large-scale-factory-suite', code: 'SKU 03', name: 'Large-Scale Window Factory Full-Process Management Suite', price: 247, img: '/images/toolkits/large-scale-factory-suite.webp', tagline: 'One set from inquiry to container loading.', badge: 'For export', count: '43 forms' },
        { slug: 'master-bundle', code: 'SKU 04', name: 'Global Window & Screen Industry Master Bundle', price: 327, img: '/images/toolkits/master-bundle.webp', tagline: 'Forms plus the strategy behind them.', badge: 'Best value', count: '43 forms + 5 guides' },
        { slug: 'complete-archive', code: 'SKU 06', name: 'Complete Archive — All 5 Toolkits', price: 497, img: '/images/toolkits/complete-archive.webp', tagline: 'Everything the trade needs. One download.', badge: 'All 5 · save 42%', count: '5 kits · 60 documents' }
    ];

    function baseUrl() {
        // 记录脚本加载时所在的 script 元素：async 场景下 document.currentScript 为 null
        if (window.__mbormcEmbedScript && window.__mbormcEmbedScript.getAttribute) {
            return window.__mbormcEmbedScript.getAttribute('data-base') || 'https://store.mbormc.com';
        }
        var s = document.currentScript;
        var b = (s && s.getAttribute('data-base')) || 'https://store.mbormc.com';
        return b.replace(/\/+$/, '');
    }

    function money(n) { return '$' + Number(n).toFixed(0); }

    function esc(s) {
        return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function findProduct(slug, base) {
        return new Promise(function (resolve) {
            var fb = FALLBACK.filter(function (x) { return x.slug === slug; })[0] || null;
            if (window.MBORMC_CATALOG && window.MBORMC_CATALOG.length) {
                var hit = window.MBORMC_CATALOG.filter(function (x) { return x.slug === slug; })[0];
                if (hit) return resolve(hit);
            }
            var s = document.createElement('script');
            s.src = base + '/data/catalog.js';
            s.async = false;
            s.onload = function () {
                var hit = (window.MBORMC_CATALOG || []).filter(function (x) { return x.slug === slug; })[0];
                resolve(hit || fb);
            };
            s.onerror = function () { resolve(fb); };
            document.head.appendChild(s);
            // 兜底：脚本长时间无响应时也用内置数据渲染
            setTimeout(function () { resolve(fb); }, 3000);
        });
    }

    function card(p, base, style) {
        var link = base + '/toolkits/' + p.slug + '.html';
        var img = p.img && p.img.charAt(0) === '/' ? base + p.img : p.img;
        if (style === 'hero') {
            return '<div style="font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,sans-serif;background:' + BRAND.navy + ';border-radius:14px;padding:26px 28px;max-width:520px;color:#fff">' +
                '<div style="display:inline-block;background:' + BRAND.gold + ';color:' + BRAND.navy + ';font-size:11px;font-weight:700;letter-spacing:.1em;padding:4px 10px;border-radius:4px">' + esc(p.code) + '</div>' +
                '<div style="font-size:22px;font-weight:700;margin:13px 0 8px;line-height:1.25">' + esc(p.name) + '</div>' +
                '<div style="color:#b9c6d6;font-size:13.5px;line-height:1.5;margin-bottom:16px">' + esc(p.tagline) + '</div>' +
                '<div style="display:flex;align-items:center;justify-content:space-between">' +
                '<span style="font-size:24px;font-weight:700">' + money(p.price) + '</span>' +
                '<a href="' + esc(link) + '" style="background:' + BRAND.gold + ';color:' + BRAND.navy + ';font-size:14px;font-weight:700;padding:11px 22px;border-radius:8px;text-decoration:none">Get the pack</a></div></div>';
        }
        if (style === 'compare') {
            return '<div style="font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,sans-serif;background:#fff;border:1px solid ' + BRAND.line + ';border-radius:12px;max-width:520px;overflow:hidden">' +
                '<div style="background:' + BRAND.navy + ';color:#fff;padding:13px 18px;font-size:14.5px;font-weight:700">' + esc(p.name) + '</div>' +
                '<div style="padding:16px 18px">' +
                '<div style="font-size:12.5px;color:' + BRAND.muted + ';line-height:1.5;margin-bottom:12px">' + esc(p.tagline) + '</div>' +
                '<div style="display:flex;align-items:center;justify-content:space-between">' +
                '<span style="font-size:20px;font-weight:700;color:' + BRAND.ink + '">' + money(p.price) + '</span>' +
                '<a href="' + esc(link) + '" style="background:' + BRAND.gold + ';color:' + BRAND.navy + ';font-size:13px;font-weight:700;padding:9px 18px;border-radius:7px;text-decoration:none">Get the pack</a>' +
                '</div></div></div>';
        }
        return '<div style="font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,sans-serif;background:#fff;border:1px solid ' + BRAND.line + ';border-radius:12px;overflow:hidden;max-width:520px">' +
            '<div style="display:flex;align-items:stretch">' +
            '<img src="' + esc(img) + '" alt="' + esc(p.name) + '" style="width:150px;height:150px;object-fit:cover;display:block" loading="lazy">' +
            '<div style="flex:1;padding:16px 18px">' +
            '<div style="display:inline-block;background:' + BRAND.gold + ';color:' + BRAND.navy + ';font-size:10px;font-weight:700;padding:3px 7px;border-radius:3px">' + esc(p.code) + '</div>' +
            '<div style="font-size:15px;font-weight:700;color:' + BRAND.ink + ';margin:8px 0 5px;line-height:1.3">' + esc(p.name) + '</div>' +
            '<div style="font-size:12.5px;color:' + BRAND.muted + ';line-height:1.45">' + esc(p.tagline) + '</div>' +
            '<div style="display:flex;align-items:center;justify-content:space-between;margin-top:12px">' +
            '<span style="font-size:19px;font-weight:700;color:' + BRAND.ink + '">' + money(p.price) + '</span>' +
            '<a href="' + esc(link) + '" style="background:' + BRAND.gold + ';color:' + BRAND.navy + ';font-size:12.5px;font-weight:700;padding:9px 16px;border-radius:7px;text-decoration:none">Get the pack</a>' +
            '</div></div></div></div>';
    }

    function mount() {
        var scripts = Array.prototype.slice.call(document.querySelectorAll('script[data-product]'));
        scripts.forEach(function (s) {
            if (s.getAttribute('data-mbormc-mounted')) return;
            s.setAttribute('data-mbormc-mounted', '1');
            var slug = s.getAttribute('data-product');
            var style = s.getAttribute('data-style') || 'embed';
            var base = baseUrl();
            findProduct(slug, base).then(function (p) {
                if (!p) p = FALLBACK.filter(function (x) { return x.slug === slug; })[0];
                if (!p) return;
                var host = document.createElement('div');
                host.className = 'mbormc-ad';
                host.innerHTML = card(p, base, style);
                s.parentNode.insertBefore(host, s.nextSibling);
            });
        });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
    else mount();
    window.addEventListener('load', mount);
})();
