const IMAGE_EXT_RE = /\.(jpe?g|png|webp|gif|bmp|avif|heic|heif|tiff?)$/i;
const MAX_RAW_MB = 18;

export function isImageFile(file) {
  if (!file) return false;
  if (file.type) {
    return file.type.startsWith('image/');
  }
  if (file.name && IMAGE_EXT_RE.test(file.name)) return true;
  // Android Photo Picker / Яндекс Браузер иногда отдают файл без MIME-типа
  // и с числовым именем без расширения (например, "100004512") — допускаем его
  // к попытке декодирования через Canvas / проверки на сервере.
  if (!file.type && (!file.name || !file.name.includes('.'))) return true;
  return false;
}

/**
 * Сжимает и конвертирует фото в JPEG на клиенте через Canvas (до maxSide px),
 * чтобы:
 * 1) тяжёлые фото с телефонов (5-12 МБ) не упирались в лимит nginx 20MB;
 * 2) HEIC-фото с iPhone в Safari конвертировались в стандартный JPEG.
 * Если браузер не смог декодировать файл (например, HEIC на десктопе),
 * возвращается исходный файл (если он не превышает MAX_RAW_MB).
 */
export async function compressImageFile(file, { maxSide = 1920, quality = 0.88 } = {}) {
  if (!isImageFile(file)) {
    throw new Error('Можно загружать только изображения');
  }

  // Мелкие уже оптимизированные JPEG/WebP/PNG (< 400 КБ) можно не пережимать
  const isWebFriendly = /^image\/(jpeg|webp|png)$/.test(file.type || '');
  if (isWebFriendly && file.size > 0 && file.size <= 400 * 1024) {
    return file;
  }

  try {
    const objectUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise((resolve, reject) => {
        const el = new window.Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('decode_failed'));
        el.src = objectUrl;
      });

      const { naturalWidth: w, naturalHeight: h } = img;
      if (!w || !h) throw new Error('empty_dimensions');

      const scale = Math.min(1, maxSide / Math.max(w, h));
      const targetW = Math.max(1, Math.round(w * scale));
      const targetH = Math.max(1, Math.round(h * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, targetW, targetH);

      const blob = await new Promise((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/jpeg', quality),
      );

      if (!blob) throw new Error('blob_failed');

      const baseName = (file.name || 'photo').replace(/\.[^.]+$/, '');
      return new File([blob], `${baseName}.jpg`, {
        type: 'image/jpeg',
        lastModified: Date.now(),
      });
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } catch {
    if (file.size > MAX_RAW_MB * 1024 * 1024) {
      throw new Error(`Файл «${file.name}» слишком большой (максимум ${MAX_RAW_MB} МБ)`);
    }
    return file;
  }
}
