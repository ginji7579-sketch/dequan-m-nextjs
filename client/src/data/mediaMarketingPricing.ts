import {
  getPressReleaseMediaServiceId,
  pressReleaseMediaSeeds,
} from '@shared/pressReleaseMedia';

export type ComparisonRow = {
  label: string;
  basic: string[];
  advanced: string[];
};

export type ComparisonTable = {
  title: string;
  headers: [string, string, string];
  rows: ComparisonRow[];
  totalLabel: string;
  totals: [string, string];
  totalCartItems?: [
    { serviceId: string; price: number },
    { serviceId: string; price: number },
  ];
  totalNote?: string;
};

export const websiteSocialGeoTables: ComparisonTable[] = [
  {
    title: '季度維護費（每季訂閱代操費用）',
    headers: ['項目', '基礎方案', '進階方案'],
    rows: [
      {
        label: '適合對象',
        basic: ['維持熱度與基本轉換'],
        advanced: ['包含短影音，適合想做品牌的客戶'],
      },
      {
        label: '社群運營',
        basic: [
          '每月 2 支網站產業相關專欄文企劃＋撰寫＋投放',
          '每月 4 篇高質感圖文＋8 篇限時動態（含節慶問候、商品介紹、知識懶人包）',
          '臉書相關社團內容投放每月 2 篇',
        ],
        advanced: [
          '每月 4 支網站產業相關專欄文企劃＋撰寫＋投放',
          '額外文章企劃＋撰寫＋投放 2,650 元／支',
          '每月 8 篇高質感圖文＋12 篇限時動態（含節慶問候、商品介紹、知識懶人包）',
          '臉書相關社團內容投放每月 4 篇',
          '每月 2 次社群主題更新（配合半個月檔期的農曆節慶／促銷）',
          '活動檔期 IG 九宮格排版視覺企劃（以 3 個為一組，同一視覺製作）',
        ],
      },
      {
        label: '短影音（Reels/Shorts）',
        basic: [
          '每月企劃＋拍攝＋剪輯 1 支短影音（或由客戶提供影片，代為上架）',
          '額外短影音拍攝企劃＋拍攝＋剪輯 9,800 元／支',
        ],
        advanced: [
          '每月企劃＋拍攝＋剪輯 4 支短影音（內容涵蓋產業 QA、展示金工細節、教學等，加強品牌互動）',
          '額外短影音拍攝企劃＋拍攝＋剪輯 9,800 元／支',
        ],
      },
      {
        label: 'LINE OA 經營',
        basic: [
          '基礎 LINE OA 設定',
          '每月 2 次群發圖文訊息（綁定官網導購）',
        ],
        advanced: [
          '基礎 LINE OA 設定',
          '每月 8 則群發圖文訊息',
          '每月 2 次圖文選單更新',
          '每月集點卡、優惠券、問卷活動設計（若因 LINE 顧客眾多，導致訊息數量過多，會有 LINE OA 方案升級之衍生費用，會與品牌方討論如何承擔方案費用）',
        ],
      },
      {
        label: '廣告代操（可選購項目）',
        basic: ['手續費 30% 為操盤費用，可視成效決定是否續用'],
        advanced: ['手續費 25% 為操盤費用，可視成效決定是否續用'],
      },
      {
        label: 'KOL 宣傳（可選購項目）',
        basic: [
          '依 KOL 報價確定 KOL 數量',
          '手續費 30% 為操盤費用，可視成效決定是否再操作',
        ],
        advanced: [
          '依 KOL 報價確定 KOL 數量',
          '手續費 25% 為操盤費用，可視成效決定是否再操作',
        ],
      },
      {
        label: '數據與會議',
        basic: [
          '每季確保 5 萬以上社群流量',
          '每月提供 1 份數據報表與優化建議',
        ],
        advanced: [
          '每季確保 20 萬以上社群流量',
          '每月提供報表＋1 次線上／線下覆盤會議',
        ],
      },
    ],
    totalLabel: '總計費用（每月費用，不含選購）',
    totals: ['NT$34,000', 'NT$78,000'],
    totalCartItems: [
      { serviceId: 'media-geo-maintenance-basic', price: 34000 },
      { serviceId: 'media-geo-maintenance-advanced', price: 78000 },
    ],
  },
  {
    title: '專案啟動費（第一個月的隱形成本，可攤提進總價）',
    headers: ['項目', '方案A（基礎視覺整合方案）', '方案B（旗艦品牌升級方案）'],
    rows: [
      {
        label: '策略諮詢內容',
        basic: ['基礎訪談＋架構建議'],
        advanced: ['深入分析＋行銷應用'],
      },
      {
        label: '視覺設計內容',
        basic: [
          '輕量品牌色彩與字體規範（收斂現有品牌色，指定社群與官網的標準中英文字體，確保閱讀體驗一致）',
          '設計 3 款基礎 IG／FB 共用貼文 Canva 版型（內容包含「商品展示款」、「知識懶人包款」、「通用公告款」版型設計，限修改 2 次，額外調整 2,100 元／次）',
        ],
        advanced: [
          '重新定義品牌的高級色調與標準字體設定',
          '設計 5 款基礎 IG／FB 共用貼文 Canva 版型（內容包含方案 A 的 3 款，新增「節慶專屬問候款」、「客戶分享／作品」；限修改 4 次，額外調整 2,100 元／次）',
          '社群視覺常用 ICON 設計 5 個',
          'IG 精選動態（Highlight）質感封面 icon 1 套',
          '短影音（Reels／Shorts）專用標準封面底圖',
        ],
      },
      {
        label: 'LINE OA 設定',
        basic: [
          '設計圖文選單 1 組',
          '歡迎訊息設定＋迎賓圖文設計 1 張',
          '設定常用自動回覆文案 5 組',
        ],
        advanced: [
          '配合季度設計當季農曆節慶系列圖文選單 6 組',
          '歡迎訊息設定＋迎賓圖文設計 2 張',
          '設定常用自動回覆文案 8 組文案＋回覆內容圖示化吸引點擊互動',
        ],
      },
      {
        label: '社群額外項目',
        basic: [
          'META 帳號優化（將視覺與顧客流程資訊優化，品牌介紹、品牌理念、聯絡資訊、自動回覆等統一設定）',
          '品牌貼文 1 篇',
        ],
        advanced: [
          'META 帳號優化（將視覺與顧客流程資訊優化，品牌介紹、品牌理念、聯絡資訊、自動回覆等統一設定）',
          '品牌貼文 3 篇（品牌故事、理念、服務內容）',
          '品牌短影音介紹 1 篇',
          '制定商品攝影風格指引',
        ],
      },
    ],
    totalLabel: '總計費用',
    totals: ['NT$17,500', 'NT$28,500'],
    totalCartItems: [
      { serviceId: 'media-geo-setup-basic', price: 17500 },
      { serviceId: 'media-geo-setup-advanced', price: 28500 },
    ],
  },
];

