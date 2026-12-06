import MainPage from "@/components/pages/_main";
import {
  getBlogPosts,
  getCarsList,
  getHeroSlider,
  getMeet,
  getPartners,
  getProductsList,
  REVALIDATE_FAST,
} from "@/server/cms-data";
import {PUBLIC_PAGES} from "@/config/pages/public.config";

export const metadata = {
  title: { absolute: PUBLIC_PAGES.HOME.SEO_TITLE },
  description: PUBLIC_PAGES.HOME.SEO_DESCRIPTION,
  alternates: { canonical: '/' },
};

export default async function Home() {
  // Данные загружаются на сервере и кешируются (fetch-кеш Next),
  // контент попадает в HTML для SEO и быстрого LCP
  const [
    heroSlider,
    carsRes,
    productsRes,
    partnersRes,
    meetRes,
    blogRes,
  ] = await Promise.all([
    getHeroSlider().catch(() => null),
    getCarsList().catch(() => null),
    getProductsList().catch(() => null),
    getPartners({ page: 1, limit: 12 }).catch(() => null),
    getMeet(REVALIDATE_FAST).catch(() => null),
    getBlogPosts({ page: 1, limit: 3 }).catch(() => null),
  ]);

  const rawCars = Array.isArray(carsRes?.data) ? carsRes.data : [];
  const featuredCars = rawCars
    .filter((car) => Array.isArray(car?.carsImages) && car.carsImages.length > 0)
    .slice(0, 6)
    .map((car) => ({
      id: car.id,
      brand: car.brand || '',
      model: car.model || '',
      year: car.year || null,
      number: car.number || null,
      ownerName: car.user?.name || null,
      image: car.carsImages[0]?.source || null,
      focalX: car.carsImages[0]?.focalX ?? 50,
      focalY: car.carsImages[0]?.focalY ?? 50,
    }));

  const rawProducts = Array.isArray(productsRes?.docs) ? productsRes.docs : [];
  const featuredProducts = rawProducts
    .filter((item) => item?.active !== false)
    .slice(0, 4);

  const rawPartners = Array.isArray(partnersRes?.partners) ? partnersRes.partners : [];
  const sortedPartners = [...rawPartners].sort((a, b) => {
    const scoreA = (a?.discount ? 2 : 0) + (a?.gallery?.[0]?.url ? 1 : 0);
    const scoreB = (b?.discount ? 2 : 0) + (b?.gallery?.[0]?.url ? 1 : 0);
    return scoreB - scoreA;
  });
  const featuredPartners = sortedPartners.slice(0, 6).map((partner) => ({
    id: partner.id,
    slug: partner.slug,
    title: partner.title,
    address: partner.address || null,
    discount: partner.discount || null,
    verified: Boolean(partner.verified),
    logoUrl: partner.logo?.url || null,
    coverUrl: partner.gallery?.[0]?.url || null,
    categories: Array.isArray(partner.categories)
      ? partner.categories
          .map((cat) => (typeof cat === 'string' ? cat : cat?.title || cat?.name || ''))
          .filter(Boolean)
          .slice(0, 2)
      : [],
  }));

  const rawBlogPosts = Array.isArray(blogRes?.docs) ? blogRes.docs : [];
  const featuredBlogPosts = rawBlogPosts.slice(0, 3);

  const stats = {
    carsTotal: typeof carsRes?.total === 'number' ? carsRes.total : rawCars.length,
    partnersTotal: typeof partnersRes?.totalCount === 'number' ? partnersRes.totalCount : rawPartners.length,
    productsTotal: typeof productsRes?.total === 'number' ? productsRes.total : rawProducts.length,
  };

  const firstSlide = heroSlider?.slider?.[0];
  const desktopImg = firstSlide?.bg_image?.url || null;
  const mobileImg = firstSlide?.bg_image_mobile?.url || desktopImg;

  return (
    <>
      {mobileImg && (
        <link
          rel="preload"
          as="image"
          href={`/_next/image?url=${encodeURIComponent(mobileImg)}&w=828&q=90`}
          media="(max-width: 768px)"
          imageSrcSet={`/_next/image?url=${encodeURIComponent(mobileImg)}&w=640&q=90 640w, /_next/image?url=${encodeURIComponent(mobileImg)}&w=828&q=90 828w, /_next/image?url=${encodeURIComponent(mobileImg)}&w=1080&q=90 1080w`}
          imageSizes="100vw"
          fetchPriority="high"
        />
      )}
      {desktopImg && (
        <link
          rel="preload"
          as="image"
          href={`/_next/image?url=${encodeURIComponent(desktopImg)}&w=1920&q=90`}
          media="(min-width: 769px)"
          imageSrcSet={`/_next/image?url=${encodeURIComponent(desktopImg)}&w=1200&q=90 1200w, /_next/image?url=${encodeURIComponent(desktopImg)}&w=1920&q=90 1920w, /_next/image?url=${encodeURIComponent(desktopImg)}&w=2048&q=90 2048w`}
          imageSizes="100vw"
          fetchPriority="high"
        />
      )}
      <MainPage
        heroSlider={heroSlider}
        featuredCars={featuredCars}
        featuredProducts={featuredProducts}
        featuredPartners={featuredPartners}
        featuredBlogPosts={featuredBlogPosts}
        meetData={meetRes?.meet || null}
        stats={stats}
      />
    </>
  );
}
