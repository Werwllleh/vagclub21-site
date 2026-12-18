'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Modal } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';
import styled from 'styled-components';
import { customTheme } from '@/styles/theme';
import { clampFocal } from '@/utils/imageFocal';

const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.6rem;
  padding-top: 0.4rem;
`;

const Hint = styled.p`
  margin: 0;
  font-family: ${customTheme.font.secondary};
  font-size: 1.35rem;
  line-height: 1.45;
  color: #465366;
`;

const Layout = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.8rem;
  align-items: start;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.95fr);
  }
`;

const StageWrap = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.2rem;
`;

const Stage = styled.div`
  position: relative;
  display: inline-block;
  max-width: 100%;
  border-radius: 1.2rem;
  overflow: hidden;
  background-color: #0d1520;
  border: 1px solid #dce5f2;
  cursor: crosshair;
  user-select: none;
  touch-action: none;

  img {
    display: block;
    max-width: 100%;
    max-height: 46vh;
    width: auto;
    height: auto;
    pointer-events: none;
    user-select: none;
  }
`;

const Reticle = styled.div`
  position: absolute;
  width: 3.2rem;
  height: 3.2rem;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  border: 2.5px solid #ffffff;
  background-color: rgba(0, 76, 157, 0.35);
  box-shadow: 0 0 0 2px rgba(24, 34, 50, 0.75), 0 4px 12px rgba(0, 0, 0, 0.45);
  pointer-events: none;

  &::after {
    content: '';
    position: absolute;
    left: 50%;
    top: 50%;
    width: 0.7rem;
    height: 0.7rem;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    background-color: #ffffff;
  }
`;

const ControlsBar = styled.div`
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.8rem;
`;

const PresetGroup = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.35rem;
  border-radius: 1rem;
  background-color: #f1f5f9;
  border: 1px solid #e2e8f0;
`;

const PresetBtn = styled.button`
  min-height: 3.2rem;
  padding: 0.5rem 1.2rem;
  border-radius: 0.75rem;
  border: 1px solid ${({ $active }) => ($active ? customTheme.color.primary : 'transparent')};
  background-color: ${({ $active }) => ($active ? customTheme.color.primary : 'transparent')};
  color: ${({ $active }) => ($active ? '#ffffff' : customTheme.color.primaryDark)};
  font-family: ${customTheme.font.secondary};
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1.2;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;

  &:hover {
    background-color: ${({ $active }) => ($active ? customTheme.color.primaryLight : '#ffffff')};
    color: ${({ $active }) => ($active ? '#ffffff' : customTheme.color.primary)};
  }
`;

const CoordsBadge = styled.span`
  display: inline-flex;
  align-items: center;
  min-height: 3.2rem;
  padding: 0.45rem 1rem;
  border-radius: 0.85rem;
  background-color: #f8fafc;
  border: 1px solid #dce5f2;
  color: #465366;
  font-family: ${customTheme.font.primary};
  font-size: 1.15rem;
  font-weight: 500;
`;

const PreviewCol = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
`;

const PreviewLabel = styled.span`
  font-family: ${customTheme.font.secondary};
  font-size: 1.25rem;
  font-weight: 600;
  color: #465366;
`;

const PreviewBox = styled.div`
  width: 100%;
  aspect-ratio: 4 / 3;
  border-radius: 1rem;
  overflow: hidden;
  border: 1px solid #dce5f2;
  background-color: #0d1520;
  box-shadow: 0 8px 20px rgba(24, 34, 50, 0.08);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`;

const PreviewNote = styled.p`
  margin: 0.2rem 0 0;
  font-family: ${customTheme.font.secondary};
  font-size: 1.2rem;
  line-height: 1.45;
  color: #6b7687;
`;

const FooterBar = styled.div`
  display: flex;
  align-items: stretch;
  justify-content: flex-end;
  gap: 1rem;
  padding-top: 1.4rem;
  border-top: 1px solid #ebeff5;

  @media (max-width: ${customTheme.breakpoint.tablet}) {
    button {
      flex: 1;
    }
  }
