'use client';

import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { Modal } from 'antd';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import LinkExtension from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import { customTheme } from '@/styles/theme';
import { lexicalToTiptap, tiptapToLexical } from '@/lib/lexical-converter';
import MediaPicker, { resolveMediaUrl } from './media-picker';
import { ImageCarouselNode, InlineImageNode } from './tiptap-media-nodes';
import { ActionButton, FieldLabel, FormField, TextInput } from './admin-ui';

const EditorWrap = styled.div`
  border: 1px solid rgba(24, 34, 50, 0.16);
  border-radius: ${customTheme.radius.r15};
  background-color: ${customTheme.color.white};
  overflow: hidden;
  transition: border-color 0.25s ease, box-shadow 0.25s ease;

  &:focus-within {
    border-color: ${customTheme.color.primary};
    box-shadow: 0 0 0 3px rgba(0, 76, 157, 0.1);
  }
`;

const ToolbarRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  padding: 0.8rem 1rem;
  background-color: ${customTheme.color.lightBlue};
  border-bottom: 1px solid rgba(24, 34, 50, 0.08);
`;

const ToolGroup = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding-right: 0.65rem;
  margin-right: 0.15rem;
  border-right: 1px solid rgba(24, 34, 50, 0.1);

  &:last-child {
    border-right: none;
    padding-right: 0;
    margin-right: 0;
  }
`;

const ToolBtn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 3.2rem;
  min-width: 3.2rem;
  padding: 0.35rem 0.75rem;
  border-radius: ${customTheme.radius.r7};
  border: 1px solid ${({ $active }) => ($active ? customTheme.color.primary : 'rgba(24, 34, 50, 0.12)')};
  background-color: ${({ $active }) => ($active ? customTheme.color.primary : customTheme.color.white)};
  color: ${({ $active }) => ($active ? customTheme.color.white : customTheme.color.primaryDark)};
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease;

  &:disabled {
    opacity: 0.38;
    cursor: not-allowed;
  }

  svg {
    width: 1.5rem;
    height: 1.5rem;
    display: block;
  }

  @media (hover: hover) {
    &:hover:not(:disabled) {
      border-color: ${customTheme.color.primary};
      color: ${({ $active }) => ($active ? customTheme.color.white : customTheme.color.primary)};
    }
  }
`;

const LinkBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
  padding: 0.7rem 1rem;
  background-color: #eef3f9;
  border-bottom: 1px solid rgba(24, 34, 50, 0.08);
`;

const LinkInput = styled.input`
  flex: 1;
  min-width: 20rem;
  height: 3.2rem;
  padding: 0 1rem;
  border-radius: ${customTheme.radius.r7};
  border: 1px solid rgba(24, 34, 50, 0.16);
  background-color: ${customTheme.color.white};
  font-size: 1.35rem;
  color: ${customTheme.color.primaryDark};

  &:focus {
    border-color: ${customTheme.color.primary};
  }
`;

