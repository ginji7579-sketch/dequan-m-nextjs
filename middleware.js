// 分享哪一頁的連結，預覽就顯示哪一頁（不要全部變成首頁）。
// SPA 所有頁面共用同一份 index.html，裡面的 title / og / canonical 寫的是首頁，
// LINE、Facebook、Threads 抓預覽時不跑 JS，所以在 Edge 依網址換成該頁的標題與說明。
const SITE = "https://www.dequan-m.com";

const PAGES = {
  "/website-pricing": ["網站架設方案", "一頁式網站 NT$1,000、形象網站 NT$2,000、形象網站島 NT$3,000、購物網站 NT$10,000。"],
  "/website-pricing/island": ["形象網站島 NT$3,000", "首頁做成可以拖曳、縮放的互動島，客人點標籤就進到每個頁面。"],
  "/website-pricing/branding": ["形象網站", "形象網站架設方案與價格。"],
  "/website-pricing/onepage": ["一頁式網站", "一頁式網站架設方案。"],
  "/website-pricing/shopping": ["購物網站", "購物網站架設方案與價格。"],
  "/website-pricing/blog": ["部落格網站", "部落格網站架設方案與價格。"],
  "/website-pricing/special": ["特殊功能網站", "特殊功能網站架設方案與價格。"],
  "/website-pricing/fixedshop": ["定版式購物網站", "定版式購物網站架設方案與價格。"],
  "/media-marketing-pricing": ["媒體行銷方案", "新聞稿撰寫 NT$3,000、46 家媒體刊登 NT$6,000 起、社群經營與 GEO 方案。"],
  "/media-marketing-pricing/pressrelease": ["新聞稿撰寫 NT$3,000", "新聞稿撰寫服務，協助品牌登上新聞媒體、建立信任。"],
  "/media-marketing-pricing/pressrelease-media": ["新聞稿刊登", "46 家媒體刊登方案，NT$6,000 起。"],
  "/media-marketing-pricing/website-social-geo": ["社群經營與 GEO", "社群經營與 GEO 方案與價格。"],
  "/media-marketing-pricing/ad-space": ["廣告版面", "廣告版面方案。"],
  "/enterprise-security": ["企業資安", "企業資安服務方案。"],
  "/video-production": ["影音製作", "影音製作服務，依需求報價。"],
  "/services": ["美編設計", "名片設計、Logo 設計、廣告文宣。"],
  "/portfolio": ["作品集", "德全有限公司網站架設與媒體行銷作品。"],
  "/about": ["關於我們", "德全有限公司簡介。"],
  "/contact": ["聯絡我們", "官方 LINE @068udryk、LINE ginji7579、電話 0930137329、mail ginji7579@gmail.com。"],
  "/group-buy": ["年菜專區", "富貴金燦年菜套組預購。"],
  "/fortune-telling": ["算命專區", "算命綜合分析，八字、星宿、星盤，NT$500／次。"],
  "/member": ["會員中心", "德全有限公司會員中心。"],
  "/login": ["會員登入", "德全有限公司會員登入。"],
};

export const config = {
  matcher: ["/((?!api/|assets/|images/|__/auth/|favicon|sitemap|robots|index\\.html).*)"],
};

export default async function middleware(request) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  if (path === "/") return; // 首頁維持原樣
  if (request.headers.get("x-share-meta")) return;

  const page = PAGES[path];
  const name = page ? page[0] : null;
  const desc = page ? page[1] : "德全有限公司提供新聞稿撰寫、新聞稿刊登、精準媒體行銷與網站架設服務。";
  const title = name ? `${name}｜德全有限公司` : "德全有限公司";
  const canonical = SITE + path;

  const res = await fetch(new URL("/index.html", url), {
    headers: { "x-share-meta": "1" },
  });
  if (!res.ok) return;
  let html = await res.text();

  const esc = (s) => s.replace(/"/g, "&quot;");
  html = html
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${canonical}$2`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(desc)}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(desc)}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${canonical}$2`)
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
    .replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${esc(desc)}$2`)
    .replace(/(<meta name="twitter:url" content=")[^"]*(")/, `$1${canonical}$2`);

  const seoText = `<noscript><h1>${esc(title)}</h1><p>${esc(desc)}</p><p>德全有限公司：形象網站 NT$2,000、形象網站島 NT$3,000、新聞稿撰寫 NT$3,000、新聞稿刊登 46 家媒體 NT$6,000 起。官方 LINE @068udryk，電話 0930137329。刊登以媒體審核與排程為準。</p></noscript>`;
  html = html.replace("</body>", seoText + "</body>");
  return new Response(html, {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}
