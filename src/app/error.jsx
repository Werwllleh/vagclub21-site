'use client';

import { useEffect, useState } from 'react';
import { isChunkLoadError, tryAutoReloadOnChunkError } from '@/lib/chunk-error';

const styles = {
  wrap: {
    minHeight: '60vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4rem 1.6rem',
  },
  card: {
    width: '100%',
    maxWidth: '48rem',
    backgroundColor: '#ffffff',
    border: '1px solid #dfe7f2',
    borderRadius: '1.6rem',
    padding: '3.2rem 2.4rem',
    textAlign: 'center',
    boxShadow: '0 10px 30px rgba(24, 34, 50, 0.06)',
    fontFamily: 'Montserrat, sans-serif',
  },
  title: {
    fontSize: '2.2rem',
    fontWeight: 700,
    color: '#182232',
    marginBottom: '1rem',
  },
  text: {
    fontSize: '1.5rem',
    lineHeight: 1.55,
    color: '#556173',
    marginBottom: '2.4rem',
  },
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: '1rem',
  },
  primaryBtn: {
    padding: '1.15rem 2.2rem',
    borderRadius: '0.9rem',
    backgroundColor: '#004c9d',
    color: '#ffffff',
    fontSize: '1.45rem',
    fontWeight: 600,
    border: '1px solid #004c9d',
    cursor: 'pointer',
  },
  secondaryBtn: {
    padding: '1.15rem 2.2rem',
    borderRadius: '0.9rem',
    backgroundColor: '#f4f7fb',
    color: '#182232',
    fontSize: '1.45rem',
    fontWeight: 600,
    border: '1px solid #d5dfec',
    cursor: 'pointer',
    textDecoration: 'none',
  },
};

export default function RouteError({ error }) {
  const [isReloading, setIsReloading] = useState(false);

  useEffect(() => {
    if (tryAutoReloadOnChunkError(error)) {
      setIsReloading(true);
    }
  }, [error]);

  const chunkErr = isChunkLoadError(error);

  const handleHardReload = () => {
    setIsReloading(true);
    window.location.reload();
  };

  return (
    <div style={styles.wrap}>
      <div style={styles.card}>
        <h1 style={styles.title}>
          {isReloading ? 'Обновляем страницу...' : 'Не удалось загрузить страницу'}
        </h1>
        <p style={styles.text}>
          {isReloading
            ? 'Подгружаем свежую версию сайта...'
            : chunkErr
              ? 'На сайте вышло обновление. Обновите страницу, чтобы продолжить работу.'
              : 'Произошла временная ошибка при открытии страницы. Попробуйте обновить её.'}
        </p>
        {!isReloading && (
          <div style={styles.actions}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleHardReload();
              }}
              style={{ margin: 0 }}
            >
              <button type="submit" style={styles.primaryBtn}>
                Обновить страницу
              </button>
            </form>
            <a href="/" style={styles.secondaryBtn}>
              На главную
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
