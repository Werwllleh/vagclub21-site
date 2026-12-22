'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import styled from 'styled-components';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CloseOutlined, DownloadOutlined, ShareAltOutlined } from '@ant-design/icons';
import toast from 'react-hot-toast';
import { customTheme } from '@/styles/theme';
import { isIosDevice, isStandaloneMode } from '@/services/notifications.service';

const SNOOZE_KEY = 'vagclub21_pwa_install_snooze_until';
const INSTALLED_KEY = 'vagclub21_pwa_installed';
const SNOOZE_MS = 14 * 24 * 60 * 60 * 1000;
const EXPO_OUT = [0.16, 1, 0.3, 1];

const PromptShell = styled(motion.aside)`
  position: fixed;
  right: 1.8rem;
  bottom: calc(1.8rem + env(safe-area-inset-bottom, 0px));
  z-index: 935;
  width: min(38rem, calc(100vw - 2.4rem));
  border-radius: 1.8rem;
  background-color: ${customTheme.color.white};
  border: 1px solid rgba(24, 34, 50, 0.12);
  box-shadow: 0 18px 42px rgba(24, 34, 50, 0.18);
  padding: 1.6rem 1.8rem;
  font-family: ${customTheme.font.secondary};
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, #004c9d 0%, #0064cc 65%, #e31e23 100%);
  }

  @media (max-width: 640px) {
    left: 1.2rem;
    right: 1.2rem;
    bottom: calc(1.2rem + env(safe-area-inset-bottom, 0px));
    width: auto;
    padding: 1.4rem 1.5rem;
    border-radius: 1.6rem;
  }
`;

const TopRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 1.2rem;
`;

const AppIcon = styled.img`
  width: 4.4rem;
  height: 4.4rem;
  border-radius: 1.1rem;
  flex-shrink: 0;
  box-shadow: 0 6px 14px rgba(0, 76, 157, 0.22);
`;

const TextCol = styled.div`
  flex: 1;
  min-width: 0;
`;

const Title = styled.div`
  font-size: 1.5rem;
  font-weight: 700;
  color: ${customTheme.color.primaryDark};
  line-height: 1.3;
  padding-right: 2.2rem;
`;

const Desc = styled.p`
  margin: 0.45rem 0 0;
  font-size: 1.3rem;
  line-height: 1.45;
  color: #4f5e73;
`;

const IosStep = styled.div`
  margin-top: 0.9rem;
  padding: 0.9rem 1.1rem;
  border-radius: 1rem;
  background-color: #f4f7fb;
  border: 1px solid rgba(0, 76, 157, 0.12);
  font-size: 1.25rem;
  line-height: 1.45;
  color: ${customTheme.color.primaryDark};
  display: flex;
  align-items: center;
  gap: 0.8rem;

  svg {
    color: ${customTheme.color.primary};
    font-size: 1.6rem;
    flex-shrink: 0;
  }
`;

const CloseBtn = styled.button`
  position: absolute;
  top: 1.1rem;
  right: 1.1rem;
  width: 2.8rem;
  height: 2.8rem;
  border-radius: 50%;
  background: transparent;
  color: #7c8a9e;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.3rem;
  cursor: pointer;
  transition: background-color 0.25s cubic-bezier(0.16, 1, 0.3, 1), color 0.25s ease;

  &:hover {
    background-color: rgba(24, 34, 50, 0.06);
    color: ${customTheme.color.primaryDark};
  }
`;

const ActionsRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.8rem;
  margin-top: 1.3rem;
`;

const PrimaryBtn = styled.button`
  flex: 1;
  min-height: 3.9rem;
  padding: 0.8rem 1.4rem;
  border-radius: 1rem;
  background-color: ${customTheme.color.primary};
  color: ${customTheme.color.white};
  font-family: ${customTheme.font.secondary};
  font-size: 1.35rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.7rem;
  cursor: pointer;
  transition: background-color 0.25s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover:not(:disabled) {
    background-color: ${customTheme.color.primaryLight};
  }

  &:disabled {
    opacity: 0.65;
    cursor: wait;
  }
`;

const GhostBtn = styled.button`
  flex: 1;
  min-height: 3.9rem;
  padding: 0.8rem 1.2rem;
  border-radius: 1rem;
  border: 1px solid #d5dfec;
  background-color: ${customTheme.color.white};
  color: #4f5e73;
  font-family: ${customTheme.font.secondary};
  font-size: 1.35rem;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.25s ease, color 0.25s ease, background-color 0.25s ease;

  &:hover:not(:disabled) {
    border-color: ${customTheme.color.primary};
    color: ${customTheme.color.primary};
    background-color: #f4f7fb;
  }
`;

const isExcludedPath = (pathname) => {
  if (!pathname) return true;
  return (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/register') ||
    pathname.startsWith('/reset-password')
  );
};

const isSnoozedOrInstalled = () => {
  try {
    if (localStorage.getItem(INSTALLED_KEY) === '1') return true;
    const snoozeUntil = Number(localStorage.getItem(SNOOZE_KEY) || 0);
    if (snoozeUntil > Date.now()) return true;
  } catch {}
  return false;
};

