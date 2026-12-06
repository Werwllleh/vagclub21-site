export function clampFocal(value, fallback = 50) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(100, Math.round(num)));
}

export function getImageObjectPosition(image, fallbackX = 50, fallbackY = 50) {
  const x = clampFocal(image?.focalX, fallbackX);
  const y = clampFocal(image?.focalY, fallbackY);
  return `${x}% ${y}%`;
}
