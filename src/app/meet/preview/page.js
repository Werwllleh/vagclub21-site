import { PUBLIC_PAGES } from '@/config/pages/public.config';
import Meet from '@/components/pages/_meet';
import { getMeet } from '@/server/cms-data';

export const metadata = {
  title: `${PUBLIC_PAGES.MEET.SEO_TITLE} (Превью)`,
  description: PUBLIC_PAGES.MEET.SEO_DESCRIPTION,
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export const dynamic = 'force-dynamic';

const MeetPreviewPage = async () => {
  const data = await getMeet(0).catch(() => null);

  const breadcrumbs = [
    { name: 'Главная', url: '/' },
    { name: 'Встречи клуба', url: '/meet' },
  ];

  return (
    <Meet
      meetData={data}
      initialIsCurrent={true}
      forceCurrent={true}
      breadcrumbs={breadcrumbs}
    />
  );
};

export default MeetPreviewPage;
