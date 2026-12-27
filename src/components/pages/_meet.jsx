"use client"
import React, {useEffect, useState} from 'react';
import Breadcrumbs from "@/components/UI/breadcrumbs";
import {useMeet} from "@/hooks/useMeet";
import {RichText} from "@payloadcms/richtext-lexical/react";
import {blogRichTextConverters} from "@/components/blog/blog-inline-media";
import Loading from "@/components/loading";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import {SOCIAL} from "@/constants";
import MeetNotifyButton from "@/components/notifications/meet-notify-button";

// Карта ниже первого экрана — грузим лениво, не тянем её JS в основной чанк
const YandexMap = dynamic(() => import("@/components/yandex-map"), {ssr: false});
import AnimateSection from "@/components/blocks/animate-section";

import dayjs from "dayjs";
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import 'dayjs/locale/ru';
import H1 from "@/components/UI/h1";

dayjs.extend(utc);
dayjs.extend(timezone);


const Meet = ({meetData, initialIsCurrent = false, forceCurrent = false, breadcrumbs = []}) => {

  // useMeet ждёт формат {data: {meet}} — оборачиваем серверный JSON
  const {meet, isLoading, meetDate, meetTimezone} = useMeet(meetData ? {data: meetData} : undefined);

  const [isCurrent, setIsCurrent] = useState(forceCurrent || initialIsCurrent);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);

    if (forceCurrent) {
      setIsCurrent(true);
      return;
    }

    if (meetDate) {
      const now = dayjs();
      const eventDate = dayjs(meetDate).tz(meetTimezone || 'Europe/Moscow');
      setIsCurrent(now.isBefore(eventDate));
    }
  }, [meetDate, meetTimezone, forceCurrent]);

  // isMounted убран из условия: он блокировал SSR-рендер (сервер отдавал только лоадер)
  if (isLoading) {
    return <Loading/>;
  }

  return (
    <AnimateSection className={"meet ppt ppb"}>
      <div className="container">
        <Breadcrumbs items={breadcrumbs} />
        <H1 className="meet__title pageTitle">Встреча клуба</H1>
        <div className="meet__body">
          {meet && isCurrent ? (
            <div className="meet__wrap">
              {meet?.title && <h2 className="meet-info__title">{meet.title}</h2>}
              <div className="meet-info">
                {meet?.description && (
                  <div className="meet-info__description">
                    <h3 className="meet-info__group-title">Описание:</h3>
                    <RichText data={meet.description} converters={blogRichTextConverters}/>
                  </div>
                )}
                {meet?.address && (
                  <div className="meet-info__address">
                    <h3 className="meet-info__group-title">Место встречи:</h3>
                    {!meet?.address_link ? (
                      <p>{meet.address}</p>) : (
                      <Link
                        href={meet.address_link}
                        target="_blank"
                        rel="noopener noreferrer"
                      >{meet.address}</Link>
                    )}
                  </div>
                )}
                {meet?.date && (
                  <div className="meet-info__date">
                    <h3 className="meet-info__group-title">Дата встречи:</h3>
                    <time dateTime={meet.date}>
                      {dayjs(meet?.date)
                        .tz(meet?.date_tz || 'Europe/Moscow')
                        .locale('ru')
                        .format('DD MMMM YYYY HH:mm')
                      }
                    </time>
                  </div>
                )}
                <div style={{ marginTop: '1.6rem' }}>
                  <MeetNotifyButton />
                </div>
              </div>
              {meet?.coordinates && (
                <div className="meet-map">
                  <div className="meet-map__element">
                    <YandexMap
                      coordinates={Object.values(meet.coordinates)}
                      zoom={17}
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="meet-empty">
              <div className="meet-empty__content">
                <span className="meet-empty__kicker">Клубные встречи · Чебоксары</span>
                <h2 className="meet-empty__title">Следующую встречу скоро объявим</h2>
                <p className="meet-empty__desc">
                  Встречи клуба проходят раз в&nbsp;месяц&nbsp;&mdash; собираемся пообщаться вживую, познакомиться с&nbsp;новыми участниками и&nbsp;посмотреть автомобили сообщества. Точную дату, время и&nbsp;место сбора всегда сообщаем заранее на&nbsp;этой странице и&nbsp;в&nbsp;нашем Telegram-чате.
                </p>

                <div className="meet-empty__facts">
                  <div className="meet-empty__fact">
                    <span className="meet-empty__fact-label">Как часто</span>
                    <span className="meet-empty__fact-val">Раз в месяц</span>
                  </div>
                  <div className="meet-empty__fact">
                    <span className="meet-empty__fact-label">Оповещения</span>
                    <span className="meet-empty__fact-val">Заранее в Telegram</span>
                  </div>
                  <div className="meet-empty__fact">
                    <span className="meet-empty__fact-label">Вход</span>
                    <span className="meet-empty__fact-val">Свободный для&nbsp;всех владельцев VAG</span>
                  </div>
                </div>

                <div className="meet-empty__actions">
                  <Link
                    href={SOCIAL.TELEGRAM}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="meet-empty__btn meet-empty__btn--primary"
                  >
                    Следить в Telegram
                  </Link>
                  <Link href="/cars" className="meet-empty__btn meet-empty__btn--ghost">
                    Гараж клуба
                  </Link>
                </div>
                <div style={{ marginTop: '1.4rem' }}>
                  <MeetNotifyButton />
                </div>
              </div>

              <div className="meet-empty__media">
                <Image
                  src="/images/about/1.webp"
                  alt="Встречи автоклуба VAGCLUB21"
                  width={900}
                  height={640}
                  quality={90}
                  sizes="(max-width: 992px) 100vw, 50vw"
                  className="meet-empty__img"
                />
                <div className="meet-empty__caption">
                  <span>Живые встречи VAGCLUB21</span>
                  <span>21 RUS</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AnimateSection>
  );
};

export default Meet;


