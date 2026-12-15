import Link from 'next/link';
import SvgIcon from '@/components/svg-icon';
import H1 from '@/components/UI/h1';
import Image from 'next/image';
import { SOCIAL } from '@/constants';

export const metadata = {
  title: 'Страница не найдена',
  description: 'Запрашиваемая страница не найдена на сайте автоклуба VAGClub21.',
  robots: { index: false, follow: false },
};

const QUICK_LINKS = [
  { href: '/partners', label: 'Партнёры' },
  { href: '/blog', label: 'Блог' },
  { href: '/meet', label: 'Встреча клуба' },
  { href: '/products', label: 'Атрибутика' },
];

const NotFoundPage = () => {
  return (
    <section className="page-404-section ppt ppb">
      <div className="container">
        <div className="page-404">
          <div className="page-404__content">
            <span className="page-404__kicker">
              <span className="page-404__dot" aria-hidden="true" />
              DTC 404 · Страница не найдена
            </span>

            <H1 className="page-404__title">
              Кажется, вы&nbsp;потерялись в&nbsp;дороге
            </H1>

            <p className="page-404__description">
              Этой страницы нет в&nbsp;нашем гараже — возможно, ссылка устарела или была перемещена.
              Вернитесь на&nbsp;главную или выберите нужный раздел клуба.
            </p>

            <div className="page-404__actions">
              <Link className="page-404__btn page-404__btn--primary" href="/">
                На главную
              </Link>
              <Link className="page-404__btn page-404__btn--ghost" href="/cars">
                Гараж клуба
              </Link>
            </div>

            <div className="page-404__quick">
              <span className="page-404__quick-label">Популярные разделы</span>
              <div className="page-404__quick-list">
                {QUICK_LINKS.map((item) => (
                  <Link key={item.href} href={item.href} className="page-404__quick-link">
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="page-404__socials">
              <Link
                target="_blank"
                rel="noopener noreferrer"
                href={SOCIAL.TELEGRAM}
                className="page-404__social-pill"
              >
                <SvgIcon name="telegram" />
                <span>Беседа в Telegram</span>
              </Link>
              <Link
                target="_blank"
                rel="noopener noreferrer"
                href={SOCIAL.INSTAGRAM}
                className="page-404__social-pill"
              >
                <SvgIcon name="instagram" />
                <span>Наши фото</span>
              </Link>
            </div>
          </div>

          <div className="page-404__stage">
            <div className="page-404__media">
              <Image
                src="/images/404.webp"
                alt="Страница не найдена — 404"
                width={1176}
                height={661}
                unoptimized
                priority
                className="page-404__img"
              />
            </div>
            <div className="page-404__stage-bar">
              <span>VAGCLUB21 · 21 RUS</span>
              <span className="page-404__stage-code">STATUS 404</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default NotFoundPage;
