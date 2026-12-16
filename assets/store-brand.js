/* =========================================================
   MBORMC Toolkits — 新二级域名站点交互
   FAQ 手风琴 + 移动导航（购物车复用 store.js）
   ========================================================= */
(function () {
    'use strict';

    function initFaq() {
        var items = document.querySelectorAll('.ds-faq-item');
        Array.prototype.forEach.call(items, function (item) {
            var q = item.querySelector('.ds-faq-q');
            if (!q) return;
            q.addEventListener('click', function () {
                var open = item.classList.contains('is-open');
                Array.prototype.forEach.call(items, function (o) {
                    o.classList.remove('is-open');
                    var ob = o.querySelector('.ds-faq-q');
                    if (ob) ob.classList.remove('is-open');
                    var oa = o.querySelector('.ds-faq-a');
                    if (oa) oa.style.maxHeight = '';
                });
                if (!open) {
                    item.classList.add('is-open');
                    q.classList.add('is-open');
                    var a = item.querySelector('.ds-faq-a');
                    if (a) a.style.maxHeight = a.scrollHeight + 'px';
                }
            });
        });

        var first = document.querySelector('.ds-faq-item');
        if (first) {
            first.classList.add('is-open');
            var fq = first.querySelector('.ds-faq-q');
            if (fq) fq.classList.add('is-open');
            var fa = first.querySelector('.ds-faq-a');
            if (fa) fa.style.maxHeight = fa.scrollHeight + 'px';
        }
    }

    function initNav() {
        document.addEventListener('click', function (e) {
            var burger = e.target.closest && e.target.closest('.ds-burger');
            if (burger) {
                e.preventDefault();
                var links = document.querySelector('.ds-links');
                if (links) links.classList.toggle('is-open');
                return;
            }
            var link = e.target.closest && e.target.closest('.ds-links a');
            if (link) {
                var links = document.querySelector('.ds-links');
                if (links && links.classList.contains('is-open')) links.classList.remove('is-open');
            }
        });
    }

    function boot() {
        initFaq();
        initNav();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();
