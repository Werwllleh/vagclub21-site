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

const NotFoundPage = () => {
  return (
    <div className="ppt ppb">
      <div className="container">
        <div className="page-404">
          <div className="page-404__left">
            <H1 className="page-404__title pageTitle">
              Кажется, <br /> Вы&nbsp;потерялись в&nbsp;дороге
            </H1>
            <p className="page-404__description">
              Этой страницы нет в&nbsp;нашем гараже. Но&nbsp;у&nbsp;нас есть много других интересных
              материалов.
            </p>
            <div className="page-404__socials">
              <Link target="_blank" rel="noopener noreferrer" href={SOCIAL.TELEGRAM}>
                <SvgIcon name="telegram" />
                <span>Беседа</span>
              </Link>
              <Link target="_blank" rel="noopener noreferrer" href={SOCIAL.INSTAGRAM}>
                <SvgIcon name="instagram" />
                <span>Наши фото</span>
              </Link>
            </div>
            <div className="page-404__actions">
              <Link className="btn default l" href="/">Главная</Link>
              <Link className="btn default l" href="/cars">Автомобили</Link>
            </div>
          </div>
          <div className="page-404__right">
            <div className="page-404__bg">
              <Image src="/images/404.webp" alt="Страница не найдена — 404" width={700} height={400} />
            </div>
            <div className="page-404__actions">
              <Link className="btn default l" href="/">Главная</Link>
              <Link className="btn default l" href="/cars">Автомобили</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
