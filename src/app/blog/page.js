import { PUBLIC_PAGES } from '@/config/pages/public.config';
import { generateBreadcrumbsJsonLd } from '@/lib/schema-org';
import JsonLd from '@/components/seo/json-ld';
import Blog from '@/components/pages/_blog';
import { getBlogCategories, getBlogPosts } from '@/server/cms-data';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: PUBLIC_PAGES.BLOG.SEO_TITLE,
  description: PUBLIC_PAGES.BLOG.SEO_DESCRIPTION,
  alternates: { canonical: '/blog' },
  openGraph: {
    type: 'website',
    locale: 'ru_RU',
    url: 'https://vagclub21.ru/blog',
    siteName: 'VAGClub21',
    title: PUBLIC_PAGES.BLOG.SEO_TITLE,
    description: PUBLIC_PAGES.BLOG.SEO_DESCRIPTION,
    images: [{ url: '/images/og-main.jpg', width: 1200, height: 630, alt: 'Блог VAGClub21' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: PUBLIC_PAGES.BLOG.SEO_TITLE,
    description: PUBLIC_PAGES.BLOG.SEO_DESCRIPTION,
    images: ['/images/og-main.jpg'],
  },
};

export default async function BlogPage({ searchParams }) {
  const params = await searchParams;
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

  return (
    <>
      <JsonLd
        data={generateBreadcrumbsJsonLd([
          { name: 'Главная', url: '/' },
          { name: 'Блог', url: '/blog' },
        ])}
      />
      <Blog
        initialCategories={categories}
        initialPosts={initialPosts}
        initialCategory={activeCategory}
      />
    </>
  );
}
