// 分享哪一頁的連結，預覽就顯示哪一頁（不要全部變成首頁）。
// SPA 所有頁面共用同一份 index.html，裡面的 title / og / canonical 寫的是首頁，
// LINE、Facebook、Threads 抓預覽時不跑 JS，所以在 Edge 依網址換成該頁的標題與說明。
const SITE = "https://www.dequan-m.com";

// 安全標頭（與 vercel.json 同步，改一邊要改另一邊）。
// CSP 只用 Report-Only：瀏覽器只在 console 回報違規、完全不擋，
// 所以不會擋 Firebase 登入或綠界 ECPay 付款；正式強制前先看回報再收緊。
const SECURITY_HEADERS = {
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), accelerometer=(), gyroscope=(), magnetometer=(), usb=()",
  "content-security-policy-report-only": "default-src 'self'; script-src 'self' 'unsafe-inline' https://apis.google.com https://www.gstatic.com https://www.googletagmanager.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:; media-src 'self' blob: https:; connect-src 'self' https://*.googleapis.com https://*.firebaseio.com wss://*.firebaseio.com https://www.google-analytics.com https://*.google-analytics.com; frame-src 'self' https://dequan-m.firebaseapp.com https://accounts.google.com https://payment.ecpay.com.tw https://payment-stage.ecpay.com.tw; form-action 'self' https://payment.ecpay.com.tw https://payment-stage.ecpay.com.tw; worker-src 'self' blob:; manifest-src 'self'; base-uri 'self'; object-src 'none'",
};

const PAGES = {
  "/website-pricing": ["形象網站價格多少？一頁式 NT$1,000、形象網站 NT$2,000", "形象網站價格怎麼算？德全有限公司一頁式網站 NT$1,000、形象網站 NT$2,000、形象網站島 NT$3,000、購物網站 NT$10,000，先看需求再選方案。"],
  "/website-pricing/island": ["形象網站島 NT$3,000", "首頁做成可以拖曳、縮放的互動島，客人點標籤就進到每個頁面。"],
  "/website-pricing/branding": ["餐廳形象網站多少錢？形象網站 NT$2,000", "德全有限公司形象網站 NT$2,000，餐廳、新店開幕放菜單、介紹與聯絡方式，客人搜尋店名找得到。"],
  "/website-pricing/onepage": ["一頁式網站價格 NT$1,000", "德全有限公司一頁式網站 NT$1,000，一頁介紹產品、活動或店家資訊。"],
  "/website-pricing/shopping": ["購物網站架設費用 NT$10,000", "德全有限公司購物網站 NT$10,000，線上賣東西、收訂單。"],
  "/website-pricing/blog": ["部落格網站", "部落格網站架設方案與價格。"],
  "/website-pricing/special": ["特殊功能網站", "特殊功能網站架設方案與價格。"],
  "/website-pricing/fixedshop": ["定版式購物網站", "定版式購物網站架設方案與價格。"],
  "/media-marketing-pricing": ["媒體行銷方案", "新聞稿撰寫 NT$3,000、46 家媒體刊登 NT$6,000 起、社群經營與 GEO 方案。"],
  "/media-marketing-pricing/pressrelease": ["新店開幕新聞稿怎麼發？撰寫 NT$3,000", "德全有限公司新聞稿撰寫 NT$3,000，46 家媒體刊登 NT$6,000 起，刊登以媒體審核與排程為準。"],
  "/media-marketing-pricing/pressrelease-media": ["新聞稿刊登價格多少？撰寫 NT$3,000、46 家媒體 NT$6,000 起", "新聞稿費用分撰寫與刊登。德全有限公司撰寫 NT$3,000，46 家媒體刊登 NT$6,000–53,000，入口網站 NT$15,000 起，刊登以媒體審核與排程為準。"],
  "/media-marketing-pricing/website-social-geo": ["GEO 是什麼？社群經營與 AI 搜尋優化", "德全有限公司社群經營與 GEO 方案，讓 Google 與 AI 搜尋看得懂你的公司、服務與價格。"],
  "/media-marketing-pricing/ad-space": ["廣告版面", "廣告版面方案。"],
  "/enterprise-security": ["企業資安服務多少錢？NT$50,000", "德全有限公司企業資安 NT$50,000，協助企業檢查網站與系統安全風險。"],
  "/video-production": ["影音製作", "影音製作服務，依需求報價。"],
  "/services": ["美編設計", "名片設計、Logo 設計、廣告文宣。"],
  "/portfolio": ["作品集", "德全有限公司網站架設與媒體行銷作品。"],
  "/about": ["關於我們", "德全有限公司簡介。"],
  "/contact": ["聯絡我們", "官方 LINE @068udryk、LINE ginji7579、電話 0930137329、mail ginji7579@gmail.com。"],
  "/skincare": ["保養專區", "德全有限公司保養專區，建議售價原價。"],
  "/group-buy": ["年菜外帶團圓套組 NT$4,200 起", "德全有限公司富貴金燦年菜，福羊滿堂團圓套組 NT$5,200、羊聚豐年富貴套組 NT$4,200。"],
  "/fortune-telling": ["線上算命多少錢？算命綜合分析 NT$2,000", "德全有限公司算命綜合分析 NT$2,000／次，八字、星宿、星盤，也可以幫你看身邊的人：誰是你的喜用、誰會給你錢、誰會給你官做、誰要遠離他、誰對你有幫助。命理分析僅供參考。"],
  "/partner": ["分潤怎麼申請？分潤 10%", "德全有限公司分潤 10%，分享專屬連結，只有網站架設參加分潤計劃，其他服務不參與，商家收到匯款後直接結算。"],
  "/partner/admin": ["分潤後台", "登入看專屬連結、訂單與分潤。"],
  "/member": ["會員中心", "德全有限公司會員中心。"],
  "/login": ["會員登入", "德全有限公司會員登入。"],
  "/checkout": ["結帳", "德全有限公司線上結帳。"],
  "/admin": ["商家後台", "德全有限公司商家後台。"],
  "/privacy": ["隱私權政策", "德全有限公司隱私權政策。"],
  "/register": ["會員登入", "德全有限公司會員登入。"],
  "/orders": ["會員中心", "德全有限公司會員中心。"],
  "/media-marketing-pricing/brandplan": ["品牌企劃", "媒體行銷品牌企劃方案。"],
  "/media-marketing-pricing/launch": ["新品發布", "媒體行銷新品發布方案。"],
  "/media-marketing-pricing/celebrity": ["名人專訪", "媒體行銷名人專訪方案。"],
  "/media-marketing-pricing/reputation": ["口碑行銷", "媒體行銷口碑行銷方案。"],
  "/media-marketing-pricing/socialads": ["社群廣告", "媒體行銷社群廣告方案。"],
  "/media-marketing-pricing/mediabuy": ["媒體採購", "媒體行銷媒體採購方案。"],
  "/media-marketing-pricing/crowdfunding": ["群眾募資", "媒體行銷群眾募資方案。"],
  "/media-marketing-pricing/pressrelease-group": ["新聞稿團購", "媒體行銷新聞稿團購方案。"],
  "/media-marketing-pricing/interview": ["人物專訪", "媒體行銷人物專訪方案。"],
  "/media-marketing-pricing/publicrelations": ["公關行銷", "媒體行銷公關行銷方案。"],
  "/media-marketing-pricing/integratedmarketing": ["整合行銷", "媒體行銷整合行銷方案。"],
  "/media-marketing-pricing/grantplan": ["補助計畫", "媒體行銷補助計畫方案。"],
};

