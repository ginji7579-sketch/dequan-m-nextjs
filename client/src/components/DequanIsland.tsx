const ISLAND_HTML = `<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light">
<link rel="icon" href="data:,">
<title>德全島</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700;900&family=Noto+Serif+TC:wght@700;900&display=swap" rel="stylesheet">
<style>
  *{box-sizing:border-box}
  html,body{height:100%}
  body{
    margin:0;overflow:hidden;background:#5da3ad;color:#17352e;
    font-family:"Noto Sans TC",system-ui,sans-serif;
    padding-bottom:max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px));
  }
  button{font:inherit;cursor:pointer;min-height:36px}
  #app{display:flex;height:100dvh}
  /* ---------- stage ---------- */
  #stage{position:relative;flex:1;min-width:0;overflow:hidden;touch-action:none}
  #scene{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab;touch-action:none}
  #scene:active{cursor:grabbing}
  .badge{
    position:absolute;top:14px;left:14px;z-index:6;display:flex;align-items:center;gap:10px;
    background:rgba(247,243,234,.94);border-radius:14px;padding:8px 16px 8px 10px;
    box-shadow:0 6px 20px rgba(10,45,45,.25);pointer-events:none;
  }
  .badge .seal{
    width:42px;height:42px;border-radius:50%;flex:none;display:grid;place-items:center;
    background:radial-gradient(circle at 35% 30%,#2c5f52,#17352e);color:#e8c87a;
    font-family:"Noto Serif TC",serif;font-weight:900;font-size:19px;
    border:2px solid #c9a24d;
  }
  .badge h1{margin:0;font-family:"Noto Serif TC",serif;font-size:27px;letter-spacing:.14em;line-height:1}
  .badge small{display:block;font-size:11px;letter-spacing:.32em;color:#8a6d2f;margin-top:3px;font-weight:700}
  /* floating island labels */
  #labels{position:absolute;inset:0;z-index:4;pointer-events:none}
  .isle-label{
    position:absolute;left:0;top:0;pointer-events:auto;display:flex;align-items:center;gap:6px;
    transform:translate(-50%,-130%);background:rgba(255,255,255,.95);border:1.5px solid transparent;
    border-radius:999px;padding:5px 13px 5px 6px;font-size:15px;font-weight:700;color:#17352e;
    box-shadow:0 4px 12px rgba(10,45,45,.28);white-space:nowrap;transition:border-color .15s,background .15s;
  }
  .isle-label .num{
    width:27px;height:27px;border-radius:50%;display:grid;place-items:center;flex:none;
    color:#fff;font-size:12.5px;font-weight:900;
  }
  .isle-label:hover{border-color:#c9a24d}
  .isle-label.active{background:#17352e;color:#f7f3ea;border-color:#c9a24d}
  /* toolbar */
  #toolbar{position:absolute;top:14px;right:14px;z-index:6;display:flex;flex-direction:column;gap:8px}
  .tool{
    width:58px;border:0;border-radius:14px;background:rgba(247,243,234,.94);color:#17352e;
    box-shadow:0 6px 18px rgba(10,45,45,.25);display:flex;flex-direction:column;align-items:center;
    justify-content:center;gap:1px;padding:8px 0 7px;font-size:12.5px;font-weight:700;
  }
  .tool svg{width:21px;height:21px}
  .tool.on{background:#17352e;color:#f7f3ea}
  .tool:active{transform:scale(.96)}
  /* hint + compass */
  #hint{
    position:absolute;left:50%;bottom:16px;transform:translateX(-50%);z-index:5;
    background:rgba(16,42,38,.82);color:#eef4ee;border-radius:999px;padding:8px 18px;
    font-size:12.5px;white-space:nowrap;pointer-events:none;max-width:94%;
    overflow:hidden;text-overflow:ellipsis;
  }
  #compass{
    position:absolute;right:14px;bottom:16px;z-index:5;width:52px;height:52px;border-radius:50%;
    background:rgba(247,243,234,.94);box-shadow:0 6px 18px rgba(10,45,45,.25);
    display:grid;place-items:center;pointer-events:none;
  }
  #compass svg{width:34px;height:34px}
  /* detail card */
  #detail{
    position:absolute;left:14px;bottom:16px;z-index:7;width:min(330px,calc(100% - 28px));
    background:rgba(255,255,255,.97);border-radius:18px;padding:18px 18px 16px;
    box-shadow:0 14px 36px rgba(10,45,45,.35);display:none;
  }
  #detail.show{display:block;animation:rise .22s ease}
  @keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
  #detail .cat{font-size:11px;font-weight:900;letter-spacing:.22em}
  #detail h2{margin:5px 0 6px;font-family:"Noto Serif TC",serif;font-size:23px}
  #detail p{margin:0 0 12px;font-size:13.5px;line-height:1.65;color:#43564f}
  #detail .row{display:flex;align-items:center;justify-content:space-between;gap:10px}
  #detail .price{font-size:19px;font-weight:900;color:#17352e}
  #detail .price small{font-size:11px;color:#7c8a83;font-weight:700}
  #detail a{
    display:inline-flex;align-items:center;min-height:40px;padding:0 18px;border-radius:999px;
    background:#17352e;color:#f7f3ea;text-decoration:none;font-weight:700;font-size:14px;
  }
  #detail .close{
    position:absolute;top:8px;right:8px;width:36px;height:36px;border:0;border-radius:50%;
    background:#eef1ea;color:#17352e;font-size:16px;line-height:1;
  }
  /* ---------- side panel ---------- */
  #panel{
    width:368px;flex:none;background:#f7f3ea;border-left:1px solid #e3dcc9;z-index:8;
    display:flex;flex-direction:column;overflow:hidden;
  }
  #panel .head{padding:22px 22px 14px}
  #panel .kicker{font-size:10.5px;letter-spacing:.34em;color:#8a6d2f;font-weight:900}
  #panel h2{margin:8px 0 8px;font-family:"Noto Serif TC",serif;font-size:29px;line-height:1.35}
  #panel .sub{margin:0;font-size:13px;line-height:1.7;color:#5b6d64}
  .search{
    margin:16px 22px 0;display:flex;align-items:center;gap:8px;background:#fff;
    border:1.5px solid #ddd5bf;border-radius:12px;padding:0 12px;
  }
  .search svg{width:17px;height:17px;flex:none;color:#8a978d}
  .search input{
    border:0;outline:0;background:none;width:100%;height:44px;font:inherit;font-size:14px;color:#17352e;
  }
  #list{flex:1;overflow-y:auto;padding:8px 14px 20px;scrollbar-width:thin}
  .group-title{
    display:flex;align-items:center;gap:8px;margin:18px 8px 6px;font-size:11px;
    font-weight:900;letter-spacing:.24em;color:#6d7d72;
  }
  .group-title i{width:9px;height:9px;border-radius:50%;flex:none}
  .item{
    width:100%;display:flex;align-items:baseline;gap:14px;text-align:left;border:0;background:none;
    padding:10px 10px;border-radius:12px;color:#17352e;
  }
  .item:hover{background:#efe9d8}
  .item.active{background:#17352e;color:#f7f3ea}
  .item .no{font-family:"Noto Serif TC",serif;font-style:italic;font-weight:900;font-size:19px;width:32px;flex:none}
  .item .tx{flex:1;min-width:0}
  .item .tx b{display:block;font-size:15.5px}
  .item .tx span{display:block;font-size:12px;color:#7c8a83;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .item.active .tx span{color:#b9c8bd}
  .item .pr{font-size:12.5px;font-weight:900;white-space:nowrap}
  .empty{padding:26px 10px;text-align:center;color:#7c8a83;font-size:13.5px}
  #panel .foot{padding:12px 22px 16px;border-top:1px solid #e3dcc9;font-size:12px;color:#7c8a83;line-height:1.6}
  #panel .foot a{color:#8a6d2f;font-weight:700}
  /* ---------- onboarding ---------- */
  #veil{
    position:fixed;inset:0;z-index:20;background:rgba(13,38,36,.45);display:grid;place-items:center;
    padding:18px;transition:opacity .25s;
  }
  #veil.hide{display:none}
  .card{
    width:min(520px,100%);background:#fff;border-radius:22px;padding:30px 32px 26px;
    box-shadow:0 24px 60px rgba(0,0,0,.35);
  }
  .card .step-no{font-size:12px;font-weight:900;letter-spacing:.2em;color:#b08a35}
  .card h2{margin:10px 0 10px;font-family:"Noto Serif TC",serif;font-size:30px}
  .card p{margin:0;font-size:15px;line-height:1.75;color:#43564f}
  .bars{display:flex;gap:6px;margin:24px 0 20px}
  .bars i{flex:1;height:4px;border-radius:2px;background:#e6e2d4}
  .bars i.on{background:#17352e}
  .card .btns{display:flex;justify-content:space-between;gap:12px}
  .card .skip{
    border:1.5px solid #ddd5bf;background:#fff;border-radius:12px;padding:0 22px;font-weight:700;color:#43564f;
  }
  .card .next{
    border:0;background:#17352e;color:#f7f3ea;border-radius:12px;padding:0 26px;font-weight:900;min-height:46px;
  }
  /* ---------- mobile ---------- */
  @media (max-width:820px){
    #panel{
      position:fixed;left:0;right:0;bottom:0;width:auto;height:62dvh;border-left:0;
      border-top:1px solid #e3dcc9;border-radius:22px 22px 0 0;
      box-shadow:0 -14px 40px rgba(10,45,45,.3);
      transform:translateY(calc(100% - 0px));transition:transform .3s ease;
      padding-bottom:max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px));
    }
    #panel.open{transform:none}
    #panel .head{padding:18px 20px 10px}
    #panel h2{font-size:24px}
    #detail{bottom:70px}
    #hint{display:none}
    .badge{max-width:calc(100% - 100px)} .badge h1{font-size:23px}
    .isle-label{font-size:14px;padding:4px 11px 4px 5px}
    .card{padding:24px 22px 20px}
    .card h2{font-size:25px}
  }
</style>
</head>
<body>
<div id="app">
  <main id="stage" aria-label="德全島互動地圖">
    <canvas id="scene"></canvas>
    <div id="labels"></div>

    <div class="badge">
      <div class="seal">德</div>
      <div><h1>德全島</h1><small>DEQUAN ISLAND</small></div>
    </div>

    <div id="toolbar">
      <button class="tool" id="btn-home" aria-label="回到全景">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>
        全景
      </button>
      <button class="tool" id="btn-zoomin" aria-label="放大">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
        放大
      </button>
      <button class="tool" id="btn-zoomout" aria-label="縮小">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"/></svg>
        縮小
      </button>
      <button class="tool" id="btn-spin" aria-label="自動旋轉">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M20.2 9A9 9 0 1 0 21 13"/><path d="M21 4v5h-5"/></svg>
        旋轉
      </button>
    </div>

    <div id="detail" role="dialog" aria-live="polite">
      <button class="close" id="detail-close" aria-label="關閉">✕</button>
      <div class="cat" id="d-cat"></div>
      <h2 id="d-name"></h2>
      <p id="d-desc"></p>
      <div class="row">
        <div class="price" id="d-price"></div>
        <a id="d-link" href="#" target="_top">前往了解 →</a>
      </div>
    </div>

    <div id="hint">拖曳轉動島嶼 ・ 滾輪或雙指縮放 ・ 點一座小島看服務</div>
    <div id="compass" aria-hidden="true">
      <svg viewBox="0 0 40 40"><g id="needle"><polygon points="20,4 24,20 20,17 16,20" fill="#c0392b"/><polygon points="20,36 24,20 20,23 16,20" fill="#9db3a8"/></g><circle cx="20" cy="20" r="2.4" fill="#17352e"/></svg>
    </div>
  </main>

  <aside id="panel" aria-label="服務清單">
    <div class="head">
      <div class="kicker">THE DEQUAN ARCHIPELAGO</div>
      <h2>從新聞稿到官網，<br>一座島逛完。</h2>
      <p class="sub">拖曳轉動地圖、滾輪縮放。點一座小島看服務細項，點清單也會飛到那座島。</p>
    </div>
    <label class="search">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="q" type="search" placeholder="搜尋服務，例如：新聞稿、網站、資安">
    </label>
    <div id="list"></div>
    <div class="foot">德全有限公司 DEQUAN-M｜新聞稿撰寫・新聞稿刊登・媒體曝光<br>
      官網：<a href="https://www.dequan-m.com/" target="_top">www.dequan-m.com</a></div>
  </aside>
</div>

<div id="veil">
  <div class="card">
    <div class="step-no" id="step-no">德全島導覽 / 01</div>
    <h2 id="step-title"></h2>
    <p id="step-body"></p>
    <div class="bars"><i></i><i></i><i></i></div>
    <div class="btns">
      <button class="skip" id="btn-skip">略過</button>
      <button class="next" id="btn-next">下一步 →</button>
    </div>
  </div>
</div>

<script>
"use strict";
/* ================= data ================= */
var CATS = {
  media:  {name:"媒體曝光", color:"#2e6fb7", top:"#dcebf7"},
  web:    {name:"網站架設", color:"#b8860b", top:"#f7ecd2"},
  growth: {name:"成長經營", color:"#2e7d4f", top:"#dcf0e2"},
  pro:    {name:"專業服務", color:"#b84a39", top:"#f8e2dc"},
  life:   {name:"生活專區", color:"#6d4fa1", top:"#e9e1f6"}
};
var ISLES = [
  {no:"01",cat:"media", name:"新聞稿撰寫", sub:"品牌故事整理成一篇好稿", price:"NT$ 3,000", unit:"/ 篇",
   desc:"把開幕、新品、活動與品牌故事，整理成媒體願意刊、客人看得懂的新聞稿。",
   url:"/media-marketing-pricing/pressrelease", x:-11.5,z:3.5,y:2.6},
  {no:"02",cat:"media", name:"新聞稿刊登", sub:"46 家媒體任選刊登", price:"NT$ 6,000", unit:"起",
   desc:"46 家媒體刊登方案，從地方媒體到 LINE、奇摩等入口網站，讓品牌被看見、也被搜尋到。",
   url:"/media-marketing-pricing/pressrelease-media", x:-12.5,z:-2.5,y:3.4},
  {no:"03",cat:"web", name:"形象網站", sub:"客人搜尋品牌時的第一印象", price:"NT$ 2,000", unit:"起",
   desc:"新店開幕、品牌上線，先有一座自己的官網。客人看到報導後搜尋品牌，形象接得住。",
   url:"/website-pricing/branding", x:-6.5,z:8.5,y:2.2},
  {no:"04",cat:"web", name:"購物網站", sub:"把商品搬上自己的店面", price:"NT$ 10,000", unit:"起",
   desc:"購物網站與定版式購物網站，商品上架、訂單與付款一次到位。",
   url:"/website-pricing/shopping", x:0.5,z:10.5,y:3.0},
  {no:"05",cat:"growth", name:"GEO・社群經營", sub:"讓 AI 與社群都找得到你", price:"NT$ 61,500", unit:"/ 月起",
   desc:"GEO 包套與社群經營：技術 SEO、關鍵字策略、FAQ 與長文、外鏈與媒體曝光，長期累積能見度。",
   url:"/media-marketing-pricing/website-social-geo", x:7.5,z:8.0,y:2.5},
  {no:"06",cat:"pro", name:"企業資安", sub:"守好公司的數位門面", price:"NT$ 50,000", unit:"起",
   desc:"企業資安服務，替官網與內部系統把關，別讓一次意外毀掉累積的信任。",
   url:"/enterprise-security", x:12.0,z:2.5,y:3.3},
  {no:"07",cat:"pro", name:"影音製作", sub:"短影音與形象影片", price:"詢價", unit:"",
   desc:"影音製作詢價服務，從企劃到成品，替品牌留下會動的紀錄。",
   url:"/video-production", x:12.5,z:-4.0,y:2.4},
  {no:"08",cat:"pro", name:"美編設計", sub:"名片・Logo・廣告文宣", price:"詢價", unit:"",
   desc:"名片設計、Logo 設計、廣告文宣，讓品牌從紙上到螢幕都一致好看。",
   url:"/services", x:6.0,z:-9.0,y:3.1},
  {no:"09",cat:"media", name:"廣告版面", sub:"精準投放廣告版位", price:"詢價", unit:"",
   desc:"廣告版面方案，依預算與受眾挑版位，讓曝光花在對的地方。",
   url:"/media-marketing-pricing/ad-space", x:-1.5,z:-10.5,y:2.3},
  {no:"10",cat:"life", name:"算命專區", sub:"八字・星宿・星盤綜合分析", price:"NT$ 2,000", unit:"/ 次",
   desc:"算命綜合分析，結合八字、星宿與星盤，替人生下一個決定找方向。",
   url:"/fortune-telling", x:-8.5,z:-7.5,y:3.2}
];

/* ================= helpers ================= */
function hash(n){ var x = Math.sin(n*127.1+311.7)*43758.5453; return x-Math.floor(x); }
function shade(hex, f){
  var n = parseInt(hex.slice(1),16);
  var r=Math.min(255,Math.max(0,Math.round(((n>>16)&255)*f)));
  var g=Math.min(255,Math.max(0,Math.round(((n>>8)&255)*f)));
  var b=Math.min(255,Math.max(0,Math.round((n&255)*f)));
  return "rgb("+r+","+g+","+b+")";
}
function mix(a,b,t){
  var na=parseInt(a.slice(1),16), nb=parseInt(b.slice(1),16);
  var r=Math.round(((na>>16)&255)+(((nb>>16)&255)-((na>>16)&255))*t);
  var g=Math.round(((na>>8)&255)+(((nb>>8)&255)-((na>>8)&255))*t);
  var bl=Math.round((na&255)+((nb&255)-(na&255))*t);
  return "rgb("+r+","+g+","+bl+")";
}

/* ================= terrain ================= */
var TILES = [], TREES = [], HOUSES = [];
(function buildIsland(){
  var R = 8;
  for(var q=-R;q<=R;q++) for(var r=-R;r<=R;r++){
    var x = Math.sqrt(3)*(q + r/2), z = 1.5*r;
    var d = Math.sqrt((x/1.18)*(x/1.18) + (z/0.92)*(z/0.92));
    var edge = 8.6 + (hash(q*31+r*57)-0.5)*2.4 + Math.sin(Math.atan2(z,x)*3+1.2)*0.9;
    if(d > edge) continue;
    var h = Math.max(0.25, 3.1*Math.exp(-(d*d)/26) + (hash(q*13+r*71)-0.5)*0.55);
    if(d > edge-1.4) h = Math.min(h, 0.55);           // sandy shore
    var peak = Math.exp(-((x-2.2)*(x-2.2)+(z+3.4)*(z+3.4))/7);
    h += peak*1.7;                                     // northern hill
    TILES.push({x:x,z:z,h:h,d:d,seed:hash(q*7+r*19)});
  }
  TILES.forEach(function(t,i){
    var s = hash(i*3.7);
    if(t.h>0.8 && s<0.42) TREES.push({x:t.x+(hash(i)-0.5)*0.7, z:t.z+(hash(i+9)-0.5)*0.7, y:t.h, s:0.75+hash(i+3)*0.7, seed:hash(i+5)});
    else if(t.h>0.55 && t.h<1.7 && t.d<6.4 && s>0.86)
      HOUSES.push({x:t.x,z:t.z,y:t.h,rot:hash(i+2)*Math.PI,seed:hash(i+4)});
  });
})();

var CLOUDS = [];
for(var i=0;i<6;i++) CLOUDS.push({x:-20+hash(i*11)*40, z:-18+hash(i*23)*26, y:10+hash(i*7)*3, s:0.85+hash(i*5)*0.9, v:0.14+hash(i*3)*0.2});

/* ================= view state ================= */
var stage = document.getElementById("stage");
var canvas = document.getElementById("scene");
var ctx = canvas.getContext("2d");
var W=0,H=0,DPR=1;
var view = {az:-0.55, tilt:0.52, scale:26, cx:0, cy:0};
var target = {az:view.az, tilt:view.tilt, scale:view.scale};
var HOME = {az:-0.55, tilt:0.52};
var spinning=false, selected=-1;
var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function fit(){
  var r = stage.getBoundingClientRect();
  DPR = Math.min(2, window.devicePixelRatio||1);
  W = r.width; H = r.height;
  canvas.width = Math.round(W*DPR); canvas.height = Math.round(H*DPR);
  view.cx = W/2; view.cy = H*0.54;
  var base = Math.min(W/29, H/27);
  if(!fit.done){ view.scale = target.scale = Math.max(11.5, base); fit.done=true; HOME.scale=target.scale; }
}
window.addEventListener("resize", fit); fit();

function project(x,y,z){
  var ca=Math.cos(view.az), sa=Math.sin(view.az);
  var rx = x*ca - z*sa, rz = x*sa + z*ca;
  return {sx: view.cx + rx*view.scale,
          sy: view.cy + rz*view.scale*view.tilt - y*view.scale,
          depth: rz};
}

/* ================= drawing ================= */
function poly(pts, fill){
  ctx.beginPath();
  ctx.moveTo(pts[0].sx, pts[0].sy);
  for(var i=1;i<pts.length;i++) ctx.lineTo(pts[i].sx, pts[i].sy);
  ctx.closePath(); ctx.fillStyle=fill; ctx.fill();
}
function prism(corners, yTop, yBot, topFill, sideBase){
  var top = corners.map(function(c){return project(c[0],yTop,c[1]);});
  var bot = corners.map(function(c){return project(c[0],yBot,c[1]);});
  var faces=[];
  for(var i=0;i<corners.length;i++){
    var j=(i+1)%corners.length;
    var mx=(corners[i][0]+corners[j][0])/2, mz=(corners[i][1]+corners[j][1])/2;
    var ca=Math.cos(view.az), sa=Math.sin(view.az);
    var nz = mx*sa + mz*ca;               // facing viewer when >0 (relative)
    var nx = mx*ca - mz*sa;
    faces.push({i:i,j:j,depth:(top[i].depth+top[j].depth)/2,
                light:0.62 + 0.38*Math.max(0, nz/Math.max(0.001,Math.hypot(mx,mz))) - 0.12*(nx/Math.max(0.001,Math.hypot(mx,mz)))});
  }
  faces.sort(function(a,b){return a.depth-b.depth;});
  faces.forEach(function(f){
    poly([top[f.i],top[f.j],bot[f.j],bot[f.i]], shade(sideBase, f.light));
  });
  poly(top, topFill);
  return top;
}
function hexCorners(x,z,r,rot){
  var pts=[];
  for(var i=0;i<6;i++){ var a=(rot||0)+i*Math.PI/3; pts.push([x+Math.cos(a)*r, z+Math.sin(a)*r]); }
  return pts;
}
function tileColor(t){
  if(t.h<0.62) return mix("#e8d9a8","#dfc98d",t.seed);
  if(t.h>3.4)  return mix("#7fae6d","#5d8f57",t.seed);
  return mix("#93c47d","#6fae63",t.seed);
}

var labelEls=[];
function draw(now){
  var t = now/1000;
  /* ease view toward target */
  /* unlimited rotation: az never clamps; wrap both angles by whole turns so
     dragging the same way spins circle after circle without ever sticking */
  var turns=Math.round(target.az/(Math.PI*2));
  if(turns){ target.az-=turns*Math.PI*2; view.az-=turns*Math.PI*2; }
  view.az   += (target.az-view.az)*0.09;
  view.tilt += (target.tilt-view.tilt)*0.09;
  view.scale+= (target.scale-view.scale)*0.10;
  if(spinning && !reduced) target.az += 0.0022;

  ctx.setTransform(DPR,0,0,DPR,0,0);
  /* sea */
  var g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,"#7fb6ba"); g.addColorStop(0.55,"#5da3ad"); g.addColorStop(1,"#4a8b99");
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  /* water sparkle */
  ctx.fillStyle="rgba(255,255,255,0.20)";
  for(var i=0;i<90;i++){
    var wx=hash(i*17)*W, wy=hash(i*29)*H;
    var wob = reduced?0:Math.sin(t*1.3+i)*6;
    ctx.beginPath(); ctx.ellipse(wx+wob,wy,7+hash(i)*12,1.6,0,0,Math.PI*2); ctx.fill();
  }

  var drawables=[];
  /* island shadow */
  drawables.push({depth:-999, fn:function(){
    var c=project(0,-0.4,1.2);
    ctx.beginPath();
    ctx.ellipse(c.sx,c.sy,11.5*view.scale,11.5*view.scale*view.tilt*0.92,0,0,Math.PI*2);
    ctx.fillStyle="rgba(16,70,80,0.28)"; ctx.fill();
  }});
  /* terrain tiles */
  TILES.forEach(function(tile){
    var p=project(tile.x,tile.h,tile.z);
    drawables.push({depth:p.depth, fn:function(){
      prism(hexCorners(tile.x,tile.z,1.02,Math.PI/6), tile.h, -0.7,
            tileColor(tile), tile.h<0.62 ? "#c9ae72" : "#7a5c3e");
    }});
  });
  /* trees */
  TREES.forEach(function(tr){
    var p=project(tr.x,tr.y,tr.z);
    drawables.push({depth:p.depth+0.01, fn:function(){
      var s=view.scale*tr.s;
      ctx.fillStyle="#6b4a2e";
      ctx.fillRect(p.sx-s*0.05, p.sy-s*0.34, s*0.1, s*0.36);
      var greens=["#2e6b45","#35794e","#2a5f3e"];
      for(var k=0;k<3;k++){
        var w=s*(0.52-k*0.13), topY=p.sy-s*(0.95+k*0.34), botY=p.sy-s*(0.28+k*0.34);
        ctx.beginPath();
        ctx.moveTo(p.sx,topY); ctx.lineTo(p.sx-w/2,botY); ctx.lineTo(p.sx+w/2,botY);
        ctx.closePath(); ctx.fillStyle=greens[k]; ctx.fill();
      }
    }});
  });
  /* houses */
  HOUSES.forEach(function(hs){
    var p=project(hs.x,hs.y,hs.z);
    drawables.push({depth:p.depth+0.01, fn:function(){
      var r=0.42, corners=[];
      for(var k=0;k<4;k++){ var a=hs.rot+k*Math.PI/2+Math.PI/4; corners.push([hs.x+Math.cos(a)*r, hs.z+Math.sin(a)*r]); }
      prism(corners, hs.y+0.55, hs.y, "#f3ead6", "#d9c9a4");
      var roof=[];
      for(var k2=0;k2<4;k2++){ var a2=hs.rot+k2*Math.PI/2+Math.PI/4; roof.push([hs.x+Math.cos(a2)*r*1.18, hs.z+Math.sin(a2)*r*1.18]); }
      prism(roof, hs.y+0.95, hs.y+0.55, hs.seed>0.5?"#b84a39":"#8a5a3b", hs.seed>0.5?"#9c3d2f":"#74482c");
    }});
  });
  /* lighthouse on the hill */
  (function(){
    var p=project(2.2,4.6,-3.4);
    drawables.push({depth:p.depth+0.02, fn:function(){
      var s=view.scale;
      ctx.fillStyle="#f7f3ea";
      ctx.beginPath();
      ctx.moveTo(p.sx-s*0.22,p.sy); ctx.lineTo(p.sx-s*0.15,p.sy-s*1.5);
      ctx.lineTo(p.sx+s*0.15,p.sy-s*1.5); ctx.lineTo(p.sx+s*0.22,p.sy);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle="#c0392b";
      ctx.fillRect(p.sx-s*0.19,p.sy-s*0.62,s*0.38,s*0.3);
      ctx.fillRect(p.sx-s*0.16,p.sy-s*1.22,s*0.32,s*0.28);
      ctx.fillStyle="#17352e";
      ctx.beginPath(); ctx.moveTo(p.sx-s*0.24,p.sy-s*1.5); ctx.lineTo(p.sx,p.sy-s*1.95); ctx.lineTo(p.sx+s*0.24,p.sy-s*1.5); ctx.closePath(); ctx.fill();
      ctx.fillStyle="#ffd76a";
      ctx.beginPath(); ctx.arc(p.sx,p.sy-s*1.62,s*0.1,0,Math.PI*2); ctx.fill();
    }});
  })();
  /* floating service islands */
  ISLES.forEach(function(isle,idx){
    var bob = reduced?0:Math.sin(t*1.15+idx*1.7)*0.16;
    var lift = (idx===selected)?0.55:0;
    var y = isle.y + bob + lift;
    var p=project(isle.x,y,isle.z);
    isle._sx=p.sx; isle._sy=p.sy; isle._depth=p.depth;
    var lp=project(isle.x,isle.y+lift,isle.z);
    isle._lx=lp.sx; isle._ly=lp.sy;
    drawables.push({depth:p.depth, fn:function(){
      /* shadow on sea */
      var sh=project(isle.x,-0.35,isle.z);
      ctx.beginPath();
      ctx.ellipse(sh.sx,sh.sy,1.9*view.scale,1.9*view.scale*view.tilt,0,0,Math.PI*2);
      ctx.fillStyle="rgba(16,70,80,0.30)"; ctx.fill();
      /* dashed mooring line to main island */
      var anchor=project(isle.x*0.62,0.4,isle.z*0.62);
      ctx.save(); ctx.setLineDash([5,6]);
      ctx.strokeStyle="rgba(255,255,255,0.55)"; ctx.lineWidth=1.6;
      ctx.beginPath(); ctx.moveTo(p.sx,p.sy+view.scale*0.9); ctx.lineTo(anchor.sx,anchor.sy); ctx.stroke();
      ctx.restore();
      /* hex platform */
      var cat=CATS[isle.cat];
      prism(hexCorners(isle.x,isle.z,1.85,Math.PI/6), y, y-0.85, cat.top, cat.color);
      /* inner hex + mini scene */
      prism(hexCorners(isle.x,isle.z,1.45,Math.PI/6), y+0.07, y, mix(cat.top,"#ffffff",0.35), cat.color);
      var c=project(isle.x,y+0.07,isle.z), s=view.scale;
      /* tiny trees / blocks per island */
      for(var k=0;k<3;k++){
        var ox=(hash(idx*10+k)-0.5)*1.5, oz=(hash(idx*20+k)-0.5)*1.5;
        var tp=project(isle.x+ox,y+0.07,isle.z+oz);
        if(k===0){
          ctx.fillStyle=cat.color;
          ctx.fillRect(tp.sx-s*0.16,tp.sy-s*0.62,s*0.32,s*0.62);
          ctx.fillStyle=shade(cat.color,0.75);
          ctx.beginPath(); ctx.moveTo(tp.sx-s*0.24,tp.sy-s*0.62); ctx.lineTo(tp.sx,tp.sy-s*0.92); ctx.lineTo(tp.sx+s*0.24,tp.sy-s*0.62); ctx.closePath(); ctx.fill();
        }else{
          ctx.fillStyle="#2e6b45";
          ctx.beginPath(); ctx.moveTo(tp.sx,tp.sy-s*0.72); ctx.lineTo(tp.sx-s*0.2,tp.sy); ctx.lineTo(tp.sx+s*0.2,tp.sy); ctx.closePath(); ctx.fill();
        }
      }
      if(idx===selected){
        ctx.save();
        ctx.strokeStyle="rgba(255,215,106,0.95)"; ctx.lineWidth=3;
        ctx.setLineDash([8,7]); ctx.lineDashOffset = reduced?0:-t*26;
        ctx.beginPath();
        ctx.ellipse(c.sx,c.sy,2.25*s,2.25*s*view.tilt,0,0,Math.PI*2); ctx.stroke();
        ctx.restore();
      }
    }});
  });
  /* clouds (drawn last, in front) */
  drawables.sort(function(a,b){return a.depth-b.depth;});
  drawables.forEach(function(d){d.fn();});

  CLOUDS.forEach(function(cl){
    if(!reduced){ cl.x += cl.v*0.016; if(cl.x>26) cl.x=-26; }
    var p=project(cl.x,cl.y,cl.z), s=view.scale*cl.s;
    ctx.fillStyle="rgba(255,255,255,0.80)";
    [[0,0,1],[0.85,0.14,0.72],[-0.85,0.16,0.66],[0.35,-0.3,0.8]].forEach(function(b){
      ctx.beginPath();
      ctx.ellipse(p.sx+b[0]*s, p.sy+b[1]*s*0.6, s*b[2], s*b[2]*0.58, 0, 0, Math.PI*2);
      ctx.fill();
    });
    ctx.fillStyle="rgba(190,215,218,0.55)";
    ctx.beginPath(); ctx.ellipse(p.sx,p.sy+s*0.34,s*1.25,s*0.3,0,0,Math.PI*2); ctx.fill();
  });

  /* labels follow islands */
  ISLES.forEach(function(isle,idx){
    var el=labelEls[idx];
    var lx=Math.round(Math.max(86,Math.min(W-86,isle._lx)));
    var ly=Math.round(isle._ly-view.scale*1.15);
    var tf="translate("+lx+"px,"+ly+"px) translate(-50%,-100%)";
    if(el._tf!==tf){ el._tf=tf; el.style.transform=tf; }
    el.style.zIndex = 10+Math.round(isle._depth*10);
    el.style.opacity = (isle._sx<-60||isle._sx>W+60||isle._sy<-40||isle._sy>H+40)?"0":"1";
  });
  document.getElementById("needle").setAttribute("transform","rotate("+(-view.az*180/Math.PI)+" 20 20)");
  requestAnimationFrame(draw);
}

/* ================= labels + list ================= */
var labelsBox=document.getElementById("labels");
ISLES.forEach(function(isle,idx){
  var b=document.createElement("button");
  b.className="isle-label";
  b.innerHTML='<span class="num" style="background:'+CATS[isle.cat].color+'">'+isle.no+'</span>'+isle.name;
  b.setAttribute("aria-label", isle.name+"，"+isle.price+isle.unit);
  b.addEventListener("click", function(){ select(idx,true); });
  labelsBox.appendChild(b); labelEls.push(b);
});

var listBox=document.getElementById("list");
var itemEls=[];
function renderList(q){
  listBox.innerHTML=""; itemEls=[];
  var lastCat=null, shown=0;
  var order=["media","web","growth","pro","life"];
  var sorted=ISLES.map(function(isle,idx){return {isle:isle,idx:idx};})
    .sort(function(a,b){return order.indexOf(a.isle.cat)-order.indexOf(b.isle.cat) || a.idx-b.idx;});
  sorted.forEach(function(entry){
    var isle=entry.isle, idx=entry.idx;
    if(q && (isle.name+isle.sub+CATS[isle.cat].name).indexOf(q)===-1) return;
    shown++;
    if(isle.cat!==lastCat){
      lastCat=isle.cat;
      var gt=document.createElement("div"); gt.className="group-title";
      gt.innerHTML='<i style="background:'+CATS[isle.cat].color+'"></i>'+CATS[isle.cat].name;
      listBox.appendChild(gt);
    }
    var b=document.createElement("button");
    b.className="item"+(idx===selected?" active":"");
    b.innerHTML='<span class="no" style="color:'+(idx===selected?"#e8c87a":CATS[isle.cat].color)+'">'+isle.no+'</span>'+
      '<span class="tx"><b>'+isle.name+'</b><span>'+isle.sub+'</span></span>'+
      '<span class="pr">'+isle.price.replace("NT$ ","$")+'</span>';
    b.addEventListener("click", function(){ select(idx,true); });
    listBox.appendChild(b); itemEls[idx]=b;
  });
  if(!shown) listBox.innerHTML='<div class="empty">找不到這項服務，換個關鍵字試試。</div>';
}
renderList("");
document.getElementById("q").addEventListener("input", function(e){ renderList(e.target.value.trim()); });

/* ================= selection ================= */
var detail=document.getElementById("detail");
function select(idx, fly){
  selected=idx;
  var isle=ISLES[idx], cat=CATS[isle.cat];
  labelEls.forEach(function(el,i){ el.classList.toggle("active", i===idx); });
  renderList(document.getElementById("q").value.trim());
  document.getElementById("d-cat").textContent=cat.name+" ・ "+isle.no;
  document.getElementById("d-cat").style.color=cat.color;
  document.getElementById("d-name").textContent=isle.name;
  document.getElementById("d-desc").textContent=isle.desc;
  document.getElementById("d-price").innerHTML=isle.price+(isle.unit?' <small>'+isle.unit+'</small>':"");
  document.getElementById("d-link").href=isle.url;
  detail.classList.add("show");
  if(fly){
    /* rotate so the island comes to the front */
    var want=Math.atan2(isle.x,isle.z);
    var cur=target.az;
    while(want-cur>Math.PI) want-=Math.PI*2;
    while(want-cur<-Math.PI) want+=Math.PI*2;
    target.az=want;
    target.scale=Math.max(target.scale, Math.min(W,H)/22);
  }
  if(window.innerWidth<=820) setPanel(false);
}
document.getElementById("detail-close").addEventListener("click", function(){
  detail.classList.remove("show"); selected=-1;
  labelEls.forEach(function(el){el.classList.remove("active");});
  renderList(document.getElementById("q").value.trim());
});

/* ================= controls ================= */
var panel=document.getElementById("panel"), btnList=document.getElementById("btn-list");
function setPanel(open){
  panel.classList.toggle("open",open);
  if(btnList)btnList.classList.toggle("on",open);
}
if(btnList)btnList.addEventListener("click", function(){
  if(window.innerWidth>820){
    var hidden = panel.style.display==="none";
    panel.style.display = hidden?"":"none";
    btnList.classList.toggle("on",!hidden);
    setTimeout(fit,30);
  }else setPanel(!panel.classList.contains("open"));
});
document.getElementById("btn-home").addEventListener("click", function(){
  var want=HOME.az, cur=target.az;
  while(want-cur>Math.PI) want-=Math.PI*2;
  while(want-cur<-Math.PI) want+=Math.PI*2;
  target.az=want; target.tilt=HOME.tilt; target.scale=HOME.scale||target.scale;
});
document.getElementById("btn-zoomin").addEventListener("click", function(){ target.scale=Math.min(70,target.scale*1.25); });
document.getElementById("btn-zoomout").addEventListener("click", function(){ target.scale=Math.max(11,target.scale/1.25); });
var btnSpin=document.getElementById("btn-spin");
btnSpin.addEventListener("click", function(){ spinning=!spinning; btnSpin.classList.toggle("on",spinning); });

/* drag / pinch / wheel / tap */
var pointers=new Map(), dragDist=0, lastPinch=0, lastAngle=0;
canvas.addEventListener("pointerdown", function(e){
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  dragDist=0;
  if(pointers.size===2){
    var pts=[...pointers.values()];
    lastPinch=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);
    lastAngle=Math.atan2(pts[1].y-pts[0].y,pts[1].x-pts[0].x);
  }
});
canvas.addEventListener("pointermove", function(e){
  if(!pointers.has(e.pointerId)) return;
  var prev=pointers.get(e.pointerId);
  var dx=e.clientX-prev.x, dy=e.clientY-prev.y;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size===1){
    dragDist+=Math.abs(dx)+Math.abs(dy);
    target.az -= dx*0.006;
    target.tilt = Math.max(0.30, Math.min(0.78, target.tilt + dy*0.0022));
  }else if(pointers.size===2){
    var pts=[...pointers.values()];
    var d=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);
    var a=Math.atan2(pts[1].y-pts[0].y,pts[1].x-pts[0].x);
    if(lastPinch>0) target.scale=Math.max(11,Math.min(70,target.scale*d/lastPinch));
    var da=a-lastAngle;
    while(da>Math.PI) da-=Math.PI*2;
    while(da<-Math.PI) da+=Math.PI*2;
    target.az += da*0.7;
    lastPinch=d; lastAngle=a; dragDist=99;
  }
});
function endPointer(e){
  var wasTap = pointers.size===1 && dragDist<7;
  pointers.delete(e.pointerId);
  if(wasTap){
    var r=canvas.getBoundingClientRect();
    var mx=e.clientX-r.left, my=e.clientY-r.top, best=-1, bestD=1e9;
    ISLES.forEach(function(isle,idx){
      var d=Math.hypot(isle._sx-mx, isle._sy-my);
      if(d<bestD){bestD=d;best=idx;}
    });
    if(best>=0 && bestD<view.scale*2.1) select(best,false);
  }
}
canvas.addEventListener("pointerup", endPointer);
canvas.addEventListener("pointercancel", function(e){ pointers.delete(e.pointerId); });
stage.addEventListener("wheel", function(e){
  e.preventDefault();
  target.scale=Math.max(11,Math.min(70,target.scale*(e.deltaY<0?1.09:0.92)));
},{passive:false});
document.addEventListener("keydown", function(e){
  if(e.key==="ArrowLeft") target.az-=0.18;
  if(e.key==="ArrowRight") target.az+=0.18;
  if(e.key==="ArrowUp") target.scale=Math.min(70,target.scale*1.12);
  if(e.key==="ArrowDown") target.scale=Math.max(11,target.scale/1.12);
});

/* ================= onboarding ================= */
var STEPS=[
  {t:"每座小島，是一項服務", b:"10 座六角小島停靠在德全島周圍，顏色代表服務類別。拖曳可以轉動島嶼，滾輪或雙指可以縮放。"},
  {t:"點一座島，看細項與價格", b:"點小島或它頭上的標籤，就會跳出服務說明與價格；右邊清單也能搜尋，點了會自動飛到那座島。"},
  {t:"從新聞稿到官網，一次逛完", b:"新聞稿撰寫與刊登、形象網站、GEO 經營、企業資安……逛完這座島，就逛完德全的服務。"}
];
var step=0, veil=document.getElementById("veil");
function showStep(){
  document.getElementById("step-no").textContent="德全島導覽 / 0"+(step+1);
  document.getElementById("step-title").textContent=STEPS[step].t;
  document.getElementById("step-body").textContent=STEPS[step].b;
  document.querySelectorAll(".bars i").forEach(function(el,i){ el.classList.toggle("on",i<=step); });
  document.getElementById("btn-next").textContent = step===STEPS.length-1 ? "開始逛島 →" : "下一步 →";
}
showStep();
document.getElementById("btn-next").addEventListener("click", function(){
  if(step<STEPS.length-1){ step++; showStep(); }
  else veil.classList.add("hide");
});
document.getElementById("btn-skip").addEventListener("click", function(){ veil.classList.add("hide"); });

requestAnimationFrame(draw);
</script>
</body>
</html>
`;

export default function DequanIsland() {
  return (
    <section aria-label="德全島互動地圖" style={{ backgroundColor: "#5da3ad" }}>
      <iframe
        title="德全島"
        srcDoc={ISLAND_HTML}
        style={{ display: "block", width: "100%", height: "calc(100dvh - 76px)", minHeight: 600, border: 0 }}
      />
      <noscript>
        <p style={{ padding: 16 }}>
          <a href="/media-marketing-pricing/pressrelease-media">新聞稿刊登</a>・
          <a href="/website-pricing">網站架設</a>・
          <a href="/contact">聯絡我們</a>
        </p>
      </noscript>
    </section>
  );
}
