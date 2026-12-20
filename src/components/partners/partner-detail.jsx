'use client'

import styled from "styled-components";
import Breadcrumbs from "@/components/UI/breadcrumbs";
import Container from "@/components/container";
import H1 from "@/components/UI/h1";
import Image from "next/image";

// Import Swiper React components
import {Swiper, SwiperSlide} from 'swiper/react';
import {Autoplay, Pagination} from 'swiper/modules';
// Import Swiper styles
import 'swiper/css';
import 'swiper/css/effect-fade';
import 'swiper/css/pagination';
import {customTheme} from "@/styles/theme";
import AnimateSection from "@/components/blocks/animate-section";
import SvgIcon from "@/components/svg-icon";
import Link from "next/link";
import dynamic from "next/dynamic";

// Карта ниже первого экрана — грузим лениво, не тянем её JS в основной чанк
import { trackPartnerView, trackPartnerClick, appendPartnerUtm } from "@/services/partner-stats.service";
const YandexMap = dynamic(() => import("@/components/yandex-map"), {ssr: false});
import React, {useState, useEffect} from "react";
import PartnersLabels, {PartnersLabelsWrapper} from "@/components/partners/partners-labels";
import {useUser} from "@/hooks/useUser";
import {useLenis} from "lenis/react";
import {useQuery} from "@tanstack/react-query";
import PartnersService from "@/services/partners.service";
import Loader from "@/components/loader";
import { RichText } from "@payloadcms/richtext-lexical/react";
import { blogRichTextConverters } from "@/components/blog/blog-inline-media";
import { parseRichDescription } from "@/lib/lexical-converter";

// оверлей на время загрузки чанка с модалками: пользователь видит отклик сразу,
// а не паузу до открытия формы (на медленной сети чанк грузится 1-3 сек)
const ModalChunkLoading = styled.div`
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: rgba(0, 0, 0, 0.45);
`

// модалки (авторизация + инструкция) грузятся лениво — только после первого клика
const PartnerAttachModals = dynamic(() => import("./partner-attach-modals"), {
  ssr: false,
  loading: () => <ModalChunkLoading><Loader/></ModalChunkLoading>,
});

const PartnerWrap = styled(AnimateSection)`
    background-color: ${customTheme.color.greyLight};
`

const PartnerHero = styled.section`
    position: relative;
    min-height: 70dvh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;

    @media (min-width: ${customTheme.breakpoint.laptop}) {
        min-height: 100dvh;
    }
`

const PartnerSwiper = styled.div`
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    inset: 0;

    .swiper {
        height: 100%;

        .swiper-wrapper {
            align-items: stretch;
        }

        .swiper-slide {
            height: auto;

            img {
                width: 100%;
                height: 100%;
                max-height: 100dvh;
                object-fit: cover;
                object-position: center;
            }
        }
    }

    &::before {
        content: "";
        position: absolute;
        z-index: 2;
        inset: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(0deg, #000000 0%, transparent 80%);
        pointer-events: none;
    }

`

const PartnerInfo = styled.div`
    height: 100%;
    user-select: none;
    padding-block: 0 3rem;
    position: relative;
    z-index: 2;
    display: flex;
    flex-direction: column;

    @media (min-width: ${customTheme.breakpoint.tablet}) {
        pointer-events: none;
        padding-block: 12rem 8rem;
    }
`

const PartnerInfoBody = styled.div`
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    gap: 1.6rem;
    color: ${customTheme.color.white};

    @media (min-width: ${customTheme.breakpoint.tablet}) {
        gap: 2.4rem;
    }

    h1 {
        font-weight: 500;
        text-transform: uppercase;
        max-width: 72rem;
        pointer-events: none;
    }
`

