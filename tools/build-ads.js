/* =========================================================
   MBORMC 广告素材生成器 — 主入口
   ------------------------------------------------------------
   一份商品数据 → 6 种样式 × 6 种平台格式 → 全部产物自动生成

   用法：
     node tools/build-ads.js            # 生成全部
     node tools/build-ads.js --images   # 同时渲染社交图片（需 Playwright）
     node tools/build-ads.js --only=shop-operation-kit

   输出：
     ads/<product>/<style>.<format>.<ext>
     ads/assets/<product>-<style>.png
     ads/index.html          素材总览与取用页
     ads/embed.js            通用嵌入组件运行时
     ads/catalog.json        商品数据快照
   ========================================================= */

'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'ads');
const stylesMod = require('./ad-styles');
const formatsMod = require('./ad-formats');
const esc = stylesMod.esc;

const args = process.argv.slice(2);
const WANT_IMAGES = args.includes('--images');
const ONLY = (args.find(a => a.startsWith('--only=')) || '').split('=')[1] || '';

/* ---------------- 读取商品数据源 ---------------- */
function loadCatalog() {
    const file = path.join(ROOT, 'data', 'catalog.js');
    const code = fs.readFileSync(file, 'utf8');
    const sandbox = { window: {} };
    vm.createContext(sandbox);
    vm.runInContext(code, sandbox, { filename: file });
    const win = sandbox.window;
    if (!win.MBORMC_CATALOG || !win.MBORMC_CATALOG.length) {
        throw new Error('data/catalog.js 未提供有效商品数据');
    }
    return { catalog: win.MBORMC_CATALOG, store: win.MBORMC_STORE || {} };
}

/* ---------------- 写文件 ---------------- */
function write(rel, content) {
    const full = path.join(OUT, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, 'utf8');
    return full;
}

/* ---------------- 生成 ---------------- */
function build() {
    const { catalog, store } = loadCatalog();
    const base = store.base || 'https://store.mbormc.com';
    const ctx = {
        catalog,
        base,
        whatsapp: store.whatsapp || 'https://wa.me/8613536600067',
        email: store.email || 'info@mbormc.com'
    };

    const items = ONLY ? catalog.filter(p => p.slug === ONLY) : catalog;
    if (!items.length) throw new Error('未找到商品: ' + ONLY);

    // 清理旧产物（保留 assets 与运行时）
    if (fs.existsSync(OUT)) {
        for (const d of fs.readdirSync(OUT)) {
            if (d === 'assets' || d === 'embed.js') continue;
            fs.rmSync(path.join(OUT, d), { recursive: true, force: true });
        }
    } else {
        fs.mkdirSync(OUT, { recursive: true });
    }

    const manifest = [];

    for (const p of items) {
        for (const styleName of stylesMod.order) {
            const render = stylesMod.styles[styleName](p, ctx);
            for (const formatName of formatsMod.order) {
                const fmt = formatsMod.formats[formatName](p, render, ctx);
                const rel = `${p.slug}/${styleName}.${formatName}.${fmt.ext}`;
                write(rel, fmt.content);
                manifest.push({
                    product: p.slug,
                    code: p.code,
                    name: p.name,
                    price: p.price,
                    count: p.count,
                    badge: p.badge,
                    style: styleName,
                    format: formatName,
                    file: rel,
                    mime: fmt.mime,
                    size: render.size || null,
                    meta: render.meta
                });
            }
        }
    }

    // 商品数据快照
    write('catalog.json', JSON.stringify({
        generatedAt: new Date().toISOString(),
        base,
        count: catalog.length,
        products: catalog
    }, null, 2));

    // 通用嵌入组件运行时
    write('embed.js', embedRuntime());

    console.log(`✓ 生成 ${manifest.length} 个素材文件（${items.length} 商品 × ${stylesMod.order.length} 样式 × ${formatsMod.order.length} 格式）`);
    return { manifest, ctx, items };
}

