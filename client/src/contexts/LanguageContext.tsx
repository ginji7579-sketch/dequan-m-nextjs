import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { EN_DICTIONARY } from './enDictionary';

type Language = 'zh' | 'en';

interface LanguageContextType {
  lang: Language;
  toggleLanguage: () => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  zh: {
    'nav.home': '首頁',
    'nav.about': '關於我們',
    'nav.services': '美編設計',
    'nav.videoproduction': '影音製作',
    'nav.portfolio': '精選作品',
    'nav.groupbuy': '年菜專區',
    'nav.skincare': '保養團購',
    'nav.fortune': '算命專區',
    'nav.partner': '分潤後台',
    'groupbuy.empty': '目前沒有團購商品上架',
    'groupbuy.emptyDescription': '目前暫無團購商品，敬請期待後續上架資訊。',
    'nav.contact': '聯絡我們',
    'hero.title': '穩固基礎，細節致遠',
    'hero.desc': '我們在資訊破碎的時代中，不虛華、不妥協，讓每一個選擇都值得被信賴。',
    'services.title': '美編設計 Graphic Design',
    'services.desc': '德全有限公司提供專業的美編視覺設計服務。從名片設計、Logo設計到廣告文宣，打造專屬您的品牌美感與專業形象。',
    'cart.open': '開啟購物車',
    'cart.view': '查看目前購物車',
    'lang.label': 'EN',
    // About Section
    'about.title': '我們的核心價值',
    'about.value1.title': '極致專注',
    'about.value1.desc': '全心投入每一個環節，以近乎苛求的標準打磨細節，交付經得起時間檢驗的成果。',
    'about.value2.title': '跨界整合',
    'about.value2.desc': '跨域思考，整合資源，為你找到更好的解法。',
    'about.value3.title': '客戶至上',
    'about.value3.desc': '以客戶需求為中心，提供量身定制的解決方案。',
    'about.value4.title': '高效透明',
    'about.value4.desc': '流程透明，溝通高效，確保每個環節都符合客戶期望。',
    // Portfolio Section
    'portfolio.subtitle': 'Featured Works',
    'portfolio.title': '精選作品 Showcase',
    'portfolio.viewDetails': '查看詳情',
    'portfolio.viewProject': '查看作品',
    'portfolio.startProject': '開啟您的專案合作',
    // Contact Section
    'contact.subtitle': '聯絡我們',
    'contact.title': '與我們取得聯繫',
    'contact.desc': '有任何問題或需要更多信息？請填寫下方表單或直接聯絡我們。',
    'contact.hours': '營業時間',
    'contact.hours.24': '24小時',
    'contact.form.name': '姓名 *',
    'contact.form.namePlaceholder': '您的姓名',
    'contact.form.email': '郵箱 *',
    'contact.form.emailPlaceholder': '您的mail',
    'contact.form.phone': '電話',
    'contact.form.phonePlaceholder': '您的電話',
    'contact.form.subject': '主題 *',
    'contact.form.subjectPlaceholder': '消息主題',
    'contact.form.message': '消息 *',
    'contact.form.messagePlaceholder': '請輸入您的消息',
    'contact.form.submit': '發送消息',
    'contact.form.submitting': '發送中...',
    'contact.form.success': '感謝您的消息！我們將盡快回覆您。',
    'contact.label.phone': '電話',
    'contact.label.address': '地址',
    // Footer Section
    'footer.links': '快速連結',
    'footer.contact': '聯絡方式',
    'footer.copyright': '© 德全有限公司 (DEQUAN-M CO.LTD). 版權所有。',
    'footer.privacy': '隱私政策',
    'footer.terms': '服務條款',
    // Categories and Custom Pricing Pages
    'nav.websitepricing': '網站架設',
    'nav.enterprisesecurity': '企業資安',
    'nav.mediamarketing': '媒體行銷',
    'nav.admin': '管理後台',
    'website.branding': '形象網站',
    'website.island': '形象網站島',
    'website.shopping': '購物網站',
    'website.blog': '部落格網站',
    'website.onepage': '一頁式網站',
    'website.special': '特殊功能網站',
    'website.fixedshop': '定版式購物網站',
    'media.websiteSocialGeo': '網站社群經營+GEO',
    'media.brandplan': '品牌整體規劃',
    'media.launch': '產品上市規劃',
    'media.celebrity': '明星網紅合作',
    'media.reputation': '輿論口碑操作',
    'media.socialads': '社群行銷投放',
    'media.mediabuy': '媒體採購方案',
    'media.crowdfunding': '募資規劃操盤',
    'media.pressreleaseGroup': '新聞稿',
    'media.adspace': '廣告版面',
    'media.pressrelease': '新聞稿撰寫',
    'media.pressreleaseMedia': '新聞稿刊登',
    'media.interview': '人物專訪',
    'media.publicrelations': '公關媒體',
    'media.integratedmarketing': '整合行銷',
    'media.grantplan': '政府補助專案',
    'graphic.businesscard': '名片設計',
    'graphic.logodesign': 'Logo設計',
    'graphic.adcopy': '廣告文宣',
    'video.production': '影音製作',
    'pricing.backToHome': '返回首頁',
    'pricing.websiteTitle': '網站架設',
    'pricing.basicPrice': '基本報價',
    'pricing.websiteDesc': '依您的需求選擇最適合的網站方案，透明報價、專業開發、快速交件。',
    'pricing.marketingTitle': '媒體行銷',
    'pricing.marketingDesc': '品牌曝光、口碑操作、社群投放…全方位行銷服務，透明報價，彈性組合。',
    'security.eyebrow': '企業資安服務',
    'security.title': '讓資安成為企業穩健成長的基礎',
    'security.intro': '依據企業的營運情境與需求，協助盤點資安風險、整理防護優先順序，並規劃可逐步落實的改善方向。',
    'security.price.note': '企業資安服務專案費用',
    'security.addToCart': '加入購物車',
    'security.assessment.title': '資安風險盤點',
    'security.assessment.desc': '了解企業使用中的系統、資料與作業流程，辨識需要優先關注的風險。',
    'security.access.title': '帳號與權限管理',
    'security.access.desc': '檢視帳號使用與存取權限，協助建立符合工作需求的管理原則。',
    'security.readiness.title': '備份與應變規劃',
    'security.readiness.desc': '討論資料備份、事件通報與復原流程，提升面對突發狀況的準備度。',
    'security.approach.title': '從現況盤點到持續改善',
    'security.step1.title': '了解需求',
    'security.step1.desc': '先了解企業規模、營運流程與目前面臨的資安疑慮。',
    'security.step2.title': '整理優先順序',
    'security.step2.desc': '依照影響與可行性，整理適合優先處理的改善方向。',
    'security.step3.title': '討論執行方式',
    'security.step3.desc': '與您確認合適的合作範圍與後續執行安排。',
    'security.cta.title': '為企業規劃合適的資安方向',
    'security.cta.desc': '歡迎與我們聯繫，分享您的需求並討論合適的下一步。',
    'security.cta.button': '洽詢企業資安服務',
    'security.disclaimer': '實際服務內容將依企業環境與雙方確認的合作範圍而定；資安措施有助於降低風險，但無法保證完全消除所有威脅。',
    'pricing.services': '服務項目',
    'pricing.inquireNow': '立即諮詢',
    'pricing.addToCart': '加入購物車',
    'adspace.title': '廣告版面方案',
    'adspace.desc': '選擇最適合您的廣告位置，讓品牌曝光最大化',
    'adspace.backToMarketing': '返回媒體採購方案總覽',
    'adspace.homepage': '首頁廣告版面',
    'adspace.menu': '網站選單廣告版面',
    'adspace.classified': '分類廣告版面',
    'admin.revenue': '本月營收',
    'admin.pendingOrders': '待處理訂單',
    'admin.activeProducts': '上架商品',
    'admin.activeCoupons': '活動折價券',
    'admin.center': '後台管理中心',
    'admin.products': '商品管理',
    'admin.coupons': '折價券管理',
    'admin.orders': '訂單管理',
    'admin.settings': '管理員設定',
    'admin.backToFront': '返回前台',
    'admin.addProduct': '新增商品',
    'admin.addCoupon': '新增折價券',
    'admin.image': '圖片',
    'admin.name': '名稱',
    'admin.category': '分類',
    'admin.price': '價格',
    'admin.action': '操作',
    'admin.code': '代碼',
    'admin.type': '類型',
    'admin.value': '折扣值',
    'admin.minThreshold': '最低門檻',
    'admin.orderId': '訂單編號',
    'admin.time': '時間',
    'admin.recipient': '收件人',
    'admin.detail': '明細',
    'admin.total': '總金額',
    'admin.statusManage': '狀態管理',
    'admin.permissionDescTitle': '管理員權限說明',
    'admin.permissionDesc': '管理員可以操作後台所有功能，包含商品管理、折價券管理、訂單狀態管理。新增管理員後，該帳號登入即可直接使用後台功能。',
    'admin.addAdminEmail': '新增管理員 Email',
    'admin.addAdminBtn': '新增管理員',
    'admin.addedTime': '新增時間',
    'admin.you': '你',
    'admin.notRemovable': '不可移除',
    'admin.editProduct': '編輯商品',
    'admin.saveProduct': '儲存商品',
    'admin.newCoupon': '新增活動折價券',
    'admin.createCoupon': '建立折價券',
    'admin.desc': '探索日常物件中的美學價值。我們精選具有商業美感與生活溫度的器物，讓您的空間與生活更加精緻。',
    'admin.copyright': '© 2026 Carrot Studio. 版權所有',
    'admin.status.pending': '待處理',
    'admin.status.processing': '處理中',
    'admin.status.shipped': '已出貨',
    'admin.status.completed': '已完成',
    'admin.status.cancelled': '已取消',
    'admin.coupon.fixed': '固定金額',
    'admin.coupon.percent': '百分比',
    'admin.coupon.shipping': '免運費',
    'admin.experience': '後台體驗 (DEMO)',
    'admin.storeOverview': '商店總覽',
    'admin.couponCenter': '領券中心',
    'admin.aboutMiru': '關於卡洛特',
    'nav.account': '帳戶',
    'nav.logout': '登出帳號',
    'nav.login': '會員登入',
    'nav.register': '新用戶註冊',
    'admin.cart': '購物車',
    'admin.items': '項商品',
    'admin.description': '描述',
    'admin.coupon': '活動折價券',
    'admin.deleteProduct': '刪除商品',
    'admin.expiryDate': '失效日期',
  },
  en: {
    'nav.home': 'Home',
    'nav.about': 'About',
    'nav.services': 'Graphic Design',
    'nav.videoproduction': 'Video Production',
    'nav.portfolio': 'Portfolio',
    'nav.groupbuy': 'Group Buy',
    'nav.skincare': 'Skincare Group Buy',
    'nav.fortune': 'Fortune Telling',
    'nav.partner': 'Partner Dashboard',
    'groupbuy.empty': 'No group-buy products are currently available',
    'groupbuy.emptyDescription': 'There are no group-buy products at this time. Please check back later.',
    'nav.contact': 'Contact',
    'hero.title': 'Solid Foundation, Distant Details',
    'hero.desc': 'In an era of fragmented information, we are not flashy or compromising, making every choice worthy of trust.',
    'services.title': 'Graphic Design',
    'services.desc': 'DEQUAN-M provides professional graphic design services. From business card and logo design to advertising copy, creating your unique brand aesthetics and professional image.',
    'cart.open': 'Open Cart',
    'cart.view': 'View Cart',
    'lang.label': '中文',
    // About Section
    'about.title': 'Our Core Values',
    'about.value1.title': 'Ultimate Focus',
    'about.value1.desc': 'Fully committed to every detail, polishing with exacting standards to deliver results that stand the test of time.',
    'about.value2.title': 'Cross-Integration',
    'about.value2.desc': 'Thinking across domains and integrating resources to find better solutions for you.',
    'about.value3.title': 'Customer First',
    'about.value3.desc': 'Centering on customer needs to provide tailor-made solutions.',
    'about.value4.title': 'Efficiency & Transparency',
    'about.value4.desc': 'Transparent processes and efficient communication to ensure every step meets expectations.',
    // Portfolio Section
    'portfolio.subtitle': 'Featured Works',
    'portfolio.title': 'Portfolio Showcase',
    'portfolio.viewDetails': 'View Details',
    'portfolio.viewProject': 'View Project',
    'portfolio.startProject': 'Start Your Project',
    // Contact Section
    'contact.subtitle': 'Contact Us',
    'contact.title': 'Get In Touch',
    'contact.desc': 'Have any questions or need more information? Fill out the form below or contact us directly.',
    'contact.hours': 'Business Hours',
    'contact.hours.24': '24 Hours',
    'contact.form.name': 'Name *',
    'contact.form.namePlaceholder': 'Your Name',
    'contact.form.email': 'Email *',
    'contact.form.emailPlaceholder': 'Your Email',
    'contact.form.phone': 'Phone',
    'contact.form.phonePlaceholder': 'Your Phone',
    'contact.form.subject': 'Subject *',
    'contact.form.subjectPlaceholder': 'Message Subject',
    'contact.form.message': 'Message *',
    'contact.form.messagePlaceholder': 'Enter your message',
    'contact.form.submit': 'Send Message',
    'contact.form.submitting': 'Sending...',
    'contact.form.success': 'Thank you for your message! We will get back to you soon.',
    'contact.label.phone': 'Phone',
    'contact.label.address': 'Address',
    // Footer Section
    'footer.links': 'Quick Links',
    'footer.contact': 'Contact Us',
    'footer.copyright': '© DEQUAN-M CO.LTD. All rights reserved.',
    'footer.privacy': 'Privacy Policy',
    'footer.terms': 'Terms of Service',
    // Categories and Custom Pricing Pages
    'nav.websitepricing': 'Website Setup',
    'nav.enterprisesecurity': 'Enterprise Cybersecurity',
    'nav.mediamarketing': 'Precision Media Marketing',
    'nav.admin': 'Admin Panel',
    'website.branding': 'Branding Website',
    'website.island': 'Branding Website Island',
    'website.shopping': 'E-commerce Website',
    'website.blog': 'Blog Website',
    'website.onepage': 'One-page Website',
    'website.special': 'Custom Feature Website',
    'website.fixedshop': 'Fixed-template E-commerce',
    'media.websiteSocialGeo': 'Website Social Media Management + GEO',
    'media.brandplan': 'Brand Strategy Planning',
    'media.launch': 'Product Launch Strategy',
    'media.celebrity': 'Influencer & Celebrity',
    'media.reputation': 'Public Opinion & PR',
    'media.socialads': 'Social Media Advertising',
    'media.mediabuy': 'Media Buying Solutions',
    'media.crowdfunding': 'Crowdfunding Strategy',
    'media.pressreleaseGroup': 'Press Releases',
    'media.adspace': 'Ad Space',
    'media.pressrelease': 'Press Release',
    'media.pressreleaseMedia': 'Press Release Publication',
    'media.interview': 'Interview',
    'media.publicrelations': 'Public Relations',
    'media.integratedmarketing': 'Integrated Marketing',
    'media.grantplan': 'Government Grant Plan',
    'graphic.businesscard': 'Business Card Design',
    'graphic.logodesign': 'Logo Design',
    'graphic.adcopy': 'Ad Copywriting',
    'pricing.backToHome': 'Back to Home',
    'pricing.websiteTitle': 'Website Setup',
    'pricing.basicPrice': 'Basic Pricing',
    'pricing.websiteDesc': 'Choose the most suitable website solution based on your needs. Transparent pricing, professional development, fast delivery.',
    'pricing.marketingTitle': 'Precision Media Marketing',
    'pricing.marketingDesc': 'Brand exposure, word-of-mouth operation, social media ads... comprehensive marketing services with transparent pricing and flexible packages.',
    'security.eyebrow': 'Enterprise Cybersecurity',
    'security.title': 'Build a stronger foundation for secure business growth',
    'security.intro': 'We help businesses review cybersecurity risks, prioritize safeguards, and plan practical improvements based on their operations and needs.',
    'security.price.note': 'Enterprise cybersecurity service package',
    'security.addToCart': 'Add to Cart',
    'security.assessment.title': 'Cybersecurity Risk Review',
    'security.assessment.desc': 'Review business systems, data, and workflows to identify risks that may need attention first.',
    'security.access.title': 'Account and Access Management',
    'security.access.desc': 'Review account usage and access permissions, and help establish controls aligned with work requirements.',
    'security.readiness.title': 'Backup and Incident Readiness',
    'security.readiness.desc': 'Discuss data backups, incident reporting, and recovery processes to improve preparedness.',
    'security.approach.title': 'From Current-State Review to Ongoing Improvement',
    'security.step1.title': 'Understand Your Needs',
    'security.step1.desc': 'Learn about your organization, operations, and current cybersecurity concerns.',
    'security.step2.title': 'Prioritize Improvements',
    'security.step2.desc': 'Identify improvement areas based on their potential impact and feasibility.',
    'security.step3.title': 'Plan the Next Steps',
    'security.step3.desc': 'Confirm a suitable scope of work and discuss how to proceed.',
    'security.cta.title': 'Find the right cybersecurity direction for your business',
    'security.cta.desc': 'Get in touch to share your needs and discuss practical next steps.',
    'security.cta.button': 'Ask About Cybersecurity Services',
    'security.disclaimer': 'Specific services depend on your environment and the scope agreed by both parties. Security measures can help reduce risk, but cannot guarantee that all threats will be eliminated.',
    'pricing.services': 'Services',
    'pricing.inquireNow': 'Inquire Now',
    'pricing.addToCart': 'Add to Cart',
    'adspace.title': 'Ad Space Solutions',
    'adspace.desc': 'Choose the most suitable ad placement to maximize brand exposure',
    'adspace.backToMarketing': 'Back to Media Buying Overview',
    'adspace.homepage': 'Homepage Ad Space',
    'adspace.menu': 'Menu Ad Space',
    'adspace.classified': 'Classified Ad Space',
    'admin.revenue': 'Monthly Revenue',
    'admin.pendingOrders': 'Pending Orders',
    'admin.activeProducts': 'Active Products',
    'admin.activeCoupons': 'Active Coupons',
    'admin.center': 'Admin Control Center',
    'admin.products': 'Product Management',
    'admin.coupons': 'Coupon Management',
    'admin.orders': 'Order Management',
    'admin.settings': 'Admin Settings',
    'admin.backToFront': 'Back to Front',
    'admin.addProduct': 'Add Product',
    'admin.addCoupon': 'Add Coupon',
    'admin.image': 'Image',
    'admin.name': 'Name',
    'admin.category': 'Category',
    'admin.price': 'Price',
    'admin.action': 'Action',
    'admin.code': 'Code',
    'admin.type': 'Type',
    'admin.value': 'Discount Value',
    'admin.minThreshold': 'Min Threshold',
    'admin.orderId': 'Order ID',
    'admin.time': 'Time',
    'admin.recipient': 'Recipient',
    'admin.detail': 'Detail',
    'admin.total': 'Total Amount',
    'admin.statusManage': 'Status Management',
    'admin.permissionDescTitle': 'Admin Permissions Guidelines',
    'admin.permissionDesc': 'Admins can perform all administrative tasks, including product management, coupon management, and order status updates. Newly added admins can access the control panel immediately after logging in.',
    'admin.addAdminEmail': 'Add Admin Email',
    'admin.addAdminBtn': 'Add Admin',
    'admin.addedTime': 'Date Added',
    'admin.you': 'You',
    'admin.notRemovable': 'Cannot Remove',
    'admin.editProduct': 'Edit Product',
    'admin.saveProduct': 'Save Product',
    'admin.newCoupon': 'New Promo Coupon',
    'admin.createCoupon': 'Create Coupon',
    'admin.desc': 'Explore the aesthetic value of everyday objects. We curate items with commercial aesthetics and life warmth to make your space and life more exquisite.',
    'admin.copyright': '© 2026 Carrot Studio. All rights reserved.',
    'admin.status.pending': 'Pending',
    'admin.status.processing': 'Processing',
    'admin.status.shipped': 'Shipped',
    'admin.status.completed': 'Completed',
    'admin.status.cancelled': 'Cancelled',
    'admin.coupon.fixed': 'Fixed Amount',
    'admin.coupon.percent': 'Percentage',
    'admin.coupon.shipping': 'Free Shipping',
    'admin.experience': 'Admin Demo',
    'admin.storeOverview': 'Store Overview',
    'admin.couponCenter': 'Coupon Center',
    'admin.aboutMiru': 'About Miru',
    'nav.account': 'Account',
    'nav.logout': 'Log Out',
    'nav.login': 'Member Login',
    'nav.register': 'Register',
    'admin.cart': 'Cart',
    'admin.items': 'items',
    'admin.description': 'Description',
    'admin.coupon': 'Coupon',
    'admin.deleteProduct': 'Delete Product',
    'admin.expiryDate': 'Expiry Date',
  }
};


