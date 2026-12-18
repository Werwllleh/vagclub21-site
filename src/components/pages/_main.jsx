"use client"
import React, {useEffect, useMemo, useRef, useState} from 'react';
import dynamic from 'next/dynamic';
import Link from "next/link";
import Image from "next/image";
import {motion} from "motion/react";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import "dayjs/locale/ru";
import HeroBlock from "@/components/blocks/hero-block";
import ProductItem from "@/components/products/product-item";
import { RevealItem, RevealStagger, RevealText } from "@/components/UI/reveal";
import {SOCIAL} from "@/constants";
import {productsTypes} from "@/data/content";

dayjs.extend(utc);
dayjs.extend(timezone);

const PartnerBanner = dynamic(() => import("@/components/partners/partner-banner"), {
  loading: () => <div style={{ minHeight: '260px' }} />,
});

const PUBLIC_SERVER_API = `${process.env.NEXT_PUBLIC_URL_SERVER || ''}/api`;
import { getImageObjectPosition } from '@/utils/imageFocal';

const BRAND_LABELS = {
  volkswagen: 'Volkswagen',
  vw: 'Volkswagen',
  audi: 'Audi',
  skoda: 'Škoda',
  seat: 'SEAT',
  porsche: 'Porsche',
  cupra: 'CUPRA',
  bentley: 'Bentley',
  lamborghini: 'Lamborghini',
};

function formatBrand(brand) {
  if (!brand) return '';
  const key = String(brand).trim().toLowerCase();
  if (BRAND_LABELS[key]) return BRAND_LABELS[key];
  return key.charAt(0).toUpperCase() + key.slice(1);
}

function pluralize(count, forms) {
  const n = Math.abs(Number(count) || 0) % 100;
  const n1 = n % 10;
  if (n > 10 && n < 20) return forms[2];
  if (n1 > 1 && n1 < 5) return forms[1];
  if (n1 === 1) return forms[0];
  return forms[2];
}

const AnimatedCounter = ({ value, duration = 950 }) => {
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(target);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (hasAnimated.current || target <= 0) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(target);
      return;
    }
    hasAnimated.current = true;
    let frameId = 0;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * target));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    setDisplay(0);
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target, duration]);

  return <span className="home-strip__num">{display}</span>;
};

const REVEAL_PROPS = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: "some" },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
};