`;

const ActionBtn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  min-height: 4.4rem;
  padding: 1rem 2.2rem;
  border-radius: 1rem;
  font-family: ${customTheme.font.secondary};
  font-size: 1.45rem;
  font-weight: 600;
  line-height: 1.2;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, transform 0.15s ease;

  border: 1px solid ${({ $primary }) => ($primary ? customTheme.color.primary : '#d5dfec')};
  background-color: ${({ $primary }) => ($primary ? customTheme.color.primary : '#ffffff')};
  color: ${({ $primary }) => ($primary ? '#ffffff' : customTheme.color.primaryDark)};

  &:hover:not(:disabled) {
    background-color: ${({ $primary }) => ($primary ? customTheme.color.primaryLight : customTheme.color.lightBlue)};
    border-color: ${({ $primary }) => ($primary ? customTheme.color.primaryLight : customTheme.color.primary)};
    color: ${({ $primary }) => ($primary ? '#ffffff' : customTheme.color.primary)};
  }

  &:active:not(:disabled) {
    transform: translateY(1px);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const PRESETS = [
  { label: 'Выше', x: 50, y: 25 },
  { label: 'Центр', x: 50, y: 50 },
  { label: 'Ниже', x: 50, y: 78 },
];

const CarImageFocalModal = ({
  open,
  imageUrl,
  initialFocalX = 50,
  initialFocalY = 50,
  saving = false,
  onCancel,
  onSave,
  hint = 'Нажмите или перетащите точку на автомобиле — карточки на сайте будут центрироваться на выбранной области, а в галерее фото откроется целиком.',
  previewLabel = 'Превью в карточке (4:3)',
  previewNote = 'Одинаково используется в списке авто, на главной, в профиле и в блоке «Другие авто».',
  previewAspect = '4 / 3',
}) => {
  const [focalX, setFocalX] = useState(() => clampFocal(initialFocalX, 50));
  const [focalY, setFocalY] = useState(() => clampFocal(initialFocalY, 50));
  const stageRef = useRef(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    if (open) {
      setFocalX(clampFocal(initialFocalX, 50));
      setFocalY(clampFocal(initialFocalY, 50));
    }
  }, [open, initialFocalX, initialFocalY, imageUrl]);

  const updateFromPointer = useCallback((clientX, clientY) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    setFocalX(clampFocal(x, 50));
    setFocalY(clampFocal(y, 50));
  }, []);

  const handlePointerDown = (e) => {
    e.preventDefault();
    draggingRef.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = (e) => {
    draggingRef.current = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  const objectPosition = `${focalX}% ${focalY}%`;

  return (
    <Modal
      open={open}
      title="Настройка кадра фото"
      onCancel={saving ? undefined : onCancel}
      footer={null}
      width={720}
      centered
      destroyOnHidden
    >
      <Body>
        {hint ? <Hint>{hint}</Hint> : null}

        <Layout>
          <StageWrap>
            <Stage
              ref={stageRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            >
              {imageUrl ? <img src={imageUrl} alt="Настройка кадра" draggable={false} /> : null}
              <Reticle style={{ left: `${focalX}%`, top: `${focalY}%` }} />
            </Stage>

            <ControlsBar>
              <PresetGroup>
                {PRESETS.map((preset) => {
                  const isActive = focalX === preset.x && focalY === preset.y;
                  return (
                    <PresetBtn
                      key={preset.label}
                      type="button"
                      $active={isActive}
                      onClick={() => {
                        setFocalX(preset.x);
                        setFocalY(preset.y);
                      }}
                    >
                      {preset.label}
                    </PresetBtn>
                  );
                })}
              </PresetGroup>
              <CoordsBadge>{focalX}% · {focalY}%</CoordsBadge>
            </ControlsBar>
          </StageWrap>

          <PreviewCol>
            <PreviewLabel>{previewLabel}</PreviewLabel>
            <PreviewBox style={{ aspectRatio: previewAspect }}>
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={previewLabel}
                  style={{ objectPosition }}
                />
              ) : null}
            </PreviewBox>
            {previewNote ? <PreviewNote>{previewNote}</PreviewNote> : null}
          </PreviewCol>
        </Layout>

        <FooterBar>
          <ActionBtn type="button" onClick={onCancel} disabled={saving}>
            Отмена
          </ActionBtn>
          <ActionBtn
            type="button"
            $primary
            disabled={saving}
            onClick={() => onSave?.({ focalX, focalY })}
          >
            {saving && <LoadingOutlined />}
            <span>{saving ? 'Сохранение...' : 'Сохранить кадр'}</span>
          </ActionBtn>
        </FooterBar>
      </Body>
    </Modal>
  );
};

export default CarImageFocalModal;
