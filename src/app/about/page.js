import {PUBLIC_PAGES} from "@/config/pages/public.config";
import AboutContent from "@/components/pages/about/about-content";
import JsonLd from "@/components/seo/json-ld";
import {generateBreadcrumbsJsonLd} from "@/lib/schema-org";
import {getCarsList, getPartners} from "@/server/cms-data";

export const metadata = {
  title: PUBLIC_PAGES.ABOUT.SEO_TITLE,
  description: PUBLIC_PAGES.ABOUT.SEO_DESCRIPTION,
  alternates: { canonical: '/about' },
  openGraph: {
    type: 'website',
    locale: 'ru_RU',
    url: 'https://vagclub21.ru/about',
    siteName: 'VAGClub21',
    title: PUBLIC_PAGES.ABOUT.SEO_TITLE,
    description: PUBLIC_PAGES.ABOUT.SEO_DESCRIPTION,
    images: [{ url: '/images/og-main.jpg', width: 1200, height: 630, alt: 'О клубе VAGClub21' }]
  },
  twitter: {
    card: 'summary_large_image',
    title: PUBLIC_PAGES.ABOUT.SEO_TITLE,
    description: PUBLIC_PAGES.ABOUT.SEO_DESCRIPTION,
    images: ['/images/og-main.jpg']
  }
};

const Page = async () => {
  const breadcrumbs = [
    { name: 'Главная', url: '/' },
    { name: 'О клубе', url: '/about' }
  ];

  const [carsRes, partnersRes] = await Promise.all([
    getCarsList().catch(() => null),
    getPartners({ page: 1, limit: 1 }).catch(() => null),
  ]);

  const rawCars = Array.isArray(carsRes?.data) ? carsRes.data : [];
  const stats = {
    carsTotal: typeof carsRes?.total === 'number' ? carsRes.total : rawCars.length,
    partnersTotal: typeof partnersRes?.totalCount === 'number' ? partnersRes.totalCount : 0,
  };

  return (
    <>
      <JsonLd data={generateBreadcrumbsJsonLd(breadcrumbs)} />
      <AboutContent breadcrumbs={breadcrumbs} stats={stats} />
    </>
  );
};

export default Page;
