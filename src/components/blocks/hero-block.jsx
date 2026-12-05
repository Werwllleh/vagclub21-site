'use client';
import React, { useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import Link from 'next/link';
import { useHeroSlider } from '@/hooks/useHeroSlider';
import { RichText } from '@payloadcms/richtext-lexical/react';
import { H1Element } from '@/components/UI/h1';
import styled from 'styled-components';
import { customTheme } from '@/styles/theme';

const SlideTitle = styled(H1Element)`
    text-align: center;
    font-weight: 600;
    font-family: ${customTheme.font.secondary};
    max-width: 90rem;
    margin-inline: auto;
`;

const padTwo = (n) => String(n).padStart(2, '0');

const HeroBlock = ({ initialData = null }) => {
  const { isLoading, slider } = useHeroSlider(initialData);
  const [activeIndex, setActiveIndex] = useState(0);
  const totalSlides = slider?.length || 0;

  // Первый слайд с непустым заголовком получает <h1>, остальные — <p>,
  // чтобы на главной странице всегда был строго один <h1> (и без клонов Swiper)
  const firstTitledIndex = !isLoading && totalSlides > 0
    ? slider.findIndex((slide) => Boolean(slide?.title))
    : -1;

  return (
    <div className="hero-block">
      <div className="hero-block__swiper">
        <Swiper
          modules={[Pagination]}
          slidesPerView={1}
          rewind={totalSlides >= 2}
          speed={600}
          onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
          pagination={{
            enabled: totalSlides > 1,
            clickable: true,
            el: '.hero-block__pagination-dots',
          }}
        >
          {isLoading && (
            <SwiperSlide>
              <div className="hero-block-card">
                <div className="hero-block-card__container container">
                  <div className="hero-block-card__body">
                    <div className="hero-block-card__text">
                      <SlideTitle as="p">Загрузка...</SlideTitle>
                    </div>
                  </div>
                </div>
                <div className="hero-block-card__background loading" />
              </div>
            </SwiperSlide>
          )}
          {!isLoading && totalSlides > 0 && slider.map((slide, index) => {
            const desktopUrl = slide?.bg_image?.url || null;
            const mobileUrl = slide?.bg_image_mobile?.url || null;
            const altText =
              slide?.bg_image_mobile?.alt ||
              slide?.bg_image?.alt ||
              slide?.title ||
              `VAGClub21 — слайд ${index + 1}`;
            const titleTag = index === firstTitledIndex ? 'h1' : 'p';

            return (
              <SwiperSlide key={slide.id} id={slide.id}>
                <div className="hero-block-card">
                  <div className="hero-block-card__container container">
                    <div className="hero-block-card__body">
                      <div className="hero-block-card__text">
                        {slide?.title && <SlideTitle as={titleTag}>{slide.title}</SlideTitle>}
                        {slide?.description && (
                          <div className="hero-block-card__description">
                            <RichText data={slide.description} />
                          </div>
                        )}
                        {slide?.detail_link?.url && slide?.detail_link?.title && (
                          <div className="hero-block-card__footer">
                            <Link
                              href={slide.detail_link.url}
                              className="btn default l hero-block-card__link"
                            >
                              {slide.detail_link.title}
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  {desktopUrl && (
                    <div className="hero-block-card__background">
                      <picture className="hero-block-card__picture">
                        <source
                          media="(max-width: 768px)"
                          srcSet={`/_next/image?url=${encodeURIComponent(mobileUrl || desktopUrl)}&w=640&q=90 640w, /_next/image?url=${encodeURIComponent(mobileUrl || desktopUrl)}&w=828&q=90 828w, /_next/image?url=${encodeURIComponent(mobileUrl || desktopUrl)}&w=1080&q=90 1080w`}
                          sizes="100vw"
                        />
                        <source
                          media="(min-width: 769px)"
                          srcSet={`/_next/image?url=${encodeURIComponent(desktopUrl)}&w=1200&q=90 1200w, /_next/image?url=${encodeURIComponent(desktopUrl)}&w=1920&q=90 1920w, /_next/image?url=${encodeURIComponent(desktopUrl)}&w=2048&q=90 2048w`}
                          sizes="100vw"
                        />
                        <img
                          src={`/_next/image?url=${encodeURIComponent(desktopUrl)}&w=1920&q=90`}
                          alt={altText}
                          loading={index === 0 ? 'eager' : 'lazy'}
                          fetchPriority={index === 0 ? 'high' : 'auto'}
                          decoding="async"
                          className="hero-block-card__img"
                        />
                      </picture>
                    </div>
                  )}
                </div>
              </SwiperSlide>
            );
          })}
        </Swiper>

        {!isLoading && totalSlides > 1 && (
          <div className="hero-block__controls">
            <div className="hero-block__controls-pill">
              <span className="hero-block__counter">
                <strong>{padTwo(activeIndex + 1)}</strong>
                <span className="hero-block__counter-sep">/</span>
                <span>{padTwo(totalSlides)}</span>
              </span>
              <div className="hero-block__pagination-dots" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HeroBlock;
