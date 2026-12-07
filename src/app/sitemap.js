import { getPartners, getProductsList, getCarsList, getBlogPosts } from '@/server/cms-data';

const BASE_URL = 'https://vagclub21.ru';

export default async function sitemap() {
  // 1. Статические разделы сайта (без фиктивного lastModified: new Date())
  const staticPages = [
    { url: `${BASE_URL}/`, changeFrequency: 'daily', priority: 1.0 },
    { url: `${BASE_URL}/cars`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE_URL}/products`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/partners`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/meet`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${BASE_URL}/about`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/blog`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${BASE_URL}/contacts`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE_URL}/policy`, changeFrequency: 'yearly', priority: 0.2 },
  ];

  // 2. Параллельный сбор данных из CMS и Backend API
  const [partnersRes, productsRes, carsRes, blogRes] = await Promise.all([
    getPartners({ page: 1, limit: 200 }).catch(() => null),
    getProductsList().catch(() => null),
    getCarsList({ page: 1, limit: 1000 }).catch(() => null),
    getBlogPosts({ page: 1, limit: 200 }).catch(() => null),
  ]);

  // 3. Категории товаров (/products/[type]) — только для активных товаров
  const productDocs = (productsRes?.docs ?? []).filter(
    (p) => p?.slug && p?.type && p?.active !== false,
  );
  const uniqueTypes = [...new Set(productDocs.map((p) => p.type))];
  const productCategoryPages = uniqueTypes.map((type) => ({
    url: `${BASE_URL}/products/${type}`,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  // 4. Карточки товаров (/products/[type]/[slug])
  const productPages = productDocs.map((p) => ({
    url: `${BASE_URL}/products/${p.type}/${p.slug}`,
    ...(p.updatedAt ? { lastModified: new Date(p.updatedAt) } : {}),
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  // 5. Партнеры (/partner/[slug])
  const partnerPages = (partnersRes?.partners ?? [])
    .filter((p) => p?.slug)
    .map((p) => ({
      url: `${BASE_URL}/partner/${p.slug}`,
      ...(p.updatedAt ? { lastModified: new Date(p.updatedAt) } : {}),
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

  // 6. Карточки клубных автомобилей (/cars/[slug])
  const carPages = (carsRes?.data ?? [])
    .filter((car) => car?.id && car?.brand)
    .map((car) => {
      const brandLetter = car.brand?.substring(0, 1) ?? '';
      const modelLetter = car.model?.substring(0, 1) ?? '';
      const slug = `${brandLetter}${modelLetter}_${car.id}`;
      return {
        url: `${BASE_URL}/cars/${slug}`,
        ...(car.updatedAt ? { lastModified: new Date(car.updatedAt) } : {}),
        changeFrequency: 'weekly',
        priority: 0.7,
      };
    });

  // 7. Опубликованные статьи блога (/blog/[slug])
  const blogPages = (blogRes?.docs ?? [])
    .filter((post) => post?.slug && post?.status !== 'draft')
    .map((post) => ({
      url: `${BASE_URL}/blog/${post.slug}`,
      ...(post.updatedAt || post.publishedAt
        ? { lastModified: new Date(post.updatedAt || post.publishedAt) }
        : {}),
      changeFrequency: 'monthly',
      priority: 0.7,
    }));

  return [
    ...staticPages,
    ...productCategoryPages,
    ...productPages,
    ...partnerPages,
    ...carPages,
    ...blogPages,
  ];
}
