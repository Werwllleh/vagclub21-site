'use client';

import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Keyboard, Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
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

const ImageFrame = styled.button`
  position: relative;
  display: block;
  width: 100%;
  padding: 0;
  border: 1px solid rgba(24, 34, 50, 0.08);
  border-radius: 1.6rem;
  overflow: hidden;
  background-color: #f4f7fb;
  cursor: zoom-in;

  img {
    width: 100%;
    max-height: 60rem;
    object-fit: cover;
    display: block;
    transition: transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
  }

  @media (hover: hover) {
    &:hover img {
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
  gap: 1rem;
`;

const CarouselBox = styled.div`
  position: relative;
  border-radius: 1.6rem;
  overflow: hidden;
  background-color: #182232;
  border: 1px solid rgba(24, 34, 50, 0.08);

  .swiper-slide {
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #182232;
  }

  .swiper-pagination-bullet {
    background: rgba(255, 255, 255, 0.55);
    opacity: 1;
    transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.4s ease;
  }

  .swiper-pagination-bullet-active {
    background: #ffffff;
    transform: scale(1.25);
  }
`;

const SlideButton = styled.button`
  display: block;
  width: 100%;
  padding: 0;
  border: none;
  background: transparent;
  cursor: zoom-in;

  img {
    width: 100%;
    aspect-ratio: 16 / 10;
    max-height: 54rem;
    object-fit: cover;
    display: block;
  }
`;

const CounterBadge = styled.span`
  position: absolute;
  top: 1.2rem;
  right: 1.2rem;
  z-index: 4;
  padding: 0.45rem 1rem;
  border-radius: 999px;
  background-color: rgba(24, 34, 50, 0.72);
  backdrop-filter: blur(8px);
  color: ${customTheme.color.white};
  font-family: ${customTheme.font.main};
  font-size: 1.2rem;
  font-weight: 600;
  pointer-events: none;
`;

const NavBtn = styled.button`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  ${({ $dir }) => ($dir === 'prev' ? 'left: 1.2rem;' : 'right: 1.2rem;')}
  z-index: 4;
  width: 4rem;
  height: 4rem;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.25);
  background-color: rgba(24, 34, 50, 0.65);
  backdrop-filter: blur(8px);
  color: ${customTheme.color.white};
  font-size: 1.8rem;
  line-height: 1;
  display: none;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.4s cubic-bezier(0.16, 1, 0.3, 1),
    transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    display: inline-flex;
  }

  @media (hover: hover) {
    &:hover {
      background-color: rgba(0, 76, 157, 0.9);
      transform: translateY(-50%) scale(1.06);
    }
  }
`;

const ThumbsStrip = styled.div`
  display: flex;
  gap: 0.7rem;
  overflow-x: auto;
  padding-bottom: 0.2rem;
`;

const ThumbItem = styled.button`
  flex: 0 0 auto;
  width: 7.4rem;
  height: 5.2rem;
  padding: 0;
  border-radius: 0.8rem;
  overflow: hidden;
  border: 2px solid ${({ $active }) => ($active ? customTheme.color.primary : 'transparent')};
  opacity: ${({ $active }) => ($active ? 1 : 0.6)};
  background-color: #eef2f6;
  cursor: pointer;
  transition: opacity 0.35s ease, border-color 0.35s ease;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  &:hover {
    opacity: 1;
  }
`;

const LightboxBackdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 2000;
  background-color: rgba(12, 18, 28, 0.92);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
`;

const LightboxInner = styled.div`
  position: relative;
  max-width: 92vw;
  max-height: 88vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.2rem;

  img {
    max-width: 92vw;
    max-height: 78vh;
    object-fit: contain;
    border-radius: 1rem;
    display: block;
  }
`;

const LightboxClose = styled.button`
  position: fixed;
  top: 1.8rem;
  right: 1.8rem;
  width: 4.4rem;
  height: 4.4rem;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.25);
  background-color: rgba(24, 34, 50, 0.7);
  color: ${customTheme.color.white};
  font-size: 2rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

const LightboxNav = styled.button`
  position: fixed;
  top: 50%;
  transform: translateY(-50%);
  ${({ $dir }) => ($dir === 'prev' ? 'left: 1.8rem;' : 'right: 1.8rem;')}
  width: 4.6rem;
  height: 4.6rem;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.25);
  background-color: rgba(24, 34, 50, 0.7);
  color: ${customTheme.color.white};
  font-size: 2.2rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

const LightboxCaption = styled.p`
  margin: 0;
  color: rgba(255, 255, 255, 0.85);
  font-size: 1.4rem;
  text-align: center;
  max-width: 68rem;
