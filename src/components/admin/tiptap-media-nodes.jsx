'use client';

import { Node } from '@tiptap/core';
import { NodeViewWrapper, ReactNodeViewRenderer } from '@tiptap/react';
import styled from 'styled-components';
import { customTheme } from '@/styles/theme';

const BlockCard = styled(NodeViewWrapper)`
  margin: 1.4rem 0;
  border: 1px solid rgba(24, 34, 50, 0.14);
  border-radius: 1.2rem;
  background-color: #f6f9fc;
  overflow: hidden;
  user-select: none;
`;

const BlockHeader = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
  padding: 0.7rem 1.1rem;
  background-color: #eaf0f8;
  border-bottom: 1px solid rgba(24, 34, 50, 0.08);
  font-size: 1.2rem;
  font-weight: 600;
  color: ${customTheme.color.primaryDark};
`;

const HeaderActions = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
`;

const MiniBtn = styled.button`
  padding: 0.35rem 0.8rem;
  border-radius: 0.6rem;
  border: 1px solid ${({ $active, $danger }) =>
    $danger
      ? 'rgba(227, 30, 35, 0.35)'
      : $active
        ? customTheme.color.primary
        : 'rgba(24, 34, 50, 0.16)'};
  background-color: ${({ $active, $danger }) =>
    $danger
      ? 'rgba(227, 30, 35, 0.08)'
      : $active
        ? customTheme.color.primary
        : customTheme.color.white};
  color: ${({ $active, $danger }) =>
    $danger ? '#c81d25' : $active ? customTheme.color.white : customTheme.color.primaryDark};
  font-size: 1.15rem;
  font-weight: 600;
  cursor: pointer;
`;

const SinglePreviewWrap = styled.div`
  padding: 1.2rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  align-items: center;

  img {
    width: ${({ $wide }) => ($wide ? '100%' : 'min(100%, 48rem)')};
    max-height: 32rem;
    object-fit: cover;
    border-radius: 0.9rem;
    display: block;
    background-color: #e6ecf4;
  }
`;

const CaptionInput = styled.input`
  width: 100%;
  height: 3.4rem;
  padding: 0 1rem;
  border-radius: 0.8rem;
  border: 1px solid rgba(24, 34, 50, 0.14);
  background-color: ${customTheme.color.white};
  font-size: 1.3rem;
  color: ${customTheme.color.primaryDark};

  &:focus {
    outline: none;
    border-color: ${customTheme.color.primary};
  }
`;

const SlidesRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.9rem;
  padding: 1.2rem 1.2rem 0.4rem;
`;

const SlideThumb = styled.div`
  position: relative;
  width: 12rem;
  border-radius: 0.9rem;
  overflow: hidden;
  border: 1px solid rgba(24, 34, 50, 0.12);
  background-color: ${customTheme.color.white};

  img {
    width: 100%;
    height: 8.6rem;
    object-fit: cover;
    display: block;
  }
`;

const SlideControls = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.35rem 0.5rem;
  background-color: #f1f5fa;
  gap: 0.3rem;

  button {
    border: none;
    background: transparent;
    color: ${customTheme.color.primaryDark};
    font-size: 1.2rem;
    font-weight: 700;
    cursor: pointer;
    padding: 0.15rem 0.4rem;
    border-radius: 0.4rem;

    &:hover:not(:disabled) {
      background-color: rgba(0, 76, 157, 0.12);
    }

    &:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }
  }
`;

const CarouselFooter = styled.div`
  padding: 0.8rem 1.2rem 1.2rem;
`;

