'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useHeroSlider } from '@/hooks/useHeroSlider';
import { RichText } from '@payloadcms/richtext-lexical/react';
import { H1Element } from '@/components/UI/h1';
import styled from 'styled-components';
import { customTheme } from '@/styles/theme';

const EASE_SLIDE = [0.76, 0, 0.24, 1];
const EASE_TEXT = [0.16, 1, 0.3, 1];
const AUTOPLAY_MS = 6000;

const SlideTitle = styled(H1Element)`
    text-align: left;
    font-weight: 700;
    font-family: ${customTheme.font.secondary};
    max-width: 82rem;
    line-height: 1.06;
    letter-spacing: -0.02em;
`;

const padTwo = (n) => String(n).padStart(2, '0');

const HeroBlock = ({ initialData = null }) => {
  const { isLoading, slider } = useHeroSlider(initialData);
  const shouldReduceMotion = useReducedMotion();

  const totalSlides = slider?.length || 0;
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState(null);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const hasSwitchedRef = useRef(false);
  const dragStartRef = useRef(null);

  const goToSlide = useCallback(
    (nextIdx) => {
      if (totalSlides <= 1) return;
      const normalized = ((nextIdx % totalSlides) + totalSlides) % totalSlides;
      if (normalized === activeIndex) return;

      hasSwitchedRef.current = true;
      setDirection(normalized > activeIndex || (activeIndex === totalSlides - 1 && normalized === 0) ? 1 : -1);
      setPrevIndex(activeIndex);
      setActiveIndex(normalized);
    },
    [activeIndex, totalSlides]
  );

  useEffect(() => {
    if (totalSlides <= 1 || isPaused) return undefined;
    const timer = setInterval(() => {
      goToSlide(activeIndex + 1);
    }, AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [activeIndex, totalSlides, isPaused, goToSlide]);

  const handlePointerDown = (e) => {
    if (totalSlides <= 1) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target instanceof Element && e.target.closest('a, button, .hero-block__controls')) {
      return;
    }
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    if (e.pointerType === 'mouse') {
      setIsDragging(true);
    }
  };

  const handlePointerUp = (e) => {
    if (!dragStartRef.current) return;
    const { x: startX, y: startY } = dragStartRef.current;
    dragStartRef.current = null;
    setIsDragging(false);

    const deltaX = startX - e.clientX;
    const deltaY = startY - e.clientY;
    if (Math.abs(deltaX) >= 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
      goToSlide(deltaX > 0 ? activeIndex + 1 : activeIndex - 1);
    }
  };

  const handlePointerCancel = () => {
    dragStartRef.current = null;
    setIsDragging(false);
  };

  const firstTitledIndex =
    !isLoading && totalSlides > 0
      ? slider.findIndex((slide) => Boolean(slide?.title))
      : -1;

  const activeSlide = !isLoading && totalSlides > 0 ? slider[activeIndex] : null;
  const prevSlide = prevIndex !== null && slider?.[prevIndex] ? slider[prevIndex] : null;

  const renderPicture = (slide, index, priority = false) => {
    const desktopUrl = slide?.bg_image?.url || null;
    const mobileUrl = slide?.bg_image_mobile?.url || null;
    if (!desktopUrl) return null;

    const altText =
      slide?.bg_image_mobile?.alt ||
      slide?.bg_image?.alt ||
      slide?.title ||
      `VAGClub21 — слайд ${index + 1}`;

    return (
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
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          draggable={false}
          className="hero-block-card__img"
        />
      </picture>
    );
  };

  const titleTag = activeIndex === firstTitledIndex ? 'h1' : 'p';

  return (
    <div
      className={`hero-block${totalSlides > 1 ? ' is-swipeable' : ''}${isDragging ? ' is-dragging' : ''}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        handlePointerCancel();
      }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
    >
      <div className="hero-block__stage">
        {isLoading && (
          <div className="hero-block-card">
            <div className="hero-block-card__background loading" />
            <div className="hero-block-card__container container">
              <div className="hero-block-card__body">
                <div className="hero-block-card__text">
                  <SlideTitle as="p">Загрузка...</SlideTitle>
                </div>
              </div>
            </div>
          </div>
        )}

        {!isLoading && activeSlide && (
          <div className="hero-block-card">
            {/* Базовый (предыдущий) фоновый слой во время wipe-перехода */}
            {prevSlide && prevIndex !== activeIndex && (
              <div className="hero-block-card__background hero-block-card__background--prev" aria-hidden="true">
                {renderPicture(prevSlide, prevIndex, false)}
              </div>
            )}

            {/* Активный фоновый слой с clip-path wipe + плавным масштабированием */}
            <motion.div
              key={`bg-${activeSlide.id || activeIndex}`}
              className="hero-block-card__background hero-block-card__background--active"
              initial={
                hasSwitchedRef.current && !shouldReduceMotion
                  ? {
                      clipPath:
                        direction >= 0
                          ? 'inset(0% 0% 0% 100%)'
                          : 'inset(0% 100% 0% 0%)',
                    }
                  : false
              }
              animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
              transition={{ duration: 1.05, ease: EASE_SLIDE }}
            >
              <motion.div
                className="hero-block-card__media-scale"
                initial={
                  hasSwitchedRef.current && !shouldReduceMotion
                    ? { scale: 1.1 }
                    : { scale: 1 }
                }
                animate={{ scale: 1 }}
                transition={{ duration: 1.35, ease: EASE_TEXT }}
              >
                {renderPicture(activeSlide, activeIndex, activeIndex === 0)}
              </motion.div>
            </motion.div>

            {/* Контент слайда: крупный заголовок и описание внизу слева + миниатюры справа */}
            <div className="hero-block-card__container container">
              <div className="hero-block-card__body">
                <div className="hero-block-card__bottom">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`text-${activeSlide.id || activeIndex}`}
                      className="hero-block-card__text"
                      initial={hasSwitchedRef.current && !shouldReduceMotion ? { opacity: 0 } : false}
                      animate={{ opacity: 1 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                      transition={{ duration: 0.45, ease: EASE_TEXT }}
                    >
                      {activeSlide?.title && (
                        <div className="hero-block-card__title-mask">
                          <motion.div
                            initial={
                              hasSwitchedRef.current && !shouldReduceMotion
                                ? { y: '100%', opacity: 0 }
                                : false
                            }
                            animate={{ y: '0%', opacity: 1 }}
                            transition={{ duration: 0.8, delay: 0.12, ease: EASE_TEXT }}
                          >
                            <SlideTitle as={titleTag}>{activeSlide.title}</SlideTitle>
                          </motion.div>
                        </div>
                      )}

                      {activeSlide?.description && (
                        <motion.div
                          className="hero-block-card__description"
                          initial={
                            hasSwitchedRef.current && !shouldReduceMotion
                              ? { y: 18, opacity: 0 }
                              : false
                          }
                          animate={{ y: 0, opacity: 1 }}
                          transition={{ duration: 0.8, delay: 0.22, ease: EASE_TEXT }}
                        >
                          <RichText data={activeSlide.description} />
                        </motion.div>
                      )}

                      {activeSlide?.detail_link?.url?.trim() &&
                        activeSlide.detail_link.url.trim() !== '#' &&
                        activeSlide?.detail_link?.title?.trim() && (
                        <motion.div
                          className="hero-block-card__footer"
                          initial={
                            hasSwitchedRef.current && !shouldReduceMotion
                              ? { y: 16, opacity: 0 }
                              : false
                          }
                          animate={{ y: 0, opacity: 1 }}
                          transition={{ duration: 0.75, delay: 0.3, ease: EASE_TEXT }}
                        >
                          <Link
                            href={activeSlide.detail_link.url}
                            className="btn default l hero-block-card__link"
                          >
                            {activeSlide.detail_link.title}
                          </Link>
                        </motion.div>
                      )}
                    </motion.div>
                  </AnimatePresence>

                  {/* Миниатюры слайдов в стиле Oakame (Desktop/Tablet) + компактный контрол (Mobile) */}
                  {totalSlides > 1 && (
                    <div className="hero-block__controls">
                      <div className="hero-block__thumbs" role="tablist" aria-label="Слайды">
                        {slider.map((slide, idx) => {
                          const thumbUrl = slide?.bg_image?.url || slide?.bg_image_mobile?.url;
                          const isCurrent = idx === activeIndex;
                          return (
                            <button
                              key={slide.id || idx}
                              type="button"
                              role="tab"
                              aria-selected={isCurrent}
                              aria-label={`Слайд ${idx + 1}: ${slide?.title || ''}`}
                              className={`hero-block__thumb${isCurrent ? ' is-active' : ''}`}
                              onClick={() => goToSlide(idx)}
                            >
                              {thumbUrl && (
                                <img
                                  src={`/_next/image?url=${encodeURIComponent(thumbUrl)}&w=384&q=85`}
                                  alt={slide?.title || `Слайд ${idx + 1}`}
                                  loading="lazy"
                                />
                              )}
                              <span className="hero-block__thumb-num">{padTwo(idx + 1)}</span>
                              {isCurrent && (
                                <span
                                  key={`prog-${activeIndex}`}
                                  className={`hero-block__thumb-progress${isPaused ? ' is-paused' : ''}`}
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      <div className="hero-block__mobile-pill">
                        <span className="hero-block__counter">
                          <strong>{padTwo(activeIndex + 1)}</strong>
                          <span className="hero-block__counter-sep">/</span>
                          <span>{padTwo(totalSlides)}</span>
                        </span>
                        <div className="hero-block__dots">
                          {slider.map((slide, idx) => (
                            <button
                              key={slide.id || idx}
                              type="button"
                              aria-label={`Слайд ${idx + 1}`}
                              className={`hero-block__dot${idx === activeIndex ? ' is-active' : ''}`}
                              onClick={() => goToSlide(idx)}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HeroBlock;
