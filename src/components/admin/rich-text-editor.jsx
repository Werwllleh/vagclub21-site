'use client';

import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { Modal, Spin } from 'antd';
import toast from 'react-hot-toast';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import LinkExtension from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import { customTheme } from '@/styles/theme';
import AdminCmsService from '@/services/admin-cms.service';
import { lexicalToTiptap, markdownToLexical, tiptapToLexical } from '@/lib/lexical-converter';
import MediaPicker, { resolveMediaUrl } from './media-picker';
import { ImageCarouselNode, InlineImageNode } from './tiptap-media-nodes';
import { ActionButton, FieldHint, FieldLabel, FormField, FormGrid, SelectInput, TextArea, TextInput } from './admin-ui';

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

const AiToolBtn = styled(ToolBtn)`
  border-color: rgba(0, 76, 157, 0.32);
  background: linear-gradient(135deg, rgba(0, 76, 157, 0.08) 0%, rgba(0, 76, 157, 0.14) 100%);
  color: ${customTheme.color.primary};
  gap: 0.4rem;
`;

const PresetRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
`;

const PresetChip = styled.button`
  padding: 0.45rem 0.9rem;
  border-radius: ${customTheme.radius.r7};
  border: 1px solid rgba(0, 76, 157, 0.2);
  background-color: rgba(0, 76, 157, 0.05);
  color: ${customTheme.color.primaryDark};
  font-size: 1.25rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease;

  &:hover {
    background-color: rgba(0, 76, 157, 0.12);
    border-color: ${customTheme.color.primary};
  }
`;

const AI_IMPROVE_PRESETS = [
  { label: 'Сделать живее', prompt: 'Сделай текст более живым и естественным, убери канцелярит' },
  { label: 'Сократить', prompt: 'Сократи текст, оставь только главное без воды' },
  { label: 'Структурировать', prompt: 'Разбей текст на понятные абзацы, добавь подзаголовки и маркированный список' },
  { label: 'Исправить ошибки', prompt: 'Исправь орфографию, пунктуацию и стилистику, сохранив исходный смысл' },
];

const LINK_PRESETS = [
  { label: 'Сайт', prefix: 'https://', placeholder: 'https://vagclub21.ru' },
  { label: 'Телефон', prefix: 'tel:+7', placeholder: 'tel:+79991234567' },
  { label: 'Email', prefix: 'mailto:', placeholder: 'mailto:info@vagclub21.ru' },
  { label: 'Telegram', prefix: 'https://t.me/', placeholder: 'https://t.me/vagclub21' },
  { label: 'Раздел сайта', prefix: '/', placeholder: '/meet или /cars' },
];

const normalizeLinkHref = (raw) => {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';

  // Телефон с префиксом tel:
  if (/^tel:/i.test(trimmed)) {
    const cleaned = trimmed.slice(4).replace(/[^\d+]/g, '');
    return cleaned ? `tel:${cleaned}` : '';
  }

  // Авто-распознавание телефона без префикса (+7..., 8..., 7...)
  if (/^[+\d][\d\s\-()]{6,}$/.test(trimmed)) {
    let digits = trimmed.replace(/[^\d+]/g, '');
    if (/^8\d{10}$/.test(digits)) {
      digits = `+7${digits.slice(1)}`;
    } else if (/^7\d{10}$/.test(digits)) {
      digits = `+${digits}`;
    }
    return `tel:${digits}`;
  }

  // Авто-распознавание email
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return `mailto:${trimmed}`;
  }

  // Авто-распознавание @username Telegram
  if (/^@[a-zA-Z0-9_]{3,}$/.test(trimmed)) {
    return `https://t.me/${trimmed.slice(1)}`;
  }

  if (/^(https?:\/\/|\/|mailto:)/i.test(trimmed)) {
    return trimmed;
  }

  return `https://${trimmed}`;
};

const LinkBar = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  padding: 0.8rem 1rem;
  background-color: #eef3f9;
  border-bottom: 1px solid rgba(24, 34, 50, 0.08);
`;

const LinkBarRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
`;

const LinkPresetsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
`;

const LinkPresetBtn = styled.button`
  padding: 0.25rem 0.75rem;
  border-radius: 999px;
  border: 1px solid ${({ $active }) => ($active ? customTheme.color.primary : 'rgba(24, 34, 50, 0.16)')};
  background-color: ${({ $active }) => ($active ? customTheme.color.primary : customTheme.color.white)};
  color: ${({ $active }) => ($active ? customTheme.color.white : customTheme.color.primaryDark)};
  font-size: 1.15rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;

  &:hover {
    border-color: ${customTheme.color.primary};
    color: ${({ $active }) => ($active ? customTheme.color.white : customTheme.color.primary)};
  }
`;

const ActiveLinkBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
  padding: 0.6rem 1rem;
  background-color: #f3f7fc;
  border-bottom: 1px solid rgba(0, 76, 157, 0.12);
  font-size: 1.25rem;
`;

const ActiveLinkHref = styled.a`
  color: ${customTheme.color.primary};
  font-weight: 600;
  text-decoration: none;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  min-width: 14rem;

  &:hover {
    text-decoration: underline;
  }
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

export default function RichTextEditor({
  value = null,
  onChange,
  placeholder,
  minHeight,
  enableMedia = false,
  mediaCollection = 'media',
  onUploadMedia = null,
  enableAi = true,
  aiContext = 'general',
}) {
  const [, setEditorTick] = useState(0);
  const [linkBarOpen, setLinkBarOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const linkInputRef = useRef(null);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [pickedImage, setPickedImage] = useState(null);
  const [imageCaption, setImageCaption] = useState('');
  const [imageLayout, setImageLayout] = useState('normal');
  const [mediaUploading, setMediaUploading] = useState(false);

  const [carouselModalOpen, setCarouselModalOpen] = useState(false);
  const [pickedCarousel, setPickedCarousel] = useState([]);
  const [carouselCaption, setCarouselCaption] = useState('');
  const [carouselAppendTarget, setCarouselAppendTarget] = useState(null);

  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiMode, setAiMode] = useState('generate');
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiTone, setAiTone] = useState('club');
  const [aiInsertMode, setAiInsertMode] = useState('replace');
  const [aiLoading, setAiLoading] = useState(false);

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
      ImageCarouselNode.configure({
        onAddSlides: ({ items, updateAttributes }) => {
          setCarouselAppendTarget({ items, updateAttributes });
          setPickedCarousel([]);
          setCarouselModalOpen(true);
        },
      }),
    ],
    content: lexicalToTiptap(value),
    onUpdate: ({ editor: ed }) => {
      const lexical = tiptapToLexical(ed.getJSON());
      lastEmittedRef.current = lexical;
      onChange?.(lexical);
    },
    onSelectionUpdate: () => {
      setEditorTick((t) => t + 1);
    },
    onTransaction: () => {
      setEditorTick((t) => t + 1);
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
    setTimeout(() => linkInputRef.current?.focus(), 40);
  };

  const applyLinkPreset = (prefix) => {
    setLinkUrl((prev) => {
      const stripped = String(prev || '')
        .trim()
        .replace(/^(https:\/\/t\.me\/|https?:\/\/|tel:\+7|tel:|mailto:|\/)/i, '');
      return `${prefix}${stripped}`;
    });
    setTimeout(() => linkInputRef.current?.focus(), 20);
  };

  const applyLink = () => {
    if (!editor) return;
    const href = normalizeLinkHref(linkUrl);
    if (!href) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
    } else {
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

  const handleDirectUpload = async (files, multiple = false) => {
    if (!onUploadMedia || !files?.length) return;
    setMediaUploading(true);
    try {
      const uploaded = [];
      for (const file of Array.from(files)) {
        const res = await onUploadMedia(file);
        if (res) uploaded.push(res);
      }
      if (multiple) {
        setPickedCarousel((prev) => [...prev, ...uploaded]);
      } else if (uploaded[0]) {
        setPickedImage(uploaded[0]);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || 'Не удалось загрузить фото');
    } finally {
      setMediaUploading(false);
    }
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
    if (!pickedCarousel.length) return;
    const items = pickedCarousel
      .map((doc) => ({
        mediaId: doc?.id ?? null,
        src: resolveMediaUrl(doc),
        alt: doc?.alt || doc?.filename || '',
        caption: '',
      }))
      .filter((it) => it.src);

    if (!items.length) return;

    if (carouselAppendTarget) {
      const existing = Array.isArray(carouselAppendTarget.items) ? carouselAppendTarget.items : [];
      carouselAppendTarget.updateAttributes({ items: [...existing, ...items] });
      setCarouselAppendTarget(null);
      setPickedCarousel([]);
      setCarouselModalOpen(false);
      return;
    }

    if (!editor) return;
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

  const openAiModal = () => {
    setAiMode(plainText.length >= 20 ? 'improve' : 'generate');
    setAiPrompt('');
    setAiModalOpen(true);
  };

  const handleAiGenerate = async () => {
    if (!editor) return;
    if (aiMode === 'generate' && aiPrompt.trim().length < 5) {
      toast.error('Опишите задачу или тезисы (минимум 5 символов)');
      return;
    }
    if (aiMode === 'improve' && plainText.length < 5) {
      toast.error('В редакторе пока нет текста для улучшения');
      return;
    }

    setAiLoading(true);
    try {
      const data = await AdminCmsService.generateRichText({
        mode: aiMode,
        context: aiContext,
        tone: aiTone,
        prompt: aiPrompt.trim(),
        currentText: plainText,
      });

      const nextDoc = lexicalToTiptap(markdownToLexical(data.markdown || ''));
      if (aiInsertMode === 'append' && plainText.length > 0) {
        const blocks = Array.isArray(nextDoc?.content) ? nextDoc.content : [];
        if (blocks.length) {
          editor.chain().focus('end').insertContent(blocks).run();
        }
      } else {
        // Сохраняем уже вставленные в документ изображения и карусели, чтобы ИИ не стирал медиа
        const prevNodes = Array.isArray(editor.getJSON()?.content) ? editor.getJSON().content : [];
        const preservedMedia = prevNodes.filter(
          (n) => n?.type === 'inlineImage' || n?.type === 'imageCarousel',
        );
        const mergedContent = [
          ...(Array.isArray(nextDoc?.content) ? nextDoc.content : []),
          ...preservedMedia,
        ];
        editor.commands.setContent(
          { type: 'doc', content: mergedContent.length ? mergedContent : [{ type: 'paragraph' }] },
          { emitUpdate: true },
        );
      }

      setAiModalOpen(false);
      toast.success(aiMode === 'improve' ? 'Текст обновлён' : 'Текст сгенерирован');
    } catch (err) {
      toast.error(err?.response?.data?.error || err?.message || 'Не удалось сгенерировать текст');
    } finally {
      setAiLoading(false);
    }
  };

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
                onClick={() => {
                  setCarouselAppendTarget(null);
                  setPickedCarousel([]);
                  setCarouselModalOpen(true);
                }}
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
          {enableAi && (
            <AiToolBtn
              type="button"
              title="Сгенерировать или улучшить текст через ИИ"
              onClick={openAiModal}
            >
              ✦ ИИ
            </AiToolBtn>
          )}
        </ToolGroup>
      </ToolbarRow>

      {!linkBarOpen && editor?.isActive('link') && (
        <ActiveLinkBar>
          <ActiveLinkHref
            href={editor.getAttributes('link')?.href || '#'}
            target={/^https?:\/\//i.test(editor.getAttributes('link')?.href || '') ? '_blank' : undefined}
            rel="noopener noreferrer"
            title={editor.getAttributes('link')?.href || ''}
          >
            {editor.getAttributes('link')?.href || 'Ссылка'}
          </ActiveLinkHref>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            <ToolBtn
              type="button"
              $active
              onClick={() => {
                setLinkUrl(editor.getAttributes('link')?.href || '');
                setLinkBarOpen(true);
                setTimeout(() => linkInputRef.current?.focus(), 40);
              }}
            >
              Изменить
            </ToolBtn>
            <ToolBtn type="button" onClick={removeLink}>
              Убрать
            </ToolBtn>
          </div>
        </ActiveLinkBar>
      )}

      {linkBarOpen && (
        <LinkBar>
          <LinkPresetsRow>
            {LINK_PRESETS.map((preset) => {
              const isActive = linkUrl.toLowerCase().startsWith(preset.prefix.toLowerCase());
              return (
                <LinkPresetBtn
                  key={preset.label}
                  type="button"
                  $active={isActive}
                  onClick={() => applyLinkPreset(preset.prefix)}
                >
                  {preset.label}
                </LinkPresetBtn>
              );
            })}
          </LinkPresetsRow>
          <LinkBarRow>
            <LinkInput
              ref={linkInputRef}
              type="text"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://..., +79991234567, email, @telegram или /meet"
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
          </LinkBarRow>
        </LinkBar>
      )}

      <EditorBody
        data-lenis-prevent
        $minHeight={minHeight}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            editor?.commands.focus();
          }
        }}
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
                {onUploadMedia ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <label
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '1rem 1.4rem',
                        borderRadius: '1rem',
                        border: '1px dashed rgba(0, 76, 157, 0.4)',
                        background: 'rgba(0, 76, 157, 0.04)',
                        color: customTheme.color.primary,
                        fontWeight: 600,
                        fontSize: '1.35rem',
                        cursor: mediaUploading ? 'wait' : 'pointer',
                      }}
                    >
                      {mediaUploading ? 'Загрузка…' : 'Загрузить фото с устройства'}
                      <input
                        type="file"
                        accept="image/*"
                        disabled={mediaUploading}
                        style={{ display: 'none' }}
                        onChange={(e) => {
                          handleDirectUpload(e.target.files, false);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    {pickedImage && (
                      <div style={{ position: 'relative', width: '16rem', borderRadius: '0.8rem', overflow: 'hidden', border: '1px solid rgba(24,34,50,0.12)' }}>
                        <img src={resolveMediaUrl(pickedImage)} alt="" style={{ width: '100%', height: '10rem', objectFit: 'cover', display: 'block' }} />
                      </div>
                    )}
                  </div>
                ) : (
                  <MediaPicker
                    collection={mediaCollection}
                    value={pickedImage}
                    onChange={setPickedImage}
                    multiple={false}
                    label="Выбрать фото из медиатеки"
                  />
                )}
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
            title={carouselAppendTarget ? 'Добавить фото в карусель' : 'Вставить карусель фотографий'}
            open={carouselModalOpen}
            onCancel={() => {
              setCarouselModalOpen(false);
              setCarouselAppendTarget(null);
            }}
            footer={null}
            width={640}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem', paddingTop: '0.6rem' }}>
              <FormField>
                <FieldLabel>
                  {carouselAppendTarget ? 'Выберите фотографии для добавления' : 'Выберите фотографии (2 и более)'}
                </FieldLabel>
                {onUploadMedia ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <label
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '1rem 1.4rem',
                        borderRadius: '1rem',
                        border: '1px dashed rgba(0, 76, 157, 0.4)',
                        background: 'rgba(0, 76, 157, 0.04)',
                        color: customTheme.color.primary,
                        fontWeight: 600,
                        fontSize: '1.35rem',
                        cursor: mediaUploading ? 'wait' : 'pointer',
                      }}
                    >
                      {mediaUploading ? 'Загрузка…' : 'Загрузить фотографии (можно несколько)'}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        disabled={mediaUploading}
                        style={{ display: 'none' }}
                        onChange={(e) => {
                          handleDirectUpload(e.target.files, true);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    {pickedCarousel.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem' }}>
                        {pickedCarousel.map((item, idx) => (
                          <div key={item.id || idx} style={{ position: 'relative', width: '9rem', height: '6.5rem', borderRadius: '0.8rem', overflow: 'hidden', border: '1px solid rgba(24,34,50,0.12)' }}>
                            <img src={resolveMediaUrl(item)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                            <button
                              type="button"
                              aria-label="Убрать фото"
                              onClick={() => setPickedCarousel((prev) => prev.filter((_, i) => i !== idx))}
                              style={{
                                position: 'absolute',
                                top: '0.3rem',
                                right: '0.3rem',
                                width: '2rem',
                                height: '2rem',
                                borderRadius: '50%',
                                border: 'none',
                                background: 'rgba(14,21,32,0.75)',
                                color: '#fff',
                                fontSize: '1.1rem',
                                cursor: 'pointer',
                                lineHeight: 1,
                              }}
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <MediaPicker
                    collection={mediaCollection}
                    value={pickedCarousel}
                    onChange={setPickedCarousel}
                    multiple={true}
                    label="Выбрать фото для карусели"
                  />
                )}
              </FormField>

              {!carouselAppendTarget && (
                <FormField>
                  <FieldLabel>Общая подпись под каруселью (необязательно)</FieldLabel>
                  <TextInput
                    value={carouselCaption}
                    onChange={(e) => setCarouselCaption(e.target.value)}
                    placeholder="Например: Фотоотчёт со встречи в Чебоксарах"
                  />
                </FormField>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.8rem', marginTop: '0.4rem' }}>
                <ActionButton
                  type="button"
                  $variant="ghost"
                  onClick={() => {
                    setCarouselModalOpen(false);
                    setCarouselAppendTarget(null);
                  }}
                >
                  Отмена
                </ActionButton>
                <ActionButton
                  type="button"
                  $variant="primary"
                  disabled={!pickedCarousel.length}
                  onClick={handleInsertCarousel}
                >
                  {carouselAppendTarget
                    ? `Добавить фото (${pickedCarousel.length})`
                    : `Вставить карусель (${pickedCarousel.length})`}
                </ActionButton>
              </div>
            </div>
          </Modal>
        </>
      )}
      {enableAi && (
        <Modal
          title="ИИ-помощник для текста"
          open={aiModalOpen}
          onCancel={() => !aiLoading && setAiModalOpen(false)}
          footer={null}
          width={620}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem', paddingTop: '0.6rem' }}>
            <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
              <ToolBtn
                type="button"
                $active={aiMode === 'generate'}
                disabled={aiLoading}
                onClick={() => setAiMode('generate')}
              >
                Написать по тезисам
              </ToolBtn>
              <ToolBtn
                type="button"
                $active={aiMode === 'improve'}
                disabled={aiLoading || plainText.length < 5}
                title={plainText.length < 5 ? 'Сначала введите текст в редактор' : 'Улучшить текущий текст'}
                onClick={() => setAiMode('improve')}
              >
                Улучшить текущий текст
              </ToolBtn>
            </div>

            {aiMode === 'improve' && (
              <PresetRow>
                {AI_IMPROVE_PRESETS.map((preset) => (
                  <PresetChip
                    key={preset.label}
                    type="button"
                    disabled={aiLoading}
                    onClick={() => setAiPrompt(preset.prompt)}
                  >
                    {preset.label}
                  </PresetChip>
                ))}
              </PresetRow>
            )}

            <FormField>
              <FieldLabel>
                {aiMode === 'improve'
                  ? 'Что сделать с текстом? (необязательно)'
                  : 'Тезисы или описание задачи *'}
              </FieldLabel>
              <TextArea
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                disabled={aiLoading}
                placeholder={
                  aiMode === 'improve'
                    ? 'Например: сделай короче и добавь маркированный список преимуществ'
                    : 'Опишите тезисы, факты или суть текста, который нужно написать...'
                }
                style={{ minHeight: '9rem' }}
              />
            </FormField>

            <FormGrid $cols={2}>
              <FormField>
                <FieldLabel>Стиль текста</FieldLabel>
                <SelectInput
                  value={aiTone}
                  onChange={(e) => setAiTone(e.target.value)}
                  disabled={aiLoading}
                >
                  <option value="club">Клубный дружеский</option>
                  <option value="story">Живой репортаж</option>
                  <option value="expert">Экспертный / деловой</option>
                </SelectInput>
              </FormField>

              <FormField>
                <FieldLabel>Вставка в редактор</FieldLabel>
                <SelectInput
                  value={aiInsertMode}
                  onChange={(e) => setAiInsertMode(e.target.value)}
                  disabled={aiLoading}
                >
                  <option value="replace">Заменить весь текст</option>
                  <option value="append">Добавить в конец</option>
                </SelectInput>
              </FormField>
            </FormGrid>

            <FieldHint style={{ margin: 0 }}>
              {aiInsertMode === 'append'
                ? 'Сгенерированный текст добавится в конец редактора, существующие абзацы и фото сохранятся.'
                : 'Текущее содержимое редактора будет заменено новым текстом (отменить можно через Ctrl+Z).'}
            </FieldHint>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.8rem', marginTop: '0.4rem' }}>
              <ActionButton
                type="button"
                $variant="ghost"
                disabled={aiLoading}
                onClick={() => setAiModalOpen(false)}
              >
                Отмена
              </ActionButton>
              <ActionButton
                type="button"
                $variant="primary"
                disabled={aiLoading || (aiMode === 'generate' && aiPrompt.trim().length < 5)}
                onClick={handleAiGenerate}
              >
                {aiLoading ? (
                  <>
                    <Spin size="small" /> Генерируем…
                  </>
                ) : aiMode === 'improve' ? (
                  'Улучшить текст'
                ) : (
                  'Сгенерировать'
                )}
              </ActionButton>
            </div>
          </div>
        </Modal>
      )}
    </EditorWrap>
  );
}