const EditorBody = styled.div`
  min-height: ${({ $minHeight }) => $minHeight || '24rem'};
  max-height: 54rem;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 1.5rem 1.8rem;
  cursor: text;

  .tiptap {
    outline: none;
    min-height: ${({ $minHeight }) => $minHeight || '21rem'};
    font-family: ${customTheme.font.secondary};
    font-size: 1.5rem;
    line-height: 1.65;
    color: ${customTheme.color.primaryDark};

    p.is-editor-empty:first-child::before {
      content: attr(data-placeholder);
      float: left;
      color: rgba(24, 34, 50, 0.38);
      pointer-events: none;
      height: 0;
    }

    p {
      margin-bottom: 1rem;
    }

    p:last-child {
      margin-bottom: 0;
    }

    h1 {
      font-size: 2.6rem;
      font-weight: 700;
      line-height: 1.25;
      margin: 1.4rem 0 0.8rem;
    }

    h2 {
      font-size: 2.2rem;
      font-weight: 700;
      line-height: 1.3;
      margin: 1.3rem 0 0.75rem;
    }

    h3 {
      font-size: 1.85rem;
      font-weight: 600;
      line-height: 1.35;
      margin: 1.1rem 0 0.6rem;
    }

    h4 {
      font-size: 1.65rem;
      font-weight: 600;
      line-height: 1.4;
      margin: 1rem 0 0.5rem;
    }

    strong, b {
      font-weight: 700;
    }

    em, i {
      font-style: italic;
    }

    u {
      text-decoration: underline;
    }

    s {
      text-decoration: line-through;
    }

    code {
      font-family: ${customTheme.font.main};
      font-size: 0.9em;
      padding: 0.15rem 0.45rem;
      border-radius: 0.4rem;
      background-color: rgba(24, 34, 50, 0.07);
      color: ${customTheme.color.primary};
    }

    blockquote {
      border-left: 3px solid ${customTheme.color.primary};
      padding: 0.5rem 1.4rem;
      margin: 1.2rem 0;
      background-color: rgba(0, 76, 157, 0.04);
      border-radius: 0 0.8rem 0.8rem 0;
      color: rgba(24, 34, 50, 0.85);
    }

    ul, ol {
      padding-left: 2.2rem;
      margin: 0.8rem 0 1.1rem;
    }

    ul {
      list-style: disc;
    }

    ol {
      list-style: decimal;
    }

    li {
      margin-bottom: 0.35rem;
    }

    hr {
      border: none;
      border-top: 1px solid rgba(24, 34, 50, 0.18);
      margin: 1.8rem 0;
    }

    a {
      color: ${customTheme.color.primary};
      text-decoration: underline;
      text-underline-offset: 2px;
    }
  }
`;

const StatusBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.55rem 1.4rem;
  background-color: #f8fafc;
  border-top: 1px solid rgba(24, 34, 50, 0.07);
  font-family: ${customTheme.font.main};
  font-size: 1.1rem;
  color: rgba(24, 34, 50, 0.5);