const PartnerInfoDescription = styled.div`
    max-width: 105rem;
    font-size: 1.5rem;
    line-height: 1.7;

    @media (min-width: ${customTheme.breakpoint.mobile}) {
        font-size: clamp(1.5rem, 1.5vw, 1.7rem);
    }

    &.payload-richtext {
        white-space: normal;

        h1 {
            font-size: clamp(2.2rem, 2.8vw, 2.8rem);
            font-weight: 700;
            line-height: 1.28;
            margin: 2.6rem 0 1.2rem;
        }

        h2 {
            font-size: clamp(2rem, 2.4vw, 2.5rem);
            font-weight: 700;
            line-height: 1.3;
            margin: 2.8rem 0 1.2rem;
        }

        h3 {
            font-size: clamp(1.75rem, 2vw, 2.05rem);
            font-weight: 600;
            line-height: 1.35;
            margin: 2.2rem 0 1rem;
        }

        h4 {
            font-size: clamp(1.6rem, 1.7vw, 1.8rem);
            font-weight: 600;
            line-height: 1.4;
            margin: 1.8rem 0 0.8rem;
        }

        p,
        li,
        ol,
        ul,
        a {
            font-size: clamp(1.5rem, 1.5vw, 1.7rem);
            line-height: 1.75;
        }

        p {
            margin: 0 0 1.4rem;
        }

        ul,
        ol {
            margin: 1.2rem 0 1.6rem;
        }

        .list-bullet li {
            padding-left: 1.8rem;

            &::before {
                top: 1.15rem;
            }
        }

        > div > :first-child {
            margin-top: 0;
        }
    }
`

const PartnerInfoAddress = styled.div`
    margin-top: 2rem;
    font-weight: 500;
    color: ${customTheme.color.primaryDark};

    @media (min-width: ${customTheme.breakpoint.tablet}) {
        margin-top: 3rem;
    }
    
    a {
        color: inherit;
        
        &:hover {
            color: ${customTheme.color.primary};
        }
    }
`

const PartnerDiscount = styled.div`
    position: relative;
    margin-top: 2rem;
    font-weight: 500;
    font-size: 1.3rem;
    color: ${customTheme.color.white};
    padding-block: 1.6rem;
    line-height: 1.5;
    padding-inline: 2rem;
    z-index: 1;
    border-radius: ${customTheme.radius.r10};
    overflow: hidden;
    max-width: max-content;
    
    b {
        font-weight: 600;
        font-size: 1.5rem;
    }

    @media (min-width: ${customTheme.breakpoint.tablet}) {
        margin-top: 3rem;
        padding-block: 2rem;
        font-size: 1.5rem;

        b {
            font-size: 1.8rem;
        }
    }
    
    &:after {
        content: "";
        z-index: -1;
        background-image: linear-gradient(135deg, #2c2928 0 33%, #e31e23 33% 66%, #eccb00 66% 100%);
        width: 100%;
        height: 100%;
        position: absolute;
        top: 0;
        left: 0;
    }
`

const PartnerTagList = styled.ul`
    display: flex;
    align-items: center;
    gap: 0 1rem;
    overflow-x: auto;
    margin-inline: -1.5rem;
    padding-inline: 1.5rem;
    
    &::-webkit-scrollbar {
        display: none;
    }
    
    @media (min-width: ${customTheme.breakpoint.tablet}) {
        gap: 1.6rem 1rem;
        margin-inline: 0;
        padding-inline: 0;
        flex-wrap: wrap;
        max-width: 72rem;
    }
`

const PartnerTag = styled.span`
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: ${customTheme.radius.r30};
    border: 1px solid ${customTheme.color.white};
    background-color: ${customTheme.color.white};
    color: ${customTheme.color.primaryDark};
    padding-block: 1rem;
    padding-inline: 1.6rem;
    font-size: 1.2rem;
    max-width: max-content;
    white-space: nowrap;

    @media (min-width: ${customTheme.breakpoint.tablet}) {
        font-size: clamp(1.2rem, 5vw, 1.4rem);
        padding-block: 1.2rem;
        padding-inline: 2rem;
    }
`

