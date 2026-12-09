import { notFound, permanentRedirect } from 'next/navigation';
import ProductList from '@/components/products/product-list';
import ProductDetail from '@/components/products/product-detail';
import { getProductsByType, getProduct, getProductsList } from '@/server/cms-data';
import { PUBLIC_PAGES } from '@/config/pages/public.config';
import JsonLd from '@/components/seo/json-ld';
import { generateProductJsonLd, generateBreadcrumbsJsonLd } from '@/lib/schema-org';
import { buildProductDescription, cleanMetaText } from '@/lib/seo-text';

const VALID_PRODUCT_CATEGORIES = new Set(Object.keys(PUBLIC_PAGES.PRODUCT_CATEGORIES));

export async function generateStaticParams() {
  const products = await getProductsList().catch(() => null);
  const docs = (products?.docs ?? []).filter((p) => p?.slug && p?.type && p?.active !== false);

  const types = [...new Set(docs.map((p) => p.type))].map((type) => ({ slug: [type] }));
  const items = docs.map((p) => ({ slug: [p.type, p.slug] }));

  return [...types, ...items];
}

export async function generateMetadata({ params }) {
  const { slug } = await params;

  if (slug && slug.length === 1) {
    const categoryKey = slug[0] === 'number-frames' ? 'frames' : slug[0];
    if (!VALID_PRODUCT_CATEGORIES.has(categoryKey)) {
      return {
        title: 'Раздел не найден',
        robots: { index: false, follow: false },
      };
    }

    const categoryConfig = PUBLIC_PAGES.PRODUCT_CATEGORIES[categoryKey];
    const title = categoryConfig.SEO_TITLE;
    const description = categoryConfig.SEO_DESCRIPTION;

    return {
      title,
      description,
      alternates: { canonical: `/products/${categoryKey}` },
      openGraph: {
        type: 'website',
        locale: 'ru_RU',
        url: `https://vagclub21.ru/products/${categoryKey}`,
        siteName: 'VAGClub21',
        title,
        description,
        images: [{ url: '/images/og-main.jpg', width: 1200, height: 630, alt: categoryConfig.TITLE }],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: ['/images/og-main.jpg'],
      },
    };
  }

  if (slug && slug.length === 2) {
    const product = await getProduct(slug[1]).catch(() => null);
    const productName = product?.name || product?.title;

    if (!productName) {
      return {
        title: 'Товар не найден',
        robots: { index: false, follow: false },
      };
    }

    const price = product?.pricing?.price || product?.price;
    const priceText = price ? ` за ${price}₽` : '';
    const customSeoTitle = cleanMetaText(product?.seo?.title);
    const title = customSeoTitle || `${productName} — клубная атрибутика в Чебоксарах${priceText}`;
    const hasBrandInTitle = /vag\s*club\s*21/i.test(title);
    const canonicalType = product?.type || slug[0];
    const categoryTitle = PUBLIC_PAGES.PRODUCT_CATEGORIES?.[canonicalType]?.TITLE || '';
    const description = buildProductDescription(product, productName, priceText, categoryTitle);
    const imageUrl =
      product?.mainImage?.url || product?.image?.url || 'https://vagclub21.ru/images/og-main.jpg';

    return {
      title: hasBrandInTitle ? { absolute: title } : title,
      description,
      alternates: { canonical: `/products/${canonicalType}/${slug[1]}` },
      openGraph: {
        type: 'website',
        locale: 'ru_RU',
        url: `https://vagclub21.ru/products/${canonicalType}/${slug[1]}`,
        siteName: 'VAGClub21',
        title,
        description,
        images: [{ url: imageUrl, width: 1200, height: 630, alt: productName }],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [imageUrl],
      },
    };
  }

  return {
    title: 'Страница не найдена',
    robots: { index: false, follow: false },
  };
}

const Page = async ({ params }) => {
  const { slug } = await params;

  if (slug && slug.length === 1) {
    if (slug[0] === 'number-frames') {
      permanentRedirect('/products/frames');
    }

    if (!VALID_PRODUCT_CATEGORIES.has(slug[0])) {
      notFound();
    }

    const initialData = await getProductsByType(slug[0]).catch(() => null);
    const categoryTitle = PUBLIC_PAGES.PRODUCT_CATEGORIES[slug[0]]?.TITLE || slug[0];
    const breadcrumbs = [
      { name: 'Главная', url: '/' },
      { name: 'Атрибутика', url: '/products' },
      { name: categoryTitle, url: `/products/${slug[0]}` },
    ];

    return (
      <>
        <JsonLd data={generateBreadcrumbsJsonLd(breadcrumbs)} />
        <ProductList type={slug[0]} initialData={initialData} breadcrumbs={breadcrumbs} />
      </>
    );
  }

  if (slug && slug.length === 2) {
    const initialData = await getProduct(slug[1]).catch(() => null);
    if (!initialData?.name && !initialData?.title) {
      notFound();
    }

    if (initialData?.type && initialData.type !== slug[0]) {
      permanentRedirect(`/products/${initialData.type}/${slug[1]}`);
    }

    const categoryTitle = PUBLIC_PAGES.PRODUCT_CATEGORIES?.[slug[0]]?.TITLE || slug[0];
    const breadcrumbs = [
      { name: 'Главная', url: '/' },
      { name: 'Атрибутика', url: '/products' },
      { name: categoryTitle, url: `/products/${slug[0]}` },
      { name: initialData.name || initialData.title, url: `/products/${slug[0]}/${slug[1]}` },
    ];

    return (
      <>
        <JsonLd data={generateProductJsonLd(initialData, slug[0], slug[1])} />
        <JsonLd data={generateBreadcrumbsJsonLd(breadcrumbs)} />
        <ProductDetail slug={slug[1]} initialData={initialData} breadcrumbs={breadcrumbs} />
      </>
    );
  }

  notFound();
};

export default Page;
