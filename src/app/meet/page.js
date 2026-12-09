import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import { PUBLIC_PAGES } from '@/config/pages/public.config';
import Meet from '@/components/pages/_meet';
import { getMeet } from '@/server/cms-data';
import JsonLd from '@/components/seo/json-ld';
import { generateMeetJsonLd, generateBreadcrumbsJsonLd } from '@/lib/schema-org';

dayjs.extend(utc);
dayjs.extend(timezone);

export const metadata = {
  title: PUBLIC_PAGES.MEET.SEO_TITLE,
  description: PUBLIC_PAGES.MEET.SEO_DESCRIPTION,
  alternates: { canonical: '/meet' },
  openGraph: {
    type: 'website',
    locale: 'ru_RU',
    url: 'https://vagclub21.ru/meet',
    siteName: 'VAGClub21',
    title: PUBLIC_PAGES.MEET.SEO_TITLE,
    description: PUBLIC_PAGES.MEET.SEO_DESCRIPTION,
    images: [{ url: '/images/og-main.jpg', width: 1200, height: 630, alt: 'Встречи VAGClub21' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: PUBLIC_PAGES.MEET.SEO_TITLE,
    description: PUBLIC_PAGES.MEET.SEO_DESCRIPTION,
    images: ['/images/og-main.jpg'],
  },
};

export const dynamic = 'force-dynamic';

const Page = async () => {
  const data = await getMeet(0).catch(() => null);
  const meet = data?.meet ?? null;

  let isCurrent = false;
  if (meet?.date) {
    const tz = meet.date_tz || 'Europe/Moscow';
    const eventDate = dayjs(meet.date).tz(tz, true);
    isCurrent = dayjs().isBefore(eventDate);
  }

  const breadcrumbs = [
    { name: 'Главная', url: '/' },
    { name: 'Встречи клуба', url: '/meet' },
  ];

  return (
    <>
      <JsonLd data={generateMeetJsonLd(meet)} />
      <JsonLd data={generateBreadcrumbsJsonLd(breadcrumbs)} />
      <Meet meetData={data} initialIsCurrent={isCurrent} breadcrumbs={breadcrumbs} />
    </>
  );
};

export default Page;