`;

const AlignLeftIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M2 3.5h12M2 6.5h8M2 9.5h12M2 12.5h8" />
  </svg>
);

const AlignCenterIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M2 3.5h12M4 6.5h8M2 9.5h12M4 12.5h8" />
  </svg>
);

const AlignRightIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M2 3.5h12M6 6.5h8M2 9.5h12M6 12.5h8" />
  </svg>
);

const AlignJustifyIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M2 3.5h12M2 6.5h12M2 9.5h12M2 12.5h12" />
  </svg>
);

export default function RichTextEditor({ value = null, onChange, placeholder, minHeight, enableMedia = true }) {
  const [linkBarOpen, setLinkBarOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [pickedImage, setPickedImage] = useState(null);
  const [imageCaption, setImageCaption] = useState('');
  const [imageLayout, setImageLayout] = useState('normal');

  const [carouselModalOpen, setCarouselModalOpen] = useState(false);
  const [pickedCarousel, setPickedCarousel] = useState([]);
  const [carouselCaption, setCarouselCaption] = useState('');

  const lastEmittedRef = useRef(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4] },
      }),
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: 'noopener noreferrer nofollow',
        },
      }),
      Placeholder.configure({
        placeholder: placeholder || 'Начните вводить текст...',
      }),
      InlineImageNode,
      ImageCarouselNode,
    ],
    content: lexicalToTiptap(value),
    onUpdate: ({ editor: ed }) => {
      const lexical = tiptapToLexical(ed.getJSON());
      lastEmittedRef.current = lexical;
      onChange?.(lexical);
    },
  });

  // Синхронизируем внешний value (при переключении записи/сбросе формы)
  useEffect(() => {
    if (!editor) return;
    if (value === lastEmittedRef.current) return;
    const nextDoc = lexicalToTiptap(value);
    editor.commands.setContent(nextDoc, { emitUpdate: false });
  }, [value, editor]);

  const openLinkEditor = () => {
    if (!editor) return;
    const currentHref = editor.getAttributes('link')?.href || '';
    setLinkUrl(currentHref);
    setLinkBarOpen((prev) => !prev);
  };

  const applyLink = () => {
    if (!editor) return;
    const trimmed = linkUrl.trim();
    if (!trimmed) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
    } else {
      const href = /^(https?:\/\/|\/|mailto:|tel:)/i.test(trimmed) ? trimmed : `https://${trimmed}`;
      editor
        .chain()
        .focus()
        .extendMarkRange('link')
        .setLink({
          href,
          target: /^https?:\/\//i.test(href) ? '_blank' : null,
        })
        .run();
    }
    setLinkBarOpen(false);
  };

  const removeLink = () => {
    if (!editor) return;
    editor.chain().focus().extendMarkRange('link').unsetLink().run();
    setLinkUrl('');
    setLinkBarOpen(false);
  };

  const handleInsertImage = () => {
    if (!editor || !pickedImage) return;
    const src = resolveMediaUrl(pickedImage);
    if (!src) return;
    editor
      .chain()
      .focus()
      .insertContent([
        {
          type: 'inlineImage',
          attrs: {
            mediaId: pickedImage.id ?? null,
            src,
            alt: pickedImage.alt || pickedImage.filename || '',
            caption: imageCaption.trim(),
            layout: imageLayout,
          },
        },
        { type: 'paragraph' },
      ])
      .run();
    setPickedImage(null);
    setImageCaption('');
    setImageLayout('normal');
    setImageModalOpen(false);
  };

  const handleInsertCarousel = () => {
    if (!editor || !pickedCarousel.length) return;
    const items = pickedCarousel
      .map((doc) => ({
        mediaId: doc?.id ?? null,
        src: resolveMediaUrl(doc),
        alt: doc?.alt || doc?.filename || '',
        caption: '',
      }))
      .filter((it) => it.src);

    if (!items.length) return;
    editor
      .chain()
      .focus()
      .insertContent([
        {
          type: 'imageCarousel',
          attrs: {
            caption: carouselCaption.trim(),
            items,
          },
        },
        { type: 'paragraph' },
      ])
      .run();
    setPickedCarousel([]);
    setCarouselCaption('');
    setCarouselModalOpen(false);
  };

  const plainText = editor ? editor.getText().trim() : '';
  const wordCount = plainText ? plainText.split(/\s+/).filter(Boolean).length : 0;

  return (
    <EditorWrap>
      <ToolbarRow>
        {/* История */}
        <ToolGroup>
          <ToolBtn
            type="button"
            title="Отменить (Ctrl+Z)"
            disabled={!editor?.can().undo()}
            onClick={() => editor?.chain().focus().undo().run()}
          >
            ↶
          </ToolBtn>
          <ToolBtn
            type="button"
            title="Повторить (Ctrl+Shift+Z)"
            disabled={!editor?.can().redo()}
            onClick={() => editor?.chain().focus().redo().run()}
          >
            ↷
          </ToolBtn>
        </ToolGroup>

        {/* Заголовки и абзац */}
        <ToolGroup>
          <ToolBtn
            type="button"
            title="Обычный абзац"
            $active={editor?.isActive('paragraph')}
            onClick={() => editor?.chain().focus().setParagraph().run()}
          >
            P
          </ToolBtn>
          {[1, 2, 3, 4].map((level) => (
            <ToolBtn
              key={level}
              type="button"
              title={`Заголовок H${level}`}
              $active={editor?.isActive('heading', { level })}
              onClick={() => editor?.chain().focus().toggleHeading({ level }).run()}
            >
              H{level}
            </ToolBtn>
          ))}
        </ToolGroup>

        {/* Выравнивание текста */}
        <ToolGroup>
          <ToolBtn
            type="button"
            title="По левому краю"
            $active={editor?.isActive({ textAlign: 'left' })}
            onClick={() => editor?.chain().focus().setTextAlign('left').run()}
          >
            <AlignLeftIcon />
          </ToolBtn>
          <ToolBtn
            type="button"
            title="По центру"
            $active={editor?.isActive({ textAlign: 'center' })}
            onClick={() => editor?.chain().focus().setTextAlign('center').run()}
          >
            <AlignCenterIcon />
          </ToolBtn>
          <ToolBtn
            type="button"
            title="По правому краю"
            $active={editor?.isActive({ textAlign: 'right' })}
            onClick={() => editor?.chain().focus().setTextAlign('right').run()}
          >
            <AlignRightIcon />
          </ToolBtn>
          <ToolBtn
            type="button"
            title="По ширине"
            $active={editor?.isActive({ textAlign: 'justify' })}
            onClick={() => editor?.chain().focus().setTextAlign('justify').run()}
          >
            <AlignJustifyIcon />
          </ToolBtn>
        </ToolGroup>

        {/* Инлайн-форматирование */}
        <ToolGroup>
          <ToolBtn
            type="button"
            title="Жирный (Ctrl+B)"
            $active={editor?.isActive('bold')}
            onClick={() => editor?.chain().focus().toggleBold().run()}
          >
            B
          </ToolBtn>
          <ToolBtn
            type="button"
            title="Курсив (Ctrl+I)"
            $active={editor?.isActive('italic')}
            onClick={() => editor?.chain().focus().toggleItalic().run()}
            style={{ fontStyle: 'italic' }}
          >
            I
          </ToolBtn>
          <ToolBtn
            type="button"
            title="Подчёркнутый (Ctrl+U)"
            $active={editor?.isActive('underline')}
            onClick={() => editor?.chain().focus().toggleUnderline().run()}
            style={{ textDecoration: 'underline' }}
          >
            U
          </ToolBtn>
          <ToolBtn
            type="button"
            title="Зачёркнутый"
            $active={editor?.isActive('strike')}
            onClick={() => editor?.chain().focus().toggleStrike().run()}
            style={{ textDecoration: 'line-through' }}
          >
            S
          </ToolBtn>
          <ToolBtn
            type="button"
            title="Инлайн-код"
            $active={editor?.isActive('code')}
            onClick={() => editor?.chain().focus().toggleCode().run()}
          >
            {'</>'}
          </ToolBtn>
        </ToolGroup>

        {/* Списки, цитата, разделитель */}
        <ToolGroup>
          <ToolBtn
            type="button"
            title="Маркированный список"
            $active={editor?.isActive('bulletList')}
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
          >
            • Список
          </ToolBtn>
          <ToolBtn
            type="button"
            title="Нумерованный список"
            $active={editor?.isActive('orderedList')}
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          >
            1. Список
          </ToolBtn>
          <ToolBtn
            type="button"
            title="Цитата"
            $active={editor?.isActive('blockquote')}
            onClick={() => editor?.chain().focus().toggleBlockquote().run()}
          >
            «»
          </ToolBtn>
          <ToolBtn
            type="button"
            title="Горизонтальная линия"
            onClick={() => editor?.chain().focus().setHorizontalRule().run()}
          >
            —
          </ToolBtn>
        </ToolGroup>

        {/* Ссылка, медиа и очистка */}
        <ToolGroup>
          <ToolBtn
            type="button"
            title="Вставить / изменить ссылку"
            $active={editor?.isActive('link') || linkBarOpen}
            onClick={openLinkEditor}
          >
            URL
          </ToolBtn>
          {enableMedia && (
            <>
              <ToolBtn
                type="button"
                title="Вставить фото в текст"
                onClick={() => setImageModalOpen(true)}
              >
                + Фото
              </ToolBtn>
              <ToolBtn
                type="button"
                title="Вставить карусель фотографий"
                onClick={() => setCarouselModalOpen(true)}
              >
                + Карусель
              </ToolBtn>
            </>
          )}
          <ToolBtn
            type="button"
            title="Сбросить форматирование"
            onClick={() => editor?.chain().focus().unsetAllMarks().clearNodes().run()}
          >
            ✕
          </ToolBtn>
        </ToolGroup>
      </ToolbarRow>

      {linkBarOpen && (
        <LinkBar>
          <LinkInput
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://vagclub21.ru или /cars"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                applyLink();
              } else if (e.key === 'Escape') {
                setLinkBarOpen(false);
              }
            }}
          />
          <ToolBtn type="button" $active onClick={applyLink}>
            Применить
          </ToolBtn>
          {editor?.isActive('link') && (
            <ToolBtn type="button" onClick={removeLink}>
              Убрать
            </ToolBtn>
          )}
          <ToolBtn type="button" onClick={() => setLinkBarOpen(false)}>
            Отмена
          </ToolBtn>
        </LinkBar>
      )}

      <EditorBody
        data-lenis-prevent
        $minHeight={minHeight}
        onClick={() => editor?.commands.focus()}
      >
        <EditorContent editor={editor} />
      </EditorBody>

      <StatusBar>
        <span>Визуальный редактор (WYSIWYG)</span>
        <span>
          {wordCount} слов · {plainText.length} симв.
        </span>
      </StatusBar>

      {enableMedia && (
        <>
          <Modal
            title="Вставить фото в статью"
            open={imageModalOpen}
            onCancel={() => setImageModalOpen(false)}
            footer={null}
            width={620}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem', paddingTop: '0.6rem' }}>
              <FormField>
                <FieldLabel>Изображение</FieldLabel>
                <MediaPicker
                  collection="media"
                  value={pickedImage}
                  onChange={setPickedImage}
                  multiple={false}
                  label="Выбрать фото из медиатеки"
                />
              </FormField>

              <FormField>
                <FieldLabel>Подпись под фото (необязательно)</FieldLabel>
                <TextInput
                  value={imageCaption}
                  onChange={(e) => setImageCaption(e.target.value)}
                  placeholder="Например: Установка пружин на Golf 7"
                />
              </FormField>

              <FormField>
                <FieldLabel>Ширина в статье</FieldLabel>
                <div style={{ display: 'flex', gap: '0.8rem' }}>
                  <ToolBtn
                    type="button"
                    $active={imageLayout === 'normal'}
                    onClick={() => setImageLayout('normal')}
                  >
                    Обычная
                  </ToolBtn>
                  <ToolBtn
                    type="button"
                    $active={imageLayout === 'wide'}
                    onClick={() => setImageLayout('wide')}
                  >
                    На всю ширину
                  </ToolBtn>
                </div>
              </FormField>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.8rem', marginTop: '0.4rem' }}>
                <ActionButton type="button" $variant="ghost" onClick={() => setImageModalOpen(false)}>
                  Отмена
                </ActionButton>
                <ActionButton
                  type="button"
                  $variant="primary"
                  disabled={!pickedImage}
                  onClick={handleInsertImage}
                >
                  Вставить фото
                </ActionButton>
              </div>
            </div>
          </Modal>

          <Modal
            title="Вставить карусель фотографий"
            open={carouselModalOpen}
            onCancel={() => setCarouselModalOpen(false)}
            footer={null}
            width={640}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem', paddingTop: '0.6rem' }}>
              <FormField>
                <FieldLabel>Выберите фотографии (2 и более)</FieldLabel>
                <MediaPicker
                  collection="media"
                  value={pickedCarousel}
                  onChange={setPickedCarousel}
                  multiple={true}
                  label="Выбрать фото для карусели"
                />
              </FormField>

              <FormField>
                <FieldLabel>Общая подпись под каруселью (необязательно)</FieldLabel>
                <TextInput
                  value={carouselCaption}
                  onChange={(e) => setCarouselCaption(e.target.value)}
                  placeholder="Например: Фотоотчёт со встречи в Чебоксарах"
                />
              </FormField>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.8rem', marginTop: '0.4rem' }}>
                <ActionButton type="button" $variant="ghost" onClick={() => setCarouselModalOpen(false)}>
                  Отмена
                </ActionButton>
                <ActionButton
                  type="button"
                  $variant="primary"
                  disabled={!pickedCarousel.length}
                  onClick={handleInsertCarousel}
                >
                  Вставить карусель ({pickedCarousel.length})
                </ActionButton>
              </div>
            </div>
          </Modal>
        </>
      )}
    </EditorWrap>
  );
}
