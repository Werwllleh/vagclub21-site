const RELOAD_STORAGE_KEY = 'vagclub21_chunk_reload_at';
const RELOAD_COOLDOWN_MS = 30_000;

export function isChunkLoadError(error) {
  if (!error) return false;
  const name = String(error?.name || '');
  const message = String(error?.message || error || '');
  return (
    name === 'ChunkLoadError' ||
    /ChunkLoadError|Loading chunk|Failed to load chunk|Loading CSS chunk|Failed to fetch dynamically imported module|Importing a module script failed|CSS_CHUNK_LOAD_FAILED|Could not find the module|Failed to fetch RSC|reading 'call'/i.test(
      message,
    )
  );
}

/**
 * При обновлении сайта на сервере у пользователей с открытой вкладкой
 * может возникнуть ChunkLoadError / рассинхрон чанков Turbopack.
 * Однократно перезагружаем страницу с защитой от бесконечного цикла
 * через sessionStorage (cooldown 30 сек).
 */
export function tryAutoReloadOnChunkError(error) {
  if (typeof window === 'undefined' || !isChunkLoadError(error)) {
    return false;
  }

  try {
    const lastReload = Number(window.sessionStorage.getItem(RELOAD_STORAGE_KEY) || 0);
    const now = Date.now();
    if (lastReload && now - lastReload < RELOAD_COOLDOWN_MS) {
      return false;
    }
    window.sessionStorage.setItem(RELOAD_STORAGE_KEY, String(now));
    window.location.reload();
    return true;
  } catch {
    return false;
  }
}
