// Конвертация между Payload Lexical JSON и простым Markdown для стабильного
// редактирования на десктопе и мобильных устройствах.

const FORMAT_BOLD = 1;
const FORMAT_ITALIC = 2;

function createTextNode(text, format = 0) {
  return {
    detail: 0,
    format,
    mode: 'normal',
    style: '',
    text,
    type: 'text',
    version: 1,
  };
}

function createLinkNode(url, label) {
  return {
    type: 'link',
    version: 3,
    direction: 'ltr',
    format: '',
    indent: 0,
    fields: {
      url,
      newTab: /^https?:\/\//i.test(url),
      linkType: 'custom',
    },
    children: [createTextNode(label)],
  };
}

function parseInlineMarkdown(line) {
  const nodes = [];
  const pattern = /(\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*)/g;
  let lastIndex = 0;
  let match;

  while ((match = pattern.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(createTextNode(line.slice(lastIndex, match.index)));
    }
    if (match[2] && match[3]) {
      nodes.push(createLinkNode(match[3].trim(), match[2]));
    } else if (match[4]) {
      nodes.push(createTextNode(match[4], FORMAT_BOLD));
    } else if (match[5]) {
      nodes.push(createTextNode(match[5], FORMAT_ITALIC));
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < line.length) {
    nodes.push(createTextNode(line.slice(lastIndex)));
  }

  return nodes.length ? nodes : [createTextNode('')];
}

export function markdownToLexical(markdown) {
  const raw = String(markdown || '').replace(/\r\n/g, '\n').trim();
  if (!raw) {
    return {
      root: {
        type: 'root',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        children: [
          {
            type: 'paragraph',
            format: '',
            indent: 0,
            version: 1,
            direction: 'ltr',
            textFormat: 0,
            children: [],
          },
        ],
      },
    };
  }

  const lines = raw.split('\n');
  const children = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line) {
      i += 1;
      continue;
    }

    // Headings
    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = Math.min(4, Math.max(1, headingMatch[1].length));
      children.push({
        type: 'heading',
        tag: `h${level}`,
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        children: parseInlineMarkdown(headingMatch[2]),
      });
      i += 1;
      continue;
    }

    // Quote
    if (line.startsWith('> ')) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2));
        i += 1;
      }
      children.push({
        type: 'quote',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        children: parseInlineMarkdown(quoteLines.join(' ')),
      });
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(line)) {
      const items = [];
      let idx = 1;
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        const text = lines[i].trim().replace(/^[-*]\s+/, '');
        items.push({
          type: 'listitem',
          value: idx++,
          format: '',
          indent: 0,
          version: 1,
          direction: 'ltr',
          children: parseInlineMarkdown(text),
        });
        i += 1;
      }
      children.push({
        type: 'list',
        listType: 'bullet',
        tag: 'ul',
        start: 1,
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        children: items,
      });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line)) {
      const items = [];
      let idx = 1;
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        const text = lines[i].trim().replace(/^\d+\.\s+/, '');
        items.push({
          type: 'listitem',
          value: idx++,
          format: '',
          indent: 0,
          version: 1,
          direction: 'ltr',
          children: parseInlineMarkdown(text),
        });
        i += 1;
      }
      children.push({
        type: 'list',
        listType: 'number',
        tag: 'ol',
        start: 1,
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        children: items,
      });
      continue;
    }

    // Paragraph (join consecutive plain lines until blank line or block starter)
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,4}\s+|>\s+|[-*]\s+|\d+\.\s+)/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }

    children.push({
      type: 'paragraph',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      textFormat: 0,
      children: parseInlineMarkdown(paraLines.join(' ')),
    });
  }

  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children,
    },
  };
}

function serializeInline(nodes = []) {
  return nodes
    .map((node) => {
      if (!node) return '';
      if (node.type === 'text') {
        let t = node.text || '';
        const fmt = Number(node.format || 0);
        if (fmt & FORMAT_BOLD) t = `**${t}**`;
        if (fmt & FORMAT_ITALIC) t = `*${t}*`;
        return t;
      }
      if (node.type === 'link' || node.type === 'autolink') {
        const label = serializeInline(node.children);
        const url = node.fields?.url || node.url || '#';
        return `[${label || url}](${url})`;
      }
      if (node.type === 'linebreak') return '\n';
      if (Array.isArray(node.children)) return serializeInline(node.children);
      return '';
    })
    .join('');
}

