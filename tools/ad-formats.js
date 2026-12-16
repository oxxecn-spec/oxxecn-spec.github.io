/* =========================================================
   MBORMC 广告素材生成器 — 平台格式层 (Format Layer)
   ------------------------------------------------------------
   6 种平台格式。每种格式接收样式层的渲染结果，输出对应平台的
   可直接投放物。核心约束：邮件与社交平台会过滤 JS，因此同一份
   商品数据必须按平台输出成不同格式，而非一份万能代码。

   格式清单
     email    邮件 HTML      内联样式，兼容 Outlook / Gmail
     social   社交图片      1080×1080 / 600×340 PNG + 文案
     text     纯文本        X / WhatsApp / 微信 / 论坛 / SMS
     landing  落地页        独立 HTML + OG 标签
     embed    JS 嵌入组件   任意网站一行代码
     utm      投放追踪表    各平台 UTM 链接清单
   ========================================================= */

'use strict';

const { BRAND, esc, money, url } = require('./ad-styles');

/* ---------------- 工具 ---------------- */
function utmLink(base, slug, platform, source, medium, campaign) {
    const u = new URL(base + '/toolkits/' + slug + '.html');
    u.searchParams.set('utm_source', source);
    u.searchParams.set('utm_medium', medium);
    u.searchParams.set('utm_campaign', campaign);
    u.searchParams.set('utm_content', platform);
    return u.toString();
}

/* ---------------- 格式 1：邮件 HTML ---------------- */
function email(p, rendered, ctx) {
    const link = url(p.slug, ctx.base);
    const buy = p.buy;
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.name)}</title>
</head>
<body style="margin:0;padding:0;background:#f4f6f9;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f6f9;padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:100%;background:#ffffff;border-radius:14px;overflow:hidden;font-family:${BRAND.font};">
  <tr><td style="height:6px;background:${BRAND.gold};font-size:0;line-height:0;">&nbsp;</td></tr>
  <tr><td style="padding:28px 30px 8px;">
    <p style="margin:0 0 14px;font-size:12px;letter-spacing:.1em;color:${BRAND.goldDark || '#c68912'};font-weight:700;">${esc(p.code)} &middot; ${esc(p.badge.toUpperCase())}</p>
    <h1 style="margin:0 0 10px;font-size:25px;line-height:1.26;color:${BRAND.ink};font-weight:700;">${esc(p.name)}</h1>
    <p style="margin:0 0 16px;font-size:14.5px;line-height:1.6;color:${BRAND.muted};">${esc(p.tagline)}</p>
    <p style="margin:0 0 20px;font-size:13.5px;line-height:1.62;color:#3d4d61;">${esc(p.desc)}</p>
  </td></tr>
  <tr><td style="padding:0 30px 20px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${BRAND.goldSoft};border-radius:10px;">
      <tr><td style="padding:16px 18px;">
        <p style="margin:0 0 9px;font-size:11px;font-weight:700;letter-spacing:.12em;color:${BRAND.muted};">WHAT&rsquo;S INSIDE</p>
        <ul style="margin:0;padding:0;list-style:none;">
          ${p.forms.slice(0, 5).map(f => `<li style="font-size:13px;line-height:1.55;color:${BRAND.ink};margin-bottom:4px;">&bull;&nbsp; ${esc(f)}</li>`).join('\n          ')}
        </ul>
        ${p.forms.length > 5 ? `<p style="margin:8px 0 0;font-size:12.5px;color:${BRAND.muted};">+ ${p.forms.length - 5} more documents</p>` : ''}
      </td></tr>
    </table>
  </td></tr>
  <tr><td style="padding:0 30px 24px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr><td style="font-size:22px;font-weight:700;color:${BRAND.ink};">${money(p.price)}<span style="font-size:12.5px;font-weight:400;color:${BRAND.muted};"> &middot; one-time &middot; ${esc(p.count)}</span></td>
      <td align="right">
        <a href="${esc(buy)}" style="display:inline-block;background:${BRAND.gold};color:${BRAND.navy};font-size:14px;font-weight:700;padding:13px 26px;border-radius:8px;text-decoration:none;">Buy now</a>
      </td></tr>
    </table>
  </td></tr>
  <tr><td style="padding:0 30px 26px;">
    <a href="${esc(link)}" style="font-size:13px;color:${BRAND.goldDark || '#c68912'};font-weight:700;text-decoration:none;">View the full document list &rarr;</a>
  </td></tr>
  <tr><td style="background:${BRAND.navy};padding:20px 30px;">
    <p style="margin:0;font-size:12px;line-height:1.6;color:#9fb0c4;">Instant download by email after checkout, via Payhip. Editable Word &amp; Excel, A4 + US Letter. One licence covers one company or one household.<br>MBORMC Toolkits &middot; store.mbormc.com</p>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
    return { ext: 'html', content: html, mime: 'text/html' };
}

