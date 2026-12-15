'use client';

import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { Modal, Slider, Spin } from 'antd';
import { ScissorOutlined } from '@ant-design/icons';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import AdminCmsService from '@/services/admin-cms.service';
import { customTheme } from '@/styles/theme';
import { ActionButton } from './admin-ui';

const FRAME_W = 270;
const FRAME_H = 480;
const OUT_W = 900;
const OUT_H = 1600;

const ModalBody = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.6rem;
  padding-top: 0.6rem;
`;

const Hint = styled.p`
  margin: 0;
  font-size: 1.3rem;
  color: #556275;
  text-align: center;
  line-height: 1.45;
`;

const PhoneFrame = styled.div`
  position: relative;
  width: ${FRAME_W}px;
  height: ${FRAME_H}px;
  border-radius: 2rem;
  overflow: hidden;
  background-color: #182232;
  border: 3px solid #182232;
  box-shadow: 0 16px 36px rgba(24, 34, 50, 0.22);
  cursor: ${({ $dragging }) => ($dragging ? 'grabbing' : 'grab')};
  touch-action: none;
  user-select: none;
`;

const CropImg = styled.img`
  position: absolute;
  top: 50%;
  left: 50%;
  max-width: none;
  max-height: none;
  pointer-events: none;
  user-select: none;
  transform-origin: center center;
`;

const TextSafeZone = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 36%;
  background: linear-gradient(180deg, rgba(24, 34, 50, 0) 0%, rgba(24, 34, 50, 0.65) 100%);
  pointer-events: none;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 1.2rem;

  span {
    font-size: 1.1rem;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.78);
    letter-spacing: 0.04em;
  }
`;

const LoadingOverlay = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(24, 34, 50, 0.7);
  z-index: 3;
`;

const ControlsWrap = styled.div`
  width: 100%;
  max-width: 34rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const ControlRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.2rem;
  font-size: 1.3rem;
  font-weight: 500;
  color: ${customTheme.color.primaryDark};
`;

const PresetRow = styled.div`
  display: flex;
  justify-content: center;
  gap: 0.7rem;
`;

const PresetBtn = styled.button`
  padding: 0.5rem 1.1rem;
  border-radius: 0.8rem;
  border: 1px solid rgba(24, 34, 50, 0.16);
  background-color: #f4f7fb;
  color: ${customTheme.color.primaryDark};
  font-size: 1.25rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.25s ease, border-color 0.25s ease;

  &:hover {
    background-color: #e6eef8;
    border-color: ${customTheme.color.primary};
  }
`;

const FooterRow = styled.div`
  width: 100%;
  display: flex;
  justify-content: flex-end;
  gap: 0.8rem;
  padding-top: 0.6rem;
  border-top: 1px solid rgba(24, 34, 50, 0.08);
