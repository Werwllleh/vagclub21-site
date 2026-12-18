'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import styled from 'styled-components';
import { Image } from 'antd';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectFade, Keyboard, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-fade';
import 'swiper/css/pagination';
import { customTheme } from '@/styles/theme';
import { CMS_URL } from '@/constants';

const PUBLIC_CMS_URL = process.env.NEXT_PUBLIC_URL_CMS || CMS_URL || '';

function normalizeSrc(raw) {
  if (!raw) return '';
  if (raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('/')) return raw;
  return `${PUBLIC_CMS_URL}${raw}`;
}

const Figure = styled.figure`
  margin: 2.6rem auto;
  width: 100%;
  max-width: ${({ $wide }) => ($wide ? '100%' : '68rem')};
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
`;

const ImageFrame = styled.div`
  position: relative;
  display: block;
  width: 100%;
  border: 1px solid rgba(24, 34, 50, 0.08);
  border-radius: 1.6rem;
  overflow: hidden;
  background-color: #f4f7fb;
  cursor: zoom-in;

  .ant-image.ant-image {
    display: block;
    width: 100%;

    img {
      width: 100%;
      max-height: 60rem;
      object-fit: cover;
      display: block;
      transition: transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .ant-image-cover {
      display: none;
    }
  }

  @media (hover: hover) {
    &:hover .ant-image.ant-image img {
      transform: scale(1.025);
    }
  }
`;

const FigCaption = styled.figcaption`
  text-align: center;
  font-size: 1.35rem;
  line-height: 1.45;
  color: #5c6878;
`;

const CarouselFigure = styled.figure`
  margin: 2.8rem 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
`;

const CarouselBox = styled.div`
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
    max-height: 58rem;
  }

  &:hover {
    .inline-carousel__nav {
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

  .inline-carousel__nav {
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
    cursor: pointer;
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

    @media (hover: hover) {
      &:hover {
        background-color: ${customTheme.color.primaryDark};
        color: ${customTheme.color.white};
      }
    }

    &--prev {
      left: 1.6rem;
    }

    &--next {
      right: 1.6rem;
    }
  }

  .inline-carousel__counter {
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
`;

const ThumbsStrip = styled.div`
  position: relative;
  display: flex;
  gap: 1.1rem;
  overflow-x: auto;
  padding-bottom: 0.4rem;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const ThumbItem = styled.button`
  width: 8.4rem;
  height: 6.8rem;
  flex-shrink: 0;
  padding: 0;
  border-radius: 1.2rem;
  overflow: hidden;
  border: 2px solid ${({ $active }) => ($active ? customTheme.color.primary : 'transparent')};
  opacity: ${({ $active }) => ($active ? 1 : 0.62)};
  background-color: #f4f7fb;
  box-shadow: ${({ $active }) => ($active ? '0 0.6rem 1.6rem rgba(0, 76, 157, 0.2)' : 'none')};
  cursor: pointer;
  transition:
    opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1),
    border-color 0.35s ease,
    transform 0.4s cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 0.4s ease;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  @media (hover: hover) {
    &:hover {
      opacity: 0.92;
      transform: translateY(-2px);
    }
  }