// 全站即時翻譯：頁面內容多為寫死中文，切換英文時翻譯 DOM 文字，
// 切回中文還原原文。涵蓋後續換頁與動態內容（MutationObserver）。
const dictKeys = Object.keys(EN_DICTIONARY).sort((a, b) => b.length - a.length);
const originalText = new WeakMap<Text, string>();
const originalAttrs = new WeakMap<Element, Record<string, string>>();
const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
let applying = false;

function translateString(input: string): string {
  const trimmed = input.trim();
  if (!trimmed || !/[\u4e00-\u9fff]/.test(trimmed)) return input;
  if (EN_DICTIONARY[trimmed]) return input.replace(trimmed, EN_DICTIONARY[trimmed]);
  let out = input;
  for (const key of dictKeys) {
    if (key.length >= 2 && out.includes(key)) out = out.split(key).join(EN_DICTIONARY[key]);
  }
  return out;
}

function translateNode(root: Node) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  while (walker.nextNode()) texts.push(walker.currentNode as Text);
  for (const node of texts) {
    const parent = node.parentElement;
    if (!parent || ['SCRIPT', 'STYLE', 'TEXTAREA'].includes(parent.tagName)) continue;
    if (!originalText.has(node)) originalText.set(node, node.nodeValue || '');
    const translated = translateString(originalText.get(node) || '');
    if (node.nodeValue !== translated) node.nodeValue = translated;
  }
  const els: Element[] = root instanceof Element ? [root, ...root.querySelectorAll('*')] : [...document.querySelectorAll('*')];
  for (const el of els) {
    for (const attr of ATTRS) {
      const val = el.getAttribute(attr);
      if (!val || !/[\u4e00-\u9fff]/.test(val)) continue;
      const rec = originalAttrs.get(el) || {};
      if (!(attr in rec)) { rec[attr] = val; originalAttrs.set(el, rec); }
      const translated = translateString(rec[attr]);
      if (val !== translated) el.setAttribute(attr, translated);
    }
  }
}