export type MediaListingRow = {
  serviceId: string;
  media: string;
  priceValue: number;
  price: string;
  note: string;
};

export type MediaListingTable = {
  headers: [string, string, string, string];
  rows: MediaListingRow[];
  footerNotes?: string[];
};

export const pressReleaseMediaTable: MediaListingTable = {
  headers: ['媒體', '報價', '特殊稿子', '加入購物車'],
  rows: pressReleaseMediaSeeds.map(({ media, price, note }) => ({
    serviceId: getPressReleaseMediaServiceId(media),
    media,
    priceValue: price,
    price: `NT$${price.toLocaleString('en-US')}`,
    note: note || '—',
  })),
  footerNotes: [
    '標題 25 字內、內文 1,000 字左右，三張圖片以照片為主',
    '不要 DM 格式，修改費一次 NT$3,000，內容最終以該編輯台修改為主',
  ],
};

export type GeoPackagePlan = {
  serviceId: string;
  serviceId2Yr: string;
  name: string;
  intro: string;
  items: string[];
  price: number;
  price2Yr: number;
};

export const geoPackagePlans: GeoPackagePlan[] = [
  {
    serviceId: 'geo-package-a',
    serviceId2Yr: 'geo-package-a-2yr',
    name: '方案A－全新規劃行銷與計畫',
    intro:
      '適合新架設且尚未有流量的網站！全新品牌網站量身打造。我們不只做技術優化，更專注於提高網站內容豐富度，透過結構化的內容佈局，快速填補網站資訊缺口，進而有效提高 Google 搜尋排名力。讓你的網站不再是網路荒島，而是具備競爭力的產業新星。',
    items: [
      '關鍵字選定：協助優化網頁提升排名及流量，由雙方選定 15 個關鍵字',
      '排名保證：合約期間保證 3 個關鍵字達到 Google 搜尋引擎排名第一頁',
      'SEO 專利結構優化、網頁程式碼優化',
      '網站銷售漏斗調整',
      '分析工具：GA + GSC 安裝，數據評估',
      '撰寫專業文章 2 篇，2 年簽者文章 6 篇',
      '新聞稿 5 篇不選品牌，如要選品牌另計費用，2 年簽約者 10 篇新聞稿，一樣不可選文章',
      '送 GEO 製作（GEO 會一直改變所以不保證）',
    ],
    price: 61500,
    price2Yr: 50500,
  },
  {
    serviceId: 'geo-package-b',
    serviceId2Yr: 'geo-package-b-2yr',
    name: '方案B－現有品牌打出知名度',
    intro:
      '已有 SEO 基礎概念打造穩固流量及提高曝光度，同時網站內容品質維護，讓品牌在競爭激烈的市場中脫穎而出，將流量轉化為深遠的產業影響力。',
    items: [
      '包含入門方案全部內容',
      '深度主題權威地圖規劃（Topic Cluster）',
      'FAQ 內容建立（AI 回答優化）5 篇',
      'SEO 高品質長文 3 篇',
      '舊文章優化 2 篇',
      '進階外部連結（內容型外鏈）',
      '媒體曝光 10 篇（品牌曝光＋引用來源）',
      '基礎 GEO（AI 推薦邏輯佈局）',
      '搜尋 + AI 曝光成效分析',
    ],
    price: 105500,
    price2Yr: 94500,
  },
];

