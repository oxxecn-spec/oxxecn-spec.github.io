/* =========================================================
   MBORMC 广告素材生成器 — 样式层 (Style Layer)
   ------------------------------------------------------------
   6 种广告样式的渲染函数。每种样式接收商品对象 + 上下文，
   返回 { html, text, meta } 三种表示，供 6 种平台格式复用。

   样式清单
     hero     品牌横卡 600×340    邮件 / 落地页主视觉
     square   社交方卡 1080×1080  Instagram / Facebook / LinkedIn
     strip    极简文字条           X / WhatsApp / 微信 / 论坛
     compare  双栏对比卡 600×280  价格与价值对比
     grid     全目录网格           自动展示全部商品
     embed    通用嵌入组件         任意网站 JS 嵌入
   ========================================================= */

'use strict';

/* ---------------- 品牌常量 ---------------- */
const BRAND = {
    navy: '#0f1c2e',
    navy2: '#16283f',
    gold: '#e3a018',
    goldSoft: '#fdf6e7',
    ink: '#111827',
    muted: '#5b6b7f',
    line: '#e2e8f0',
    paper: '#ffffff',
    bg: '#f5f7fa',
    font: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
};

/* ---------------- 工具 ---------------- */
function esc(s) {
    return String(s == null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function money(n) {
    return '$' + Number(n).toFixed(0);
}

function url(slug, base) {
    return base + '/toolkits/' + slug + '.html';
}

/* 图片地址：渲染期用本地绝对路径（截图离线可用），输出期用线上绝对地址 */
function imgSrc(p, ctx) {
    return (ctx.imgBase || ctx.base) + p.img;
}

/* ---------------- 样式 A：品牌横卡 600×340 ---------------- */
function hero(p, ctx) {
    const link = url(p.slug, ctx.base);
    const html = `
<div style="box-sizing:border-box;width:600px;height:340px;background:${BRAND.navy};border-radius:14px;overflow:hidden;font-family:${BRAND.font};display:flex;flex-direction:column;">
  <div style="height:6px;background:linear-gradient(90deg,${BRAND.gold},#f3c14e);flex:none;"></div>
  <div style="flex:1;display:flex;align-items:stretch;">
    <div style="flex:1;min-width:0;padding:20px 0 20px 26px;display:flex;flex-direction:column;">
      <div style="display:flex;align-items:center;gap:9px;margin-bottom:10px;flex:none;">
        <span style="display:inline-block;background:${BRAND.gold};color:${BRAND.navy};font-size:10.5px;font-weight:700;letter-spacing:.1em;padding:3px 9px;border-radius:4px;">${esc(p.code)}</span>
        <span style="color:${BRAND.gold};font-size:11px;font-weight:600;letter-spacing:.06em;">${esc(p.badge.toUpperCase())}</span>
      </div>
      <div style="color:#fff;font-size:20px;font-weight:700;line-height:1.2;margin:0 0 7px;">${esc(p.name)}</div>
      <div style="color:#b9c6d6;font-size:12.5px;line-height:1.45;margin:0 0 10px;">${esc(p.tagline)}</div>
      <div style="display:flex;gap:14px;flex-wrap:wrap;margin-bottom:12px;">
        ${p.facts.slice(0, 2).map(f => `<span style="color:#dbe4ee;font-size:11px;">${esc(f)}</span>`).join('')}
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:auto;">
        <span style="color:#fff;font-size:24px;font-weight:700;">${money(p.price)}</span>
        <a href="${esc(link)}" style="display:inline-block;background:${BRAND.gold};color:${BRAND.navy};font-size:12.5px;font-weight:700;padding:9px 18px;border-radius:7px;text-decoration:none;">Get the pack &rarr;</a>
      </div>
    </div>
    <div style="width:186px;flex:none;position:relative;overflow:hidden;background:${BRAND.navy2};">
      <div style="position:absolute;left:0;bottom:0;width:186px;height:186px;overflow:hidden;">
        <img src="${esc(imgSrc(p, ctx))}" alt="" style="position:absolute;left:-95px;top:-108px;width:340px;height:340px;object-fit:cover;filter:saturate(.9);display:block;">
      </div>
      <div style="position:absolute;inset:0;background:linear-gradient(90deg,${BRAND.navy} 0%,rgba(15,28,46,.35) 45%,rgba(15,28,46,.12) 100%);"></div>
    </div>
  </div>
</div>`;

    const text = `${p.code} · ${p.name}\n${p.tagline}\n${p.count} · ${money(p.price)} one-time\n${link}`;

    return {
        html: html.trim(),
        text: text,
        size: { w: 600, h: 340 },
        meta: {
            title: `${p.name} — ${money(p.price)} | MBORMC Toolkits`,
            desc: p.desc,
            image: ctx.base + p.img
        }
    };
}

/* ---------------- 样式 B：社交方卡 1080×1080 ---------------- */
function square(p, ctx) {
    const link = url(p.slug, ctx.base);
    const html = `
<div style="box-sizing:border-box;width:1080px;height:1080px;background:linear-gradient(150deg,${BRAND.navy} 0%,${BRAND.navy2} 58%,#1d3a58 100%);position:relative;font-family:${BRAND.font};overflow:hidden;display:flex;flex-direction:column;">
  <div style="position:absolute;top:-180px;right:-180px;width:620px;height:620px;border-radius:50%;background:radial-gradient(circle,rgba(227,160,24,.20),rgba(227,160,24,0) 70%);"></div>
  <div style="position:relative;padding:64px 78px 0;flex:none;">
    <span style="display:inline-block;background:${BRAND.gold};color:${BRAND.navy};font-size:26px;font-weight:700;letter-spacing:.14em;padding:9px 20px;border-radius:6px;">${esc(p.code)}</span>
    <span style="color:${BRAND.gold};font-size:27px;font-weight:600;margin-left:18px;">${esc(p.badge)}</span>
  </div>
  <div style="position:relative;padding:0 78px;flex:1;display:flex;align-items:center;gap:44px;">
    <div style="flex:1;min-width:0;">
      <div style="color:#fff;font-size:56px;font-weight:700;line-height:1.14;letter-spacing:-.01em;">${esc(p.short)}</div>
      <div style="color:${BRAND.gold};font-size:32px;font-weight:600;margin-top:18px;line-height:1.3;">${esc(p.tagline)}</div>
      <div style="display:flex;gap:22px;flex-wrap:wrap;margin-top:30px;">
        ${p.facts.slice(0, 3).map(f => `<span style="color:#cddaea;font-size:22px;">• ${esc(f)}</span>`).join('')}
      </div>
    </div>
    <img src="${esc(imgSrc(p, ctx))}" alt="${esc(p.name)}" style="width:330px;height:330px;object-fit:cover;border-radius:18px;flex:none;box-shadow:0 18px 44px rgba(0,0,0,.35);">
  </div>
  <div style="position:relative;padding:0 78px 92px;flex:none;">
    <div style="border-top:1px solid rgba(255,255,255,.16);padding-top:32px;display:flex;align-items:center;justify-content:space-between;">
      <span style="color:#fff;font-size:58px;font-weight:700;">${money(p.price)}</span>
      <span style="background:${BRAND.gold};color:${BRAND.navy};font-size:28px;font-weight:700;padding:16px 36px;border-radius:10px;">store.mbormc.com</span>
    </div>
  </div>
</div>`;

    const text = `${p.short} (${p.code})\n${p.tagline}\n${p.count} · ${money(p.price)}\n${link}`;

    return {
        html: html.trim(),
        text: text,
        size: { w: 1080, h: 1080 },
        meta: {
            title: `${p.name} — ${money(p.price)} | MBORMC Toolkits`,
            desc: p.tagline,
            image: ctx.base + p.img
        }
    };
}

/* ---------------- 样式 C：极简文字条 ---------------- */
function strip(p, ctx) {
    const link = url(p.slug, ctx.base);
    const html = `
<div style="box-sizing:border-box;font-family:${BRAND.font};background:${BRAND.goldSoft};border-left:5px solid ${BRAND.gold};padding:18px 22px;border-radius:0 10px 10px 0;max-width:560px;">
  <div style="font-size:11px;font-weight:700;letter-spacing:.14em;color:${BRAND.goldDark || '#c68912'};text-transform:uppercase;">${esc(p.code)} · ${esc(p.badge)}</div>
  <div style="font-size:18px;font-weight:700;color:${BRAND.ink};line-height:1.35;margin:7px 0 6px;">${esc(p.name)}</div>
  <div style="font-size:13.5px;color:${BRAND.muted};line-height:1.5;">${esc(p.tagline)}</div>
  <div style="font-size:13px;margin-top:10px;"><b style="color:${BRAND.ink};">${money(p.price)}</b> <span style="color:${BRAND.muted};">· ${esc(p.count)} · instant download</span></div>
  <div style="font-size:12.5px;margin-top:6px;color:${BRAND.muted};word-break:break-all;">${esc(link)}</div>
</div>`;

    const text = `${p.code} ${p.name} — ${money(p.price)}\n${p.tagline}\n${p.count}, instant download by email.\n${link}`;

    return {
        html: html.trim(),
        text: text,
        size: null,
        meta: {
            title: `${p.name} — ${money(p.price)} | MBORMC Toolkits`,
            desc: p.tagline,
            image: ctx.base + p.img
        }
    };
}

/* ---------------- 样式 D：双栏对比卡 600×280 ---------------- */
function compare(p, ctx) {
    const link = url(p.slug, ctx.base);
    const html = `
<div style="box-sizing:border-box;width:600px;height:300px;background:${BRAND.paper};border:1px solid ${BRAND.line};border-radius:14px;overflow:hidden;font-family:${BRAND.font};display:flex;flex-direction:column;">
  <div style="display:flex;align-items:center;justify-content:space-between;padding:13px 20px;background:${BRAND.navy};flex:none;">
    <span style="color:#fff;font-size:14.5px;font-weight:700;">${esc(p.short)}</span>
    <span style="color:${BRAND.gold};font-size:13px;font-weight:700;">${money(p.price)}</span>
  </div>
  <div style="display:flex;flex:1;min-height:0;">
    <div style="flex:1;min-width:0;padding:15px 18px;border-right:1px solid ${BRAND.line};">
      <div style="font-size:10px;font-weight:700;letter-spacing:.12em;color:${BRAND.muted};margin-bottom:10px;">WHAT YOU GET</div>
      <ul style="margin:0;padding:0;list-style:none;">
        ${p.forms.slice(0, 3).map(f => `<li style="font-size:11.5px;color:${BRAND.ink};line-height:1.4;margin-bottom:8px;padding-left:14px;position:relative;overflow-wrap:anywhere;"><span style="position:absolute;left:0;color:${BRAND.gold};font-weight:700;">✓</span>${esc(f)}</li>`).join('')}
        ${p.forms.length > 3 ? `<li style="font-size:11.5px;color:${BRAND.muted};margin-top:2px;">+ ${p.forms.length - 3} more documents</li>` : ''}
      </ul>
    </div>
    <div style="flex:1;min-width:0;padding:15px 18px;background:${BRAND.bg};">
      <div style="font-size:10px;font-weight:700;letter-spacing:.12em;color:${BRAND.muted};margin-bottom:10px;">WHY IT MATTERS</div>
      <ul style="margin:0;padding:0;list-style:none;">
        ${p.why.slice(0, 3).map(w => `<li style="font-size:11.5px;color:${BRAND.ink};line-height:1.4;margin-bottom:8px;padding-left:14px;position:relative;overflow-wrap:anywhere;"><span style="position:absolute;left:0;color:${BRAND.gold};font-weight:700;">▸</span>${esc(w)}</li>`).join('')}
      </ul>
    </div>
  </div>
  <div style="padding:11px 20px;border-top:1px solid ${BRAND.line};display:flex;align-items:center;justify-content:space-between;flex:none;">
    <span style="font-size:11px;color:${BRAND.muted};">${esc(p.code)} · ${esc(p.count)} · instant download</span>
    <a href="${esc(link)}" style="font-size:12px;font-weight:700;color:${BRAND.goldDark || '#c68912'};text-decoration:none;">See details &rarr;</a>
  </div>
</div>`;

    const text = `${p.short} — ${money(p.price)}\nWHAT YOU GET:\n${p.forms.slice(0, 5).map(f => '· ' + f).join('\n')}\nWHY IT MATTERS:\n${p.why.slice(0, 3).map(w => '· ' + w).join('\n')}\n${link}`;

    return {
        html: html.trim(),
        text: text,
        size: { w: 600, h: 300 },
        meta: {
            title: `${p.name} — ${money(p.price)} | MBORMC Toolkits`,
            desc: p.desc,
            image: ctx.base + p.img
        }
    };
}

/* ---------------- 样式 E：全目录网格 ---------------- */
function grid(p, ctx) {
    const link = url(p.slug, ctx.base);
    const cards = ctx.catalog.map(it => `
      <div style="border:1px solid ${BRAND.line};border-radius:9px;overflow:hidden;background:#fff;display:flex;flex-direction:column;min-width:0;">
        <div style="height:4px;background:${it.slug === p.slug ? BRAND.gold : '#cbd5e1'};flex:none;"></div>
        <div style="padding:11px 12px;flex:1;display:flex;flex-direction:column;min-width:0;">
          <div style="font-size:9.5px;font-weight:700;letter-spacing:.1em;color:${BRAND.muted};">${esc(it.code)}</div>
          <div style="font-size:12px;font-weight:700;color:${BRAND.ink};line-height:1.3;margin:5px 0 6px;overflow-wrap:anywhere;">${esc(it.short)}</div>
          <div style="font-size:10.5px;color:${BRAND.muted};line-height:1.35;">${esc(it.count)}</div>
          <div style="display:flex;align-items:baseline;justify-content:space-between;margin-top:auto;padding-top:9px;">
            <span style="font-size:16px;font-weight:700;color:${BRAND.ink};">${money(it.price)}</span>
            <span style="font-size:9.5px;font-weight:700;color:${it.slug === p.slug ? BRAND.gold : BRAND.muted};">${it.slug === p.slug ? 'FEATURED' : 'GET'}</span>
          </div>
        </div>
      </div>`).join('');

    const html = `
<div style="box-sizing:border-box;width:600px;height:560px;background:${BRAND.bg};border-radius:14px;padding:24px 26px;font-family:${BRAND.font};display:flex;flex-direction:column;">
  <div style="text-align:center;margin-bottom:18px;flex:none;">
    <div style="font-size:10.5px;font-weight:700;letter-spacing:.16em;color:${BRAND.goldDark || '#c68912'};">MBORMC TOOLKITS</div>
    <div style="font-size:23px;font-weight:700;color:${BRAND.ink};margin-top:8px;line-height:1.25;">Six packs. One for every part of the business.</div>
    <div style="font-size:12.5px;color:${BRAND.muted};margin-top:7px;">Instant download &middot; editable Word &amp; Excel &middot; A4 + US Letter</div>
  </div>
  <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;flex:1;">${cards}</div>
  <div style="text-align:center;margin-top:18px;flex:none;">
    <a href="${esc(ctx.base + '/shop.html')}" style="display:inline-block;background:${BRAND.gold};color:${BRAND.navy};font-size:13px;font-weight:700;padding:11px 24px;border-radius:8px;text-decoration:none;">Browse all six toolkits</a>
  </div>
</div>`;

    const text = `MBORMC Toolkits — six packs, one for every part of the business.\n${ctx.catalog.map(it => `${it.code} ${it.short} — ${money(it.price)} (${it.count})`).join('\n')}\n${ctx.base + '/shop.html'}`;

    return {
        html: html.trim(),
        text: text,
        size: { w: 600, h: 560 },
        meta: {
            title: 'MBORMC Toolkits — six document packs for the screen & window trade',
            desc: 'Six downloadable document toolkits for window and screen makers. Instant download, editable Word and Excel, A4 and US Letter.',
            image: ctx.base + '/images/toolkits/complete-archive.webp'
        }
    };
}

/* ---------------- 样式 F：通用嵌入组件 ---------------- */
function embed(p, ctx) {
    const link = url(p.slug, ctx.base);
    const html = `
<div id="mbormc-ad-${esc(p.slug)}" style="box-sizing:border-box;font-family:${BRAND.font};background:${BRAND.paper};border:1px solid ${BRAND.line};border-radius:12px;overflow:hidden;width:520px;">
  <div style="display:flex;align-items:stretch;">
    <div style="width:132px;flex:none;position:relative;overflow:hidden;background:${BRAND.navy2};">
      <img src="${esc(imgSrc(p, ctx))}" alt="${esc(p.name)}" style="position:absolute;left:-40px;top:-52px;width:210px;height:210px;object-fit:cover;display:block;">
      <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,28,46,.35),rgba(15,28,46,.15));"></div>
    </div>
    <div style="flex:1;min-width:0;padding:14px 16px;">
      <div style="display:flex;align-items:center;gap:7px;margin-bottom:7px;">
        <span style="background:${BRAND.gold};color:${BRAND.navy};font-size:9.5px;font-weight:700;padding:3px 6px;border-radius:3px;">${esc(p.code)}</span>
        <span style="font-size:10px;font-weight:600;color:${BRAND.muted};letter-spacing:.05em;">${esc(p.badge.toUpperCase())}</span>
      </div>
      <div style="font-size:14px;font-weight:700;color:${BRAND.ink};line-height:1.3;overflow-wrap:anywhere;">${esc(p.name)}</div>
      <div style="font-size:11.5px;color:${BRAND.muted};margin-top:5px;line-height:1.4;">${esc(p.tagline)}</div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:11px;">
        <span style="font-size:19px;font-weight:700;color:${BRAND.ink};">${money(p.price)}</span>
        <a href="${esc(link)}" style="display:inline-block;background:${BRAND.gold};color:${BRAND.navy};font-size:11.5px;font-weight:700;padding:8px 15px;border-radius:6px;text-decoration:none;">Get the pack</a>
      </div>
    </div>
  </div>
</div>`;

    const text = `${p.code} ${p.name} — ${money(p.price)}\n${p.tagline}\n${link}`;

    return {
        html: html.trim(),
        text: text,
        size: { w: 520, h: 132 },
        meta: {
            title: `${p.name} — ${money(p.price)} | MBORMC Toolkits`,
            desc: p.desc,
            image: ctx.base + p.img
        }
    };
}

module.exports = {
    BRAND, esc, money, url,
    styles: { hero, square, strip, compare, grid, embed },
    order: ['hero', 'square', 'strip', 'compare', 'grid', 'embed']
};