/* ---------------- 格式 2：社交图片 + 配套文案 ---------------- */
function social(p, rendered, ctx) {
    const link = url(p.slug, ctx.base);
    const caption = `${p.tagline}\n\n${p.code} — ${p.short}\n${p.count} · ${money(p.price)} one-time\nInstant download by email. Editable Word & Excel, A4 + US Letter.\n\n${link}\n\n#windowmanufacturer #screendoor #insectscreen #windowanddoor #factoryQC #toolkit`;
    const html = `<!-- 社交平台配文（Instagram / Facebook / LinkedIn / X） -->
${caption}`;
    return { ext: 'txt', content: html, mime: 'text/plain', image: rendered };
}

/* ---------------- 格式 3：纯文本 ---------------- */
function text(p, rendered, ctx) {
    const link = url(p.slug, ctx.base);
    const content = `${p.name} (${p.code})

${p.tagline}

${p.desc}

What's inside:
${p.forms.slice(0, 6).map(f => '  - ' + f).join('\n')}${p.forms.length > 6 ? `\n  ...and ${p.forms.length - 6} more documents` : ''}

Why it matters:
${p.why.slice(0, 3).map(w => '  - ' + w).join('\n')}

${money(p.price)} one-time - ${p.count} - instant download by email
Details: ${link}
Buy: ${p.buy}

--
MBORMC Toolkits - documents for the screen & window trade
${ctx.base}`;
    return { ext: 'txt', content: content, mime: 'text/plain' };
}