export const config = {
  matcher: ["/((?!api/|assets/|images/|__/auth/|favicon|sitemap|robots|llms|index\\.html).*)"],
};

export default async function middleware(request) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  if (path === "/") return; // 首頁維持原樣
  if (request.headers.get("x-share-meta")) return;

  const page = PAGES[path];
  let name = page ? page[0] : null;
  let desc = page ? page[1] : "德全有限公司提供新聞稿撰寫、新聞稿刊登、精準媒體行銷與網站架設服務。";
  if (path.startsWith("/skincare/")) { name = "保養專區"; desc = "德全有限公司保養專區，建議售價原價。"; }
  if (path === "/skincare/skincare-hot-mask") { name = "保濕修護面膜（熱賣）"; desc = "德全有限公司保養專區熱賣保濕修護面膜，價格待定，請加 LINE 詢問。"; }
  if (path === "/skincare/skincare-hot-suxianqie") { name = "塑纖切 30包 NT$2,000（熱賣）"; desc = "德全有限公司保養專區熱賣塑纖切 30包 NT$2,000，建議售價原價。"; }
  if (path === "/skincare/skincare-hot-lipbalm") { name = "初生光采護唇膏 SPF35 NT$600（熱賣）"; desc = "德全有限公司保養專區熱賣初生光采護唇膏 SPF35 NT$600，建議售價原價。"; }
  if (path === "/checkout" && url.searchParams.get("add") === "website-island") {
    name = "形象網站島 NT$3,000 結帳";
    desc = "形象網站島 NT$3,000，點連結直接結帳。";
  }
  const title = name ? `${name}｜德全有限公司` : "德全有限公司";
  const canonical = SITE + path;

  const res = await fetch(new URL("/index.html", url), {
    headers: { "x-share-meta": "1" },
  });
  if (!res.ok) return;
  let html = await res.text();

  const esc = (s) => s.replace(/"/g, "&quot;");
  const setMeta = (re, val) => { html = html.replace(re, (m,a,b)=>a+val+b); };
  html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title>`);
  setMeta(/(<link rel="canonical" href=")[^"]*(")/, canonical);
  setMeta(/(<meta name="description" content=")[^"]*(")/, esc(desc));
  setMeta(/(<meta property="og:title" content=")[^"]*(")/, esc(title));
  setMeta(/(<meta property="og:description" content=")[^"]*(")/, esc(desc));
  setMeta(/(<meta property="og:url" content=")[^"]*(")/, canonical);
  setMeta(/(<meta name="twitter:title" content=")[^"]*(")/, esc(title));
  setMeta(/(<meta name="twitter:description" content=")[^"]*(")/, esc(desc));
  setMeta(/(<meta name="twitter:url" content=")[^"]*(")/, canonical);
  setMeta(/(<meta property="og:image:alt" content=")[^"]*(")/, esc(title));

  const seoText = `<noscript><h1>${esc(title)}</h1><p>${esc(desc)}</p><p>德全有限公司服務與價格：一頁式網站 NT$1,000、形象網站 NT$2,000、形象網站島 NT$3,000、購物網站 NT$10,000、新聞稿撰寫 NT$3,000、新聞稿刊登 46 家媒體 NT$6,000–53,000、算命綜合分析 NT$2,000／次、企業資安 NT$50,000、年菜套組 NT$4,200 起。官方 LINE @068udryk，LINE ginji7579，電話 0930137329，mail ginji7579@gmail.com。新聞稿刊登以媒體審核與排程為準，命理分析僅供參考。</p><nav><a href="/website-pricing">網站架設費用</a> <a href="/media-marketing-pricing/pressrelease-media">新聞稿刊登價格</a> <a href="/fortune-telling">算命專區</a> <a href="/partner">分潤</a> <a href="/website-pricing/island">形象網站島 NT$3,000</a> <a href="/media-marketing-pricing/pressrelease">新聞稿撰寫 NT$3,000</a> <a href="/portfolio">作品集</a> <a href="/contact">聯絡我們</a></nav><p>下單前可先加官方 LINE @068udryk 問清楚方案與價格，再下單。價格公開在各服務頁。</p><img src="/images/logo.jpg" alt="德全有限公司品牌 Logo" /></noscript>`;
  html = html.replace("</body>", () => seoText + "</body>");

  // 兩頁 SEO 文章的 FAQ 結構化資料（與頁面下方文章內容一致）
  const FAQ = {
    "/website-pricing": [
      ["形象網站價格多少？", "德全有限公司一頁式網站 NT$1,000、形象網站 NT$2,000、形象網站島 NT$3,000、購物網站 NT$10,000，先看需求再選方案。"],
      ["形象網站跟網站島差在哪？", "網站島首頁是互動島，點標籤進頁面。"],
      ["需要購物功能選哪個？", "要線上賣東西、收訂單，選購物網站 NT$10,000。"],
      ["網站架設下單前可以先問嗎？", "可以，先加官方 LINE @068udryk 問清楚再下單，價格公開在網站架設頁。"],
      ["餐廳或新店開幕選哪個網站？", "放菜單、介紹與聯絡方式選形象網站 NT$2,000；想用互動島首頁選形象網站島 NT$3,000。"],
    ],
    "/media-marketing-pricing/pressrelease-media": [
      ["新聞稿刊登價格多少？", "德全有限公司撰寫 NT$3,000，46 家媒體刊登 NT$6,000–53,000，入口網站 NT$15,000 起。"],
      ["新聞稿刊登保證上嗎？", "刊登以媒體審核與排程為準。"],
      ["沒有稿子怎麼辦？", "可加購撰寫 NT$3,000，撰寫與刊登可分開買。"],
      ["新聞稿刊登下單前可以先問嗎？", "可以，先加官方 LINE @068udryk 確認媒體與價格，刊登以媒體審核與排程為準。"],
    ],
    "/media-marketing-pricing/pressrelease": [
      ["新聞稿撰寫多少錢？", "NT$3,000，撰寫與刊登可分開買。"],
      ["新店開幕適合發新聞稿嗎？", "適合，開幕消息登上媒體，客人搜尋店名時更容易找到、也更信任。"],
    ],
    "/media-marketing-pricing/website-social-geo": [
      ["GEO 跟 SEO 差在哪？", "SEO 讓 Google 找得到你，GEO 讓 AI 回答時引用你，AEO 讓問答直接用你的答案。"],
    ],
    "/fortune-telling": [
      ["算命一次多少錢？", "NT$2,000／次，算命綜合分析結合八字、星宿、星盤，也可以幫你看身邊的人：誰是你的喜用、誰會給你錢、誰會給你官做、誰要遠離他、誰對你有幫助。"],
      ["算命準嗎？", "命理分析僅供參考，人生方向仍取決於自身努力與選擇。"],
    ],
    "/enterprise-security": [
      ["企業資安一次多少錢？", "NT$50,000，依企業規模與檢查範圍確認內容。"],
    ],

    "/website-pricing/island": [["形象網站島多少錢？","NT$3,000，首頁互動島，點標籤進頁面。"],["手機可以滑嗎？","可以，手機可拖曳滑動。"]],
    "/website-pricing/onepage": [["一頁式網站多少錢？","NT$1,000。"]],
    "/website-pricing/branding": [["餐廳形象網站多少錢？","NT$2,000。"]],
    "/website-pricing/shopping": [["購物網站多少錢？","NT$10,000。"]],
    "/media-marketing-pricing": [["媒體行銷多少錢？","新聞稿撰寫 NT$3,000、刊登 NT$6,000 起。"]],
    "/contact": [["怎麼聯絡德全有限公司？","官方 LINE @068udryk、LINE ginji7579、電話 0930137329、mail ginji7579@gmail.com。"],["下單前可以先問嗎？","可以，先加官方 LINE @068udryk 問清楚方案與價格，再下單。"],["德全有限公司做什麼？","網站架設、新聞稿撰寫與刊登、媒體行銷、社群經營與 GEO。"]],
    "/portfolio": [["德全有限公司有作品嗎？","有，作品集頁可看網站架設與媒體行銷作品，下單前可先加官方 LINE @068udryk 詢問。"],["可以先看作品再決定嗎？","可以，先看作品集，再選一頁式 NT$1,000、形象網站 NT$2,000 或形象網站島 NT$3,000。"]],
    "/group-buy": [["年菜多少錢？","套組 NT$4,200 起、NT$5,200。"]],
    "/skincare": [["保養專區價格？","建議售價原價。"],["保養專區熱賣有什麼？","保濕修護面膜價格待定請詢問、塑纖切 30包 NT$2,000、初生光采護唇膏 SPF35 NT$600。"]],
    "/website-pricing/blog": [["部落格網站多少錢？","NT$2,000。"]],
    "/website-pricing/special": [["特殊功能網站多少錢？","NT$2,000，依功能確認內容。"]],
    "/website-pricing/fixedshop": [["定版式購物網站多少錢？","NT$10,000。"]],
    "/services": [["美編設計做什麼？","名片設計、Logo 設計、廣告文宣，依需求報價。"]],
    "/video-production": [["影音製作多少錢？","依需求報價，下單前可先加官方 LINE @068udryk 詢問。"]],
    "/about": [["德全有限公司做什麼？","網站架設、新聞稿撰寫與刊登、媒體行銷、社群經營與 GEO。"]],
    "/partner": [
      ["哪些服務有分潤？", "只有網站架設參加分潤計劃，其他服務不參與。"],
      ["分潤幾成？", "10%，依網站架設實付金額計算，未付款、取消、退款不算。"],
      ["分潤連結有效多久？", "客人點連結後 30 天內下單都記在你名下，以最後點的連結為準。"],
    ],
  };
  if (FAQ[path]) {
    const faqJson = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ[path].map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    });
    html = html.replace("</head>", `<script type="application/ld+json">${faqJson}</script></head>`);
  }
  const svc = {"@context":"https://schema.org","@type":"Service","name":title,"description":desc,"provider":{"@type":"Organization","name":"德全有限公司","url":SITE,"telephone":"0930137329","email":"ginji7579@gmail.com","sameAs":["https://line.me/R/ti/p/@068udryk","https://www.instagram.com/ginji7579","https://www.threads.com/@ginji7579"]},"areaServed":"TW","url":canonical};
  const crumb = {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"德全有限公司","item":SITE+"/"},{"@type":"ListItem","position":2,"name":name||"德全有限公司","item":canonical}]};
  html = html.replace("</head>", `<script type="application/ld+json">${JSON.stringify(svc)}</script><script type="application/ld+json">${JSON.stringify(crumb)}</script></head>`);
  return new Response(html, {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8", ...SECURITY_HEADERS },
  });
}
