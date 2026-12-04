'use client';

import { useRef, useState } from 'react';
import styled from 'styled-components';
import { RichText } from '@payloadcms/richtext-lexical/react';
import { customTheme } from '@/styles/theme';
import { markdownToLexical } from '@/lib/lexical-converter';

const EditorWrap = styled.div`
  border: 1px solid rgba(24, 34, 50, 0.16);
  border-radius: ${customTheme.radius.r15};
  background-color: ${customTheme.color.white};
  overflow: hidden;
`;

const ToolbarRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  padding: 0.8rem 1rem;
  background-color: ${customTheme.color.lightBlue};
  border-bottom: 1px solid rgba(24, 34, 50, 0.08);
`;

const FormatButtons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`;

const ToolBtn = styled.button`
  min-height: 3.4rem;
  min-width: 3.4rem;
  padding: 0.4rem 0.9rem;
  border-radius: ${customTheme.radius.r7};
  border: 1px solid rgba(24, 34, 50, 0.12);
  background-color: ${({ $active }) => ($active ? customTheme.color.primary : customTheme.color.white)};
  color: ${({ $active }) => ($active ? customTheme.color.white : customTheme.color.primaryDark)};
  font-size: 1.25rem;
  font-weight: 600;
  cursor: pointer;

  @media (hover: hover) {
    &:hover {
      border-color: ${customTheme.color.primary};
    }
  }
`;

const ModeTabs = styled.div`
  display: inline-flex;
  gap: 0.4rem;
`;

const EditorTextarea = styled.textarea`
  width: 100%;
  min-height: ${({ $minHeight }) => $minHeight || '22rem'};
  max-height: 52rem;
  padding: 1.4rem;
  border: none;
  outline: none;
  font-family: ${customTheme.font.secondary};
  font-size: 1.45rem;
  line-height: 1.65;
  color: ${customTheme.color.primaryDark};
  resize: vertical;
  overflow-y: auto;
  overscroll-behavior: contain;
  display: block;
`;

const PreviewArea = styled.div`
  min-height: ${({ $minHeight }) => $minHeight || '22rem'};
  max-height: 52rem;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 1.6rem;
  font-size: 1.45rem;
`;

export default function RichTextEditor({ value = '', onChange, placeholder, minHeight }) {
  const [mode, setMode] = useState('edit');
  const textareaRef = useRef(null);

  const insertSnippet = (before, after = '', fallback = 'текст') => {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}${before}${fallback}${after}`);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const selected = value.slice(start, end) || fallback;
    const next = `${value.slice(0, start)}${before}${selected}${after}${value.slice(end)}`;
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  };

  return (
    <EditorWrap>
      <ToolbarRow>
        <FormatButtons>
          <ToolBtn type="button" onClick={() => insertSnippet('\n## ', '\n', 'Заголовок')} title="Заголовок H2">
            H2
          </ToolBtn>
          <ToolBtn type="button" onClick={() => insertSnippet('\n### ', '\n', 'Подзаголовок')} title="Заголовок H3">
            H3
          </ToolBtn>
          <ToolBtn type="button" onClick={() => insertSnippet('**', '**', 'жирный')} title="Жирный">
            B
          </ToolBtn>
          <ToolBtn type="button" onClick={() => insertSnippet('*', '*', 'курсив')} title="Курсив">
            I
          </ToolBtn>
          <ToolBtn type="button" onClick={() => insertSnippet('\n- ', '', 'Пункт списка')} title="Маркированный список">
            • Список
          </ToolBtn>
          <ToolBtn type="button" onClick={() => insertSnippet('\n1. ', '', 'Пункт')} title="Нумерованный список">
            1. Список
          </ToolBtn>
          <ToolBtn type="button" onClick={() => insertSnippet('\n> ', '\n', 'Цитата')} title="Цитата">
            «»
          </ToolBtn>
          <ToolBtn type="button" onClick={() => insertSnippet('[', '](https://vagclub21.ru)', 'ссылка')} title="Ссылка">
            URL
          </ToolBtn>
        </FormatButtons>

        <ModeTabs>
          <ToolBtn type="button" $active={mode === 'edit'} onClick={() => setMode('edit')}>
            Текст
          </ToolBtn>
          <ToolBtn type="button" $active={mode === 'preview'} onClick={() => setMode('preview')}>
            Превью
          </ToolBtn>
        </ModeTabs>
      </ToolbarRow>

      {mode === 'edit' ? (
        <EditorTextarea
          ref={textareaRef}
          data-lenis-prevent
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || 'Введите текст... Поддерживаются ## заголовки, **жирный**, *курсив*, - списки, > цитаты'}
          $minHeight={minHeight}
        />
      ) : (
        <PreviewArea data-lenis-prevent $minHeight={minHeight} className="payload-richtext">
          {value?.trim() ? (
            <RichText data={markdownToLexical(value)} />
          ) : (
            <span style={{ color: customTheme.color.grey }}>Нет текста для предпросмотра</span>
          )}
        </PreviewArea>
      )}
    </EditorWrap>
  );
}
