import { permanentRedirect } from 'next/navigation';
import { PUBLIC_PAGES } from '@/config/pages/public.config';
import { generateBreadcrumbsJsonLd } from '@/lib/schema-org';
import JsonLd from '@/components/seo/json-ld';
import Blog from '@/components/pages/_blog';
import { getBlogCategories, getBlogPosts } from '@/server/cms-data';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ searchParams }) {
  const params = await searchParams;
  const activeCategory = typeof params?.category === 'string' ? params.category.trim() : '';
  const rawPage = Number(params?.page ?? 1);
  const page = Number.isFinite(rawPage) && rawPage > 1 ? Math.floor(rawPage) : 1;
  const hasCategory = Boolean(activeCategory && activeCategory !== 'all');
  const isFilteredOrPaginated = hasCategory || page > 1;

  let title = PUBLIC_PAGES.BLOG.SEO_TITLE;
  let description = PUBLIC_PAGES.BLOG.SEO_DESCRIPTION;

  if (hasCategory) {
    let categoryLabel = activeCategory;
    try {
      const catData = await getBlogCategories();
      const matched = (catData?.categories ?? []).find(
        (c) => c?.slug === activeCategory || String(c?.id) === activeCategory,
      );
      if (matched?.title || matched?.name) {
        categoryLabel = matched.title || matched.name;
      }
    } catch {
      // ignore
    }
    title = `Блог автоклуба: раздел «${categoryLabel}»${page > 1 ? ` — страница ${page}` : ''}`;
    description = `Статьи и новости автоклуба VAGClub21 в категории «${categoryLabel}». Отчёты, советы и жизнь VAG-сообщества в Чебоксарах.`;
  } else if (page > 1) {
    title = `${PUBLIC_PAGES.BLOG.SEO_TITLE} — страница ${page}`;
    description = `Страница ${page} блога автоклуба VAGClub21: статьи, отчёты со сходок и новости VAG-сообщества Чебоксар.`;
  }

  return {
    title,
    description,
    alternates: { canonical: '/blog' },
    ...(isFilteredOrPaginated ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type: 'website',
      locale: 'ru_RU',
      url: 'https://vagclub21.ru/blog',
      siteName: 'VAGClub21',
      title,
      description,
      images: [{ url: '/images/og-main.jpg', width: 1200, height: 630, alt: 'Блог VAGClub21' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/images/og-main.jpg'],
    },
  };
}

export default async function BlogPage({ searchParams }) {
  const params = await searchParams;
  if (params?.category === 'all' || params?.page === '1') {
    permanentRedirect('/blog');
  }
  const activeCategory = typeof params?.category === 'string' ? params.category : 'all';

  let categories = [];
  let initialPosts = { docs: [], totalDocs: 0, totalPages: 1, page: 1, hasNextPage: false };

  try {
    const [catData, postsData] = await Promise.all([
      getBlogCategories(0),
      getBlogPosts({ category: activeCategory, page: 1, limit: 12 }, 0),
    ]);
    categories = catData?.categories || [];
    initialPosts = postsData || initialPosts;
  } catch {
    // Fallback to empty lists if CMS is temporarily unreachable
  }

  const breadcrumbs = [
    { name: 'Главная', url: '/' },
    { name: 'Блог', url: '/blog' },
  ];

  return (
    <>
      <JsonLd data={generateBreadcrumbsJsonLd(breadcrumbs)} />
      <Blog
        initialCategories={categories}
        initialPosts={initialPosts}
        initialCategory={activeCategory}
        breadcrumbs={breadcrumbs}
      />
    </>
  );
}