`;

function SimpleLightbox({ slides, startIndex = 0, onClose }) {
  const [idx, setIdx] = useState(startIndex);
  const current = slides[idx];

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && slides.length > 1) setIdx((p) => (p + 1) % slides.length);
      if (e.key === 'ArrowLeft' && slides.length > 1) setIdx((p) => (p - 1 + slides.length) % slides.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, slides.length]);

  if (!current) return null;

  return (
    <LightboxBackdrop onClick={onClose}>
      <LightboxClose type="button" onClick={onClose} aria-label="Закрыть">
        ✕
      </LightboxClose>
      {slides.length > 1 && (
        <>
          <LightboxNav
            type="button"
            $dir="prev"
            aria-label="Предыдущее фото"
            onClick={(e) => {
              e.stopPropagation();
              setIdx((p) => (p - 1 + slides.length) % slides.length);
            }}
          >
            ‹
          </LightboxNav>
          <LightboxNav
            type="button"
            $dir="next"
            aria-label="Следующее фото"
            onClick={(e) => {
              e.stopPropagation();
              setIdx((p) => (p + 1) % slides.length);
            }}
          >
            ›
          </LightboxNav>
        </>
      )}
      <LightboxInner onClick={(e) => e.stopPropagation()}>
        <img src={current.src} alt={current.alt || ''} />
        {current.caption ? <LightboxCaption>{current.caption}</LightboxCaption> : null}
      </LightboxInner>
    </LightboxBackdrop>
  );
}

export function BlogInlineImage({ fields }) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const src = normalizeSrc(fields?.src);
  if (!src) return null;

  const alt = fields?.alt || fields?.caption || 'Фото статьи';
  const caption = fields?.caption || '';
  const isWide = fields?.layout === 'wide';

  return (
    <>
      <Figure $wide={isWide}>
        <ImageFrame type="button" onClick={() => setLightboxOpen(true)} aria-label="Открыть фото на весь экран">
          <img src={src} alt={alt} loading="lazy" />
        </ImageFrame>
        {caption ? <FigCaption>{caption}</FigCaption> : null}
      </Figure>
      {lightboxOpen && (
        <SimpleLightbox
          slides={[{ src, alt, caption }]}
          startIndex={0}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </>
  );
}

export function BlogInlineCarousel({ fields }) {
  const [swiperInst, setSwiperInst] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const items = Array.isArray(fields?.items)
    ? fields.items
        .map((it) => ({
          src: normalizeSrc(it?.src),
          alt: it?.alt || fields?.caption || 'Фото карусели',
          caption: it?.caption || fields?.caption || '',
        }))
        .filter((it) => it.src)
    : [];

  if (!items.length) return null;

  return (
    <>
      <CarouselFigure>
        <CarouselBox>
          <CounterBadge>
            {activeIndex + 1} / {items.length}
          </CounterBadge>

          {items.length > 1 && (
            <>
              <NavBtn
                type="button"
                $dir="prev"
                aria-label="Предыдущий слайд"
                onClick={() => swiperInst?.slidePrev()}
              >
                ‹
              </NavBtn>
              <NavBtn
                type="button"
                $dir="next"
                aria-label="Следующий слайд"
                onClick={() => swiperInst?.slideNext()}
              >
                ›
              </NavBtn>
            </>
          )}

          <Swiper
            modules={[Navigation, Pagination, Keyboard]}
            onSwiper={setSwiperInst}
            onSlideChange={(sw) => setActiveIndex(sw.realIndex)}
            pagination={{ clickable: true }}
            keyboard={{ enabled: true }}
            speed={650}
            spaceBetween={0}
            slidesPerView={1}
          >
            {items.map((item, idx) => (
              <SwiperSlide key={`${item.src}-${idx}`}>
                <SlideButton
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Открыть фото ${idx + 1} на весь экран`}
                >
                  <img src={item.src} alt={item.alt} loading="lazy" />
                </SlideButton>
              </SwiperSlide>
            ))}
          </Swiper>
        </CarouselBox>

        {items.length > 1 && (
          <ThumbsStrip>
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

      {lightboxIndex !== null && (
        <SimpleLightbox
          slides={items}
          startIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </>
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
