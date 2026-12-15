'use client'

import {PUBLIC_API_URL} from "@/constants";
import Breadcrumbs from "@/components/UI/breadcrumbs";
import {getImageObjectPosition} from "@/utils/imageFocal";
import {Swiper, SwiperSlide} from 'swiper/react';
import {EffectFade, Pagination} from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-fade';
import 'swiper/css/pagination';
import Link from "next/link";
import Drive2Icon from "@/components/icons/drive2-icon";
import {useEffect, useMemo, useRef, useState} from "react";
import {Image} from "antd";
import CarsOthers from "@/components/cars/cars-others";
import SvgIcon from "@/components/svg-icon";
import styled from "styled-components";
import Container from "@/components/container";
import AnimateSection from "@/components/blocks/animate-section";
import BackButton from "@/components/back-button";
import {customTheme} from "@/styles/theme";
import dayjs from "dayjs";
import "dayjs/locale/ru";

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

function parseRussianPlate(raw) {
  if (!raw) return null;
  const clean = String(raw).replace(/\s+/g, '').toUpperCase();
  // Standard Russian plate: 1 letter + 3 digits + 2 letters + 2-3 region digits (e.g. М242КР21)
  const m = clean.match(/^([АВЕКМНОРСТУХABEKMHOPCTYX])(\d{3})([АВЕКМНОРСТУХABEKMHOPCTYX]{2})(\d{2,3})$/);
  if (m) {
    return {
      isStandard: true,
      prefix: m[1],
      digits: m[2],
      suffix: m[3],
      region: m[4],
    };
  }
  return { isStandard: false, raw: clean };
}

const Wrapper = styled.div`
    background-color: ${customTheme.color.secondary};
`

const Body = styled.div`
    display: flex;
    flex-direction: column;
    gap: 5rem 0;

    @media (min-width: ${customTheme.breakpoint.tablet}) {
        gap: 8rem 0;
    }
`

const TopBar = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 2rem;
`

const Main = styled(AnimateSection)`
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 2.8rem;
    align-items: start;

    @media (min-width: ${customTheme.breakpoint.semiDesktop}) {
        grid-template-columns: minmax(0, 1.18fr) minmax(0, 0.82fr);
        gap: 4rem;
    }
`

const Footer = styled(AnimateSection)`
`

const GalleryColumn = styled.div`
    width: 100%;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 1.2rem;

    @media (min-width: ${customTheme.breakpoint.semiDesktop}) {
        position: sticky;
        top: 12rem;
    }
