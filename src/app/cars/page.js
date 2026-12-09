import { permanentRedirect } from 'next/navigation';
import { PUBLIC_PAGES } from '@/config/pages/public.config';
import CarsContent from '@/components/cars/cars-content';
import { getCarsList } from '@/server/cms-data';
import JsonLd from '@/components/seo/json-ld';
import { generateBreadcrumbsJsonLd } from '@/lib/schema-org';

const SHOW_DATA_CARS_LIMIT = 12;

export async function generateMetadata({ searchParams }) {
  const params = await searchParams;
  const rawPage = Number(params?.page ?? 1);
  const page = Number.isFinite(rawPage) && rawPage > 1 ? Math.floor(rawPage) : 1;
  const number = typeof params?.number === 'string' && params.number.trim() ? params.number.trim() : '';

  let title = PUBLIC_PAGES.CARS.SEO_TITLE;
  let description = PUBLIC_PAGES.CARS.SEO_DESCRIPTION;
  const isFilteredOrPaginated = page > 1 || Boolean(number);

  if (number) {
    title = `Поиск клубных авто «${number}» — каталог участников в Чебоксарах`;
    description = `Результаты поиска клубных автомобилей VAGClub21 по запросу «${number}» в Чебоксарах. Фотографии и характеристики машин одноклубников.`;
  } else if (page > 1) {
    title = `${PUBLIC_PAGES.CARS.SEO_TITLE} — страница ${page}`;
    description = `Страница ${page} каталога клубных автомобилей VAGClub21 в Чебоксарах: Volkswagen, Audi, Škoda, SEAT. Фотографии, характеристики и доработки участников.`;
  }

  return {
    title,
    description,
    alternates: { canonical: '/cars' },
    ...(isFilteredOrPaginated ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type: 'website',
      locale: 'ru_RU',
      url: 'https://vagclub21.ru/cars',
      siteName: 'VAGClub21',
      title,
      description,
      images: [{ url: '/images/og-main.jpg', width: 1200, height: 630, alt: 'Клубные авто VAGClub21' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/images/og-main.jpg'],
    },
  };
}

export const dynamic = 'force-dynamic';

const Page = async ({ searchParams }) => {
  const params = await searchParams;
  const number = typeof params?.number === 'string' && params.number.trim() ? params.number.trim() : undefined;

  if (params?.page === '1' && !number) {
    permanentRedirect('/cars');
  }

  const rawPage = Number(params?.page ?? 1);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;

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
      <CarsContent initialCars={initialCars} initialPage={page} initialNumber={number || ''} breadcrumbs={breadcrumbs} />
    </>
  );
};

export default Page;