const hasOtherBannerVisible = () => {
  let cookieAccepted = true;
  try {
    cookieAccepted = localStorage.getItem('cookie_accept') === '1';
  } catch {}
  if (!cookieAccepted) return true;
  if (document.querySelector('[data-car-photo-reminder="true"]')) return true;
  if (document.querySelector('[data-meet-push-prompt="true"]')) return true;
  return false;
};

export default function PwaManager() {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const deferredPromptRef = useRef(null);

  const [mode, setMode] = useState(null); // 'native' | 'ios' | null
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);

  // 1. Глобальная регистрация Service Worker на всех страницах
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

    const registerSw = () => {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/', updateViaCache: 'none' })
        .catch(() => {});
    };

    if (document.readyState === 'complete') {
      registerSw();
    } else {
      window.addEventListener('load', registerSw, { once: true });
      return () => window.removeEventListener('load', registerSw);
    }
  }, []);

  // 2. Отслеживание события установки PWA (Chromium / Android) и факта установки
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isStandaloneMode()) {
      try {
        localStorage.setItem(INSTALLED_KEY, '1');
      } catch {}
      return;
    }

    const onBeforeInstallPrompt = (event) => {
      event.preventDefault();
      deferredPromptRef.current = event;
      setMode('native');
    };

    const onAppInstalled = () => {
      deferredPromptRef.current = null;
      setVisible(false);
      setMode(null);
      try {
        localStorage.setItem(INSTALLED_KEY, '1');
      } catch {}
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);

    if (isIosDevice()) {
      setMode('ios');
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  // 3. Показ ненавязчивого баннера установки, когда нет других уведомлений
  useEffect(() => {
    if (!mode) return;
    if (isStandaloneMode() || isExcludedPath(pathname) || isSnoozedOrInstalled()) {
      setVisible(false);
      return;
    }

    let cancelled = false;
    let pollTimer = null;

    const tryShow = () => {
      if (cancelled) return;
      if (isStandaloneMode() || isSnoozedOrInstalled()) return;
      if (hasOtherBannerVisible()) {
        pollTimer = setTimeout(tryShow, 2000);
        return;
      }
      if (mode === 'native' && !deferredPromptRef.current) return;
      setVisible(true);
    };

    const initialTimer = setTimeout(tryShow, 5000);

    return () => {
      cancelled = true;
      clearTimeout(initialTimer);
      if (pollTimer) clearTimeout(pollTimer);
    };
  }, [mode, pathname]);

  const handleSnooze = () => {
    try {
      localStorage.setItem(SNOOZE_KEY, String(Date.now() + SNOOZE_MS));
    } catch {}
    setVisible(false);
  };

  const handleInstall = async () => {
    const promptEvent = deferredPromptRef.current;
    if (!promptEvent || busy) return;

    setBusy(true);
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice?.outcome === 'accepted') {
        try {
          localStorage.setItem(INSTALLED_KEY, '1');
        } catch {}
        toast.success('Приложение VAGClub21 установлено');
        setVisible(false);
      } else {
        handleSnooze();
      }
    } catch {
      handleSnooze();
    } finally {
      deferredPromptRef.current = null;
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {visible && mode && (
        <PromptShell
          data-pwa-install-prompt="true"
          role="dialog"
          aria-label="Установка приложения VAGClub21"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
          transition={{ duration: 0.55, ease: EXPO_OUT }}
        >
          <CloseBtn type="button" onClick={handleSnooze} aria-label="Закрыть">
            <CloseOutlined />
          </CloseBtn>
          <TopRow>
            <AppIcon src="/icons/icon-192.png" alt="VAGClub21" width={44} height={44} />
            <TextCol>
              <Title>Установите VAGClub21</Title>
              <Desc>
                {mode === 'ios'
                  ? 'Добавьте сайт на экран «Домой» для быстрого доступа к встречам, скидкам партнёров и push-уведомлениям.'
                  : 'Откройте быстрый доступ к встречам клуба, гаражу и скидкам партнёров прямо с экрана устройства.'}
              </Desc>
            </TextCol>
          </TopRow>

          {mode === 'ios' ? (
            <>
              <IosStep>
                <ShareAltOutlined />
                <span>Нажмите «Поделиться» в Safari → «На экран Домой»</span>
              </IosStep>
              <ActionsRow>
                <PrimaryBtn type="button" onClick={handleSnooze}>
                  Понятно
                </PrimaryBtn>
              </ActionsRow>
            </>
          ) : (
            <ActionsRow>
              <PrimaryBtn type="button" disabled={busy} onClick={handleInstall}>
                <DownloadOutlined />
                <span>{busy ? 'Установка...' : 'Установить'}</span>
              </PrimaryBtn>
              <GhostBtn type="button" disabled={busy} onClick={handleSnooze}>
                Позже
              </GhostBtn>
            </ActionsRow>
          )}
        </PromptShell>
      )}
    </AnimatePresence>
  );
}
