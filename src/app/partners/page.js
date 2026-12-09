import {permanentRedirect} from "next/navigation";
import {PUBLIC_PAGES} from "@/config/pages/public.config";
import PartnersContent from "@/components/partners/partners-content";
import {getPartners, getPartnerCategories} from "@/server/cms-data";
import JsonLd from "@/components/seo/json-ld";
import {generateBreadcrumbsJsonLd} from "@/lib/schema-org";

const SHOW_DATA_PARTNERS_LIMIT = 10;

export async function generateMetadata({searchParams}) {
  const params = await searchParams;
  const rawPage = Number(params?.page ?? 1);
  const page = Number.isFinite(rawPage) && rawPage > 1 ? Math.floor(rawPage) : 1;
  const hasCategories = Boolean(params?.categories);
  const isFilteredOrPaginated = page > 1 || hasCategories;

  let title = PUBLIC_PAGES.PARTNERS.SEO_TITLE;
  let description = PUBLIC_PAGES.PARTNERS.SEO_DESCRIPTION;

  if (hasCategories) {
    title = `Партнёры по выбранным категориям в Чебоксарах${page > 1 ? ` — страница ${page}` : ''}`;
    description = `Отфильтрованный список автосервисов, детейлинг-центров и магазинов-партнёров VAGClub21 в Чебоксарах с клубными скидками.`;
  } else if (page > 1) {
    title = `${PUBLIC_PAGES.PARTNERS.SEO_TITLE} — страница ${page}`;
    description = `Страница ${page} каталога проверенных партнёров VAGClub21 в Чебоксарах: автосервисы, детейлинг, запчасти, адреса и скидки для одноклубников.`;
  }

  return {
    title,
    description,
    alternates: { canonical: '/partners' },
    ...(isFilteredOrPaginated ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type: 'website',
      locale: 'ru_RU',
      url: 'https://vagclub21.ru/partners',
      siteName: 'VAGClub21',
      title,
      description,
      images: [{ url: '/images/og-main.jpg', width: 1200, height: 630, alt: 'Партнеры VAGClub21' }]
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/images/og-main.jpg']
    }
  };
}

// Страница динамическая (пагинация через searchParams), но данные берутся
// из fetch-кеша (revalidate 10 мин) — SSR быстрый.
// ВАЖНО: без Suspense-обёртки — React Fizz в проде заменяет большие поддеревья
// фолбэком, и в HTML попадает только лоадер (см. коммит этой правки)
const Page = async ({searchParams}) => {
  const params = await searchParams;
  if (params?.page === '1' && !params?.categories) {
    permanentRedirect('/partners');
  }

  const rawPage = Number(params?.page ?? 1);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;

  const [partners, categories] = await Promise.all([
    getPartners({page, limit: SHOW_DATA_PARTNERS_LIMIT}).catch(() => null),
    getPartnerCategories().catch(() => null),
  ]);

  const breadcrumbs = [
    { name: 'Главная', url: '/' },
    { name: 'Партнеры', url: '/partners' }
  ];

  return (
    <>
      <JsonLd data={generateBreadcrumbsJsonLd(breadcrumbs)} />
      <PartnersContent
        initialPartners={partners}
        initialPage={page}
        initialCategories={categories}
        breadcrumbs={breadcrumbs}
      />
    </>
  );
};

export default Page;
