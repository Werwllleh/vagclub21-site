// Невидимый браузерный SHA-256 Proof-of-Work для защиты регистрации от скриптов.

function hasLeadingZeroBits(bytes, bits) {
  const fullBytes = Math.floor(bits / 8);
  const remBits = bits % 8;

  for (let i = 0; i < fullBytes; i += 1) {
    if (bytes[i] !== 0) return false;
  }
  if (remBits > 0) {
    const mask = 0xff << (8 - remBits);
    if ((bytes[fullBytes] & mask) !== 0) return false;
  }
  return true;
}

export async function solvePowChallenge(token, difficulty = 14) {
  const subtle = typeof window !== 'undefined' ? window.crypto?.subtle : null;
  if (!subtle) {
    throw new Error('Браузер не поддерживает криптографическую проверку (используйте HTTPS)');
  }

  const encoder = new TextEncoder();
  const maxIterations = 1 << Math.min(22, difficulty + 6);

  for (let counter = 0; counter < maxIterations; counter += 1) {
    const solution = counter.toString(36);
    const digest = await subtle.digest('SHA-256', encoder.encode(`${token}:${solution}`));
    if (hasLeadingZeroBits(new Uint8Array(digest), difficulty)) {
      return solution;
    }
    // Периодически отдаём поток браузеру, чтобы UI оставался абсолютно плавным
    if ((counter & 511) === 511) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  throw new Error('Не удалось завершить проверку браузера, попробуйте ещё раз');
}
