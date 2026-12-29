import { FileText, Gift, Globe, IdCard, Palette, Megaphone, MoonStar, Newspaper, ShieldCheck, Video } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { serviceCatalog, type ServiceCatalogItem } from '@shared/services';
import { pressReleaseMediaServices } from '@shared/pressReleaseMedia';

export type ServiceItem = ServiceCatalogItem & {
  icon: LucideIcon;
  image?: string;
  isNew?: boolean;
};

const websiteServiceIds = [
  'website-branding',
  'website-island',
  'website-shopping',
  'website-blog',
  'website-onepage',
  'website-special',
  'website-fixedshop',
] as const;

const websiteSocialGeoServiceIds = [
  'media-geo-maintenance-basic',
  'media-geo-maintenance-advanced',
  'media-geo-setup-basic',
  'media-geo-setup-advanced',
  'geo-package-a',
  'geo-package-a-2yr',
  'geo-package-b',
  'geo-package-b-2yr',
  'geo-single-tech-seo',
  'geo-single-keyword',
  'geo-single-faq',
  'geo-single-seo-article',
  'geo-single-backlink-basic',
  'geo-single-backlink-advanced',
  'geo-single-media-news',
  'geo-single-media-interview',
  'geo-single-reputation',
  'geo-single-influencer',
] as const;

export const services: ServiceItem[] = [
  ...websiteServiceIds.map((id) => ({
    ...serviceCatalog.find((service) => service.id === id)!,
    icon: Globe,
  })),
  ...websiteSocialGeoServiceIds.map((id) => ({
    ...serviceCatalog.find((service) => service.id === id)!,
    icon: Globe,
  })),
  {
    ...serviceCatalog.find((service) => service.id === 'enterprise-security')!,
    icon: ShieldCheck,
  },
  {
    ...serviceCatalog.find((s) => s.id === 'video-production')!,
    icon: Video,
    image: '/images/service_cloud_library.png',
  },
  {
    ...serviceCatalog.find((s) => s.id === 'business-card')!,
    icon: IdCard,
    image: '/images/service_bloom_sky.png',
  },
  {
    ...serviceCatalog.find((s) => s.id === 'logo-design')!,
    icon: Palette,
    image: '/images/service_writing_room.png',
  },
  {
    ...serviceCatalog.find((s) => s.id === 'ad-copy')!,
    icon: Megaphone,
    image: '/images/service_cloud_library.png',
  },
  {
    ...serviceCatalog.find((s) => s.id === 'press-release')!,
    icon: Newspaper,
  },
  {
    ...serviceCatalog.find((service) => service.id === 'fortune-telling')!,
    icon: MoonStar,
  },
  {
    ...serviceCatalog.find((service) => service.id === 'group-buy-fuyang')!,
    icon: Gift,
  },
  {
    ...serviceCatalog.find((service) => service.id === 'group-buy-yangju')!,
    icon: Gift,
  },
  ...serviceCatalog.filter((service) => service.id.startsWith('skincare-')).map((service) => ({
    ...service,
    icon: Gift,
  })),
  ...pressReleaseMediaServices.map((service) => ({
    ...service,
    icon: FileText,
  })),
];