`;

export function BlogInlineImage({ fields }) {
  const src = normalizeSrc(fields?.src);
  if (!src) return null;

  const alt = fields?.alt || fields?.caption || 'Фото статьи';
  const caption = fields?.caption || '';
  const isWide = fields?.layout === 'wide';

  return (
    <Figure $wide={isWide}>
      <ImageFrame>
        <Image
          src={src}
          alt={alt}
          loading="lazy"
          style={{
            width: '100%',
            maxHeight: '60rem',
            objectFit: 'cover',
            display: 'block',
          }}
          preview={{
            cover: null,
            movable: false,
          }}
        />
      </ImageFrame>
      {caption ? <FigCaption>{caption}</FigCaption> : null}
    </Figure>
  );
}

export function BlogInlineCarousel({ fields }) {
  const [swiperInst, setSwiperInst] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const thumbsRef = useRef(null);

  useEffect(() => {
    const strip = thumbsRef.current;
    if (!strip) return;
    const activeEl = strip.children[activeIndex];
    if (!activeEl) return;
    const targetLeft = activeEl.offsetLeft - (strip.clientWidth - activeEl.offsetWidth) / 2;
    strip.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, [activeIndex]);

  const items = useMemo(
    () =>
      Array.isArray(fields?.items)
        ? fields.items
            .map((it) => ({
              src: normalizeSrc(it?.src),
              alt: it?.alt || fields?.caption || 'Фото карусели',
              caption: it?.caption || fields?.caption || '',
            }))
            .filter((it) => it.src)
        : [],
    [fields],
  );

  const previewItems = useMemo(() => items.map((it) => it.src), [items]);

  if (!items.length) return null;

  return (
    <CarouselFigure>
      <CarouselBox>
        <Image.PreviewGroup items={previewItems}>
          <Swiper
            modules={[EffectFade, Pagination, Keyboard]}
            effect="fade"
            fadeEffect={{ crossFade: true }}
            speed={700}
            rewind={items.length > 1}
            className="custom-pagination"
            onSwiper={setSwiperInst}
            onSlideChange={(sw) => setActiveIndex(sw.realIndex)}
            pagination={{
              enabled: items.length > 1,
              clickable: true,
            }}
            keyboard={{ enabled: true }}
            spaceBetween={0}
            slidesPerView={1}
          >
            {items.map((item, idx) => (
              <SwiperSlide key={`${item.src}-${idx}`}>
                <Image
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  fetchPriority={idx === 0 ? 'high' : 'auto'}
                  src={item.src}
                  alt={item.alt}
                  style={{
                    height: '100%',
                    width: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center',
                  }}
                  preview={{
                    cover: null,
                    movable: false,
                  }}
                />
              </SwiperSlide>
            ))}
          </Swiper>
        </Image.PreviewGroup>

        {items.length > 1 && (
          <>
            <button
              type="button"
              className="inline-carousel__nav inline-carousel__nav--prev"
              aria-label="Предыдущее фото"
              onClick={() => swiperInst?.slidePrev()}
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 3.5L5.5 8L10 12.5" />
              </svg>
            </button>
            <button
              type="button"
              className="inline-carousel__nav inline-carousel__nav--next"
              aria-label="Следующее фото"
              onClick={() => swiperInst?.slideNext()}
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 3.5L10.5 8L6 12.5" />
              </svg>
            </button>
            <span className="inline-carousel__counter" aria-hidden="true">
              <strong>{String(activeIndex + 1).padStart(2, '0')}</strong>
              <span>/</span>
              <span>{String(items.length).padStart(2, '0')}</span>
            </span>
          </>
        )}
      </CarouselBox>

      {items.length > 1 && (
        <ThumbsStrip ref={thumbsRef} data-lenis-prevent>
          {items.map((item, idx) => (
            <ThumbItem
              key={`thumb-${item.src}-${idx}`}
              type="button"
              $active={idx === activeIndex}
              onClick={() => swiperInst?.slideTo(idx)}
              aria-label={`Слайд ${idx + 1}`}
            >
              <img src={item.src} alt="" loading="lazy" />
            </ThumbItem>
          ))}
        </ThumbsStrip>
      )}

      {fields?.caption ? <FigCaption>{fields.caption}</FigCaption> : null}
    </CarouselFigure>
  );
}

export const blogRichTextConverters = ({ defaultConverters }) => ({
  ...defaultConverters,
  inlineImage: ({ node }) => <BlogInlineImage fields={node?.fields} />,
  imageCarousel: ({ node }) => <BlogInlineCarousel fields={node?.fields} />,
  upload: ({ node }) => {
    const val = node?.value;
    if (!val || typeof val !== 'object' || !val.url) return null;
    return (
      <BlogInlineImage
        fields={{
          src: val.url,
          alt: val.alt || '',
          caption: node?.fields?.caption || '',
          layout: node?.fields?.layout || 'normal',
        }}
      />
    );
  },
});
