// Серверные загрузчики данных из CMS с кешированием через fetch-кеш Next
// (next: {revalidate}). Ходят напрямую на локальные порты (LOCAL_URL_*), минуя nginx.
// Контент обновляется не позже чем через REVALIDATE_CONTENT секунд.

const CMS_API = `${process.env.LOCAL_URL_CMS || process.env.NEXT_PUBLIC_URL_CMS}/api`;
const SERVER_API = `${process.env.LOCAL_URL_SERVER || process.env.NEXT_PUBLIC_URL_SERVER}/api`;

const REVALIDATE_CONTENT = 600;      // 10 минут
export const REVALIDATE_FAST = 60;   // короткий кеш (статус техработ, дата встречи в футере) — 1 минута

async function fetchCms(path, revalidate = REVALIDATE_CONTENT) {
  // revalidate === 0 → без кеша (всегда свежие данные, страница рендерится динамически)
  const cacheOpts = revalidate === 0 ? {cache: 'no-store'} : {next: {revalidate}};
  const res = await fetch(`${CMS_API}${path}`, cacheOpts);

  if (!res.ok) {
    throw new Error(`CMS request failed: ${path} → ${res.status}`);
  }

  return res.json();
}

export async function getHeroSlider() {
  return fetchCms('/hero_slider');
}

export async function getProductsList() {
  return fetchCms('/products/list');
}

export async function getProductsByType(type) {
  return fetchCms(`/products/${encodeURIComponent(type)}`);
}

export async function getProduct(slug) {
  return fetchCms(`/products/i/${encodeURIComponent(slug)}`);
}

export async function getPartners({page = 1, limit = 20} = {}) {
  return fetchCms(`/partner/c?page=${page}&limit=${limit}`);
}

export async function getPartnerInfo(slug) {
  return fetchCms(`/partner/c/${encodeURIComponent(slug)}`);
}

export async function getPartnerCategories() {
  return fetchCms('/partner_category/c');
}

export async function getPartnersLabels() {
  return fetchCms('/partner/labels');
}

export async function getMeet(revalidate = REVALIDATE_CONTENT) {
  // на странице /meet вызывается с revalidate=0 (актуальные данные),
  // в layout (бегущая строка футера) — с дефолтным кешем
  return fetchCms('/globals/meet', revalidate);
}

export async function getPolicy() {
  return fetchCms('/globals/policy');
}

export async function getTechnicalWorkStatus() {
  // короткий кеш: режим техработ должен включаться быстро
  return fetchCms('/globals/technical_work', REVALIDATE_FAST);
}

export async function getCurrentYear() {
  return new Date().getFullYear();
}

export async function getBlogCategories(revalidate = REVALIDATE_FAST) {
  return fetchCms('/blog_categories/c', revalidate);
}

export async function getBlogPosts({ category = '', page = 1, limit = 12 } = {}, revalidate = REVALIDATE_FAST) {
  const params = new URLSearchParams();
  if (category && category !== 'all') params.set('category', category);
  params.set('page', String(page));
  params.set('limit', String(limit));
  return fetchCms(`/blog_posts/list?${params.toString()}`, revalidate);
}

export async function getBlogPostBySlug(slug, revalidate = REVALIDATE_FAST) {
  return fetchCms(`/blog_posts/i/${encodeURIComponent(slug)}`, revalidate);
}

export async function getBlogPostForPreview(slug, accessToken) {
  if (!accessToken) return null;
  try {
    const res = await fetch(
      `${SERVER_API}/admin/cms/collections/blog_posts/${encodeURIComponent(slug)}?by=slug&depth=2`,
      {
        headers: {
          Cookie: `accessToken=${encodeURIComponent(accessToken)}`,
        },
        cache: 'no-store',
      },
    );
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

/* === Backend API (server.vagclub21) === */

export async function getCarsList({ page, limit, number } = {}) {
  const params = new URLSearchParams();
  if (page != null) params.set('page', String(page));
  if (limit != null) params.set('limit', String(limit));
  if (number) params.set('number', String(number));
  const qs = params.toString();
  const url = qs ? `${SERVER_API}/cars?${qs}` : `${SERVER_API}/cars`;
  const res = await fetch(url, {next: {revalidate: REVALIDATE_CONTENT}});

  if (!res.ok) {
    throw new Error(`Server request failed: /cars → ${res.status}`);
  }

  return res.json();
}

export async function getCarInfo(carId) {
  // POST не кешируется fetch-кешем — страницы авто рендерятся по запросу (ISR по слагам)
  const res = await fetch(`${SERVER_API}/car-info`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({carId, carNumber: null}),
  });

  if (!res.ok) {
    throw new Error(`Server request failed: /car-info → ${res.status}`);
  }

  return res.json();
}
