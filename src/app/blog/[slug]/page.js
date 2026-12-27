import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { generateArticleJsonLd, generateBreadcrumbsJsonLd } from '@/lib/schema-org';
import JsonLd from '@/components/seo/json-ld';
import BlogDetail from '@/components/blog/blog-detail';
import { getBlogPostBySlug, getBlogPostForPreview } from '@/server/cms-data';
import { getNewTokensByRefresh } from '@/server-actions/utils/get-new-tokens-by-refresh';
import { cleanMetaText, extractLexicalPlainText, truncateMetaText } from '@/lib/seo-text';

export const dynamic = 'force-dynamic';

async function loadPost(slug, preview) {
  if (preview) {
    const cookieStore = await cookies();
    let accessToken = cookieStore.get('accessToken')?.value;
    const refreshToken = cookieStore.get('refreshToken')?.value;

    let previewDoc = accessToken ? await getBlogPostForPreview(slug, accessToken) : null;
    if (!previewDoc && refreshToken) {
      const refreshed = await getNewTokensByRefresh(refreshToken).catch(() => null);
      if (refreshed?.accessToken) {
        accessToken = refreshed.accessToken;
        previewDoc = await getBlogPostForPreview(slug, accessToken);
      }
    }
    if (previewDoc) {
      return { post: previewDoc, isPreview: true };
    }
  }

  try {
    const post = await getBlogPostBySlug(slug, 0);
    return { post, isPreview: false };
  } catch {
    return { post: null, isPreview: false };
  }
}

export async function generateMetadata({ params, searchParams }) {
  const { slug } = await params;
  const query = await searchParams;
  const preview = query?.preview === '1';
  const { post, isPreview } = await loadPost(slug, preview);

  if (!post) {
    return {
      title: 'Статья не найдена',
      robots: { index: false, follow: false },
    };
  }

  const customSeoTitle = cleanMetaText(post.seo?.title);
  const title = customSeoTitle || `${post.title} — Блог`;
  const hasBrandInTitle = /vag\s*club\s*21/i.test(title);
  const rawDescription =
    cleanMetaText(post.seo?.description) ||
    cleanMetaText(post.excerpt) ||
    extractLexicalPlainText(post.content) ||
    `${post.title} — статья в блоге автоклуба VAGClub21 в Чебоксарах.`;
  const description = truncateMetaText(rawDescription, 165);
  const imageUrl =
    post.coverImage?.url || post.cover?.url || 'https://vagclub21.ru/images/og-main.jpg';

  const isScheduled = Boolean(
    post.status === 'published' && post.publishedAt && new Date(post.publishedAt).getTime() > Date.now(),
  );

  return {
    title: hasBrandInTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: 'article',
      locale: 'ru_RU',
      url: `https://vagclub21.ru/blog/${post.slug}`,
      siteName: 'VAGClub21',
      title,
      description,
      ...(post.publishedAt || post.createdAt
        ? { publishedTime: post.publishedAt || post.createdAt }
        : {}),
      ...(post.updatedAt ? { modifiedTime: post.updatedAt } : {}),
      images: [{ url: imageUrl, width: 1200, height: 630, alt: post.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
    ...(isPreview || post.status === 'draft' || isScheduled
      ? { robots: { index: false, follow: false } }
      : {}),
  };
}

export default async function BlogDetailPage({ params, searchParams }) {
  const { slug } = await params;
  const query = await searchParams;
  const preview = query?.preview === '1';

  const { post, isPreview } = await loadPost(slug, preview);

  if (!post) {
    notFound();
  }

  const breadcrumbs = [
    { name: 'Главная', url: '/' },
    { name: 'Блог', url: '/blog' },
    { name: post.title, url: `/blog/${post.slug}` },
  ];

  const isScheduled = Boolean(
    post.status === 'published' && post.publishedAt && new Date(post.publishedAt).getTime() > Date.now(),
  );

  return (
    <>
      {!isPreview && post.status === 'published' && !isScheduled && (
        <>
          <JsonLd data={generateArticleJsonLd(post)} />
          <JsonLd data={generateBreadcrumbsJsonLd(breadcrumbs)} />
        </>
      )}
      <BlogDetail post={post} isPreview={isPreview} breadcrumbs={breadcrumbs} />
    </>
  );
}
