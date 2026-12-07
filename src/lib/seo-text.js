// Утилиты для формирования чистых, уникальных и не обрезанных на полуслове SEO-метаданных

const EMOJI_AND_BULLET_REGEX =
  /(?:[\p{Extended_Pictographic}\u2600-\u27BF\uFE0F\u20E3\u200D]+|[➤➜➔➝➞➡►▸▪•●◆◇★☆✓✔✕✖✗✘№]+)/gu;

const TRAILING_PUNCT_REGEX = /[\s,;:—–\-/(«"']+$/;

/**
 * Очищает текст для meta description:
 * убирает переносы строк, эмодзи, маркеры списков и лишние пробелы.
 */
export function cleanMetaText(value) {
  if (!value) return '';
  return String(value)
    .replace(/\r\n?/g, '\n')
    .replace(EMOJI_AND_BULLET_REGEX, ' ')
    .replace(/[ \t]*\n+[ \t]*/g, '. ')
    .replace(/([.!?:;])\s*\./g, '$1')
    .replace(/\s+/g, ' ')
    .replace(/^[.\s,:;—–\-]+/, '')
    .trim();
}

/**
 * Обрезает текст строго по границе слова без разрыва слов и без висячей пунктуации.
 */
export function truncateMetaText(value, maxLength = 155) {
  const cleaned = cleanMetaText(value);
  if (!cleaned) return '';
  if (cleaned.length <= maxLength) return cleaned;

  const slice = cleaned.slice(0, maxLength);
  const lastSpace = slice.lastIndexOf(' ');
  const cut = lastSpace > Math.floor(maxLength * 0.55) ? slice.slice(0, lastSpace) : slice;
  const trimmed = cut.replace(TRAILING_PUNCT_REGEX, '').trim();

  if (!trimmed) return cleaned.slice(0, maxLength).trim();
  if (/[.!?…]$/.test(trimmed)) return trimmed;
  return `${trimmed}…`;
}

/**
 * Извлекает чистый текст из Payload Lexical JSON (или обычной строки).
 */
export function extractLexicalPlainText(input) {
  if (!input) return '';
  if (typeof input === 'string') return cleanMetaText(input);

  const blocks = [];

  const collectInline = (node, acc) => {
    if (!node) return;
    if (typeof node.text === 'string') {
      acc.push(node.text);
    }
    if (Array.isArray(node.children)) {
      for (const child of node.children) {
        collectInline(child, acc);
      }
    }
  };

  const rootChildren = input?.root?.children;
  if (Array.isArray(rootChildren)) {
    for (const block of rootChildren) {
      const acc = [];
      collectInline(block, acc);
      const line = acc.join('').trim();
      if (line) blocks.push(line);
    }
  } else {
    const acc = [];
    collectInline(input, acc);
    const line = acc.join(' ').trim();
    if (line) blocks.push(line);
  }

  return cleanMetaText(blocks.join('. '));
}

function pluralizeRu(count, one, few, many) {
  const n = Math.abs(Number(count)) % 100;
  const n1 = n % 10;
  if (n > 10 && n < 20) return many;
  if (n1 > 1 && n1 < 5) return few;
  if (n1 === 1) return one;
  return many;
}

function ensureSentenceEnd(text) {
  const trimmed = String(text || '').trim();
  if (!trimmed) return '';
  if (/[.!?…]$/.test(trimmed)) return trimmed;
  return `${trimmed}.`;
}

/**
 * Формирует чистый и информативный meta description для страницы партнёра.
 */
export function buildPartnerDescription(partner) {
  if (!partner) return '';

  const customSeoDesc = cleanMetaText(partner.seo?.description);
  if (customSeoDesc) {
    return customSeoDesc.length <= 240 ? customSeoDesc : truncateMetaText(customSeoDesc, 220);
  }

  const title = cleanMetaText(partner.title);
  const categories = Array.isArray(partner.categories)
    ? partner.categories
        .map((c) => (typeof c === 'string' ? c : c?.title || c?.name || ''))
        .map(cleanMetaText)
        .filter(Boolean)
    : [];
  const categoryText = categories.slice(0, 2).join(', ');
  const discountText = partner.discount
    ? `Скидка до ${partner.discount}% для участников VAGClub21.`
    : 'Партнёр автоклуба VAGClub21 в Чебоксарах.';
  const addressText = cleanMetaText(partner.address);
  const rawBody = cleanMetaText(partner.description);

  const prefix = categoryText
    ? `${title} (${categoryText}) — `
    : `${title} — `;

  const parts = [];
  if (rawBody) {
    const budget = Math.max(55, 165 - prefix.length - discountText.length - 3);
    const bodyExcerpt = ensureSentenceEnd(truncateMetaText(rawBody, budget));
    parts.push(`${prefix}${bodyExcerpt}`);
  } else if (addressText) {
    parts.push(`${prefix}${ensureSentenceEnd(addressText)}`);
  } else {
    parts.push(`${prefix}проверенный партнёр клуба в Чебоксарах.`);
  }

  parts.push(discountText);

  let result = parts.join(' ').replace(/\.\s*\./g, '.').trim();
  if (result.length < 130 && addressText && !result.includes(addressText)) {
    const withAddress = `${result} Адрес: ${ensureSentenceEnd(addressText)}`;
    if (withAddress.length <= 185) {
      result = withAddress;
    }
  }

  return result.length <= 185 ? result : truncateMetaText(result, 175);
}

/**
 * Формирует уникальный заголовок (без суффикса сайта) и meta description для карточки авто.
 */
export function buildCarSeoMeta(car, brandFormatted) {
  const model = cleanMetaText(car.model);
  const yearPart = car.year ? ` (${car.year})` : '';
  const numberPart = car.number ? ` ${cleanMetaText(car.number)}` : ` #${car.id}`;
  const carTitle = `${brandFormatted} ${model}${yearPart}${numberPart}`.trim();
  const pageTitle = `${carTitle} — участник автоклуба в Чебоксарах`;

  const ownerName = cleanMetaText(car.user?.name);
  const photosCount = Array.isArray(car.carsImages) ? car.carsImages.length : 0;
  const hasDrive2 = Boolean(car.drive2 && String(car.drive2).trim());
  const cleanNote = cleanMetaText(car.note);

  if (cleanNote) {
    const ownerSuffix = ownerName
      ? ` Владелец: ${ownerName}, участник VAGClub21 (Чебоксары).`
      : ' Участник автоклуба VAGClub21 в Чебоксарах.';
    const noteBudget = Math.max(50, 165 - carTitle.length - ownerSuffix.length - 3);
    const excerpt = ensureSentenceEnd(truncateMetaText(cleanNote, noteBudget));
    const pageDescription = `${carTitle}: ${excerpt}${ownerSuffix}`;
    return {
      carTitle,
      pageTitle,
      pageDescription: pageDescription.length <= 180 ? pageDescription : truncateMetaText(pageDescription, 175),
    };
  }

  const ownerPart = ownerName ? `, владелец: ${ownerName}` : '';
  const details = [];
  if (photosCount > 0) {
    const photoWord = pluralizeRu(photosCount, 'фотография', 'фотографии', 'фотографий');
    details.push(`${photosCount} ${photoWord} в галерее`);
  }
  if (hasDrive2) {
    details.push('бортовой журнал на Drive2');
  }

  const detailsSentence =
    details.length > 0
      ? `В карточке: ${details.join(' и ')}.`
      : 'Фотографии, характеристики и история автомобиля в клубе.';

  const rawDesc = `${carTitle} — клубный авто VAGClub21 в Чебоксарах${ownerPart}. ${detailsSentence}`;
  const pageDescription = rawDesc.length <= 180 ? rawDesc : truncateMetaText(rawDesc, 175);

  return { carTitle, pageTitle, pageDescription };
}

/**
 * Формирует информативный и уникальный meta description для карточки товара.
 */
export function buildProductDescription(product, productName, priceText, categoryTitle) {
  const customSeoDesc = cleanMetaText(product?.seo?.description);
  if (customSeoDesc) {
    return customSeoDesc.length <= 240 ? customSeoDesc : truncateMetaText(customSeoDesc, 220);
  }

  const charParts = [];
  if (Array.isArray(product?.characteristics)) {
    for (const group of product.characteristics) {
      if (!Array.isArray(group?.values)) continue;
      for (const item of group.values) {
        const label = cleanMetaText(item?.label);
        const val = cleanMetaText(item?.value);
        if (label && val) {
          charParts.push(`${label.toLowerCase()}: ${val}`);
        }
      }
    }
  }

  const stockText = product?.inStock === false ? 'под заказ' : 'в наличии';

  if (charParts.length > 0) {
    const specs = charParts.slice(0, 3).join(', ');
    const full = `${productName}${priceText} (${stockText}) — ${specs}. Атрибутика VAGClub21 в Чебоксарах, самовывоз и доставка.`;
    return full.length <= 180 ? full : truncateMetaText(full, 175);
  }

  const plainBody = extractLexicalPlainText(product?.description);
  const categoryPrefix = categoryTitle ? `${categoryTitle}: ` : '';
  if (plainBody) {
    const header = `${categoryPrefix}${productName}${priceText} (${stockText} в Чебоксарах). `;
    const excerpt = ensureSentenceEnd(truncateMetaText(plainBody, Math.max(50, 170 - header.length)));
    return `${header}${excerpt}`;
  }

  return `${categoryPrefix}${productName}${priceText} — официальная символика VAGClub21, ${stockText} в Чебоксарах. Самовывоз и доставка.`;
}
