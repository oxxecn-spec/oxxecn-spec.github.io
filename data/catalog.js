/* =========================================================
   MBORMC Toolkits — 单一商品数据源 (Single Source of Truth)
   ------------------------------------------------------------
   商城页面、购物车、SEO、广告素材生成器全部读取本文件。
   新增产品 = 在此数组追加一条 → 页面与广告素材自动同步。

   字段说明
     slug        URL 短名，唯一标识
     code        SKU 编号
     name        完整产品名
     short       短名，用于卡片与社交图
     price       售价（美元，整数）
     badge       角标文案
     count       数量摘要，如 "13 forms"
     img         商品图路径
     buy         Payhip 结账链接
     cat         分类键（homeowner / shop / factory / bundle）
     desc        一句话简介
     tagline     营销标语（社交图与邮件主标题）
     facts       3 条关键事实
     forms       内含文档清单
     who         适用人群
     why         核心卖点
     catLabel    分类显示名
   ========================================================= */

window.MBORMC_CATALOG = [
    {
        slug: 'homeowner-diy-kit',
        code: 'SKU 05',
        name: 'Homeowner Window & Screen DIY Planning Kit',
        short: 'Homeowner DIY Planning Kit',
        price: 27,
        badge: 'For homeowners',
        count: '12 worksheets',
        img: '/images/toolkits/homeowner-diy-kit.webp',
        buy: 'https://payhip.com/buy?link=PiEtl',
        cat: 'homeowner',
        catLabel: 'Homeowners',
        desc: 'A planning kit for private homeowners — inventory, measurement, material selection, quote comparison, budget, contract review, acceptance and warranty.',
        tagline: 'Plan the job before you pay anyone.',
        facts: ['12 worksheets', 'Plain language, no jargon', 'Ideal as a quote add-on'],
        forms: [
            'Whole-House Window & Door Inventory',
            'Self-Measurement Guide & Photo Annotation Sheet',
            'Material Selection Comparison Sheet',
            'Multi-Supplier Quotation Comparison',
            'Renovation Budget Master',
            'Supplier Question Checklist',
            'Contract Review Checklist',
            'Delivery Acceptance Checklist',
            'Installation Site Acceptance Checklist',
            'Project Progress Tracker',
            'Warranty & Maintenance Log',
            'Pet, Heat & Privacy Selection Sheet'
        ],
        who: [
            'Owners of detached houses, villas and self-owned homes',
            'Homeowners in the US, Australia and the UK replacing windows or adding screens',
            'Homeowners upgrading a sunroom, patio or living area',
            'Anyone comparing three to five suppliers and needs a way to compare them honestly'
        ],
        why: [
            'Made for homeowners — not factories, shops or contractors',
            'Built for houses: many rooms, arched and oversized openings, larger budgets',
            'Plan, compare, verify and maintain — the whole project chain',
            'Plain language, no jargon, no form numbering to memorise',
            'Low price — ideal as an add-on to a window quote'
        ]
    },
    {
        slug: 'shop-operation-kit',
        code: 'SKU 01',
        name: 'Local Window & Screen Shop Operation Kit',
        short: 'Shop Operation Kit',
        price: 97,
        badge: 'Start here',
        count: '13 forms',
        img: '/images/toolkits/shop-operation-kit.webp',
        buy: 'https://payhip.com/buy?link=ASu9w',
        cat: 'shop',
        catLabel: 'Shops & Dealers',
        desc: 'All-in-one document templates for local window & screen shops, renovation contractors and building-material dealers — front desk to after-sales, plus four homeowner self-use forms.',
        tagline: 'From inquiry to after-sales, already written.',
        facts: ['13 forms', 'Front desk to after-sales', 'Custom windows, screens, doors & fences'],
        forms: [
            'Customer Inquiry Log',
            'Site Survey Inspection Form',
            'On-site Measurement Record',
            'Quotation Form',
            'Customer Order Confirmation',
            'Installation Appointment Log',
            'Site Delivery Acceptance Form',
            'Warranty Registration Form',
            'After-sales Service Support Ticket',
            'Homeowner Self Audit Form',
            'Homeowner DIY Measurement Record',
            'Homeowner Risk & Priority Assessment Sheet',
            'Homeowner Project Action Plan'
        ],
        who: [
            'Local window & screen shops, renovation contractors and dealers',
            'Building-material and hardware dealers',
            'Independent sales agents who do not run a factory'
        ],
        why: [
            'Designed for shops, dealers and installers — not factories',
            'Nine business forms plus four homeowner self-use forms',
            'Supports custom window, screen, folding door and fence businesses',
            'Editable fillable PDF, ready to use with overseas customers',
            'No factory production or export documents'
        ]
    },
    {
        slug: 'factory-qc-kit',
        code: 'SKU 02',
        name: 'Small-Medium Factory Production & QC Toolkit',
        short: 'Factory Production & QC Kit',
        price: 167,
        badge: 'ISO quality',
        count: '20 forms',
        img: '/images/toolkits/factory-qc-kit.webp',
        buy: 'https://payhip.com/buy?link=K1qh2',
        cat: 'factory',
        catLabel: 'Factories',
        desc: 'A production and quality control form set for small and mid-sized manufacturing workshops — order review through IQC, FAI, IPQC, FQC/OQC, non-conformance, 8D, CAPA, ECN and traceability.',
        tagline: 'A QC closed loop you can hand to an auditor.',
        facts: ['20 forms', 'IQC → FQC/OQC closed loop', '8D, CAPA and traceability included'],
        forms: [
            'Order Review Form',
            'Production Work Order',
            'Incoming Material IQC Inspection Record',
            'FAI First Article Inspection Report',
            'IPQC In-Process Patrol Inspection',
            'FQC Final Inspection Report',
            'OQC Outgoing Inspection Record',
            'Non-conforming Product Report (NCR)',
            'Non-conformity Isolation Tag Record',
            'Rework Order',
            'Scrap Disposal Record',
            'ECN Engineering Change Notice',
            '8D Problem Solving Report',
            'CAPA Corrective Action Request',
            'Material Issuance Slip',
            'Material Return Slip',
            'Supplementary Material Application',
            'Batch Traceability Card',
            'SQA Supplier Audit Checklist',
            'Supplier Performance Scorecard',
            'Equipment Calibration Record',
            'RMA Customer Return Record'
        ],
        who: [
            'General manufacturing and hardware factories',
            'Aluminium workshops and building-material factories',
            'Small OEM factories needing basic ISO audit documents'
        ],
        why: [
            'A complete production and QC closed loop — 20 forms',
            'Order review, work order, IQC, FAI, IPQC, FQC/OQC, NCR, 8D, CAPA, ECN',
            'Material issuance, return and supplementary slips',
            'Batch traceability, SQA supplier audit and supplier performance scorecard',
            'Equipment calibration, RMA customer returns and daily output reporting'
        ]
    },
    {
        slug: 'large-scale-factory-suite',
        code: 'SKU 03',
        name: 'Large-Scale Window Factory Full-Process Management Suite',
        short: 'Large-Scale Factory Suite',
        price: 247,
        badge: 'For export',
        count: '43 forms',
        img: '/images/toolkits/large-scale-factory-suite.webp',
        buy: 'https://payhip.com/buy?link=rYKV0',
        cat: 'factory',
        catLabel: 'Export Factories',
        desc: 'A full-process management suite for large-scale window, screen, door and fence factories that both manufacture and export — includes all 20 forms from SKU 02 plus window-specific production and export documents.',
        tagline: 'One set from inquiry to container loading.',
        facts: ['43 forms', 'Includes all of SKU 02', 'FOB / CIF / DDP ready'],
        forms: [
            'All 13 forms from SKU 01 Local Window & Screen Shop Operation Kit',
            'All 20 forms from SKU 02 Small-Medium Factory Production & QC Toolkit',
            '14 Incoming Material IQC Inspection Sheet',
            '15 Production Work Order',
            '16 Cutting Process Record',
            '17 Window Assembly Process Checklist',
            '18 Pet Screen Mesh Assembly Inspection Log',
            '19 Hardware Parts Check List',
            '20 Finished Goods Final QC Inspection Form',
            '21 Batch Production Tracking Log',
            '22 Sample Confirmation Form',
            '23 Supplier Evaluation Record',
            '24 Container Loading Checklist',
            '25 Claim & Rework Management Form',
            '26 Multi-project Order Summary Log'
        ],
        who: [
            'Self-owned window & screen export factories',
            'Folding-door, entry-door and aluminium fence manufacturers with export business',
            'Factories shipping FOB / CIF / DDP to global markets'
        ],
        why: [
            'Fully includes all 20 forms from SKU 02 Small-Medium Factory Production & QC Toolkit',
            'Window, screen, door & fence specific production records (7 forms)',
            'Export & scale operations document set (6 forms)',
            'Supports FOB / CIF / DDP international trade terms',
            'One set from inquiry, production and inspection through to shipment'
        ]
    },
    {
        slug: 'master-bundle',
        code: 'SKU 04',
        name: 'Global Window & Screen Industry Master Bundle',
        short: 'Industry Master Bundle',
        price: 327,
        badge: 'Best value',
        count: '43 forms + 5 guides',
        img: '/images/toolkits/master-bundle.webp',
        buy: 'https://payhip.com/buy?link=lyNP6',
        cat: 'bundle',
        catLabel: 'Bundles',
        desc: 'The complete window and screen industry bundle. It includes all 43 business forms from the shop, factory and export suites, plus five strategy handbooks on climate-zone materials, distributor evaluation, SOPs and digital acquisition.',
        tagline: 'Forms plus the strategy behind them.',
        facts: ['43 forms + 5 guides', '5 strategy handbooks', 'Covers six acquisition platforms'],
        forms: [
            'All 43 business forms from SKU 03 Large-Scale Window Factory Full-Process Management Suite',
            'Global Climate Zone Material Selection Guide',
            'Aluminium & Mesh Material Comparison Handbook',
            'Distributor Partner Evaluation Template',
            'Standard Operation Procedure Overview',
            'Window & Screen Dealer Digital Acquisition Playbook'
        ],
        who: [
            'Window and screen factories with their own production line',
            'Export trading companies and importers',
            'Overseas distributors and dealer networks',
            'Brand and marketing teams running lead generation'
        ],
        why: [
            'Contains all 43 business forms from SKU 03',
            'Five strategy handbooks — reading PDFs with no input fields, ready to copy from',
            'Climate-zone material selection and aluminium/mesh comparison',
            'Distributor partner evaluation and a standard operating procedure overview',
            'A complete digital acquisition playbook covering six platforms and your own website'
        ]
    },
    {
        slug: 'complete-archive',
        code: 'SKU 06',
        name: 'Complete Archive — All 5 Toolkits',
        short: 'Complete Archive',
        price: 497,
        badge: 'All 5 · save 42%',
        count: '5 kits · 60 documents',
        img: '/images/toolkits/complete-archive.webp',
        buy: 'https://payhip.com/buy?link=mw13Z',
        cat: 'bundle',
        catLabel: 'Bundles',
        desc: 'All five toolkits collected into one complete archive — from the shop front desk, through the factory floor and export paperwork, to the strategy handbooks and the homeowner planning pack.',
        tagline: 'Everything the trade needs. One download.',
        facts: ['5 toolkits · 60 documents', 'Save $368 — 42% off', 'Lifetime updates'],
        forms: [
            'SKU 01 Local Window & Screen Shop Operation Kit (13 forms)',
            'SKU 02 Small-Medium Factory Production & QC Toolkit (20 forms)',
            'SKU 03 Large-Scale Window Factory Full-Process Management Suite (43 forms, incl. 01 & 02)',
            'SKU 04 Global Window & Screen Industry Master Bundle (43 forms + 5 strategy handbooks)',
            'SKU 05 Homeowner Window & Screen DIY Planning Kit (12 homeowner worksheets)'
        ],
        who: [
            'Full-service window & screen dealers',
            'Factory-plus-trade and export businesses',
            'Teams standardizing the whole workflow at once'
        ],
        why: [
            'All five toolkits in a single download',
            'Save $368 — 42% off the $865 separate price',
            'De-duplicated — nested files appear only once',
            'Lifetime updates across every toolkit',
            'Covers shop, factory, export, sales and homeowner'
        ]
    }
];

/* 站点级常量：广告生成器与前台共用，避免两处硬编码 */
window.MBORMC_STORE = {
    base: 'https://store.mbormc.com',
    siteName: 'MBORMC Toolkits',
    tagline: 'Documents for the screen & window trade',
    currency: '$',
    whatsapp: 'https://wa.me/8613536600067',
    email: 'info@mbormc.com',
    /* 投放追踪默认参数，可在广告生成器中按平台覆盖 */
    utm: {
        source: 'mbormc',
        medium: 'ads',
        campaign: 'toolkits'
    }
};