export function lexicalToMarkdown(lexical) {
  const rootChildren = lexical?.root?.children;
  if (!Array.isArray(rootChildren)) return '';

  const blocks = [];
  for (const node of rootChildren) {
    if (!node) continue;
    if (node.type === 'heading') {
      const level = Number(String(node.tag || 'h2').replace('h', '')) || 2;
      const text = serializeInline(node.children).trim();
      if (text) blocks.push(`${'#'.repeat(level)} ${text}`);
    } else if (node.type === 'quote') {
      const text = serializeInline(node.children).trim();
      if (text) blocks.push(`> ${text}`);
    } else if (node.type === 'list') {
      const isNumbered = node.listType === 'number' || node.tag === 'ol';
      const lines = (node.children || []).map((li, idx) => {
        const text = serializeInline(li.children).trim();
        return isNumbered ? `${idx + 1}. ${text}` : `- ${text}`;
      });
      if (lines.length) blocks.push(lines.join('\n'));
    } else if (node.type === 'paragraph') {
      const text = serializeInline(node.children).trim();
      if (text) blocks.push(text);
    } else if (Array.isArray(node.children)) {
      const text = serializeInline(node.children).trim();
      if (text) blocks.push(text);
    }
  }

  return blocks.join('\n\n');
}

export function lexicalToPlainText(lexical) {
  return lexicalToMarkdown(lexical)
    .replace(/^#{1,4}\s+/gm, '')
    .replace(/^>\s+/gm, '')
    .replace(/^[-*]\s+/gm, '')
    .replace(/^\d+\.\s+/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

export function estimateReadingTime(input) {
  const plain =
    input && typeof input === 'object' && input.root
      ? lexicalToPlainText(input)
      : String(input || '');
  const words = plain.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}

// ============================================================================
// Двусторонняя конвертация Payload Lexical JSON ↔ Tiptap (ProseMirror) JSON
// Поддерживает: выравнивание (left/center/right/justify), H1–H4, bold, italic,
// underline, strike, code, links (newTab), bullet/ordered lists, blockquote, hr.
// ============================================================================

const FORMAT_STRIKETHROUGH = 4;
const FORMAT_UNDERLINE = 8;
const FORMAT_CODE = 16;

const VALID_ALIGNS = new Set(['left', 'center', 'right', 'justify']);

function normalizeAlign(format) {
  if (typeof format === 'string' && VALID_ALIGNS.has(format)) {
    return format;
  }
  return '';
}

function lexicalFormatToTiptapMarks(format = 0) {
  const marks = [];
  const mask = Number(format) || 0;
  if (mask & FORMAT_BOLD) marks.push({ type: 'bold' });
  if (mask & FORMAT_ITALIC) marks.push({ type: 'italic' });
  if (mask & FORMAT_UNDERLINE) marks.push({ type: 'underline' });
  if (mask & FORMAT_STRIKETHROUGH) marks.push({ type: 'strike' });
  if (mask & FORMAT_CODE) marks.push({ type: 'code' });
  return marks;
}

function tiptapMarksToLexicalFormat(marks = []) {
  let mask = 0;
  for (const mark of marks) {
    if (!mark) continue;
    if (mark.type === 'bold') mask |= FORMAT_BOLD;
    else if (mark.type === 'italic') mask |= FORMAT_ITALIC;
    else if (mark.type === 'underline') mask |= FORMAT_UNDERLINE;
    else if (mark.type === 'strike') mask |= FORMAT_STRIKETHROUGH;
    else if (mark.type === 'code') mask |= FORMAT_CODE;
  }
  return mask;
}

function lexicalInlineToTiptap(children = [], inheritedMarks = []) {
  const result = [];
  for (const node of children) {
    if (!node) continue;
    if (node.type === 'text') {
      if (!node.text) continue;
      const marks = [...inheritedMarks, ...lexicalFormatToTiptapMarks(node.format)];
      const item = { type: 'text', text: node.text };
      if (marks.length) item.marks = marks;
      result.push(item);
    } else if (node.type === 'linebreak') {
      result.push({ type: 'hardBreak' });
    } else if (node.type === 'link' || node.type === 'autolink') {
      const href = node.fields?.url || node.url || '#';
      const newTab = node.fields?.newTab ?? /^https?:\/\//i.test(href);
      const linkMark = {
        type: 'link',
        attrs: {
          href,
          target: newTab ? '_blank' : null,
          rel: newTab ? 'noopener noreferrer nofollow' : null,
        },
      };
      result.push(...lexicalInlineToTiptap(node.children || [], [...inheritedMarks, linkMark]));
    } else if (Array.isArray(node.children)) {
      result.push(...lexicalInlineToTiptap(node.children, inheritedMarks));
    }
  }
  return result;
}

function lexicalBlockToTiptap(node) {
  if (!node) return null;
  const align = normalizeAlign(node.format);
  const textAlignAttr = align ? { textAlign: align } : {};

  if (node.type === 'heading') {
    const level = Math.min(4, Math.max(1, Number(String(node.tag || 'h2').replace('h', '')) || 2));
    const content = lexicalInlineToTiptap(node.children || []);
    return {
      type: 'heading',
      attrs: { level, ...textAlignAttr },
      ...(content.length ? { content } : {}),
    };
  }

  if (node.type === 'paragraph') {
    const content = lexicalInlineToTiptap(node.children || []);
    return {
      type: 'paragraph',
      ...(align ? { attrs: textAlignAttr } : {}),
      ...(content.length ? { content } : {}),
    };
  }

  if (node.type === 'quote') {
    const content = lexicalInlineToTiptap(node.children || []);
    return {
      type: 'blockquote',
      content: [
        {
          type: 'paragraph',
          ...(align ? { attrs: textAlignAttr } : {}),
          ...(content.length ? { content } : {}),
        },
      ],
    };
  }

  if (node.type === 'list') {
    const isOrdered = node.listType === 'number' || node.tag === 'ol';
    const items = (node.children || [])
      .map((li) => {
        if (!li) return null;
        const inlineContent = lexicalInlineToTiptap(li.children || []);
        return {
          type: 'listItem',
          content: [
            {
              type: 'paragraph',
              ...(inlineContent.length ? { content: inlineContent } : {}),
            },
          ],
        };
      })
      .filter(Boolean);

    if (!items.length) return null;
    return {
      type: isOrdered ? 'orderedList' : 'bulletList',
      content: items,
    };
  }

  if (node.type === 'horizontalrule') {
    return { type: 'horizontalRule' };
  }

  if (node.type === 'inlineImage' && node.fields?.src) {
    return {
      type: 'inlineImage',
      attrs: {
        mediaId: node.fields.mediaId ?? null,
        src: String(node.fields.src),
        alt: String(node.fields.alt || ''),
        caption: String(node.fields.caption || ''),
        layout: node.fields.layout === 'wide' ? 'wide' : 'normal',
      },
    };
  }

  if (node.type === 'upload' && node.value && typeof node.value === 'object' && node.value.url) {
    return {
      type: 'inlineImage',
      attrs: {
        mediaId: node.value.id ?? null,
        src: String(node.value.url),
        alt: String(node.value.alt || ''),
        caption: String(node.fields?.caption || ''),
        layout: node.fields?.layout === 'wide' ? 'wide' : 'normal',
      },
    };
  }

  if (node.type === 'imageCarousel' && Array.isArray(node.fields?.items) && node.fields.items.length) {
    return {
      type: 'imageCarousel',
      attrs: {
        caption: String(node.fields.caption || ''),
        items: node.fields.items
          .filter((item) => item?.src)
          .map((item) => ({
            mediaId: item.mediaId ?? null,
            src: String(item.src),
            alt: String(item.alt || ''),
            caption: String(item.caption || ''),
          })),
      },
    };
  }

  // Fallback для неизвестных блочных узлов с детьми
  if (Array.isArray(node.children)) {
    const content = lexicalInlineToTiptap(node.children);
    if (!content.length) return null;
    return { type: 'paragraph', content };
  }

  return null;
}

export function ensureLexical(value) {
  if (value && typeof value === 'object' && value.root && Array.isArray(value.root.children)) {
    return value;
  }
  if (typeof value === 'string') {
    return markdownToLexical(value);
  }
  return markdownToLexical('');
}

export function lexicalToTiptap(input) {
  const lexical = ensureLexical(input);
  const rootChildren = lexical?.root?.children || [];
  const content = rootChildren.map(lexicalBlockToTiptap).filter(Boolean);
  return {
    type: 'doc',
    content: content.length ? content : [{ type: 'paragraph' }],
  };
}

function tiptapInlineToLexical(content = []) {
  const result = [];
  for (const node of content) {
    if (!node) continue;
    if (node.type === 'hardBreak') {
      result.push({ type: 'linebreak', version: 1 });
      continue;
    }
    if (node.type === 'text') {
      const marks = Array.isArray(node.marks) ? node.marks : [];
      const linkMark = marks.find((m) => m?.type === 'link');
      const format = tiptapMarksToLexicalFormat(marks);
      const textNode = createTextNode(node.text || '', format);

      if (linkMark?.attrs?.href) {
        const href = String(linkMark.attrs.href).trim();
        const newTab = linkMark.attrs.target === '_blank' || /^https?:\/\//i.test(href);
        const prev = result[result.length - 1];
        if (prev && prev.type === 'link' && prev.fields?.url === href) {
          prev.children.push(textNode);
        } else {
          result.push({
            type: 'link',
            version: 3,
            direction: 'ltr',
            format: '',
            indent: 0,
            fields: {
              url: href,
              newTab,
              linkType: 'custom',
            },
            children: [textNode],
          });
        }
      } else {
        result.push(textNode);
      }
    }
  }
  return result;
}

function tiptapBlockToLexical(node) {
  if (!node) return null;
  const format = normalizeAlign(node.attrs?.textAlign);

  if (node.type === 'heading') {
    const level = Math.min(4, Math.max(1, Number(node.attrs?.level) || 2));
    return {
      type: 'heading',
      tag: `h${level}`,
      format,
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: tiptapInlineToLexical(node.content || []),
    };
  }

  if (node.type === 'paragraph') {
    return {
      type: 'paragraph',
      format,
      indent: 0,
      version: 1,
      direction: 'ltr',
      textFormat: 0,
      children: tiptapInlineToLexical(node.content || []),
    };
  }

  if (node.type === 'blockquote') {
    const inlineChildren = [];
    const blocks = node.content || [];
    blocks.forEach((child, idx) => {
      if (idx > 0) inlineChildren.push({ type: 'linebreak', version: 1 });
      if (Array.isArray(child.content)) {
        inlineChildren.push(...tiptapInlineToLexical(child.content));
      }
    });
    const firstAlign = normalizeAlign(blocks[0]?.attrs?.textAlign);
    return {
      type: 'quote',
      format: firstAlign,
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: inlineChildren,
    };
  }

  if (node.type === 'bulletList' || node.type === 'orderedList') {
    const isOrdered = node.type === 'orderedList';
    const items = (node.content || [])
      .map((li, idx) => {
        if (!li) return null;
        const inlineChildren = [];
        (li.content || []).forEach((child, cIdx) => {
          if (cIdx > 0) inlineChildren.push({ type: 'linebreak', version: 1 });
          if (Array.isArray(child.content)) {
            inlineChildren.push(...tiptapInlineToLexical(child.content));
          }
        });
        return {
          type: 'listitem',
          value: idx + 1,
          format: '',
          indent: 0,
          version: 1,
          direction: 'ltr',
          children: inlineChildren,
        };
      })
      .filter(Boolean);

    return {
      type: 'list',
      listType: isOrdered ? 'number' : 'bullet',
      tag: isOrdered ? 'ol' : 'ul',
      start: 1,
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: items,
    };
  }

  if (node.type === 'horizontalRule') {
    return {
      type: 'horizontalrule',
      version: 1,
    };
  }

  if (node.type === 'inlineImage' && node.attrs?.src) {
    return {
      type: 'inlineImage',
      version: 1,
      fields: {
        mediaId: node.attrs.mediaId ?? null,
        src: String(node.attrs.src),
        alt: String(node.attrs.alt || ''),
        caption: String(node.attrs.caption || ''),
        layout: node.attrs.layout === 'wide' ? 'wide' : 'normal',
      },
    };
  }

  if (node.type === 'imageCarousel' && Array.isArray(node.attrs?.items) && node.attrs.items.length) {
    return {
      type: 'imageCarousel',
      version: 1,
      fields: {
        caption: String(node.attrs.caption || ''),
        items: node.attrs.items
          .filter((item) => item?.src)
          .map((item) => ({
            mediaId: item.mediaId ?? null,
            src: String(item.src),
            alt: String(item.alt || ''),
            caption: String(item.caption || ''),
          })),
      },
    };
  }

  return null;
}

export function tiptapToLexical(tiptapJson) {
  const blocks = (tiptapJson?.content || []).map(tiptapBlockToLexical).filter(Boolean);
  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: blocks.length
        ? blocks
        : [
            {
              type: 'paragraph',
              format: '',
              indent: 0,
              version: 1,
              direction: 'ltr',
              textFormat: 0,
              children: [],
            },
          ],
    },
  };
}

// Безопасная работа с полями описания, которые в CMS могут храниться как
// обычный текст (legacy) или как сериализованный Lexical JSON (WYSIWYG).
export function parseRichDescription(raw) {
  if (!raw) return null;
  if (typeof raw === 'object' && raw.root) return raw;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed.startsWith('{') && trimmed.includes('"root"')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed === 'object' && parsed.root) {
          return parsed;
        }
      } catch {
        return null;
      }
    }
  }
  return null;
}

export function serializeRichDescription(value) {
  if (!value) return '';
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'object' && value.root) {
    return JSON.stringify(value);
  }
  return '';
}

function collectNodeText(node, acc) {
  if (!node || typeof node !== 'object') return;
  if (typeof node.text === 'string' && node.text.trim()) {
    acc.push(node.text.trim());
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      collectNodeText(child, acc);
    }
  }
}

export function extractPlainDescription(raw) {
  if (!raw) return '';
  const parsed = parseRichDescription(raw);
  if (parsed?.root) {
    const parts = [];
    collectNodeText(parsed.root, parts);
    return parts.join(' ').replace(/\s+/g, ' ').trim();
  }
  return typeof raw === 'string' ? raw.trim() : '';
}
