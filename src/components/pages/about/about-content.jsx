"use client"
import React, { useRef, useState } from 'react';
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import toast from "react-hot-toast";
import Breadcrumbs from "@/components/UI/breadcrumbs";
import H1 from "@/components/UI/h1";
import AnimateSection from "@/components/blocks/animate-section";
import Container from "@/components/container";
import PartnerBanner from "@/components/partners/partner-banner";
import SvgIcon from "@/components/svg-icon";
import { SOCIAL, YM_ACTION, YM_METHOD } from "@/constants";
import { ymReach } from "@/utils/ym";

const EXPO_OUT = [0.16, 1, 0.3, 1];
const MASK_EASE = [0.76, 0, 0.24, 1];

const VALUES = [
  {
    num: '01',
    title: 'Взаимопомощь на дороге и в гараже',
    text: 'Подскажем по диагностике, кодировкам, подбору запчастей и проверенным мастерам. В клубном чате всегда найдётся тот, кто уже сталкивался с такой же задачей.',
  },
  {
    num: '02',
    title: 'Живое комьюнити без снобизма',
    text: 'На одной парковке стоят и городской Polo, и заряженный Golf R, и классический Passat. Важна не стоимость машины, а любовь к VAG и уважение к людям.',
  },
  {
    num: '03',
    title: 'Проверенные партнёры и скидки',
    text: 'Договариваемся с сервисами, детейлингами, автомагазинами и студиями Чувашии, чтобы участники клуба получали честные условия и приоритетное отношение.',
  },
  {
    num: '04',
    title: 'Атмосфера и автокультура',
    text: 'На наши встречи приезжают с друзьями и семьями. Мы за аккуратное вождение, чистый стиль, красивые проекты и тёплую дружескую атмосферу.',
  },
];

const STORIES = [
  {
    num: '01',
    kicker: 'Каждый месяц',
    title: 'Живые встречи клуба',
    image: '/images/about/1.webp',
    alt: 'Встречи VAG Club 21',
    paragraphs: [
      'Встречи клуба проходят в формате живого общения: обсуждаем доработки, делимся опытом эксплуатации, сравниваем комплектации и просто хорошо проводим вечер.',
      'Это лучший способ познакомиться с одноклубниками вживую, посмотреть интересные проекты вблизи и влиться в сообщество. Дату и площадку каждой встречи заранее публикуем в Telegram и в разделе «Встречи».',
    ],
  },
  {
    num: '02',
    kicker: 'Больше, чем парковка',
    title: 'Эксклюзивные мероприятия',
    image: '/images/about/2.webp',
    alt: 'Мероприятия VAG Club 21',
    list: [
      {
        lead: 'Клубные выезды',
        desc: 'совместные колонны и поездки по живописным маршрутам Чувашии и соседних регионов',
      },
      {
        lead: 'Технические встречи',
        desc: 'разбор типовых узлов VAG, диагностика и советы от профильных мастеров',
      },
      {
        lead: 'Выставки и фотосеты',
        desc: 'показываем лучшие проекты участников и делаем атмосферные кадры для архива клуба',
      },
      {
        lead: 'Командные квесты',
        desc: 'динамичные испытания по городу с заданиями и призами от партнёров',
      },
    ],
  },
  {
    num: '03',
    kicker: 'Драйв и команда',
    title: 'Клубные автоквесты',
    image: '/images/about/3.webp',
    alt: 'Автоквесты VAG Club 21',
    paragraphs: [
      'Увлекательные командные приключения от сообщества VAG Club 21: участники собираются в экипажи и проходят маршрут с загадками, точками по городу и проверкой смекалки.',
      'Квест проверяет сплочённость экипажа, знание города и автомобильной тематики, а главное — дарит эмоции, которые потом ещё долго вспоминают в чате. Победителей ждут денежные и ценные призы от партнёров клуба.',
    ],
  },
];

const TIMELINE = [
  {
    year: '2020',
    title: 'Основание клуба',
    text: 'Первая встреча клуба прошла в июне 2020 года — с неё началась история сообщества VAG в Чувашии.',
  },
  {
    year: '2021',
    title: 'Чат, партнёры и слияние со Škoda',
    text: 'Создание клубного чата, подключение первых партнёров и слияние Škoda Club 21 с Volkswagen Club 21.',
  },
  {
    year: '2022',
    title: 'Первый ВАГквест, атрибутика и бот',
    text: 'Первый ВАГквест в коллаборации с официальным дилером Volkswagen «Фердинанд-Моторс», выпуск первой атрибутики и запуск клубного Telegram-бота.',
  },
  {
    year: '2023',
    title: 'Благотворительность и новые ароматы',
    text: 'Первый благотворительный выезд в собачий приют и пополнение клубной атрибутики собственными ароматизаторами.',
  },
  {
    year: '2024',
    title: 'Слияние с Audi Club 21',
    text: 'Объединение с Audi Club 21, большой приток новых участников и серьёзное обновление партнёрской программы.',
  },
  {
    year: '2025',
    title: 'Цифровая платформа клуба',
    text: 'Запуск единой клубной цифровой платформы — сайта vagclub21.ru с гаражом, партнёрами и личным кабинетом.',
  },
  {
    year: '2026',
    title: 'Новые форматы встреч и квестов',
    text: 'Создание и запуск нового формата клубных квестов и обновлённых форматов живых встреч сообщества.',
  },
];