export type GeoSingleItem = {
  serviceId: string;
  module: string;
  content: string;
  unit: string;
  price: number;
  note: string;
};

export const geoSingleItems: GeoSingleItem[] = [
  { serviceId: 'geo-single-tech-seo', module: 'SEO基礎', content: '技術SEO優化（速度/結構/Rank Math）', unit: '1次', price: 17500, note: '一次性' },
  { serviceId: 'geo-single-keyword', module: '關鍵字策略', content: '關鍵字研究 + 佈局規劃', unit: '10組', price: 14200, note: '可加購' },
  { serviceId: 'geo-single-faq', module: 'AEO內容', content: 'FAQ文章（AI回答優化）', unit: '1篇', price: 4300, note: '主力' },
  { serviceId: 'geo-single-seo-article', module: 'SEO長文', content: '深度文章（1500~3000字）', unit: '1篇', price: 7600, note: '排名用' },
  { serviceId: 'geo-single-backlink-basic', module: '外鏈建設（基礎）', content: '目錄站/基本曝光', unit: '10條', price: 7600, note: '入門' },
  { serviceId: 'geo-single-backlink-advanced', module: '外鏈建設（進階）', content: '部落格/內容型外鏈', unit: '10條', price: 17500, note: 'SEO用' },
  { serviceId: 'geo-single-media-news', module: '媒體曝光（新聞）', content: '新聞稿撰寫 + 發布', unit: '1篇', price: 17500, note: 'GEO核心' },
  { serviceId: 'geo-single-media-interview', module: '媒體專訪', content: '品牌專訪/人物故事', unit: '1篇', price: 34000, note: '高轉換' },
  { serviceId: 'geo-single-reputation', module: '口碑行銷', content: '基礎外部連結建設，提供合適參考人選', unit: '1篇', price: 23000, note: '建議有' },
  { serviceId: 'geo-single-influencer', module: '社群網紅', content: '找網紅平均粉絲8萬以上', unit: '1位', price: 17500, note: '比較有效果' },
];