const MainPage = ({
  heroSlider = null,
  featuredCars = [],
  featuredProducts = [],
  featuredPartners = [],
  featuredBlogPosts = [],
  meetData = null,
  stats = {},
}) => {
  const activeProductCategories = useMemo(
    () => productsTypes.filter((item) => item.active && item.url),
    [],
  );

  const meetInfo = useMemo(() => {
    if (!meetData?.date) return { isUpcoming: false, formattedDate: null };
    const tz = meetData.date_tz || 'Europe/Moscow';
    const eventDate = dayjs(meetData.date).tz(tz, true);
    const isUpcoming = dayjs().isBefore(eventDate);
    return {
      isUpcoming,
      formattedDate: eventDate.locale('ru').format('D MMMM YYYY · HH:mm'),
    };
  }, [meetData]);

  const carsTotal = stats?.carsTotal || featuredCars.length;
  const partnersTotal = stats?.partnersTotal || featuredPartners.length;
  const productsTotal = stats?.productsTotal || featuredProducts.length;
  const previewThumbs = featuredCars.slice(0, 3);

  return (
    <div className="page-main">
      {/* 1. HERO + LIGHT TELEMETRY STRIP (VISIBLE ON FIRST SCREEN) */}
      <section className="hero">
        {!heroSlider?.slider?.some((s) => Boolean(s?.title)) && (
          <h1 className="sr-only">VAGClub21 — Автоклуб VAG в Чебоксарах</h1>
        )}
        <HeroBlock initialData={heroSlider} />
      </section>

      <div className="home-strip">
        <div className="container">
          <div className="home-strip__inner">
            <div className="home-strip__stats">
              <Link href="/cars" className="home-strip__stat">
                <AnimatedCounter value={carsTotal} duration={1050} />
                <span className="home-strip__label">авто в гараже</span>
              </Link>
              <Link href="/partners" className="home-strip__stat">
                <AnimatedCounter value={partnersTotal} duration={850} />
                <span className="home-strip__label">
                  {pluralize(partnersTotal, ['партнёр клуба', 'партнёра клуба', 'партнёров клуба'])}
                </span>
              </Link>
              <Link href="/products" className="home-strip__stat">
                <AnimatedCounter value={productsTotal} duration={700} />
                <span className="home-strip__label">
                  {pluralize(productsTotal, ['позиция атрибутики', 'позиции атрибутики', 'позиций атрибутики'])}
                </span>
              </Link>
            </div>
            <div className="home-strip__actions">
              <Link
                href={SOCIAL.TELEGRAM}
                target="_blank"
                rel="noopener noreferrer"
                className="home-strip__btn home-strip__btn--primary"
              >
                Telegram-чат
              </Link>
              <Link href="/cars" className="home-strip__btn home-strip__btn--ghost">
                Гараж клуба
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 2. ГАРАЖ КЛУБА */}
      {featuredCars.length > 0 && (
        <motion.section className="home-section home-garage" {...REVEAL_PROPS}>
          <div className="container">
            <div className="home-head">
              <RevealText className="home-head__left">
                <span className="home-kicker">Гараж участников</span>
                <h2 className="home-title">Машины клуба</h2>
              </RevealText>
              <Link href="/cars" className="home-more">
                <span>Смотреть все {carsTotal}</span>
                <span className="home-more__arrow" aria-hidden="true">→</span>
              </Link>
            </div>

            <RevealStagger className="home-garage__grid">
              {featuredCars.map((car) => {
                const brandTitle = formatBrand(car.brand);
                const fullName = `${brandTitle} ${car.model}`.trim();
                const link = `/cars/${car.brand?.substring(0, 1)}${car.model?.substring(0, 1)}_${car.id}`;
                return (
                  <RevealItem key={car.id}>
                    <Link href={link} className="home-car">
                      <div className="home-car__media">
                        <Image
                          src={`${PUBLIC_SERVER_API}/image/${car.image}`}
                          alt={fullName || 'Автомобиль клуба'}
                          width={760}
                          height={570}
                          quality={95}
                          loading="lazy"
                          sizes="(max-width: 768px) 50vw, 33vw"
                          className="home-car__img"
                          style={{ objectPosition: getImageObjectPosition(car) }}
                        />
                        {car.year && <span className="home-car__year">{car.year}</span>}
                      </div>
                      <div className="home-car__body">
                        <div className="home-car__name">{fullName}</div>
                        <div className="home-car__meta">
                          {car.number && <span className="home-car__plate">{car.number}</span>}
                          {car.ownerName && <span className="home-car__owner">{car.ownerName}</span>}
                        </div>
                      </div>
                    </Link>
                  </RevealItem>
                );
              })}
            </RevealStagger>

            <div className="home-garage__cta">
              <div className="home-garage__cta-visual" aria-hidden="true">
                <div className="home-plate">
                  <div className="home-plate__main">
                    <span className="home-plate__letter">В</span>
                    <span className="home-plate__digits">021</span>
                    <span className="home-plate__letter">АГ</span>
                  </div>
                  <div className="home-plate__region">
                    <span className="home-plate__code">21</span>
                    <span className="home-plate__rus">
                      RUS
                      <span className="home-plate__flag" />
                    </span>
                  </div>
                </div>
                {previewThumbs.length > 0 && (
                  <div className="home-garage__thumbs">
                    {previewThumbs.map((thumb) => (
                      <div key={thumb.id} className="home-garage__thumb">
                        <Image
                          src={`${PUBLIC_SERVER_API}/image/${thumb.image}`}
                          alt=""
                          width={120}
                          height={90}
                          quality={85}
                          loading="lazy"
                          style={{ objectPosition: getImageObjectPosition(thumb) }}
                        />
                      </div>
                    ))}
                    <span className="home-garage__thumb-more">+{Math.max(carsTotal - 3, 1)}</span>
                  </div>
                )}
              </div>

              <div className="home-garage__cta-body">
                <h3 className="home-garage__cta-title">Ездишь на VAG?</h3>
                <p className="home-garage__cta-text">
                  Добавь свою машину в клубный гараж — одноклубники узнают друг друга на дорогах Чувашии.
                </p>
              </div>

              <Link href="/profile" className="home-garage__cta-btn">
                Добавить авто
              </Link>
            </div>
          </div>
        </motion.section>
      )}

      {/* 3. БЛИЖАЙШАЯ ВСТРЕЧА (ЛЁГКАЯ СВЕТЛАЯ АФИША) */}
      <motion.section className="home-section home-meet" {...REVEAL_PROPS}>
        <div className="container">
          <div className="home-meet__card">
            <div className="home-meet__content">
              <div className="home-meet__kicker-row">
                <span className={`home-meet__dot${meetInfo.isUpcoming ? ' is-live' : ''}`} />
                <span className="home-kicker">
                  {meetInfo.isUpcoming ? 'Ближайшая встреча клуба' : 'Клубные встречи'}
                </span>
              </div>
              {meetInfo.isUpcoming ? (
                <>
                  <h2 className="home-meet__title">{meetData?.title || 'Встреча VAGCLUB21'}</h2>
                  <div className="home-meet__meta">
                    {meetInfo.formattedDate && (
                      <div className="home-meet__meta-item">
                        <span className="home-meet__meta-label">Когда</span>
                        <span className="home-meet__meta-val">{meetInfo.formattedDate}</span>
                      </div>
                    )}
                    {meetData?.address && (
                      <div className="home-meet__meta-item">
                        <span className="home-meet__meta-label">Где</span>
                        <span className="home-meet__meta-val">{meetData.address}</span>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <h2 className="home-meet__title">Живые встречи в&nbsp;Чебоксарах</h2>
                  <p className="home-meet__desc">
                    Регулярно собираемся на&nbsp;площадках города&nbsp;&mdash; пообщаться, посмотреть проекты участников и&nbsp;познакомиться лично. Анонсы публикуем в&nbsp;Telegram и&nbsp;на&nbsp;странице встреч.
                  </p>
                </>
              )}
            </div>
            <div className="home-meet__actions">
              <Link href="/meet" className="home-meet__btn home-meet__btn--primary">
                {meetInfo.isUpcoming ? 'Подробнее' : 'Страница встреч'}
              </Link>
              <Link
                href={SOCIAL.TELEGRAM}
                target="_blank"
                rel="noopener noreferrer"
                className="home-meet__btn home-meet__btn--outline"
              >
                Узнать в Telegram
              </Link>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 4. АТРИБУТИКА КЛУБА */}
      {featuredProducts.length > 0 && (
        <motion.section className="home-section home-merch" {...REVEAL_PROPS}>
          <div className="container">
            <div className="home-head">
              <RevealText className="home-head__left">
                <span className="home-kicker">Атрибутика VAGCLUB21</span>
                <h2 className="home-title">Наклейки и клубный мерч</h2>
              </RevealText>
              <Link href="/products" className="home-more">
                <span>Весь каталог</span>
                <span className="home-more__arrow" aria-hidden="true">→</span>
              </Link>
            </div>

            <RevealStagger className="home-merch__grid">
              {featuredProducts.map((product) => (
                <RevealItem key={product.id}>
                  <ProductItem info={product} />
                </RevealItem>
              ))}
            </RevealStagger>

            {activeProductCategories.length > 0 && (
              <div className="home-merch__cats">
                <span className="home-merch__cats-label">Разделы:</span>
                {activeProductCategories.map((cat) => (
                  <Link key={cat.title} href={`/products${cat.url}`} className="home-merch__cat">
                    {cat.title}
                  </Link>
                ))}
                <Link href="/products" className="home-merch__cat home-merch__cat--all">
                  Все товары →
                </Link>
              </div>
            )}
          </div>
        </motion.section>
      )}

      {/* 5. ПАРТНЁРЫ И СКИДКИ (БЕЗ БЕГУЩЕЙ СТРОКИ ЛОГОТИПОВ) */}
      {featuredPartners.length > 0 && (
        <motion.section className="home-section home-partners" {...REVEAL_PROPS}>
          <div className="container">
            <div className="home-head">
              <RevealText className="home-head__left">
                <span className="home-kicker">Сервисы и скидки</span>
                <h2 className="home-title">Проверенные партнёры</h2>
              </RevealText>
              <Link href="/partners" className="home-more">
                <span>
                  Все {partnersTotal} {pluralize(partnersTotal, ['партнёр', 'партнёра', 'партнёров'])}
                </span>
                <span className="home-more__arrow" aria-hidden="true">→</span>
              </Link>
            </div>

            <RevealStagger className="home-partners__grid">
              {featuredPartners.map((partner) => (
                <RevealItem key={partner.id}>
                  <Link
                    href={`/partner/${partner.slug}`}
                    className="home-partner"
                  >
                    <div className="home-partner__media">
                      {partner.coverUrl ? (
                        <Image
                          src={partner.coverUrl}
                          alt={partner.title}
                          width={760}
                          height={475}
                          quality={95}
                          loading="lazy"
                          sizes="(max-width: 768px) 50vw, 33vw"
                          className="home-partner__cover"
                        />
                      ) : (
                        <div className="home-partner__fallback">
                          <span>{partner.title}</span>
                        </div>
                      )}
                      {partner.logoUrl && (
                        <div className="home-partner__logo">
                          <Image
                            src={partner.logoUrl}
                            alt={partner.title}
                            width={88}
                            height={88}
                            quality={90}
                            loading="lazy"
                          />
                        </div>
                      )}
                      {partner.discount && (
                        <span className="home-partner__discount">−{partner.discount}%</span>
                      )}
                    </div>
                    <div className="home-partner__body">
                      <div className="home-partner__title">{partner.title}</div>
                      {partner.categories.length > 0 && (
                        <div className="home-partner__tags">
                          {partner.categories.map((cat) => (
                            <span key={cat} className="home-partner__tag">{cat}</span>
                          ))}
                        </div>
                      )}
                      {partner.address && (
                        <div className="home-partner__address">{partner.address}</div>
                      )}
                    </div>
                  </Link>
                </RevealItem>
              ))}
            </RevealStagger>

            <div className="home-partners__b2b">
              <PartnerBanner />
            </div>
          </div>
        </motion.section>
      )}

      {/* 6. СВЕЖЕЕ ИЗ БЛОГА (показывается, когда есть опубликованные статьи) */}
      {featuredBlogPosts.length > 0 && (
        <motion.section className="home-section home-blog" {...REVEAL_PROPS}>
          <div className="container">
            <div className="home-head">
              <RevealText className="home-head__left">
                <span className="home-kicker">Клубный журнал</span>
                <h2 className="home-title">Свежее в блоге</h2>
              </RevealText>
              <Link href="/blog" className="home-more">
                <span>Все статьи</span>
                <span className="home-more__arrow" aria-hidden="true">→</span>
              </Link>
            </div>

            <RevealStagger className="home-blog__grid">
              {featuredBlogPosts.map((post) => {
                const dateStr = post.publishedAt || post.createdAt;
                const formatted = dateStr ? dayjs(dateStr).locale('ru').format('D MMM YYYY') : null;
                const coverUrl = post.coverImage?.url || post.cover?.url || null;
                return (
                  <RevealItem key={post.id} as="article" className="home-blog__item">
                    <Link href={`/blog/${post.slug}`} className="home-blog__card">
                      {coverUrl && (
                        <div className="home-blog__media">
                          <Image
                            src={coverUrl}
                            alt={post.title}
                            width={760}
                            height={475}
                            quality={95}
                            loading="lazy"
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="home-blog__img"
                            style={{ objectPosition: getImageObjectPosition(post.coverImage || post.cover) }}
                          />
                        </div>
                      )}
                      <div className="home-blog__body">
                        <div className="home-blog__meta">
                          {post.category?.title && (
                            <span className="home-blog__cat">{post.category.title}</span>
                          )}
                          {formatted && (
                            <time className="home-blog__date" dateTime={dateStr}>
                              {formatted}
                            </time>
                          )}
                        </div>
                        <h3 className="home-blog__title">{post.title}</h3>
                        {post.excerpt && <p className="home-blog__excerpt">{post.excerpt}</p>}
                      </div>
                    </Link>
                  </RevealItem>
                );
              })}
            </RevealStagger>
          </div>
        </motion.section>
      )}

      {/* 7. О СООБЩЕСТВЕ (КРУПНЕЕ ШРИФТ, БЕЗ ЖИРНОСТИ В ТЕКСТАХ) */}
      <motion.section className="home-section home-community" {...REVEAL_PROPS}>
        <div className="container">
          <div className="home-community__grid">
            <div className="home-community__media">
              <Image
                loading="lazy"
                width={960}
                height={660}
                quality={90}
                sizes="(max-width: 768px) 100vw, 50vw"
                src="/images/cars.webp"
                alt="Автомобили клуба VAGCLUB21"
                className="home-community__img"
              />
              <div className="home-community__caption">
                <span>Чебоксары · Чувашия</span>
                <span>VW · Audi · Škoda · SEAT · Porsche</span>
              </div>
            </div>

            <div className="home-community__content">
              <span className="home-kicker">О сообществе</span>
              <h2 className="home-title">Свои люди на дорогах Чувашии</h2>
              <p className="home-community__lead">
                VAGCLUB21 объединяет владельцев автомобилей концерна VAG в Чебоксарах и республике. Без лишнего пафоса — помогаем друг другу с обслуживанием, делимся проверенными сервисами и собираемся вживую.
              </p>

              <ol className="home-community__steps">
                <li>
                  <span className="home-community__step-num">01</span>
                  <div className="home-community__step-text">
                    Заходи в Telegram-чат — живое общение, советы по ремонту и быстрые ответы одноклубников.
                  </div>
                </li>
                <li>
                  <span className="home-community__step-num">02</span>
                  <div className="home-community__step-text">
                    Добавляй авто в гараж — покажи свой автомобиль и отмечайся на дорогах города.
                  </div>
                </li>
                <li>
                  <span className="home-community__step-num">03</span>
                  <div className="home-community__step-text">
                    Приезжай на встречи — знакомься с участниками и пользуйся скидками партнёров.
                  </div>
                </li>
              </ol>

              <div className="home-community__actions">
                <Link
                  href={SOCIAL.TELEGRAM}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn default l"
                >
                  Вступить в Telegram
                </Link>
                <Link href="/about" className="home-community__more">
                  Подробнее о клубе →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </motion.section>
    </div>
  );
};

export default MainPage;