function InlineImageView({ node, updateAttributes, deleteNode }) {
  const { src, alt, caption, layout } = node.attrs;
  const isWide = layout === 'wide';

  return (
    <BlockCard
      contentEditable={false}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <BlockHeader>
        <span>Фото в тексте</span>
        <HeaderActions>
          <MiniBtn
            type="button"
            $active={!isWide}
            onClick={() => updateAttributes({ layout: 'normal' })}
          >
            Обычное
          </MiniBtn>
          <MiniBtn
            type="button"
            $active={isWide}
            onClick={() => updateAttributes({ layout: 'wide' })}
          >
            Широкое
          </MiniBtn>
          <MiniBtn type="button" $danger onClick={deleteNode}>
            Удалить
          </MiniBtn>
        </HeaderActions>
      </BlockHeader>
      <SinglePreviewWrap $wide={isWide}>
        {src ? <img src={src} alt={alt || ''} /> : null}
        <CaptionInput
          type="text"
          value={caption || ''}
          placeholder="Подпись к фото (необязательно)..."
          onChange={(e) => updateAttributes({ caption: e.target.value })}
          onMouseDown={(e) => e.stopPropagation()}
        />
      </SinglePreviewWrap>
    </BlockCard>
  );
}

function ImageCarouselView({ node, updateAttributes, deleteNode, extension }) {
  const items = Array.isArray(node.attrs.items) ? node.attrs.items : [];
  const caption = node.attrs.caption || '';
  const onAddSlides = extension?.options?.onAddSlides;

  const moveSlide = (from, to) => {
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    updateAttributes({ items: next });
  };

  const removeSlide = (idx) => {
    const next = items.filter((_, i) => i !== idx);
    if (!next.length) {
      deleteNode();
    } else {
      updateAttributes({ items: next });
    }
  };

  return (
    <BlockCard
      contentEditable={false}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <BlockHeader>
        <span>Карусель фото · {items.length} шт.</span>
        <HeaderActions>
          {typeof onAddSlides === 'function' && (
            <MiniBtn
              type="button"
              $active
              onClick={() => onAddSlides({ items, updateAttributes })}
            >
              + Добавить фото
            </MiniBtn>
          )}
          <MiniBtn type="button" $danger onClick={deleteNode}>
            Удалить карусель
          </MiniBtn>
        </HeaderActions>
      </BlockHeader>
      <SlidesRow>
        {items.map((item, idx) => (
          <SlideThumb key={`${item.mediaId || item.src}-${idx}`}>
            <img src={item.src} alt={item.alt || ''} />
            <SlideControls>
              <button
                type="button"
                title="Влево"
                disabled={idx === 0}
                onClick={() => moveSlide(idx, idx - 1)}
              >
                ←
              </button>
              <button
                type="button"
                title="Вправо"
                disabled={idx === items.length - 1}
                onClick={() => moveSlide(idx, idx + 1)}
              >
                →
              </button>
              <button
                type="button"
                title="Удалить слайд"
                style={{ color: '#c81d25' }}
                onClick={() => removeSlide(idx)}
              >
                ✕
              </button>
            </SlideControls>
          </SlideThumb>
        ))}
      </SlidesRow>
      <CarouselFooter>
        <CaptionInput
          type="text"
          value={caption}
          placeholder="Подпись к карусели (необязательно)..."
          onChange={(e) => updateAttributes({ caption: e.target.value })}
          onMouseDown={(e) => e.stopPropagation()}
        />
      </CarouselFooter>
    </BlockCard>
  );
}

export const InlineImageNode = Node.create({
  name: 'inlineImage',
  group: 'block',
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      mediaId: { default: null },
      src: { default: '' },
      alt: { default: '' },
      caption: { default: '' },
      layout: { default: 'normal' },
    };
  },

  parseHTML() {
    return [{ tag: 'figure[data-type="inline-image"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['figure', { ...HTMLAttributes, 'data-type': 'inline-image' }];
  },

  addNodeView() {
    return ReactNodeViewRenderer(InlineImageView);
  },
});

export const ImageCarouselNode = Node.create({
  name: 'imageCarousel',
  group: 'block',
  atom: true,
  draggable: true,

  addOptions() {
    return {
      onAddSlides: null,
    };
  },

  addAttributes() {
    return {
      caption: { default: '' },
      items: { default: [] },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="image-carousel"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', { ...HTMLAttributes, 'data-type': 'image-carousel' }];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ImageCarouselView);
  },
});