`

const Gallery = styled.div`
    position: relative;
    width: 100%;
    min-width: 0;
    aspect-ratio: 1 / 1;
    border-radius: 2rem;
    overflow: hidden;
    border: 1px solid rgba(24, 34, 50, 0.08);
    box-shadow: 0 1.4rem 3.8rem rgba(24, 34, 50, 0.1);
    background-color: #0e1520;

    @media (min-width: ${customTheme.breakpoint.tablet}) {
        aspect-ratio: 4 / 3;
    }

    &:hover {
        .car-detail__nav {
            opacity: 1;
            transform: translateY(-50%) scale(1);
        }
    }

    .swiper {
        width: 100%;
        height: 100%;

        .swiper-wrapper {
            height: 100%;
        }

        .swiper-slide {
            position: relative;
            width: 100%;
            height: 100%;
            cursor: zoom-in;
            overflow: hidden;
            background-color: #0e1520;

            &::after {
                content: '';
                position: absolute;
                left: 0;
                right: 0;
                bottom: 0;
                height: 7rem;
                background: linear-gradient(to top, rgba(13, 21, 32, 0.42), transparent);
                pointer-events: none;
                z-index: 3;
            }

            .ant-image.ant-image {
                display: block;
                width: 100%;
                height: 100%;
                position: relative;
                z-index: 2;

                img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    object-position: center;
                    display: block;
                    transform: scale(1.05);
                    transition: transform 0.9s cubic-bezier(0.16, 1, 0.3, 1);
                }

                .ant-image-cover {
                    display: none;
                }
            }

            &.swiper-slide-active {
                .ant-image.ant-image img {
                    transform: scale(1);
                }
            }
        }

        .swiper-pagination {
            bottom: 1.6rem;
            z-index: 4;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0.6rem;
            pointer-events: none;
        }

        .swiper-pagination-bullet {
            pointer-events: auto;
            width: 0.7rem;
            height: 0.7rem;
            margin: 0;
            background-color: rgba(255, 255, 255, 0.45);
            opacity: 1;
            box-shadow: 0 1px 4px rgba(0, 0, 0, 0.28);
            transition: width 0.45s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.35s ease;
        }

        .swiper-pagination-bullet-active {
            width: 2.6rem;
            border-radius: 999px;
            background-color: ${customTheme.color.white};
        }
    }

    .car-detail__nav {
        position: absolute;
        top: 50%;
        z-index: 5;
        width: 4.4rem;
        height: 4.4rem;
        border-radius: 50%;
        display: none;
        align-items: center;
        justify-content: center;
        background-color: rgba(255, 255, 255, 0.9);
        color: ${customTheme.color.primaryDark};
        border: 1px solid rgba(24, 34, 50, 0.08);
        box-shadow: 0 0.8rem 2.4rem rgba(14, 21, 32, 0.18);
        opacity: 0;
        transform: translateY(-50%) scale(0.92);
        transition:
            opacity 0.45s cubic-bezier(0.16, 1, 0.3, 1),
            transform 0.45s cubic-bezier(0.16, 1, 0.3, 1),
            background-color 0.3s ease,
            color 0.3s ease;

        @media (min-width: ${customTheme.breakpoint.tablet}) {
            display: inline-flex;
        }

        svg {
            width: 1.8rem;
            height: 1.8rem;
        }

        &:hover {
            background-color: ${customTheme.color.primaryDark};
            color: ${customTheme.color.white};
        }

        &--prev {
            left: 1.6rem;
        }

        &--next {
            right: 1.6rem;
        }
    }

    .car-detail__counter {
        position: absolute;
        right: 1.6rem;
        bottom: 1.4rem;
        z-index: 5;
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        padding: 0.55rem 1.1rem;
        border-radius: 999px;
        background-color: rgba(14, 21, 32, 0.62);
        border: 1px solid rgba(255, 255, 255, 0.18);
        color: rgba(255, 255, 255, 0.72);
        font-family: ${customTheme.font.primary};
        font-size: 1.15rem;
        font-weight: 500;
        line-height: 1;
        pointer-events: none;

        strong {
            color: ${customTheme.color.white};
            font-weight: 700;
        }
    }

    .car-detail__placeholder {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        align-items: center;
        width: 100%;
        height: 100%;
        min-height: 32rem;
        padding: 4rem 2rem;
        background: linear-gradient(145deg, #182232 0%, #0d1520 100%);
        box-sizing: border-box;

        &-badge {
            font-size: 1.3rem;
            letter-spacing: 0.28em;
            text-transform: uppercase;
            color: rgba(255, 255, 255, 0.5);
            font-weight: 600;
        }

        &-info {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 1.6rem;
        }

        &-title {
            font-size: clamp(2.2rem, 3vw, 3rem);
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            color: #ffffff;
            text-align: center;
        }

        &-plate {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 0.6rem 2.2rem;
            background: #ffffff;
            color: #111111;
            border: 2px solid #111111;
            border-radius: 8px;
            font-weight: 700;
            font-size: 2.2rem;
            letter-spacing: 0.12em;
            font-family: ${customTheme.font.primary};
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
        }

        &-note {
            font-size: 1.4rem;
            color: rgba(255, 255, 255, 0.65);
        }
    }

    .drive2 {
        position: absolute;
        top: 1.2rem;
        right: 1.2rem;
        z-index: 5;
        border-radius: 1rem;
        overflow: hidden;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    }
`

const InfoCard = styled.div`
    min-width: 0;
    background-color: ${customTheme.color.white};
    border: 1px solid #e4e9f0;
    border-radius: 1.6rem;
    padding: 2.2rem 2rem;
    display: flex;
    flex-direction: column;
    gap: 2.2rem;
    box-shadow: 0 8px 26px rgba(24, 34, 50, 0.05);

    @media (min-width: ${customTheme.breakpoint.tablet}) {
        padding: 2.8rem 3rem;
        gap: 2.4rem;
    }
`

const HeaderBlock = styled.div`
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
`

const BrandKicker = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
`

const KickerText = styled.span`
    font-family: ${customTheme.font.primary};
    font-size: 1.15rem;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: ${customTheme.color.primary};
`

const YearBadge = styled.span`
    display: inline-flex;
    align-items: center;
    padding: 0.35rem 0.9rem;
    border-radius: 999px;
    background-color: ${customTheme.color.lightBlue};
    border: 1px solid #dce5f2;
    font-family: ${customTheme.font.primary};
    font-size: 1.2rem;
    font-weight: 600;
    color: ${customTheme.color.primaryDark};
`

const CarTitle = styled.h1`
    font-family: ${customTheme.font.secondary};
    font-size: clamp(2.4rem, 3vw, 3.4rem);
    font-weight: 700;
    line-height: 1.15;
    letter-spacing: -0.02em;
    color: ${customTheme.color.primaryDark};
`

const CarTitleDetail = styled.span`
    font-weight: 500;
    font-size: 0.62em;
    color: #5c6878;
    letter-spacing: 0.01em;
    white-space: nowrap;
`

const PlateWrap = styled.div`
    display: flex;
    align-items: center;
`

const RussianPlate = styled.div`
    display: inline-flex;
    align-items: stretch;
    background-color: #ffffff;
    border: 2px solid #182232;
    border-radius: 0.7rem;
    overflow: hidden;
    box-shadow: 0 3px 10px rgba(24, 34, 50, 0.08);

    .plate-main {
        display: flex;
        align-items: baseline;
        gap: 0.35rem;
        padding: 0.65rem 1.25rem;
        font-family: ${customTheme.font.primary};
        font-weight: 700;
        color: #182232;
        line-height: 1;
    }

    .plate-letter {
        font-size: 1.7rem;
    }

    .plate-digits {
        font-size: 2.3rem;
        letter-spacing: 0.04em;
    }

    .plate-raw {
        font-size: 1.8rem;
        letter-spacing: 0.08em;
    }

    .plate-region {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 0.45rem 0.85rem;
        border-left: 2px solid #182232;
        background-color: #fbfcfd;
        gap: 0.25rem;
        line-height: 1;
    }

    .plate-code {
        font-family: ${customTheme.font.primary};
        font-size: 1.45rem;
        font-weight: 700;
        color: #182232;
    }

    .plate-rus {
        display: inline-flex;
        align-items: center;
        gap: 0.3rem;
        font-family: ${customTheme.font.primary};
        font-size: 0.75rem;
        font-weight: 600;
        color: #465366;
    }

    .plate-flag {
        display: inline-block;
        width: 1.15rem;
        height: 0.78rem;
        border: 0.5px solid rgba(24, 34, 50, 0.25);
        background: linear-gradient(
            180deg,
            #ffffff 0 33.33%,
            #004c9d 33.33% 66.66%,
            #e31e23 66.66% 100%
        );
    }
`

const OwnerCard = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1.4rem;
    padding: 1.4rem 1.6rem;
    border-radius: 1.2rem;
    background-color: ${customTheme.color.lightBlue};
    border: 1px solid #e1e9f4;
`

const OwnerLeft = styled.div`
    display: flex;
    align-items: center;
    gap: 1.2rem;
    min-width: 0;
`

const OwnerAvatar = styled.div`
    width: 4.4rem;
    height: 4.4rem;
    border-radius: 50%;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: ${({ $bg }) => $bg || customTheme.color.primary};
    color: #ffffff;
    font-family: ${customTheme.font.secondary};
    font-size: 1.7rem;
    font-weight: 700;
    text-transform: uppercase;
`

const OwnerMeta = styled.div`
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    min-width: 0;

    span {
        font-family: ${customTheme.font.primary};
        font-size: 1.05rem;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: #6b7687;
    }

    strong {
        font-family: ${customTheme.font.secondary};
        font-size: 1.65rem;
        font-weight: 600;
        color: ${customTheme.color.primaryDark};
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
`

const OwnerLinks = styled.div`
    display: flex;
    align-items: center;
    gap: 0.8rem;
    flex-shrink: 0;

    a {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 3.8rem;
        height: 3.8rem;
        border-radius: 0.9rem;
        background-color: #ffffff;
        border: 1px solid #dce5f2;
        color: ${customTheme.color.primaryDark};
        transition: border-color 0.2s ease, color 0.2s ease, transform 0.2s ease;

        &:hover {
            border-color: ${customTheme.color.primary};
            color: ${customTheme.color.primary};
            transform: translateY(-1px);
        }

        svg {
            width: 2rem;
            height: 2rem;
        }
    }
`

const SpecsGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.2rem;
`

const SpecItem = styled.div`
    padding: 1.2rem 1.4rem;
    border-radius: 1rem;
    background-color: #f9fafc;
    border: 1px solid #ebeff5;
    display: flex;
    flex-direction: column;
    gap: 0.4rem;

    span {
        font-family: ${customTheme.font.primary};
        font-size: 1.05rem;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: #6b7687;
    }

    p {
        font-family: ${customTheme.font.secondary};
        font-size: 1.55rem;
        font-weight: 600;
        color: ${customTheme.color.primaryDark};
        word-break: break-word;
    }
`

const InfoNote = styled.div`
    position: relative;
    padding: 1.4rem 1.8rem 1.4rem 2.2rem;
    border-radius: 1.1rem;
    background-color: #f9fafc;
    border: 1px solid #ebeff5;
    overflow: hidden;

    &::before {
        content: "";
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 4px;
        background: linear-gradient(
            180deg,
            #2c2928 0 33.33%,
            #e31e23 33.33% 66.66%,
            #fdda02 66.66% 100%
        );
    }

    span {
        display: block;
        font-family: ${customTheme.font.primary};
        font-size: 1.05rem;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: #6b7687;
    }

    p {
        margin-top: 0.7rem;
        font-family: ${customTheme.font.secondary};
        font-size: 1.5rem;
        font-weight: 400;
        line-height: 1.55;
        color: #364152;
    }
`

const Drive2Button = styled(Link)`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.8rem;
    padding: 1.2rem 1.8rem;
    border-radius: 0.9rem;
    background-color: ${customTheme.color.primaryDark};
    color: #ffffff;
    font-family: ${customTheme.font.secondary};
    font-size: 1.45rem;
    font-weight: 600;
    transition: background-color 0.2s ease;

    &:hover {
        background-color: ${customTheme.color.primary};
    }
`

const ThumbsRow = styled.div`
    position: relative;
    display: flex;
    gap: 1.1rem;
    overflow-x: auto;
    padding-bottom: 0.4rem;
    scrollbar-width: none;

    &::-webkit-scrollbar {
        display: none;
    }
`

const ThumbBtn = styled.button`
    width: 8.4rem;
    height: 6.8rem;
    flex-shrink: 0;
    padding: 0;
    border-radius: 1.2rem;
    border: 2px solid ${({ $active }) => ($active ? customTheme.color.primary : 'transparent')};
    background-color: #f4f7fb;
    cursor: pointer;
    overflow: hidden;
    opacity: ${({ $active }) => ($active ? 1 : 0.62)};
    box-shadow: ${({ $active }) => ($active ? '0 0.6rem 1.6rem rgba(0, 76, 157, 0.2)' : 'none')};
    transition:
        opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1),
        border-color 0.35s ease,
        transform 0.4s cubic-bezier(0.16, 1, 0.3, 1),
        box-shadow 0.4s ease;

    &:hover {
        opacity: 0.92;
        transform: translateY(-2px);
    }

    img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
    }
`

const CarDetail = ({carData, breadcrumbs = []}) => {
  const [swiperRef, setSwiperRef] = useState(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const thumbsRef = useRef(null);

  useEffect(() => {
    const strip = thumbsRef.current;
    if (!strip) return;
    const activeEl = strip.children[activeSlide];
    if (!activeEl) return;
    const targetLeft = activeEl.offsetLeft - (strip.clientWidth - activeEl.offsetWidth) / 2;
    strip.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, [activeSlide]);

  const carImages = useMemo(() => {
    if (!Array.isArray(carData?.carsImages) || !carData.carsImages.length) return [];
    return carData.carsImages.map((image) => ({
      url: `${PUBLIC_API_URL}/image/${image.source}`,
      focalX: image.focalX,
      focalY: image.focalY,
    }));
  }, [carData]);

  const previewItems = useMemo(() => carImages.map((img) => img.url), [carImages]);

  const brandFormatted = formatBrand(carData?.brand);
  const fullName = `${brandFormatted} ${carData?.model || ''}`.trim();
  const plate = useMemo(() => parseRussianPlate(carData?.number), [carData?.number]);
  const joinedDate = useMemo(() => {
    if (!carData?.createdAt) return null;
    return dayjs(carData.createdAt).locale('ru').format('MMM YYYY');
  }, [carData?.createdAt]);

  const ownerName = carData?.user?.name || 'Участник клуба';
  const ownerInitial = ownerName.trim().charAt(0).toUpperCase() || 'V';
  const ownerColor = carData?.user?.color || customTheme.color.primary;

  return (
    <Wrapper className="ppt ppb">
      <Container>
        <Breadcrumbs items={breadcrumbs} />
        <TopBar>
          <BackButton href="/cars" title="Все авто клуба" />
        </TopBar>
        <Body>
          <Main>
            <GalleryColumn>
              <Gallery>
                {carImages.length > 0 ? (
                  <>
                    <Image.PreviewGroup items={previewItems}>
                      <Swiper
                        modules={[EffectFade, Pagination]}
                        effect="fade"
                        fadeEffect={{ crossFade: true }}
                        speed={700}
                        rewind={carImages.length > 1}
                        className="custom-pagination"
                        spaceBetween={0}
                        onSwiper={setSwiperRef}
                        onSlideChange={(swiper) => setActiveSlide(swiper.realIndex)}
                        pagination={{
                          enabled: carImages.length > 1,
                          clickable: true,
                        }}
                        slidesPerView={1}
                      >
                        {carImages.map((image, index) => (
                          <SwiperSlide key={image.url}>
                            <Image
                              loading={index === 0 ? "eager" : "lazy"}
                              fetchPriority={index === 0 ? "high" : "auto"}
                              src={image.url}
                              style={{
                                height: "100%",
                                width: "100%",
                                objectFit: "cover",
                                objectPosition: getImageObjectPosition(image),
                              }}
                              preview={{
                                mask: false,
                                movable: false,
                              }}
                              alt={`${fullName} ${carData?.number || ''} #${index + 1}`}
                            />
                          </SwiperSlide>
                        ))}
                      </Swiper>
                    </Image.PreviewGroup>

                    {carImages.length > 1 && (
                      <>
                        <button
                          type="button"
                          className="car-detail__nav car-detail__nav--prev"
                          aria-label="Предыдущее фото"
                          onClick={() => swiperRef?.slidePrev()}
                        >
                          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M10 3.5L5.5 8L10 12.5" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          className="car-detail__nav car-detail__nav--next"
                          aria-label="Следующее фото"
                          onClick={() => swiperRef?.slideNext()}
                        >
                          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M6 3.5L10.5 8L6 12.5" />
                          </svg>
                        </button>
                        <span className="car-detail__counter" aria-hidden="true">
                          <strong>{String(activeSlide + 1).padStart(2, '0')}</strong>
                          <span>/</span>
                          <span>{String(carImages.length).padStart(2, '0')}</span>
                        </span>
                      </>
                    )}
                  </>
                ) : (
                  <div className="car-detail__placeholder">
                    <div className="car-detail__placeholder-badge">VAGCLUB21</div>
                    <div className="car-detail__placeholder-info">
                      <p className="car-detail__placeholder-title">{fullName}</p>
                      {carData?.number && (
                        <div className="car-detail__placeholder-plate">{carData.number}</div>
                      )}
                      <span className="car-detail__placeholder-note">Владелец ещё не добавил фото</span>
                    </div>
                  </div>
                )}
                {carData?.drive2 && <span className="drive2"><Drive2Icon url={carData.drive2}/></span>}
              </Gallery>

              {carImages.length > 1 && (
                <ThumbsRow ref={thumbsRef} data-lenis-prevent>
                  {carImages.map((image, idx) => (
                    <ThumbBtn
                      key={image.url}
                      type="button"
                      $active={activeSlide === idx}
                      onClick={() => {
                        setActiveSlide(idx);
                        swiperRef?.slideTo(idx);
                      }}
                      aria-label={`Фото ${idx + 1}`}
                    >
                      <img
                        src={image.url}
                        alt={`${fullName} #${idx + 1}`}
                        loading="lazy"
                        style={{ objectPosition: getImageObjectPosition(image) }}
                      />
                    </ThumbBtn>
                  ))}
                </ThumbsRow>
              )}
            </GalleryColumn>

            <InfoCard>
              <HeaderBlock>
                <BrandKicker>
                  <KickerText>{brandFormatted || 'VAG'}</KickerText>
                  {carData?.year && <YearBadge>{carData.year} г.</YearBadge>}
                </BrandKicker>
                <CarTitle>
                  {fullName || 'Автомобиль клуба'}
                  {carData?.number ? (
                    <CarTitleDetail> · {carData.number}</CarTitleDetail>
                  ) : carData?.year ? (
                    <CarTitleDetail> ({carData.year})</CarTitleDetail>
                  ) : carData?.id ? (
                    <CarTitleDetail> #{carData.id}</CarTitleDetail>
                  ) : null}
                </CarTitle>
              </HeaderBlock>

              {plate && (
                <PlateWrap>
                  <RussianPlate>
                    {plate.isStandard ? (
                      <>
                        <div className="plate-main">
                          <span className="plate-letter">{plate.prefix}</span>
                          <span className="plate-digits">{plate.digits}</span>
                          <span className="plate-letter">{plate.suffix}</span>
                        </div>
                        <div className="plate-region">
                          <span className="plate-code">{plate.region}</span>
                          <span className="plate-rus">
                            RUS
                            <span className="plate-flag" />
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="plate-main">
                        <span className="plate-raw">{plate.raw}</span>
                      </div>
                    )}
                  </RussianPlate>
                </PlateWrap>
              )}

              <OwnerCard>
                <OwnerLeft>
                  <OwnerAvatar $bg={ownerColor}>{ownerInitial}</OwnerAvatar>
                  <OwnerMeta>
                    <span>Владелец</span>
                    <strong>{ownerName}</strong>
                  </OwnerMeta>
                </OwnerLeft>
                {carData?.user?.instagram && (
                  <OwnerLinks>
                    <Link
                      href={`https://www.instagram.com/${carData.user.instagram}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram владельца"
                    >
                      <SvgIcon name="instagram" />
                    </Link>
                  </OwnerLinks>
                )}
              </OwnerCard>

              <SpecsGrid>
                <SpecItem>
                  <span>Марка</span>
                  <p>{brandFormatted || '—'}</p>
                </SpecItem>
                <SpecItem>
                  <span>Модель</span>
                  <p>{carData?.model || '—'}</p>
                </SpecItem>
                <SpecItem>
                  <span>Год выпуска</span>
                  <p>{carData?.year || '—'}</p>
                </SpecItem>
                <SpecItem>
                  <span>В гараже с</span>
                  <p>{joinedDate || '—'}</p>
                </SpecItem>
              </SpecsGrid>

              {carData?.note && (
                <InfoNote>
                  <span>Комментарий владельца</span>
                  <p>{carData.note}</p>
                </InfoNote>
              )}

              {carData?.drive2 && (
                <Drive2Button href={carData.drive2} target="_blank" rel="noopener noreferrer">
                  Бортжурнал на DRIVE2 →
                </Drive2Button>
              )}
            </InfoCard>
          </Main>
          <Footer>
            <CarsOthers/>
          </Footer>
        </Body>
      </Container>
    </Wrapper>
  );
};

export default CarDetail;
