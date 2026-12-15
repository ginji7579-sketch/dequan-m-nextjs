export interface PortfolioItem {
  id: string;
  title: string;
  titleEn?: string;
  description: string;
  descriptionEn?: string;
  image: string;
  tags: string[];
  link: string;
}

export const portfolioItems: PortfolioItem[] = [
  {
    id: 'hongmen-shang-yishan',
    title: '洪門尚義山官方網站',
    titleEn: 'Hongmen Shang-Yishan Official Website',
    description: '中國洪門尚義山總會官方網站，深墨藍配香檳金的高端視覺，包含組織架構、入會須知、洪門文化、最新消息、活動花絮與新聞發佈等完整頁面，並串接線上入會與聯繫表單。',
    descriptionEn: 'The official website of Hongmen Shang-Yishan, with a deep ink-navy and champagne-gold design covering organization, membership, culture, news, events, and press pages, plus online membership and contact forms.',
    image: '/images/hongmen_shangyishan.svg',
    tags: ['形象網站', '社團官網'],
    link: 'https://ginji7579-sketch.github.io/hongmen-shang-yishan/',
  },
  {
    id: 'freezer-shop',
    title: 'Freezer Shop - 高端服飾形象網站',
    titleEn: 'Freezer Shop - Premium Fashion Website',
    description: '採用極簡主義設計的高端衣服購物網站。以黑白灰極簡風格打造，結合流暢的介面與 Next.js 技術，呈現代言品牌的前衛與純粹。',
    descriptionEn: 'A premium fashion e-commerce website with a minimalist black, white, and gray visual system built with Next.js.',
    image: '/images/freezer_shop_jimmy.jpg',
    tags: ['E-commerce', 'Next.js'],
    link: 'https://freezer-shop-five.vercel.app/',
  },
  {
    id: 'wafer-bi',
    title: '工程 BI 分析軟體',
    titleEn: 'Engineering BI Analytics Software',
    description: '專業的工程商業智慧分析平台，運用 K8S 與 Delta Lake 技術，實現大規模數據分析與可視化。',
    descriptionEn: 'A professional engineering business intelligence platform using K8S and Delta Lake for large-scale analytics and visualization.',
    image: '/images/wafer_bi_jimmy.jpg',
    tags: ['K8S', 'Delta Lake'],
    link: 'https://wafer.carrot-atelier.online/',
  },
  {
    id: 'carrot-games',
    title: 'Carrot Games - 遊戲平台作品',
    titleEn: 'Carrot Games - Game Platform',
    description: '一個充滿創意與互動的遊戲平台，展示多款趣味遊戲與流暢的使用體驗。',
    descriptionEn: 'A creative and interactive game platform showcasing fun games with smooth user experience.',
    image: '/images/carrot_games_cover.png',
    tags: ['Game', 'Web Game'],
    link: 'https://darkschneider1024.github.io/carrot-games/',
  },
  {
    id: 'fastorder',
    title: 'FastOrder - 智能點餐系統',
    titleEn: 'FastOrder - Smart Ordering System',
    description: '為餐廳與團購設計的現代化點餐平台，提供流暢的用戶體驗與強大的後台管理功能。支持多種支付方式與實時訂單追蹤。',
    descriptionEn: 'A modern ordering platform for restaurants and group buying, with a smooth user experience and powerful admin tools.',
    image: '/images/fastorder_jimmy.jpg',
    tags: ['Next.js', 'Ordering System'],
    link: 'https://fast-order-beige.vercel.app/',
  },
  {
    id: 'pickup',
    title: 'PickUp - 購物網站',
    titleEn: 'PickUp - E-commerce Website',
    description: '專為電子商務門市設計的系統。簡化流程，優化管理，並提供專業的數據分析報表。',
    descriptionEn: 'A system designed for e-commerce stores, simplifying workflows, improving management, and providing analytics reports.',
    image: '/images/pickup_jimmy.jpg',
    tags: ['E-commerce', 'Management'],
    link: 'https://pick-up-jade.vercel.app/',
  },
  {
    id: 'daily-mate',
    title: 'Daily Mate - 日常生活管理平台',
    titleEn: 'Daily Mate - Daily Life Management Platform',
    description: '一個聚焦日常生活管理與使用體驗優化的網站作品，強調清楚的資訊呈現與流暢的互動流程。',
    descriptionEn: 'A website project focused on daily life management and user experience, emphasizing clear information presentation and smooth interaction flow.',
    image: '/images/daily_mate_jimi.png',
    tags: ['Web App', 'UX Design'],
    link: 'https://daily-mate-flax.vercel.app/',
  },
];