const PartnerMain = styled.section`
    padding-block: clamp(3rem, 5vw, 5rem) clamp(5rem, 5vw, 10rem);
    
    ${PartnersLabelsWrapper} {
        padding-top: clamp(5rem, 5vw, 10rem);
    }
`

const PartnerContacts = styled.div`
    padding-block: 2rem;
    padding-inline: 2rem;
    background-color: ${customTheme.color.white};

    & > h2 {
        font-size: clamp(1.5rem, 5vw, 2rem);
        font-weight: 500;
    }
`

const PartnerContactsColumns = styled.div`
    margin-top: clamp(2rem, 5vw, 4rem);
    display: flex;
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 3rem;
`

const PartnerContactsColumn = styled.div`
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
    gap: 1.6rem;

    & > h3 {
        font-size: 1.3rem;
        color: ${customTheme.color.black};
        opacity: .8;

        @media (min-width: ${customTheme.breakpoint.mobile}) {
            font-size: clamp(1.4rem, 5vw, 1.6rem);
        }
    }

    & > ul {
        display: flex;
        flex-direction: column;
        gap: 1.6rem;

        li {

            a {
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 1rem;
                max-width: max-content;
                color: ${customTheme.color.primaryDark};
                font-size: 1.25rem;

                @media (min-width: ${customTheme.breakpoint.mobile}) {
                    font-size: clamp(1.25rem, 5vw, 1.5rem);
                }

                span {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 2rem;
                    height: 2rem;

                    @media (min-width: ${customTheme.breakpoint.mobile}) {
                        width: 2.4rem;
                        height: 2.4rem;
                    }


                    svg {
                        width: 100%;
                        height: 100%;
                        color: ${customTheme.color.primary};
                    }
                }

                &:hover {
                    color: ${customTheme.color.primary};
                }
            }
        }
    }

    &.socials {
        & > ul {
            flex-direction: row;
            flex-wrap: wrap;
            gap: 1.6rem 1rem;

            li {

                a {
                    padding: 1rem;
                    border: 1px solid ${customTheme.color.greyLight};
                    background-color: ${customTheme.color.greyLight};
                    border-radius: ${customTheme.radius.r10};

                    &:hover {
                        svg {
                            transform: scale(1.1);
                        }
                    }
                }
            }
        }
    }
`

const PartnerMap = styled.div`

`

const PartnerFooter = styled.div`
    margin-top: 3rem;
    border-radius: ${customTheme.radius.r15};
    overflow: hidden;
`

const PartnerMapInner = styled.div`
    height: 35rem;
    overflow: hidden;

    @media (min-width: ${customTheme.breakpoint.tablet}) {
        height: 40rem;
    }
`

const PartnerNote = styled.p`
    margin-top: 2rem;
    padding-block: 2rem;
    padding-inline: 2rem;
    color: rgb(40 40 40);
    background-color: ${customTheme.color.white};
    border-radius: ${customTheme.radius.r15};
    font-size: 1.2rem;
    font-weight: 500;
    line-height: 1.5;

    @media (min-width: ${customTheme.breakpoint.tablet}) {
        font-size: 1.4rem;
        font-weight: 500;
        color: rgb(40 40 40);
    }
    
    a {
        color: ${customTheme.color.primary};
        text-decoration: underline;
        text-underline-offset: .5rem;
    }
`

const PartnerAttach = styled.p`
    margin-top: 2rem;
    padding-block: 2rem;
    padding-inline: 2rem;
    color: rgb(40 40 40);
    background-color: ${customTheme.color.white};
    border-radius: ${customTheme.radius.r15};
    font-size: 1.2rem;
    font-weight: 500;
    line-height: 1.5;

    @media (min-width: ${customTheme.breakpoint.tablet}) {
        font-size: 1.4rem;
        font-weight: 500;
        color: rgb(40 40 40);
    }

    button {
        color: ${customTheme.color.red};
        text-decoration: underline;
        text-underline-offset: .5rem;
    }
`