/* ---------------- 格式 4：落地页 HTML ---------------- */
function landing(p, rendered, ctx) {
    const link = url(p.slug, ctx.base);
    const meta = rendered.meta;
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.desc)}">
<link rel="canonical" href="${esc(link)}">
<meta property="og:type" content="product">
<meta property="og:site_name" content="MBORMC Toolkits">
<meta property="og:title" content="${esc(meta.title)}">
<meta property="og:description" content="${esc(meta.desc)}">
<meta property="og:url" content="${esc(link)}">
<meta property="og:image" content="${esc(meta.image)}">
<meta property="product:price:amount" content="${p.price}">
<meta property="product:price:currency" content="USD">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(meta.title)}">
<meta name="twitter:description" content="${esc(meta.desc)}">
<meta name="twitter:image" content="${esc(meta.image)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:${BRAND.bg};color:${BRAND.ink};line-height:1.6}
.wrap{max-width:720px;margin:0 auto;padding:0 22px}
.hero{background:linear-gradient(140deg,${BRAND.navy},${BRAND.navy2});color:#fff;padding:54px 0 46px;text-align:center}
.hero .code{display:inline-block;background:${BRAND.gold};color:${BRAND.navy};font-size:12px;font-weight:700;letter-spacing:.12em;padding:6px 14px;border-radius:5px}
.hero h1{font-size:clamp(26px,4.4vw,40px);font-weight:700;line-height:1.2;margin:18px 0 12px}
.hero .tag{color:${BRAND.gold};font-size:17px;font-weight:600}
.hero .desc{color:#b9c6d6;margin:16px auto 0;max-width:560px;font-size:15px}
main{padding:38px 0 54px}
.card{background:#fff;border:1px solid ${BRAND.line};border-radius:14px;padding:26px 28px;margin-bottom:20px;box-shadow:0 4px 18px rgba(15,23,42,.05)}
.card h2{font-size:14px;font-weight:700;letter-spacing:.1em;color:${BRAND.muted};margin-bottom:16px}
.card ul{list-style:none}
.card li{font-size:14.5px;padding:7px 0 7px 24px;position:relative;border-bottom:1px solid #f1f5f9}
.card li:last-child{border-bottom:0}
.card li:before{content:'\\2713';position:absolute;left:0;color:${BRAND.gold};font-weight:700}
.buy{background:#fff;border:1px solid ${BRAND.line};border-radius:14px;padding:24px 28px;text-align:center;box-shadow:0 4px 18px rgba(15,23,42,.05)}
.price{font-size:34px;font-weight:700}
.btn{display:inline-block;background:${BRAND.gold};color:${BRAND.navy};font-weight:700;font-size:15px;padding:14px 34px;border-radius:9px;text-decoration:none;margin-top:14px}
.note{font-size:12.5px;color:${BRAND.muted};margin-top:14px}
footer{background:${BRAND.navy};color:#9fb0c4;padding:26px 0;text-align:center;font-size:12.5px}
footer a{color:${BRAND.gold};text-decoration:none}
</style>
</head>
<body>
<section class="hero">
  <div class="wrap">
    <span class="code">${esc(p.code)}</span>
    <h1>${esc(p.name)}</h1>
    <div class="tag">${esc(p.tagline)}</div>
    <p class="desc">${esc(p.desc)}</p>
  </div>
</section>
<main>
  <div class="wrap">
    <div class="card">
      <h2>WHAT&rsquo;S INSIDE &mdash; ${esc(p.count)}</h2>
      <ul>${p.forms.map(f => `<li>${esc(f)}</li>`).join('\n        ')}</ul>
    </div>
    <div class="card">
      <h2>WHY THIS PACK</h2>
      <ul>${p.why.map(w => `<li>${esc(w)}</li>`).join('\n        ')}</ul>
    </div>
    <div class="card">
      <h2>WHO IT IS FOR</h2>
      <ul>${p.who.map(w => `<li>${esc(w)}</li>`).join('\n        ')}</ul>
    </div>
    <div class="buy">
      <div class="price">${money(p.price)}</div>
      <div style="font-size:13px;color:${BRAND.muted};margin-top:4px;">${esc(p.count)} &middot; one-time payment &middot; instant download</div>
      <a class="btn" href="${esc(p.buy)}" target="_blank" rel="noopener">Buy now</a>
      <div class="note">Instant download by email after checkout, via Payhip. VAT/GST collected where required.</div>
      <div class="note"><a href="${esc(link)}" style="color:${BRAND.goldDark || '#c68912'};font-weight:700;">View on store.mbormc.com</a></div>
    </div>
  </div>
</main>
<footer>
  <div class="wrap">MBORMC Toolkits &middot; documents for the screen &amp; window trade<br>
  <a href="${esc(ctx.base)}">store.mbormc.com</a> &middot; <a href="${esc(ctx.whatsapp)}">WhatsApp</a> &middot; <a href="mailto:${esc(ctx.email)}">${esc(ctx.email)}</a></div>
</footer>
</body>
</html>`;
    return { ext: 'html', content: html, mime: 'text/html' };
}

/* ---------------- 格式 5：JS 嵌入组件 ---------------- */
function embedFormat(p, rendered, ctx) {
    // 预览页用同源相对路径，保证本地/线上都能直接跑通；
    // 对外投放的 snippet 使用绝对域名（跨站嵌入时生效）。
    const src = '/ads/embed.js';
    const absSrc = ctx.base + '/ads/embed.js';
    const snippet = `<!-- MBORMC 广告组件 — 粘贴到任意网站即可 -->
<script src="${absSrc}" data-product="${esc(p.slug)}" data-style="embed" data-base="${esc(ctx.base)}" async></script>`;
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>MBORMC 广告组件 — ${esc(p.short)}</title>
<meta name="robots" content="noindex,nofollow">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap">
<style>
body{font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f5f7fa;padding:40px 20px;margin:0}
.box{max-width:640px;margin:0 auto}
.card{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:24px 26px;margin-bottom:20px;box-shadow:0 4px 18px rgba(15,23,42,.05)}
.card h2{font-size:13px;font-weight:700;letter-spacing:.1em;color:#5b6b7f;margin-bottom:14px}
pre{background:#0f1c2e;color:#d7e2ee;border-radius:10px;padding:16px 18px;font-size:12.5px;line-height:1.6;overflow-x:auto;margin:0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
.live{border:1px dashed #cbd5e1;border-radius:14px;padding:22px;background:#fff;text-align:center;color:#5b6b7f;font-size:13px;margin-bottom:20px}
</style>
</head>
<body>
<div class="box">
  <div class="card">
    <h2>嵌入代码 &mdash; 复制这一行</h2>
    <pre id="snip">${esc(snippet)}</pre>
  </div>
  <div class="card">
    <h2>实时预览</h2>
    <div class="live" style="text-align:left;padding:0;border:0;background:transparent">
      <div id="mbormc-ad-${esc(p.slug)}"></div>
    </div>
  </div>
  <div class="card">
    <h2>参数说明</h2>
    <pre>data-product    商品 slug（${ctx.catalog.map(c => c.slug).join(' / ')}）
data-style      组件样式：embed（默认）/ hero / compare
data-base       站点根地址，默认 ${ctx.base}
data-theme      light | dark，默认 light</pre>
  </div>
</div>
<script src="${src}" data-product="${esc(p.slug)}" data-style="embed" data-base="${esc(ctx.base)}"></script>
</body>
</html>`;
    return { ext: 'html', content: html, mime: 'text/html', snippet: snippet };
}

/* ---------------- 格式 6：投放追踪表（UTM） ---------------- */
function utm(p, rendered, ctx) {
    const platforms = [
        { name: 'Facebook', source: 'facebook', medium: 'social' },
        { name: 'Instagram', source: 'instagram', medium: 'social' },
        { name: 'LinkedIn', source: 'linkedin', medium: 'social' },
        { name: 'X (Twitter)', source: 'x', medium: 'social' },
        { name: 'WhatsApp', source: 'whatsapp', medium: 'social' },
        { name: 'WeChat', source: 'wechat', medium: 'social' },
        { name: 'Email newsletter', source: 'newsletter', medium: 'email' },
        { name: 'Forum / Reddit', source: 'forum', medium: 'referral' },
        { name: 'Partner site', source: 'partner', medium: 'referral' }
    ];
    const rows = platforms.map(pl => {
        const link = utmLink(ctx.base, p.slug, 'link', pl.source, pl.medium, 'toolkits-' + p.slug);
        return `| ${pl.name} | ${pl.source} | ${pl.medium} | ${link} |`;
    }).join('\n');

    const content = `# MBORMC 广告投放追踪表 — ${p.name}

商品：${p.name}（${p.code}）
落地页：${url(p.slug, ctx.base)}
价格：${money(p.price)}
Payhip：${p.buy}

| 平台 | utm_source | utm_medium | 追踪链接 |
| --- | --- | --- | --- |
${rows}

统一参数：utm_campaign=toolkits-${p.slug}，utm_content=link
说明：所有链接指向商城商品页（非 Payhip 直购），便于统计落地页转化；
      若需直达支付，将 utm 参数按同样规则附加在 Payhip 链接后。

## 文案素材位置
同目录下 ${p.slug}-*.email.html / *.txt / *.landing.html / *.embed.html
`;
    return { ext: 'md', content: content, mime: 'text/markdown' };
}

module.exports = {
    formats: { email, social, text, landing, embed: embedFormat, utm },
    order: ['email', 'social', 'text', 'landing', 'embed', 'utm'],
    utmLink
};