/* ---------------- 通用嵌入组件运行时 ---------------- */
function embedRuntime() {
    return `/* =========================================================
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
        return b.replace(/\\/+$/, '');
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
            return '<div style="font-family:-apple-system,BlinkMacSystemFont,\\'Segoe UI\\',Roboto,sans-serif;background:' + BRAND.navy + ';border-radius:14px;padding:26px 28px;max-width:520px;color:#fff">' +
                '<div style="display:inline-block;background:' + BRAND.gold + ';color:' + BRAND.navy + ';font-size:11px;font-weight:700;letter-spacing:.1em;padding:4px 10px;border-radius:4px">' + esc(p.code) + '</div>' +
                '<div style="font-size:22px;font-weight:700;margin:13px 0 8px;line-height:1.25">' + esc(p.name) + '</div>' +
                '<div style="color:#b9c6d6;font-size:13.5px;line-height:1.5;margin-bottom:16px">' + esc(p.tagline) + '</div>' +
                '<div style="display:flex;align-items:center;justify-content:space-between">' +
                '<span style="font-size:24px;font-weight:700">' + money(p.price) + '</span>' +
                '<a href="' + esc(link) + '" style="background:' + BRAND.gold + ';color:' + BRAND.navy + ';font-size:14px;font-weight:700;padding:11px 22px;border-radius:8px;text-decoration:none">Get the pack</a></div></div>';
        }
        if (style === 'compare') {
            return '<div style="font-family:-apple-system,BlinkMacSystemFont,\\'Segoe UI\\',Roboto,sans-serif;background:#fff;border:1px solid ' + BRAND.line + ';border-radius:12px;max-width:520px;overflow:hidden">' +
                '<div style="background:' + BRAND.navy + ';color:#fff;padding:13px 18px;font-size:14.5px;font-weight:700">' + esc(p.name) + '</div>' +
                '<div style="padding:16px 18px">' +
                '<div style="font-size:12.5px;color:' + BRAND.muted + ';line-height:1.5;margin-bottom:12px">' + esc(p.tagline) + '</div>' +
                '<div style="display:flex;align-items:center;justify-content:space-between">' +
                '<span style="font-size:20px;font-weight:700;color:' + BRAND.ink + '">' + money(p.price) + '</span>' +
                '<a href="' + esc(link) + '" style="background:' + BRAND.gold + ';color:' + BRAND.navy + ';font-size:13px;font-weight:700;padding:9px 18px;border-radius:7px;text-decoration:none">Get the pack</a>' +
                '</div></div></div>';
        }
        return '<div style="font-family:-apple-system,BlinkMacSystemFont,\\'Segoe UI\\',Roboto,sans-serif;background:#fff;border:1px solid ' + BRAND.line + ';border-radius:12px;overflow:hidden;max-width:520px">' +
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
`;
}

