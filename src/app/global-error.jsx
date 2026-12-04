'use client';

import { useEffect, useState } from 'react';
import { isChunkLoadError, tryAutoReloadOnChunkError } from '@/lib/chunk-error';

export default function GlobalError({ error }) {
  const [isReloading, setIsReloading] = useState(false);

  useEffect(() => {
    if (tryAutoReloadOnChunkError(error)) {
      setIsReloading(true);
    }
  }, [error]);

  const chunkErr = isChunkLoadError(error);

  return (
    <html lang="ru">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px 16px',
          backgroundColor: '#f8f8f8',
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
          color: '#182232',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '460px',
            backgroundColor: '#ffffff',
            border: '1px solid #dfe7f2',
            borderRadius: '16px',
            padding: '32px 24px',
            textAlign: 'center',
            boxShadow: '0 10px 30px rgba(24, 34, 50, 0.06)',
          }}
        >
          <h1 style={{ fontSize: '22px', fontWeight: 700, margin: '0 0 12px' }}>
            {isReloading ? 'Обновляем страницу...' : 'Не удалось загрузить страницу'}
          </h1>
          <p style={{ fontSize: '15px', lineHeight: 1.55, color: '#556173', margin: '0 0 24px' }}>
            {isReloading
              ? 'Подгружаем свежую версию сайта...'
              : chunkErr
                ? 'На сайте вышло обновление. Нажмите «Обновить», чтобы загрузить актуальную версию.'
                : 'Произошла временная ошибка. Попробуйте обновить страницу или вернуться на главную.'}
          </p>
          {!isReloading && (
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px' }}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setIsReloading(true);
                  window.location.reload();
                }}
                style={{ margin: 0 }}
              >
                <button
                  type="submit"
                  style={{
                    padding: '12px 22px',
                    borderRadius: '9px',
                    backgroundColor: '#004c9d',
                    color: '#ffffff',
                    fontSize: '15px',
                    fontWeight: 600,
                    border: '1px solid #004c9d',
                    cursor: 'pointer',
                  }}
                >
                  Обновить страницу
                </button>
              </form>
              <a
                href="/"
                style={{
                  padding: '12px 22px',
                  borderRadius: '9px',
                  backgroundColor: '#f4f7fb',
                  color: '#182232',
                  fontSize: '15px',
                  fontWeight: 600,
                  border: '1px solid #d5dfec',
                  textDecoration: 'none',
                }}
              >
                На главную
              </a>
            </div>
          )}
        </div>
      </body>
    </html>
  );
}
