import { PUBLIC_PAGES } from '@/config/pages/public.config';
import CarsContent from '@/components/cars/cars-content';
import { getCarsList } from '@/server/cms-data';
import JsonLd from '@/components/seo/json-ld';
import { generateBreadcrumbsJsonLd } from '@/lib/schema-org';

const SHOW_DATA_CARS_LIMIT = 12;

export const metadata = {
  title: PUBLIC_PAGES.CARS.SEO_TITLE,
  description: PUBLIC_PAGES.CARS.SEO_DESCRIPTION,
  alternates: { canonical: '/cars' },
  openGraph: {
    type: 'website',
    locale: 'ru_RU',
    url: 'https://vagclub21.ru/cars',
    siteName: 'VAGClub21',
    title: PUBLIC_PAGES.CARS.SEO_TITLE,
    description: PUBLIC_PAGES.CARS.SEO_DESCRIPTION,
    images: [{ url: '/images/og-main.jpg', width: 1200, height: 630, alt: 'Клубные авто VAGClub21' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: PUBLIC_PAGES.CARS.SEO_TITLE,
    description: PUBLIC_PAGES.CARS.SEO_DESCRIPTION,
    images: ['/images/og-main.jpg'],
  },
};

export const dynamic = 'force-dynamic';

const Page = async ({ searchParams }) => {
  const params = await searchParams;
  const rawPage = Number(params?.page ?? 1);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const number = typeof params?.number === 'string' && params.number.trim() ? params.number.trim() : undefined;

  const initialCars = await getCarsList({
    page,
    limit: SHOW_DATA_CARS_LIMIT,
    number,
  }).catch(() => null);

  const breadcrumbs = [
    { name: 'Главная', url: '/' },
    { name: 'Клубные авто', url: '/cars' },
  ];

  return (
    <>
      <JsonLd data={generateBreadcrumbsJsonLd(breadcrumbs)} />
      <CarsContent initialCars={initialCars} initialPage={page} initialNumber={number || ''} />
    </>
  );
};

export default Page;