function restoreAll() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    const orig = originalText.get(node);
    if (orig !== undefined && node.nodeValue !== orig) node.nodeValue = orig;
  }
  document.querySelectorAll('*').forEach((el) => {
    const rec = originalAttrs.get(el);
    if (rec) for (const attr of Object.keys(rec)) el.setAttribute(attr, rec[attr]);
  });
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Language>(() => {
    try { return localStorage.getItem('dequan-lang') === 'en' ? 'en' : 'zh'; } catch { return 'zh'; }
  });

  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-TW';
    try { localStorage.setItem('dequan-lang', lang); } catch {}
  }, [lang]);


  useEffect(() => {
    if (lang === 'zh') { applying = true; restoreAll(); applying = false; return; }
    const run = () => { applying = true; translateNode(document.body); applying = false; };
    run();
    const timer = window.setTimeout(run, 300);
    const observer = new MutationObserver(() => { if (!applying) run(); });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    return () => { window.clearTimeout(timer); observer.disconnect(); };
  }, [lang]);

  const toggleLanguage = useCallback(() => {
    setLang((prev) => (prev === 'zh' ? 'en' : 'zh'));
  }, []);

  const t = useCallback((key: string) => {
    return translations[lang][key] || translations.zh[key] || key;
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, toggleLanguage, t }}>
      <React.Fragment key={lang}>{children}</React.Fragment>
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
