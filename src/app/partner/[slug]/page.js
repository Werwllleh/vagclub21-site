import { notFound } from 'next/navigation';
import PartnerDetail from '@/components/partners/partner-detail';
import { getPartnerInfo as getPartnerInfoCached } from '@/server/cms-data';
import JsonLd from '@/components/seo/json-ld';
import { generatePartnerJsonLd, generateBreadcrumbsJsonLd } from '@/lib/schema-org';
import { buildPartnerDescription, cleanMetaText } from '@/lib/seo-text';

const getPartnerInfo = async (slug) => {
  const data = await getPartnerInfoCached(slug).catch(() => null);
  return { data };
};

export async function generateStaticParams() {
  const partners = await import('@/server/cms-data')
    .then((m) => m.getPartners({ page: 1, limit: 200 }))
    .catch(() => null);

  return (partners?.partners ?? []).filter((p) => p?.slug).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;

  if (!slug) {
    return {
      title: 'Партнёр не найден',
      robots: { index: false, follow: false },
    };
  }

  const { data } = await getPartnerInfo(slug);
  if (!data?.title) {
    return {
      title: 'Партнёр не найден',
      robots: { index: false, follow: false },
    };
  }

  const discountText = data.discount ? ` (скидка до ${data.discount}%)` : '';
  const customSeoTitle = cleanMetaText(data.seo?.title);
  const title = customSeoTitle || `${data.title}${discountText} — партнёр автоклуба в Чебоксарах`;
  const hasBrandInTitle = /vag\s*club\s*21/i.test(title);
  const description = buildPartnerDescription(data);
  const imageUrl = data.logo?.url || data.gallery?.[0]?.url || 'https://vagclub21.ru/images/og-main.jpg';

  return {
    title: hasBrandInTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: `/partner/${slug}` },
    openGraph: {
      type: 'website',
      locale: 'ru_RU',
      url: `https://vagclub21.ru/partner/${slug}`,
      siteName: 'VAGClub21',
      title,
      description,
      images: [{ url: imageUrl, width: 1200, height: 630, alt: data.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
  };
}

const Page = async ({ params }) => {
  const { slug } = await params;
  if (!slug) notFound();

  const { data } = await getPartnerInfo(slug);
  if (!data?.title) notFound();

  const breadcrumbs = [
    { name: 'Главная', url: '/' },
    { name: 'Партнёры', url: '/partners' },
    { name: data.title, url: `/partner/${slug}` },
  ];

  return (
    <>
      <JsonLd data={generatePartnerJsonLd(data, slug)} />
      <JsonLd data={generateBreadcrumbsJsonLd(breadcrumbs)} />
      <PartnerDetail partnerData={data} breadcrumbs={breadcrumbs} />
    </>
  );
};

export default Page;