/* ---------------- 图片渲染（Playwright，可选） ---------------- */
async function renderImages(manifest) {
    let chromium;
    try {
        ({ chromium } = require('/root/.nvm/versions/node/v22.22.3/lib/node_modules/playwright'));
    } catch (e) {
        console.log('✗ 未找到 Playwright，跳过图片渲染');
        return 0;
    }
    let browser;
    try {
        browser = await chromium.launch({ args: ['--no-sandbox'] });
    } catch (e) {
        console.log('✗ 浏览器启动失败，跳过图片渲染：' + e.message.slice(0, 80));
        return 0;
    }
    const page = await browser.newPage({ deviceScaleFactor: 1 });
    let n = 0;
    const seen = new Set();
    for (const m of manifest) {
        if (!m.size) continue;
        const key = m.product + '-' + m.style;
        if (seen.has(key)) continue;
        seen.add(key);
        // 取该样式渲染结果
        const { catalog, store } = loadCatalog();
        const base = store.base || 'https://store.mbormc.com';
        const p = catalog.filter(x => x.slug === m.product)[0];
        const rendered = stylesMod.styles[m.style](p, {
            catalog,
            base,
            imgBase: 'file://' + ROOT,
            whatsapp: store.whatsapp,
            email: store.email
        });
        await page.setViewportSize({ width: m.size.w, height: m.size.h });
        // 通过真实 file:// 文档加载，确保本地图片资源可被读取
        const tmpHtml = path.join(ROOT, 'ads', '.render-tmp.html');
        fs.writeFileSync(tmpHtml, '<!DOCTYPE html><html><head><meta charset="utf-8"><style>*{margin:0;padding:0}body{margin:0;padding:0}</style></head><body>' + rendered.html + '</body></html>', 'utf8');
        await page.goto('file://' + tmpHtml, { waitUntil: 'load' });
        // 等待图片解码完成，避免截到空白图
        await page.evaluate(async () => {
            const imgs = Array.from(document.images);
            await Promise.all(imgs.map(i => i.complete ? i.decode().catch(() => {}) : new Promise(r => {
                i.onload = i.onerror = r;
            })));
        });
        const file = path.join(OUT, 'assets', key + '.png');
        fs.mkdirSync(path.dirname(file), { recursive: true });
        await page.screenshot({ path: file, clip: { x: 0, y: 0, width: m.size.w, height: m.size.h } });
        n++;
    }
    await browser.close();
    console.log(`✓ 渲染 ${n} 张社交图片 → ads/assets/`);
    return n;
}

/* ---------------- 图片压缩：PNG → WebP ---------------- */
async function compressImages() {
    let chromium;
    try {
        ({ chromium } = require('/root/.nvm/versions/node/v22.22.3/lib/node_modules/playwright'));
    } catch (e) { /* 无浏览器则跳过 */ }
    const dir = path.join(OUT, 'assets');
    if (!fs.existsSync(dir)) return 0;
    const files = fs.readdirSync(dir).filter(f => f.endsWith('.png'));
    let before = 0, after = 0, n = 0;
    let browser = null;
    if (chromium) browser = await chromium.launch({ args: ['--no-sandbox'] });
    const page = browser ? await browser.newPage() : null;
    for (const f of files) {
        const src = path.join(dir, f);
        const dst = src.replace(/\.png$/, '.webp');
        const size = fs.statSync(src).size;
        before += size;
        try {
            // 用 Chromium 内核做 WebP 编码，无需额外依赖
            if (page) {
                const buf = fs.readFileSync(src).toString('base64');
                const dataUrl = await page.evaluate(async (b64) => {
                    const blob = await (await fetch('data:image/png;base64,' + b64)).blob();
                    const c = document.createElement('canvas');
                    const img = new Image();
                    img.src = URL.createObjectURL(blob);
                    await img.decode();
                    c.width = img.width; c.height = img.height;
                    c.getContext('2d').drawImage(img, 0, 0);
                    return c.toDataURL('image/webp', 0.88).split(',')[1];
                }, buf);
                fs.writeFileSync(dst, Buffer.from(dataUrl, 'base64'));
            }
            after += fs.statSync(dst).size;
            fs.unlinkSync(src);
            n++;
        } catch (e) {
            after += size;
        }
    }
    if (browser) await browser.close();
    if (n) console.log(`✓ 压缩 ${n} 张图片 → WebP（${(before / 1024 / 1024).toFixed(2)}MB → ${(after / 1024 / 1024).toFixed(2)}MB）`);
    return n;
}