const PartnerPagination = styled.div`
    display: flex;
    align-items: center;
    gap: .8rem;
    pointer-events: auto;
    max-width: 30rem;
    
    &:empty {
        display: none;
    }

    .swiper-pagination-bullet {
        flex: 0 1 5rem;
        width: auto;
        height: .2rem;
        margin: 0;
        border-radius: ${customTheme.radius.r20};
        background-color: ${customTheme.color.white};
        opacity: 1;
        cursor: pointer;
        transition: opacity ${customTheme.transition.small},
        flex ${customTheme.transition.small},
        background-color ${customTheme.transition.small};
    }

    .swiper-pagination-bullet-active {
        flex: 1 1 70%;
        background-color: ${customTheme.color.primary};
    }
`

const PartnerDetail = ({partnerData, breadcrumbs = []}) => {

  const {user} = useUser();

  // занята ли компания (прикреплена ли к какому-либо пользователю) — по данным бэка.
  // Блок «оставить заявку» показываем только если компания точно свободна.
  const {data: attachedData} = useQuery({
    queryKey: ['company-attached', partnerData?.id],
    queryFn: () => PartnersService.fetchCompanyAttached(partnerData.id),
    enabled: !!partnerData?.id,
    staleTime: 60_000,
  });
  const isCompanyFree = attachedData?.data?.attached === false;

  const [isAuthModalActive, setIsAuthModalActive] = useState(false);
  const [isInstructionModalActive, setIsInstructionModalActive] = useState(false);
  // после первого открытия модалки остаются смонтированными (для анимации закрытия)
  const [modalsRequested, setModalsRequested] = useState(false);
  // пользователь кликнул «оставить заявку», будучи анонимом — после логина
  // сразу показываем инструкцию, не заставляя нажимать кнопку повторно
  const [pendingInstruction, setPendingInstruction] = useState(false);

  useLenis((lenis) => {
    lenis._isLocked = isAuthModalActive || isInstructionModalActive
  })

  const handleAttachClick = () => {
    setModalsRequested(true)
    if (user && user?.data) {
      setIsInstructionModalActive(true)
    } else {
      setPendingInstruction(true)
      setIsAuthModalActive(true)
    }
  }

  // авторизация завершилась (AuthForm сам закрыл свою модалку) → открываем инструкцию
  useEffect(() => {
    if (pendingInstruction && user && user?.data) {
      setPendingInstruction(false)
      setIsAuthModalActive(false)
      setIsInstructionModalActive(true)
    }
  }, [user, pendingInstruction])

  // Трекинг уникального просмотра страницы партнёра
  useEffect(() => {
    if (partnerData?.slug) {
      trackPartnerView(partnerData.slug);
    }
  }, [partnerData?.slug]);

  const handleTrackClick = (target) => () => {
    if (partnerData?.slug) {
      trackPartnerClick(partnerData.slug, target);
    }
  };

  const closeAuthModal = () => {
    setPendingInstruction(false)
    setIsAuthModalActive(false)
  }

  const closeInstructionModal = () => {
    setIsInstructionModalActive(false)
  }

  return (
    <PartnerWrap as="div">
      <PartnerHero>
        {!!partnerData?.gallery?.length ? (
          <PartnerSwiper>
            <Swiper
              modules={[Autoplay, Pagination]}
              effect="fade"
              loop={partnerData.gallery.length >= 3}
              spaceBetween={0}
              slidesPerView="auto"
              speed={1500}
              autoplay={{
                delay: 20000,
              }}
              pagination={{
                el: '.partner-hero__pagination',
                clickable: true,
              }}
            >
              {partnerData.gallery.map((slide, index) => (
                <SwiperSlide key={slide?.id}>
                  <Image
                    loading={index === 0 ? "eager" : "lazy"}
                    src={slide?.url}
                    alt={slide?.alt || `${partnerData?.title || 'Партнёр VAGClub21'} — фото ${index + 1}`}
                    width={1920}
                    height={500}
                  />
                </SwiperSlide>
              ))}
            </Swiper>
          </PartnerSwiper>
        ) : <div style={{backgroundColor: customTheme.color.greyLight, height: '100%'}}></div>}
        <PartnerInfo>
          <Container>
            <PartnerInfoBody>
              <H1>{partnerData?.title}</H1>
              {partnerData?.categories?.length && (
                <PartnerTagList>
                  {partnerData.categories.map(category => (
                    <li key={category.id}>
                      <PartnerTag>{category.title}</PartnerTag>
                    </li>
                  ))}
                </PartnerTagList>
              )}
              {partnerData?.gallery?.length > 1 && (
                <PartnerPagination className="partner-hero__pagination"/>
              )}
            </PartnerInfoBody>
          </Container>
        </PartnerInfo>
      </PartnerHero>
      <PartnerMain>
        <Container>
          <Breadcrumbs items={breadcrumbs} />
          {partnerData?.description && (() => {
            const richDesc = parseRichDescription(partnerData.description);
            return (
              <PartnerInfoDescription className={richDesc ? 'payload-richtext' : undefined}>
                {richDesc ? (
                  <RichText data={richDesc} converters={blogRichTextConverters} />
                ) : (
                  <p style={{ whiteSpace: 'pre-wrap' }}>{partnerData.description}</p>
                )}
                {partnerData?.discount && (
                  <PartnerDiscount>
                    Компания предоставляет клубную скидку до&nbsp;<b>{partnerData?.discount}%</b>
                  </PartnerDiscount>
                )}
                {partnerData?.address && (
                  <PartnerInfoAddress>
                    {partnerData?.contacts?.yandexMaps ? (
                      <Link
                        href={partnerData?.contacts?.yandexMaps}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={handleTrackClick('yandex_maps')}
                      >
                        | {partnerData.address}
                      </Link>) : (
                      <p>
                        | {partnerData.address}
                      </p>
                    )}
                  </PartnerInfoAddress>)}
              </PartnerInfoDescription>
            );
          })()}
          <PartnerFooter>
            {partnerData?.contacts && (
              <PartnerContacts>
                <h2>Контакты</h2>
                <PartnerContactsColumns>
                  {!!partnerData.contacts?.phones?.length && (
                    <PartnerContactsColumn>
                      <h3>Позвонить</h3>
                      <ul>
                        {partnerData.contacts.phones.map((phone) => (
                          <li key={phone.id}>
                            <Link href={`tel:${phone.phone}`} onClick={handleTrackClick('phone')}>
                            <span>
                              <SvgIcon name="phone"/>
                            </span>
                              {phone.phone}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </PartnerContactsColumn>
                  )}
                  {(partnerData.contacts?.telegram || partnerData.contacts?.instagram || partnerData.contacts?.max || partnerData.contacts?.vk || partnerData.contacts?.avito || partnerData.contacts?.site) && (
                    <PartnerContactsColumn className="socials">
                      <h3>Всегда на связи</h3>
                      <ul>
                        {partnerData.contacts?.telegram && (
                          <li>
                            <Link
                              href={partnerData.contacts.telegram}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Telegram ${partnerData.title || ''}`.trim()}
                              onClick={handleTrackClick('telegram')}
                            >
                            <span>
                              <SvgIcon name="telegram"/>
                            </span>
                            </Link>
                          </li>
                        )}
                        {partnerData.contacts?.instagram && (
                          <li>
                            <Link
                              href={partnerData.contacts.instagram}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Instagram ${partnerData.title || ''}`.trim()}
                              onClick={handleTrackClick('instagram')}
                            >
                            <span>
                              <SvgIcon name="instagram"/>
                            </span>
                            </Link>
                          </li>
                        )}
                        {partnerData.contacts?.vk && (
                          <li>
                            <Link
                              href={partnerData.contacts.vk}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`ВКонтакте ${partnerData.title || ''}`.trim()}
                              onClick={handleTrackClick('vk')}
                            >
                            <span>
                              <SvgIcon name="vk"/>
                            </span>
                            </Link>
                          </li>
                        )}
                        {partnerData.contacts?.max && (
                          <li>
                            <Link
                              href={partnerData.contacts.max}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`MAX ${partnerData.title || ''}`.trim()}
                              onClick={handleTrackClick('max')}
                            >
                            <span>
                              <SvgIcon name="max_messenger"/>
                            </span>
                            </Link>
                          </li>
                        )}
                        {partnerData.contacts?.avito && (
                          <li>
                            <Link
                              href={partnerData.contacts.avito}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Авито ${partnerData.title || ''}`.trim()}
                              onClick={handleTrackClick('avito')}
                            >
                            <span>
                              <SvgIcon name="avito"/>
                            </span>
                            </Link>
                          </li>
                        )}
                        {partnerData.contacts?.site && (
                          <li>
                            <Link
                              href={appendPartnerUtm(partnerData.contacts.site, partnerData.slug)}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Сайт ${partnerData.title || ''}`.trim()}
                              onClick={handleTrackClick('site')}
                            >
                            <span>
                              <SvgIcon name="site"/>
                            </span>
                            </Link>
                          </li>
                        )}
                      </ul>
                    </PartnerContactsColumn>
                  )}
                  {!!partnerData.contacts?.emails?.length && (
                    <PartnerContactsColumn>
                      <h3>Написать на почту</h3>
                      <ul>
                        {partnerData.contacts.emails.map((email) => (
                          <li key={email.id}>
                            <Link href={`mailto:${email.email}`} onClick={handleTrackClick('email')}>
                            <span>
                              <SvgIcon name="email"/>
                            </span>
                              {email.email}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </PartnerContactsColumn>
                  )}
                </PartnerContactsColumns>
              </PartnerContacts>
            )}
            {partnerData?.coordinates && (partnerData.coordinates?.lat && partnerData.coordinates?.lng) && (
              <PartnerMap>
                <PartnerMapInner>
                  <YandexMap
                    coordinates={Object.values(partnerData.coordinates)}
                    zoom={17}
                    placemarkOptions={{
                      link: partnerData?.contacts?.yandexMaps,
                    }}
                  />
                </PartnerMapInner>
              </PartnerMap>
            )}
          </PartnerFooter>
          <PartnerNote>
            Администрация автоклуба не&nbsp;отвечает напрямую за&nbsp;услуги партнеров клуба, но&nbsp;всегда готовы помочь разобраться в&nbsp;сложных ситуациях. Если вопрос не&nbsp;удалось решить на&nbsp;месте, пожалуйста, свяжитесь с&nbsp;<Link href="https://t.me/billycreis" target="_blank" rel="noopener noreferrer">главным администратором</Link>&nbsp;&mdash; мы&nbsp;найдем решение.
          </PartnerNote>
          {isCompanyFree && (
            <PartnerAttach>
              Если это ваша компания и&nbsp;в&nbsp;информации есть неточность, оставьте заявку&nbsp;<button type="button" aria-label="Заявка на прикрепление компании" onClick={handleAttachClick}>здесь</button>
            </PartnerAttach>
          )}
        </Container>
        <PartnersLabels />
      </PartnerMain>
      {modalsRequested && (
        <PartnerAttachModals
          isAuthModalActive={isAuthModalActive}
          closeAuthModal={closeAuthModal}
          isInstructionModalActive={isInstructionModalActive}
          closeInstructionModal={closeInstructionModal}
          companyId={partnerData?.id}
          companyName={partnerData?.title}
          chatId={user?.data?.chatId}
        />
      )}
    </PartnerWrap>
  );
};

export default PartnerDetail;
