import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { generateBreadcrumbsJsonLd } from '@/lib/schema-org';
import JsonLd from '@/components/seo/json-ld';
import BlogDetail from '@/components/blog/blog-detail';
import { getBlogPostBySlug, getBlogPostForPreview } from '@/server/cms-data';

export const dynamic = 'force-dynamic';

async function loadPost(slug, preview) {
  if (preview) {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get('accessToken')?.value;
    const previewDoc = await getBlogPostForPreview(slug, accessToken);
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
      title: 'Статья не найдена | VAGClub21',
      robots: { index: false, follow: false },
    };
  }

  const title = post.seo?.title || `${post.title} — Блог VAGClub21`;
  const description = post.seo?.description || post.excerpt || post.title;

  return {
    title,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    ...(isPreview || post.status === 'draft' ? { robots: { index: false, follow: false } } : {}),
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

  return (
    <>
      {!isPreview && post.status === 'published' && (
        <JsonLd
          data={generateBreadcrumbsJsonLd([
            { name: 'Главная', url: '/' },
            { name: 'Блог', url: '/blog' },
            { name: post.title, url: `/blog/${post.slug}` },
          ])}
        />
      )}
      <BlogDetail post={post} isPreview={isPreview} />
    </>
  );
}
