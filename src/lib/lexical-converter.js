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

export function estimateReadingTime(text) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}