`;

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export default function MobileCropModal({ open, sourceUrl, slideTitle = '', onCancel, onCropped }) {
  const queryClient = useQueryClient();
  const imgRef = useRef(null);
  const dragRef = useRef(null);

  const [imgSize, setImgSize] = useState({ w: 0, h: 0 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadErr, setLoadErr] = useState(false);

  // Загружаем через /_next/image того же домена — гарантированно без CORS-ошибок canvas.toBlob()
  const sameOriginUrl = sourceUrl
    ? `/_next/image?url=${encodeURIComponent(sourceUrl)}&w=1920&q=95`
    : '';

  useEffect(() => {
    if (open) {
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setLoadErr(false);
    }
  }, [open, sourceUrl]);

  const baseScale =
    imgSize.w && imgSize.h ? Math.max(FRAME_W / imgSize.w, FRAME_H / imgSize.h) : 1;
  const totalScale = baseScale * zoom;
  const dispW = imgSize.w * totalScale;
  const dispH = imgSize.h * totalScale;

  const maxOffsetX = Math.max(0, (dispW - FRAME_W) / 2);
  const maxOffsetY = Math.max(0, (dispH - FRAME_H) / 2);

  const clampedX = clamp(offset.x, -maxOffsetX, maxOffsetX);
  const clampedY = clamp(offset.y, -maxOffsetY, maxOffsetY);

  const handlePointerDown = (e) => {
    if (!imgSize.w || saving) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: clampedX,
      originY: clampedY,
    };
    setDragging(true);
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setOffset({
      x: clamp(dragRef.current.originX + dx, -maxOffsetX, maxOffsetX),
      y: clamp(dragRef.current.originY + dy, -maxOffsetY, maxOffsetY),
    });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
    setDragging(false);
  };

  const handleApply = async () => {
    const img = imgRef.current;
    if (!img || !imgSize.w || saving) return;

    setSaving(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = OUT_W;
      canvas.height = OUT_H;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // Пересчитываем видимую область рамки FRAME_W x FRAME_H в координаты исходного изображения
      const imgLeftInFrame = FRAME_W / 2 + clampedX - dispW / 2;
      const imgTopInFrame = FRAME_H / 2 + clampedY - dispH / 2;

      const srcX = Math.max(0, -imgLeftInFrame / totalScale);
      const srcY = Math.max(0, -imgTopInFrame / totalScale);
      const srcW = Math.min(imgSize.w - srcX, FRAME_W / totalScale);
      const srcH = Math.min(imgSize.h - srcY, FRAME_H / totalScale);

      ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, OUT_W, OUT_H);

      const blob = await new Promise((resolve) => {
        canvas.toBlob(
          (b) => {
            if (b) return resolve(b);
            canvas.toBlob((fallback) => resolve(fallback), 'image/jpeg', 0.9);
          },
          'image/webp',
          0.88,
        );
      });

      if (!blob) throw new Error('Не удалось сформировать изображение');

      const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
      const file = new File([blob], `slider-mobile-${Date.now()}.${ext}`, { type: blob.type });
      const alt = slideTitle ? `${slideTitle} (мобильная)` : 'Мобильный слайд';

      const created = await AdminCmsService.uploadMedia('media', file, alt);
      queryClient.invalidateQueries({ queryKey: ['admin-cms-media-picker', 'media'] });
      queryClient.invalidateQueries({ queryKey: ['admin-cms-media'] });

      toast.success(`Мобильное фото готово (${OUT_W}×${OUT_H}, ${Math.round(blob.size / 1024)} КБ)`);
      onCropped?.(created);
    } catch (err) {
      console.error('Ошибка кадрирования мобильного фото:', err);
      toast.error(err?.response?.data?.message || err?.message || 'Не удалось сохранить кадрированное фото');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Кадрирование для мобильной версии (9:16)"
      open={open}
      onCancel={saving ? undefined : onCancel}
      footer={null}
      width={500}
      destroyOnHidden
    >
      <ModalBody>
        <Hint>
          Перетащите фото мышкой или пальцем и настройте масштаб. Итоговый файл оптимизируется до {OUT_W}×{OUT_H} WebP.
        </Hint>

        <PhoneFrame
          $dragging={dragging}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {sameOriginUrl && !loadErr && (
            <CropImg
              ref={imgRef}
              src={sameOriginUrl}
              alt="Предпросмотр кадра"
              onLoad={(e) => {
                setImgSize({
                  w: e.currentTarget.naturalWidth,
                  h: e.currentTarget.naturalHeight,
                });
              }}
              onError={() => setLoadErr(true)}
              style={{
                width: imgSize.w ? `${dispW}px` : 'auto',
                height: imgSize.h ? `${dispH}px` : 'auto',
                transform: `translate(calc(-50% + ${clampedX}px), calc(-50% + ${clampedY}px))`,
              }}
            />
          )}

          {(!imgSize.w || saving) && !loadErr && (
            <LoadingOverlay>
              <Spin />
            </LoadingOverlay>
          )}

          {loadErr && (
            <LoadingOverlay style={{ color: '#fff', padding: '2rem', textAlign: 'center', fontSize: '1.3rem' }}>
              Не удалось загрузить исходное изображение
            </LoadingOverlay>
          )}

          <TextSafeZone>
            <span>Зона текста и кнопки</span>
          </TextSafeZone>
        </PhoneFrame>

        <ControlsWrap>
          <ControlRow>
            <span>Масштаб</span>
            <span>{Math.round(zoom * 100)}%</span>
          </ControlRow>
          <Slider
            min={1}
            max={2.5}
            step={0.02}
            value={zoom}
            onChange={(val) => setZoom(val)}
            disabled={saving || !imgSize.w}
          />
          <PresetRow>
            <PresetBtn type="button" onClick={() => setOffset({ x: maxOffsetX, y: clampedY })}>
              Левый край
            </PresetBtn>
            <PresetBtn type="button" onClick={() => setOffset({ x: 0, y: 0 })}>
              По центру
            </PresetBtn>
            <PresetBtn type="button" onClick={() => setOffset({ x: -maxOffsetX, y: clampedY })}>
              Правый край
            </PresetBtn>
          </PresetRow>
        </ControlsWrap>

        <FooterRow>
          <ActionButton type="button" $size="sm" onClick={onCancel} disabled={saving}>
            Отмена
          </ActionButton>
          <ActionButton
            type="button"
            $size="sm"
            $variant="primary"
            onClick={handleApply}
            disabled={saving || !imgSize.w || loadErr}
          >
            <ScissorOutlined />
            <span>{saving ? 'Сохраняем...' : 'Применить и загрузить'}</span>
          </ActionButton>
        </FooterRow>
      </ModalBody>
    </Modal>
  );
}