const VAG_BRANDS = ['Volkswagen', 'Audi', 'Škoda', 'SEAT', 'Porsche', 'CUPRA'];

const StoryBlock = ({ item, index, reduced }) => {
  const isReversed = index % 2 === 1;

  return (
    <motion.article
      className={`about-story${isReversed ? ' about-story--reversed' : ''}`}
      initial={reduced ? false : { opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.85, ease: EXPO_OUT }}
    >
      <motion.div
        className="about-story__media"
        initial={reduced ? false : { clipPath: 'inset(6% 0% 6% 0% round 16px)' }}
        whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 16px)' }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 1.0, ease: MASK_EASE }}
      >
        <Image
          src={item.image}
          alt={item.alt}
          width={1290}
          height={920}
          quality={95}
          sizes="(max-width: 768px) 100vw, 50vw"
          loading="lazy"
          className="about-story__img"
        />
        <span className="about-story__index" aria-hidden="true">{item.num}</span>
      </motion.div>

      <div className="about-story__body">
        <span className="about-story__kicker">{item.kicker}</span>
        <h2 className="about-story__title">{item.title}</h2>
        {item.paragraphs && (
          <div className="about-story__paragraphs">
            {item.paragraphs.map((text, idx) => (
              <p key={idx}>{text}</p>
            ))}
          </div>
        )}
        {item.list && (
          <ul className="about-story__list">
            {item.list.map((row, idx) => (
              <li key={idx}>
                <strong>{row.lead}</strong> — {row.desc}
              </li>
            ))}
          </ul>
        )}
      </div>
    </motion.article>
  );
};

