'use client';

import { createContext, useCallback, useContext, useMemo } from 'react';
import 'photoswipe/style.css';
import './lightbox.scss';

const LightboxContext = createContext(null);

const DEFAULT_W = 1600;
const DEFAULT_H = 1200;

function normalizeItem(item) {
  if (!item) return null;
  if (typeof item === 'string') {
    return {
      src: item,
      msrc: item,
      width: 0,
      height: 0,
      alt: '',
    };
  }
  const src = item.src || item.url || '';
  if (!src) return null;
  return {
    src,
    msrc: item.msrc || src,
    width: Number(item.width) > 0 ? Number(item.width) : 0,
    height: Number(item.height) > 0 ? Number(item.height) : 0,
    alt: item.alt || '',
  };
}

function probeImageSize(src) {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !src) {
      resolve(null);
      return;
    }
    const img = new window.Image();
    img.onload = () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        resolve({ width: img.naturalWidth, height: img.naturalHeight });
      } else {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function openLightbox(rawItems, startIndex = 0, clickedImgEl = null) {
  if (typeof window === 'undefined') return;

  const items = (Array.isArray(rawItems) ? rawItems : [rawItems])
    .map(normalizeItem)
    .filter(Boolean);

  if (!items.length) return;

  const safeIndex = Math.max(0, Math.min(startIndex, items.length - 1));

  // Если у кликнутого изображения в DOM уже известны натуральные размеры — используем их сразу
  if (
    clickedImgEl &&
    clickedImgEl.naturalWidth > 0 &&
    clickedImgEl.naturalHeight > 0 &&
    (!items[safeIndex].width || !items[safeIndex].height)
  ) {
    items[safeIndex].width = clickedImgEl.naturalWidth;
    items[safeIndex].height = clickedImgEl.naturalHeight;
  }

  // Если у стартового фото размеров всё ещё нет — быстро получаем их до открытия
  if (!items[safeIndex].width || !items[safeIndex].height) {
    const probed = await probeImageSize(items[safeIndex].src);
    if (probed) {
      items[safeIndex].width = probed.width;
      items[safeIndex].height = probed.height;
    }
  }

  const dataSource = items.map((item) => ({
    src: item.src,
    msrc: item.msrc,
    width: item.width || DEFAULT_W,
    height: item.height || DEFAULT_H,
    alt: item.alt || '',
    _needsProbe: !item.width || !item.height,
  }));

  const { default: PhotoSwipe } = await import('photoswipe');
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

  const pswp = new PhotoSwipe({
    dataSource,
    index: safeIndex,
    bgOpacity: 0.97,
    spacing: 0.08,
    loop: dataSource.length > 1,
    pinchToClose: true,
    closeOnVerticalDrag: true,
    wheelToZoom: true,
    returnFocus: false,
    showHideAnimationType: reducedMotion ? 'none' : 'fade',
    showAnimationDuration: reducedMotion ? 0 : 280,
    hideAnimationDuration: reducedMotion ? 0 : 260,
    arrowPrevTitle: 'Предыдущее фото',
    arrowNextTitle: 'Следующее фото',
    closeTitle: 'Закрыть',
    zoomTitle: 'Увеличить',
    arrowPrevSVG:
      '<svg aria-hidden="true" class="pswp__icn" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>',
    arrowNextSVG:
      '<svg aria-hidden="true" class="pswp__icn" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>',
    closeSVG:
      '<svg aria-hidden="true" class="pswp__icn" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
    zoomSVG:
      '<svg aria-hidden="true" class="pswp__icn" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>',
    errorMsg: 'Не удалось загрузить изображение',
  });

  const probedIndexes = new Set();

  const ensureSlideDimensions = (slideIndex) => {
    const item = dataSource[slideIndex];
    if (!item || !item._needsProbe || probedIndexes.has(slideIndex)) return;
    probedIndexes.add(slideIndex);

    probeImageSize(item.src).then((dims) => {
      if (!dims || !pswp.isOpen) return;
      item.width = dims.width;
      item.height = dims.height;
      item._needsProbe = false;
      pswp.refreshSlideContent(slideIndex);
    });
  };

  pswp.on('afterInit', () => {
    if (pswp.element) {
      pswp.element.setAttribute('data-lenis-prevent', '');
    }
    ensureSlideDimensions(pswp.currIndex);
    if (dataSource.length > 1) {
      ensureSlideDimensions((pswp.currIndex + 1) % dataSource.length);
      ensureSlideDimensions((pswp.currIndex - 1 + dataSource.length) % dataSource.length);
    }
  });

  pswp.on('change', () => {
    ensureSlideDimensions(pswp.currIndex);
    if (dataSource.length > 1) {
      ensureSlideDimensions((pswp.currIndex + 1) % dataSource.length);
      ensureSlideDimensions((pswp.currIndex - 1 + dataSource.length) % dataSource.length);
    }
  });

  pswp.init();
}

export function LightboxGroup({ items = [], children }) {
  const normalizedItems = useMemo(
    () => (Array.isArray(items) ? items.map(normalizeItem).filter(Boolean) : []),
    [items],
  );

  const openAt = useCallback(
    (indexOrSrc, imgEl) => {
      if (!normalizedItems.length) return;
      let idx = 0;
      if (typeof indexOrSrc === 'number' && Number.isFinite(indexOrSrc)) {
        idx = indexOrSrc;
      } else if (typeof indexOrSrc === 'string') {
        const found = normalizedItems.findIndex((it) => it.src === indexOrSrc);
        idx = found >= 0 ? found : 0;
      }
      openLightbox(normalizedItems, idx, imgEl);
    },
    [normalizedItems],
  );

  const ctxValue = useMemo(() => ({ openAt }), [openAt]);

  return <LightboxContext.Provider value={ctxValue}>{children}</LightboxContext.Provider>;
}

export function LightboxImage({
  src,
  alt = '',
  width,
  height,
  index,
  className = '',
  style,
  loading = 'lazy',
  fetchPriority,
  onClick,
  ...rest
}) {
  const group = useContext(LightboxContext);

  const handleClick = (event) => {
    if (onClick) onClick(event);
    if (event.defaultPrevented || !src) return;

    const imgEl = event.currentTarget;
    if (group) {
      group.openAt(typeof index === 'number' ? index : src, imgEl);
    } else {
      openLightbox([{ src, width, height, alt }], 0, imgEl);
    }
  };

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      fetchPriority={fetchPriority}
      className={`lightbox-trigger ${className}`.trim()}
      style={style}
      onClick={handleClick}
      {...rest}
    />
  );
}
