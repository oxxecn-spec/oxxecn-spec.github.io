/* =========================================================
   MBORMC 品牌站交互 v2
   FAQ 手风琴 / 移动导航 / 数字产品加购桥接
   （购物车核心逻辑复用 store.js，本脚本只做增强）
   ========================================================= */
(function () {
    'use strict';

    /* ---------------- FAQ 手风琴 ---------------- */
    function initFaq() {
        var items = document.querySelectorAll('.mb-faq-item');
        Array.prototype.forEach.call(items, function (item) {
            var q = item.querySelector('.mb-faq-q');
            if (!q) return;
            q.addEventListener('click', function () {
                var open = item.classList.contains('is-open');
                // 手风琴：同时只开一个
                Array.prototype.forEach.call(items, function (o) {
                    o.classList.remove('is-open');
                    var ob = o.querySelector('.mb-faq-q');
                    if (ob) ob.classList.remove('is-open');
                    var oa = o.querySelector('.mb-faq-a');
                    if (oa) oa.style.maxHeight = '';
                });
                if (!open) {
                    item.classList.add('is-open');
                    q.classList.add('is-open');
                    var a = item.querySelector('.mb-faq-a');
                    if (a) a.style.maxHeight = a.scrollHeight + 'px';
                }
            });
        });

        // 首个默认展开
        var first = document.querySelector('.mb-faq-item');
        if (first) {
            first.classList.add('is-open');
            var fq = first.querySelector('.mb-faq-q');
            if (fq) fq.classList.add('is-open');
            var fa = first.querySelector('.mb-faq-a');
            if (fa) fa.style.maxHeight = fa.scrollHeight + 'px';
        }
    }

    /* ---------------- 移动导航 ---------------- */
    function initNav() {
        document.addEventListener('click', function (e) {
            var burger = e.target.closest && e.target.closest('.mb-burger');
            if (burger) {
                e.preventDefault();
                var links = document.querySelector('.mb-links');
                if (links) links.classList.toggle('is-open');
                return;
            }
            // 点击导航链接后收起
            var link = e.target.closest && e.target.closest('.mb-links a');
            if (link) {
                var links = document.querySelector('.mb-links');
                if (links && links.classList.contains('is-open')) links.classList.remove('is-open');
            }
        });
    }

    /* ---------------- 数字产品加购（桥接 store.js 购物车） ---------------- */
    function initTkBridge() {
        document.addEventListener('click', function (e) {
            var btn = e.target.closest && e.target.closest('[data-mb-add]');
            if (!btn) return;
            var slug = btn.getAttribute('data-mb-add');
            e.preventDefault();
            // store.js 若存在则复用其购物车
            if (window.__mbormcAdd) {
                window.__mbormcAdd(slug, 1);
                if (window.__mbormcOpenCart) window.__mbormcOpenCart();
                return;
            }
            // 兜底：直接跳转 Payhip
            var map = {
                'shop-operation-kit': 'ASu9w',
                'factory-qc-kit': 'K1qh2',
                'large-scale-factory-suite': 'rYKV0',
                'master-bundle': 'lyKV0'.replace('lyKV0', 'lyNP6'),
                'homeowner-diy-kit': 'PiEtl',
                'complete-archive': 'mw13Z'
            };
            var key = map[slug];
            if (key) window.open('https://payhip.com/buy?link=' + key, '_blank', 'noopener');
        });
    }

    function boot() {
        initFaq();
        initNav();
        initTkBridge();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();
