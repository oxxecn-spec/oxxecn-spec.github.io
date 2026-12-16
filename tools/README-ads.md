# MBORMC 广告素材系统

> 一份商品数据 → **6 种样式 × 6 种平台格式** → 自动按平台输出对应格式。

---

## 1. 核心设计

```
data/catalog.js          ← 唯一商品数据源（新增产品只改这一处）
        │
        ├─→ 商城页面（首页 / 列表页 / 详情页 / 购物车）
        │      通过 <script src="/data/catalog.js"> 读取，store.js 内保留兜底副本
        │
        └─→ tools/build-ads.js
               │
               ├─ 样式层 tools/ad-styles.js      6 种视觉版式
               └─ 格式层 tools/ad-formats.js     6 种平台输出格式
                        │
                        └─→ ads/  全部素材 + 索引页
```

关键约束：**邮件与社交平台会过滤 JS**，所以「一份代码通吃所有平台」不成立。
本系统用「同一份商品数据 → 同一套视觉语言 → 按平台输出成不同文件」来解决。

---

## 2. 6 种样式（视觉版式）

| key | 名称 | 尺寸 | 适用场景 |
|---|---|---|---|
| `hero` | 品牌横卡 | 600×340 | 邮件主视觉、落地页横幅 |
| `square` | 社交方卡 | 1080×1080 | Instagram / Facebook / LinkedIn |
| `strip` | 极简文字条 | 自适应 | X / WhatsApp / 微信 / 论坛 |
| `compare` | 双栏对比卡 | 600×300 | 「能得到什么 / 有什么用」对比 |
| `grid` | 全目录网格 | 600×560 | 推广全店，自动展示全部商品 |
| `embed` | 通用嵌入组件 | 520×132 | 任意网站嵌入位 |

## 3. 6 种平台格式（输出形态）

| key | 名称 | 产物 | 说明 |
|---|---|---|---|
| `email` | 邮件 HTML | `*.email.html` | 表格布局 + 内联样式，兼容 Outlook / Gmail |
| `social` | 社交图片 + 配文 | `*.social.txt` + `ads/assets/*.webp` | 图片与配文分离，直接贴到各平台 |
| `text` | 纯文本 | `*.text.txt` | X / WhatsApp / 微信 / 论坛 / SMS |
| `landing` | 落地页 HTML | `*.landing.html` | 独立投放页，含 OG / Twitter Card 标签 |
| `embed` | JS 嵌入 | `*.embed.html` | 含可复制的 `<script>` 一行代码与实时预览 |
| `utm` | 投放追踪表 | `*.utm.md` | 9 个平台的 UTM 追踪链接清单 |

**矩阵规模**：6 商品 × 6 样式 × 6 格式 = **216 个素材文件** + 30 张社交图片。

---

## 4. 目录结构

```
ads/
├── index.html                    素材总览与取用页（按样式×平台矩阵浏览）
├── embed.js                      通用嵌入组件运行时（对外投放用）
├── catalog.json                  商品数据快照
├── assets/                       社交图片 WebP（<product>-<style>.webp）
└── <product-slug>/
    ├── <style>.email.html
    ├── <style>.social.txt
    ├── <style>.text.txt
    ├── <style>.landing.html
    ├── <style>.embed.html
    └── <style>.utm.md
```

---

## 5. 使用方式

### 新增产品

只改 `data/catalog.js`，追加一条：

```js
{
    slug: 'new-kit',
    code: 'SKU 07',
    name: '...',
    short: '...',           // 短名，用于卡片与社交图
    price: 199,
    badge: 'New',
    count: '25 forms',
    img: '/images/toolkits/new-kit.webp',
    buy: 'https://payhip.com/buy?link=XXXX',
    cat: 'factory',          // homeowner / shop / factory / bundle
    catLabel: 'Factories',
    desc: '一句话简介',
    tagline: '营销标语',      // 社交图与邮件主标题
    facts: ['3 条关键事实'],
    forms: ['文档清单'],
    who: ['适用人群'],
    why: ['核心卖点']
}
```

然后重新生成：

```bash
node tools/build-ads.js --images
```

商城页面（商品卡、购物车、结账）与 216 个广告素材会自动同步更新。

### 命令

```bash
node tools/build-ads.js                 # 生成全部文本素材
node tools/build-ads.js --images        # 同时渲染并压缩社交图片
node tools/build-ads.js --only=shop-operation-kit   # 只处理单个商品
```

---

## 6. 嵌入组件用法

```html
<script src="https://store.mbormc.com/ads/embed.js"
        data-product="master-bundle"
        data-style="embed"
        data-base="https://store.mbormc.com"
        async></script>
```

| 参数 | 可选值 | 默认 |
|---|---|---|
| `data-product` | 6 个商品 slug 之一 | 必填 |
| `data-style` | `embed` / `hero` / `compare` | `embed` |
| `data-base` | 站点根地址 | `https://store.mbormc.com` |
| `data-theme` | `light` / `dark` | `light` |

组件行为：
- 优先读取宿主页面的 `window.MBORMC_CATALOG`
- 否则动态加载 `/data/catalog.js`
- 仍失败则用内置兜底数据渲染，保证任何环境下都能显示

---

## 7. 投放追踪

每个商品的 `*.utm.md` 给出 9 个平台的追踪链接：

| 平台 | utm_source | utm_medium |
|---|---|---|
| Facebook | facebook | social |
| Instagram | instagram | social |
| LinkedIn | linkedin | social |
| X (Twitter) | x | social |
| WhatsApp | whatsapp | social |
| WeChat | wechat | social |
| Email newsletter | newsletter | email |
| Forum / Reddit | forum | referral |
| Partner site | partner | referral |

统一参数：`utm_campaign=toolkits-<slug>`，`utm_content=link`。

链接指向商城商品页（非 Payhip 直购），便于统计落地页转化率；
若需直达支付，把相同 UTM 参数附加在 Payhip 链接后即可。

---

## 8. 设计规范

| 项 | 值 |
|---|---|
| 主色 | 深藏青 `#0f1c2e` / `#16283f` |
| 强调色 | 金色 `#e3a018`（深色底用 `#fdf6e7`） |
| 正文 | `#111827`，次要 `#5b6b7f` |
| 分割线 | `#e2e8f0` |
| 字体 | Inter / 系统字体栈 |

社交图片统一导出 WebP（质量 88），30 张共约 0.73 MB，较 PNG 减少 84%。

---

## 9. 相关文件

| 文件 | 职责 |
|---|---|
| `data/catalog.js` | 商品数据源 + 站点常量 |
| `assets/store.js` | 商城交互（读取数据源，含兜底副本） |
| `tools/ad-styles.js` | 6 种样式的渲染函数 |
| `tools/ad-formats.js` | 6 种平台格式的输出函数 |
| `tools/build-ads.js` | 主入口：矩阵编排、图片渲染压缩、索引页生成 |