/* ---------------- 素材总览页 ---------------- */
function buildIndex(manifest, ctx) {
    const styles = stylesMod.order;
    const formats = formatsMod.order;
    const styleLabel = {
        hero: '品牌横卡 600×340', square: '社交方卡 1080×1080', strip: '极简文字条 560',
        compare: '双栏对比卡 600×300', grid: '全目录网格 600×560', embed: '通用嵌入组件 520×132'
    };
    const formatLabel = {
        email: '邮件 HTML', social: '社交图片 + 配文', text: '纯文本',
        landing: '落地页 HTML', embed: 'JS 嵌入', utm: '投放追踪表'
    };
    const styleSize = {};
    manifest.forEach(m => { if (m.size) styleSize[m.style] = m.size.w + '×' + m.size.h; });

    const byProduct = {};
    manifest.forEach(m => {
        byProduct[m.product] = byProduct[m.product] || { meta: m, rows: [] };
        byProduct[m.product].rows.push(m);
    });

    const sections = Object.keys(byProduct).map(slug => {
        const g = byProduct[slug];
        const p = g.meta;
        const cards = formats.map(fmt => {
            const rows = g.rows.filter(r => r.format === fmt);
            if (!rows.length) return '';
            const items = rows.map(r => {
                const isImg = r.size;
                const link = '/' + r.file;
                const dim = styleSize[r.style] || '自适应';
                if (isImg) {
                    return `<div class="cell">
  <a class="thumb" href="${link}" target="_blank"><img src="/ads/assets/${r.product}-${r.style}.webp" alt="${styleLabel[r.style]} ${r.format}" loading="lazy"></a>
  <div class="cell-tags"><b>${styleLabel[r.style]}</b><span>${fmt} · ${dim}</span></div>
  <div class="cell-links"><a href="${link}" target="_blank">HTML</a><a href="${link}" download>下载</a></div>
</div>`;
                }
                return `<div class="cell">
  <div class="cell-tags"><b>${styleLabel[r.style]}</b><span>${fmt} · ${dim}</span></div>
  <div class="cell-links"><a href="${link}" target="_blank">打开</a><a href="${link}" download>下载</a><button data-copy="${link}">复制路径</button></div>
</div>`;
            }).join('\n');
            return `<div class="fmt"><h4><span>${formatLabel[fmt]}</span><em>${fmt}</em></h4><div class="grid">${items}</div></div>`;
        }).join('\n');

        return `<section class="prod">
  <header>
    <div><span class="code">${p.code}</span><h2>${p.name}</h2><p>${p.meta.desc}</p></div>
    <div class="pmeta"><b>${fmtPrice(p)}</b><span>${esc(p.meta.count || '')}</span></div>
  </header>
  ${cards}
</section>`;
    }).join('\n');

    const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>MBORMC 广告素材库 — 6 样式 × 6 平台格式</title>
<meta name="description" content="MBORMC Toolkits 广告素材库：一份商品数据自动生成 6 种样式与 6 种平台格式的全部投放素材。">
<meta name="robots" content="noindex,nofollow">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f5f7fa;color:#111827;line-height:1.6}
.wrap{max-width:1180px;margin:0 auto;padding:0 22px}
header.top{background:linear-gradient(140deg,#0f1c2e,#16283f);color:#fff;padding:44px 0 38px}
header.top h1{font-size:clamp(22px,3vw,32px);font-weight:700}
header.top p{color:#b9c6d6;font-size:14px;margin-top:9px}
.matrix{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}
.matrix span{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);border-radius:999px;padding:6px 13px;font-size:12px;color:#dbe4ee}
.matrix span b{color:#e3a018}
main{padding:30px 0 60px}
.prod{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:24px 26px;margin-bottom:22px;box-shadow:0 4px 18px rgba(15,23,42,.05)}
.prod>header{display:flex;justify-content:space-between;align-items:flex-start;gap:20px;padding-bottom:18px;border-bottom:1px solid #eef2f7;margin-bottom:20px;flex-wrap:wrap}
.code{display:inline-block;background:#e3a018;color:#0f1c2e;font-size:11px;font-weight:700;letter-spacing:.1em;padding:3px 9px;border-radius:4px}
.prod h2{font-size:19px;font-weight:700;margin:8px 0 6px}
.prod header p{font-size:13px;color:#5b6b7f;max-width:760px}
.pmeta{text-align:right;white-space:nowrap}
.pmeta b{display:block;font-size:26px;font-weight:700}
.pmeta span{font-size:12px;color:#5b6b7f}
.fmt{margin-bottom:22px}
.fmt:last-child{margin-bottom:0}
.fmt h4{display:flex;align-items:center;gap:10px;font-size:12.5px;font-weight:700;color:#5b6b7f;letter-spacing:.06em;text-transform:uppercase;margin-bottom:12px}
.fmt h4 em{font-style:normal;background:#f1f5f9;border-radius:4px;padding:2px 7px;font-size:11px;color:#64748b;text-transform:none}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(196px,1fr));gap:12px}
.cell{border:1px solid #e6ebf1;border-radius:10px;padding:12px;background:#fcfdfe}
.thumb{display:block;aspect-ratio:1;background:#f1f5f9;border-radius:7px;overflow:hidden;margin-bottom:10px}
.thumb img{width:100%;height:100%;object-fit:contain;display:block}
.cell-tags b{display:block;font-size:12.5px;color:#111827;font-weight:600}
.cell-tags span{font-size:11px;color:#94a3b8}
.cell-links{display:flex;gap:8px;margin-top:9px;flex-wrap:wrap}
.cell-links a,.cell-links button{font-size:11.5px;color:#0f1c2e;text-decoration:none;background:#fdf6e7;border:1px solid #f0dca8;border-radius:5px;padding:4px 9px;cursor:pointer;font-family:inherit}
.cell-links a:hover,.cell-links button:hover{background:#e3a018}
.note{background:#fff;border-left:4px solid #e3a018;border-radius:0 10px 10px 0;padding:16px 20px;margin-bottom:22px;font-size:13px;color:#3d4d61}
.note b{color:#111827}
footer{background:#0f1c2e;color:#9fb0c4;padding:24px 0;text-align:center;font-size:12.5px}
footer a{color:#e3a018;text-decoration:none}
</style>
</head>
<body>
<header class="top">
  <div class="wrap">
    <h1>MBORMC 广告素材库</h1>
    <p>一份商品数据（<code>data/catalog.js</code>）→ 6 种样式 × 6 种平台格式，自动按平台输出对应格式。新增商品后重跑生成器即可全量补齐。</p>
    <div class="matrix">
      <span><b>6</b> 商品</span><span><b>6</b> 样式</span><span><b>6</b> 平台格式</span>
      <span><b>${manifest.length}</b> 个素材文件</span><span>生成于 ${new Date().toISOString().slice(0, 10)}</span>
    </div>
  </div>
</header>
<main class="wrap">
  <div class="note">
    <b>取用说明：</b>邮件用 <b>.email.html</b>（内联样式，可直接粘贴）；社交平台用 <b>.social.txt</b> 配文 + <b>ads/assets/*.webp</b> 图片；
    X / WhatsApp / 微信 / 论坛用 <b>.text.txt</b>；投放链接用 <b>.utm.md</b> 中的追踪链接；网页嵌入用 <b>.embed.html</b> 里的 <code>&lt;script&gt;</code> 一行代码。
  </div>
  ${sections}
</main>
<footer class="wrap">MBORMC Toolkits &middot; store.mbormc.com &middot; <a href="/">返回商城</a></footer>
<script>
document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-copy]');
    if (!b) return;
    var p = location.origin + b.getAttribute('data-copy');
    navigator.clipboard && navigator.clipboard.writeText(p);
    var old = b.textContent;
    b.textContent = '已复制';
    setTimeout(function () { b.textContent = old; }, 1400);
});
</script>
</body>
</html>`;
    write('index.html', html);
}

function fmtPrice(m) {
    return '$' + Number(m.price || 0).toFixed(0);
}

/* ---------------- 执行 ---------------- */
(async function () {
    try {
        const { manifest, ctx } = build();
        buildIndex(manifest, ctx);
        if (WANT_IMAGES) { await renderImages(manifest); await compressImages(); }
        console.log('✓ ads/index.html 已生成');
    } catch (e) {
        console.error('✗ 生成失败:', e.message);
        process.exit(1);
    }
})();
