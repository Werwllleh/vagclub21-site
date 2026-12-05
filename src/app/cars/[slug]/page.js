import { notFound, permanentRedirect } from 'next/navigation';
import CarDetail from '@/components/cars/car-detail';
import { getCarInfo as getCarInfoCached, getCarsList } from '@/server/cms-data';
import JsonLd from '@/components/seo/json-ld';
import {
  formatCarBrand,
  generateCarJsonLd,
  generateBreadcrumbsJsonLd,
} from '@/lib/schema-org';

const getCarInfo = async (slug) => {
  const parts = String(slug || '').split('_');
  const carId = parts.length >= 2 ? decodeURIComponent(parts[parts.length - 1]) : '';

  if (!carId || !/^\d+$/.test(carId)) {
    return { data: null };
  }

  const data = await getCarInfoCached(carId).catch(() => null);
  return { data };
};

const buildCanonicalCarSlug = (car) => {
  const brandLetter = car.brand?.substring(0, 1) ?? '';
  const modelLetter = car.model?.substring(0, 1) ?? '';
  return `${brandLetter}${modelLetter}_${car.id}`;
};

export const revalidate = 600;

export async function generateStaticParams() {
  const cars = await getCarsList().catch(() => null);

  return (cars?.data ?? [])
    .filter((car) => car?.id)
    .map((car) => ({ slug: buildCanonicalCarSlug(car) }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;

  const { data } = await getCarInfo(slug);
  if (!data?.id || !data?.brand || !data?.model) {
    return {
      title: 'Автомобиль не найден',
      robots: { index: false, follow: false },
    };
  }

  const canonicalSlug = buildCanonicalCarSlug(data);
  const brandFormatted = formatCarBrand(data.brand);
  const carTitle = `${brandFormatted} ${data.model}${data.year ? ` (${data.year})` : ''}${data.number ? ` ${data.number}` : ''}`.trim();
  const pageTitle = `${carTitle} — участник автоклуба в Чебоксарах`;
  const pageDescription = data.note
    ? `${carTitle}: ${data.note.slice(0, 110)}... Участник автоклуба VAGClub21 в г. Чебоксары.`
    : `Автомобиль ${carTitle} участника автоклуба VAGClub21 в г. Чебоксары. Фотографии, технические характеристики и доработки.`;

  const serverUrl = process.env.NEXT_PUBLIC_URL_SERVER || 'https://vagclub21.ru';
  const ogImages = (data.carsImages ?? [])
    .map((img) => ({
      url: img.source?.startsWith('http')
        ? img.source
        : `${serverUrl}/api/image/${img.source}`,
      width: 1200,
      height: 800,
      alt: `${brandFormatted} ${data.model}${data.number ? ` ${data.number}` : ''}`,
    }))
    .filter((img) => Boolean(img.url));

  const mainImage = ogImages[0]?.url || 'https://vagclub21.ru/images/og-main.jpg';

  return {
    title: pageTitle,
    description: pageDescription,
    alternates: { canonical: `/cars/${canonicalSlug}` },
    openGraph: {
      type: 'article',
      locale: 'ru_RU',
      url: `https://vagclub21.ru/cars/${canonicalSlug}`,
      siteName: 'VAGClub21',
      title: pageTitle,
      description: pageDescription,
      images: ogImages.length > 0 ? ogImages : [{ url: mainImage, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description: pageDescription,
      images: [mainImage],
    },
  };
}

const Page = async ({ params }) => {
  const { slug } = await params;

  const { data } = await getCarInfo(slug);
  if (!data?.id || !data?.brand || !data?.model) {
    notFound();
  }

  const canonicalSlug = buildCanonicalCarSlug(data);
  if (slug !== canonicalSlug) {
    permanentRedirect(`/cars/${canonicalSlug}`);
  }

  const brandFormatted = formatCarBrand(data.brand);
  const breadcrumbs = [
    { name: 'Главная', url: '/' },
    { name: 'Клубные авто', url: '/cars' },
    {
      name: `${brandFormatted} ${data.model}${data.year ? ` (${data.year})` : ''}`.trim(),
      url: `/cars/${canonicalSlug}`,
    },
  ];

  return (
    <>
      <JsonLd data={generateCarJsonLd(data, canonicalSlug)} />
      <JsonLd data={generateBreadcrumbsJsonLd(breadcrumbs)} />
      <CarDetail carData={data} />
    </>
  );
};

export default Page;
