'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Modal } from 'antd';
import styled from 'styled-components';
import { customTheme } from '@/styles/theme';
import { clampFocal } from '@/utils/imageFocal';

const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.6rem;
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
  gap: 1.6rem;
  align-items: start;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    grid-template-columns: minmax(0, 1.3fr) minmax(0, 0.9fr);
  }
`;

const StageWrap = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
`;

const Stage = styled.div`
  position: relative;
  display: inline-block;
  max-width: 100%;
  border-radius: 1rem;
  overflow: hidden;
  background-color: #0d1520;
  border: 1px solid #dce5f2;
  cursor: crosshair;
  user-select: none;
  touch-action: none;

  img {
    display: block;
    max-width: 100%;
    max-height: 48vh;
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

const CoordsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
`;

const PresetBtn = styled.button`
  padding: 0.45rem 1rem;
  border-radius: 999px;
  border: 1px solid #d5dfec;
  background-color: #f6f8fb;
  color: ${customTheme.color.primaryDark};
  font-family: ${customTheme.font.secondary};
  font-size: 1.2rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;

  &:hover {
    border-color: ${customTheme.color.primary};
    background-color: ${customTheme.color.lightBlue};
    color: ${customTheme.color.primary};
  }
`;

const CoordsBadge = styled.span`
  padding: 0.45rem 0.9rem;
  border-radius: 999px;
  background-color: #182232;
  color: #ffffff;
  font-family: ${customTheme.font.primary};
  font-size: 1.15rem;
`;

const PreviewsCol = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
`;

const PreviewBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  span {
    font-family: ${customTheme.font.secondary};
    font-size: 1.2rem;
    font-weight: 600;
    color: #5c6878;
  }
`;

const PreviewBox = styled.div`
  width: 100%;
  aspect-ratio: ${({ $ratio }) => $ratio || '4 / 3'};
  border-radius: 0.9rem;
  overflow: hidden;
  border: 1px solid #dce5f2;
  background-color: #0d1520;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`;

const FooterBar = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 0.8rem;
  margin-top: 0.4rem;
`;

const CarImageFocalModal = ({
  open,
  imageUrl,
  initialFocalX = 50,
  initialFocalY = 50,
  saving = false,
  onCancel,
  onSave,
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
        <Hint>
          Нажмите или перетащите точку на автомобиле — карточки на сайте будут центрироваться на выбранной области, а в галерее фото откроется целиком.
        </Hint>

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

            <CoordsRow>
              <CoordsBadge>{focalX}% · {focalY}%</CoordsBadge>
              <PresetBtn type="button" onClick={() => { setFocalX(50); setFocalY(50); }}>
                Центр
              </PresetBtn>
              <PresetBtn type="button" onClick={() => { setFocalX(50); setFocalY(70); }}>
                Ниже
              </PresetBtn>
              <PresetBtn type="button" onClick={() => { setFocalX(50); setFocalY(30); }}>
                Выше
              </PresetBtn>
            </CoordsRow>
          </StageWrap>

          <PreviewsCol>
            <PreviewBlock>
              <span>Карточка авто (4:3)</span>
              <PreviewBox $ratio="4 / 3">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt="Превью карточки 4:3"
                    style={{ objectPosition }}
                  />
                ) : null}
              </PreviewBox>
            </PreviewBlock>
            <PreviewBlock>
              <span>Лента «Другие авто» (16:10)</span>
              <PreviewBox $ratio="16 / 10">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt="Превью ленты"
                    style={{ objectPosition }}
                  />
                ) : null}
              </PreviewBox>
            </PreviewBlock>
          </PreviewsCol>
        </Layout>

        <FooterBar>
          <Button onClick={onCancel} disabled={saving}>
            Отмена
          </Button>
          <Button
            type="primary"
            loading={saving}
            onClick={() => onSave?.({ focalX, focalY })}
          >
            Сохранить кадр
          </Button>
        </FooterBar>
      </Body>
    </Modal>
  );
};

export default CarImageFocalModal;