const AboutContent = ({ breadcrumbs = [], stats = {} }) => {
  const reduced = useReducedMotion();
  const [copiedEmail, setCopiedEmail] = useState(false);

  const heroMediaRef = useRef(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroMediaRef,
    offset: ['start end', 'end start'],
  });
  const heroImgY = useTransform(heroScroll, [0, 1], reduced ? ['0%', '0%'] : ['-6%', '6%']);

  const timelineRef = useRef(null);
  const { scrollYProgress: timelineScroll } = useScroll({
    target: timelineRef,
    offset: ['start 80%', 'end 65%'],
  });

  const carsTotal = Number(stats?.carsTotal) || 0;
  const partnersTotal = Number(stats?.partnersTotal) || 0;

  const statItems = [
    { value: '2020', label: 'Год основания клуба' },
    { value: carsTotal > 0 ? `${carsTotal}+` : '250+', label: 'Авто в клубном гараже' },
    { value: partnersTotal > 0 ? `${partnersTotal}` : '20+', label: 'Проверенных партнёров' },
    { value: '12+', label: 'Живых встреч в год' },
  ];

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SOCIAL.EMAIL);
      setCopiedEmail(true);
      toast.success('Email скопирован');
      setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      toast.error('Не удалось скопировать email');
    }
  };

  return (
    <AnimateSection className="page-about ppt ppb">
      {/* 1. EDITORIAL HERO */}
      <section className="about-hero">
        <Container>
          <Breadcrumbs items={breadcrumbs} />

          <div className="about-hero__grid">
            <motion.div
              className="about-hero__head"
              initial={reduced ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease: EXPO_OUT }}
            >
              <span className="about-kicker">Сообщество с 2020 года · Чувашия</span>
              <H1 className="about-hero__title pageTitle">О клубе VAG&nbsp;Club&nbsp;21</H1>
            </motion.div>

            <motion.div
              className="about-hero__lead"
              initial={reduced ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.1, ease: EXPO_OUT }}
            >
              <p>
                <strong>VAG Club 21</strong> — автомобильное сообщество, объединяющее владельцев и
                энтузиастов концерна Volkswagen Group в Чувашии. С 2020 года мы собираем людей,
                которым близки немецкая инженерия, живое общение и культура автоспорта.
              </p>
              <p className="about-hero__sublead">
                Делимся опытом эксплуатации, тюнинга и обслуживания, проводим ежемесячные встречи,
                квесты и выезды, а также развиваем партнёрскую программу со скидками для участников.
              </p>
              <div className="about-hero__brands" aria-label="Марки концерна VAG">
                {VAG_BRANDS.map((brand) => (
                  <span key={brand} className="about-hero__brand">{brand}</span>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Широкий панорамный кадр с мягким параллаксом на Desktop */}
          <motion.div
            ref={heroMediaRef}
            className="about-hero__media"
            initial={reduced ? false : { opacity: 0, clipPath: 'inset(5% 0% 5% 0% round 20px)' }}
            animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 20px)' }}
            transition={{ duration: 1.0, delay: 0.15, ease: MASK_EASE }}
          >
            <motion.div className="about-hero__media-inner" style={{ y: heroImgY }}>
              <Image
                src="/images/about/hero.webp"
                alt="Участники клуба VAG Club 21"
                width={2048}
                height={2048}
                quality={95}
                priority
                sizes="100vw"
                className="about-hero__img"
              />
            </motion.div>
            <div className="about-hero__badge">
              <span className="about-hero__badge-dot" />
              Чебоксары · Новочебоксарск · вся Чувашия
            </div>
          </motion.div>

          {/* Живые цифры клуба */}
          <div className="about-stats">
            {statItems.map((st, idx) => (
              <motion.div
                key={st.label}
                className="about-stats__item"
                initial={reduced ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.7, delay: idx * 0.08, ease: EXPO_OUT }}
              >
                <span className="about-stats__value">{st.value}</span>
                <span className="about-stats__label">{st.label}</span>
              </motion.div>
            ))}
          </div>
        </Container>
      </section>

      {/* 2. ЦЕННОСТИ И ПРИНЦИПЫ КЛУБА */}
      <section className="about-section about-values">
        <Container>
          <motion.div
            className="about-section__head"
            initial={reduced ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.75, ease: EXPO_OUT }}
          >
            <span className="about-kicker">Наши принципы</span>
            <h2 className="about-section__title">Почему люди остаются в клубе</h2>
          </motion.div>

          <div className="about-values__grid">
            {VALUES.map((val, idx) => (
              <motion.div
                key={val.num}
                className="about-value-card"
                initial={reduced ? false : { opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.75, delay: idx * 0.08, ease: EXPO_OUT }}
              >
                <span className="about-value-card__num">{val.num}</span>
                <h3 className="about-value-card__title">{val.title}</h3>
                <p className="about-value-card__text">{val.text}</p>
              </motion.div>
            ))}
          </div>
        </Container>
      </section>

      {/* 3. КАК ЖИВЁТ КЛУБ (EDITORIAL STORIES) */}
      <section className="about-section about-stories">
        <Container>
          <motion.div
            className="about-section__head"
            initial={reduced ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.75, ease: EXPO_OUT }}
          >
            <span className="about-kicker">Жизнь сообщества</span>
            <h2 className="about-section__title">Встречи, выезды и автоквесты</h2>
          </motion.div>

          <div className="about-stories__list">
            {STORIES.map((item, idx) => (
              <StoryBlock key={item.num} item={item} index={idx} reduced={reduced} />
            ))}
          </div>
        </Container>
      </section>

      {/* 4. ХРОНОЛОГИЯ КЛУБА С ПЛАВНОЙ ВЕРТИКАЛЬНОЙ ЛИНИЕЙ ПРОГРЕССА */}
      <section className="about-section about-timeline" ref={timelineRef}>
        <Container>
          <div className="about-timeline__layout">
            <motion.div
              className="about-timeline__intro"
              initial={reduced ? false : { opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.75, ease: EXPO_OUT }}
            >
              <span className="about-kicker">Путь клуба</span>
              <h2 className="about-section__title">История VAG&nbsp;Club&nbsp;21</h2>
              <p className="about-timeline__lead">
                От первой встречи в июне 2020 года до большого сообщества владельцев Volkswagen,
                Škoda и Audi со своей цифровой платформой и квестами.
              </p>
              <div className="about-timeline__span" aria-hidden="true">
                <span>2020</span>
                <span className="about-timeline__span-line" />
                <span>2026</span>
              </div>
            </motion.div>

            <div className="about-timeline__track-wrap">
              <div className="about-timeline__rail" aria-hidden="true">
                <motion.div
                  className="about-timeline__progress"
                  style={{ scaleY: reduced ? 1 : timelineScroll }}
                />
              </div>

              <div className="about-timeline__list">
                {TIMELINE.map((step, idx) => (
                  <motion.div
                    key={step.year}
                    className="about-timeline__item"
                    initial={reduced ? false : { opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{ duration: 0.7, delay: Math.min(idx * 0.05, 0.25), ease: EXPO_OUT }}
                  >
                    <span className="about-timeline__dot" aria-hidden="true" />
                    <div className="about-timeline__card">
                      <span className="about-timeline__year">{step.year} год</span>
                      <h3 className="about-timeline__title">{step.title}</h3>
                      <p className="about-timeline__text">{step.text}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 5. ИНТЕРАКТИВНЫЙ SOCIAL HUB (BENTO) */}
      <section className="about-section about-socials">
        <Container>
          <motion.div
            className="about-socials__shell"
            initial={reduced ? false : { opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.85, ease: EXPO_OUT }}
          >
            <div className="about-socials__head">
              <span className="about-kicker about-kicker--light">На связи каждый день</span>
              <h2 className="about-socials__title">Присоединяйся к VAG&nbsp;Club&nbsp;21</h2>
              <p className="about-socials__subtitle">
                Все анонсы встреч, техпомощь, фотоотчёты и общение участников — в наших официальных каналах.
              </p>
            </div>

            <div className="about-socials__bento">
              {/* Главная крупная карточка — Telegram */}
              <Link
                href={SOCIAL.TELEGRAM}
                target="_blank"
                rel="noopener noreferrer"
                className="about-social-card about-social-card--tg"
                onClick={() => ymReach(YM_METHOD.REACH_GOAL, YM_ACTION.TELEGRAM_GROUP)}
              >
                <div className="about-social-card__top">
                  <span className="about-social-card__icon">
                    <SvgIcon name="telegram" />
                  </span>
                  <span className="about-social-card__pill">Основная площадка</span>
                </div>
                <div className="about-social-card__content">
                  <h3>Telegram-сообщество</h3>
                  <p>
                    Живой чат участников, оперативная помощь по ремонту и диагностике, голосования
                    и анонсы ближайших встреч.
                  </p>
                </div>
                <div className="about-social-card__cta">
                  <span>Вступить в чат</span>
                  <span className="about-social-card__arrow" aria-hidden="true">→</span>
                </div>
              </Link>

              {/* Instagram */}
              <Link
                href={SOCIAL.INSTAGRAM}
                target="_blank"
                rel="noopener noreferrer"
                className="about-social-card about-social-card--ig"
                onClick={() => ymReach(YM_METHOD.REACH_GOAL, YM_ACTION.INSTAGRAM)}
              >
                <div className="about-social-card__top">
                  <span className="about-social-card__icon">
                    <SvgIcon name="instagram" />
                  </span>
                  <span className="about-social-card__handle">@vag_club21</span>
                </div>
                <div className="about-social-card__content">
                  <h3>Instagram</h3>
                  <p>
                    Фотоотчёты со встреч и выездов, обзоры автомобилей участников и атмосфера клуба в кадрах.
                  </p>
                </div>
                <div className="about-social-card__cta">
                  <span>Смотреть ленту</span>
                  <span className="about-social-card__arrow" aria-hidden="true">→</span>
                </div>
              </Link>

              {/* Email + копирование в 1 клик */}
              <div className="about-social-card about-social-card--mail">
                <div className="about-social-card__top">
                  <span className="about-social-card__icon">
                    <SvgIcon name="email" />
                  </span>
                  <span className="about-social-card__handle">Партнёрам и СМИ</span>
                </div>
                <div className="about-social-card__content">
                  <h3>Почта клуба</h3>
                  <p>
                    По вопросам сотрудничества, организации мероприятий и размещения в каталоге партнёров.
                  </p>
                </div>
                <div className="about-social-card__mail-actions">
                  <a href={`mailto:${SOCIAL.EMAIL}`} className="about-social-card__mail-link">
                    {SOCIAL.EMAIL}
                  </a>
                  <button
                    type="button"
                    className="about-social-card__copy"
                    onClick={handleCopyEmail}
                  >
                    {copiedEmail ? 'Скопировано ✓' : 'Копировать'}
                  </button>
                </div>
              </div>

              {/* Быстрый вход в клубный гараж */}
              <Link href="/profile" className="about-social-card about-social-card--garage">
                <div className="about-social-card__top">
                  <span className="about-social-card__icon">
                    <SvgIcon name="vw" />
                  </span>
                  <span className="about-social-card__pill about-social-card__pill--accent">Профиль участника</span>
                </div>
                <div className="about-social-card__content">
                  <h3>Добавь авто в гараж</h3>
                  <p>
                    Зарегистрируйся, добавь свой VAG в клубный гараж и пользуйся скидками у всех партнёров.
                  </p>
                </div>
                <div className="about-social-card__cta">
                  <span>Открыть профиль</span>
                  <span className="about-social-card__arrow" aria-hidden="true">→</span>
                </div>
              </Link>
            </div>
          </motion.div>
        </Container>
      </section>

      {/* 6. ПАРТНЁРСКИЙ БАННЕР */}
      <section className="page-about__partner-banner">
        <Container>
          <PartnerBanner />
        </Container>
      </section>
    </AnimateSection>
  );
};

export default AboutContent;
