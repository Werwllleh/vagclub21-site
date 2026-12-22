'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import styled from 'styled-components';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BellOutlined, CloseOutlined } from '@ant-design/icons';
import toast from 'react-hot-toast';
import { customTheme } from '@/styles/theme';
import NotificationsService, {
  getPushPermission,
  isPushSupported,
  PUSH_CHANGED_EVENT,
} from '@/services/notifications.service';
import { useUser } from '@/hooks/useUser';

const SNOOZE_KEY = 'vagclub21_meet_push_prompt_snooze_until';
const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000;
const EXPO_OUT = [0.16, 1, 0.3, 1];

const PromptShell = styled(motion.aside)`
  position: fixed;
  right: 1.8rem;
  bottom: calc(1.8rem + env(safe-area-inset-bottom, 0px));
  z-index: 940;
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

const IconWrap = styled.div`
  width: 4rem;
  height: 4rem;
  border-radius: 1.2rem;
  background-color: rgba(0, 76, 157, 0.1);
  color: ${customTheme.color.primary};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.9rem;
  flex-shrink: 0;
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

export default function MeetPushPrompt() {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const { user } = useUser();
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);

  // Тихая синхронизация подписки (чтобы привязать chatId после входа)
  useEffect(() => {
    if (!isPushSupported()) return;
    if (getPushPermission() === 'granted') {
      NotificationsService.syncPushSubscriptionIfGranted();
    }
  }, [user?.data?.chatId]);

  useEffect(() => {
    if (!isPushSupported()) return;
    if (!pathname) return;
    if (
      pathname.startsWith('/admin') ||
      pathname.startsWith('/login') ||
      pathname.startsWith('/register') ||
      pathname.startsWith('/reset-password')
    ) {
      return;
    }

    if (getPushPermission() !== 'default') return;

    try {
      const snoozeUntil = Number(localStorage.getItem(SNOOZE_KEY) || 0);
      if (snoozeUntil > Date.now()) return;
    } catch {}

    let cancelled = false;
    let pollTimer = null;

    const tryShow = async () => {
      if (cancelled) return;
      // Не накладываемся на cookie-баннер или напоминание о фото авто
      let cookieAccepted = true;
      try {
        cookieAccepted = localStorage.getItem('cookie_accept') === '1';
      } catch {}
      if (
        !cookieAccepted ||
        document.querySelector('[data-car-photo-reminder="true"]') ||
        document.querySelector('[data-pwa-install-prompt="true"]')
      ) {
        pollTimer = setTimeout(tryShow, 1500);
        return;
      }
      const existingSub = await NotificationsService.getCurrentSubscription();
      if (existingSub || cancelled) return;
      if (getPushPermission() === 'default') {
        setVisible(true);
      }
    };

    const timer = setTimeout(tryShow, 2500);
    const onPushChanged = (event) => {
      if (event?.detail?.subscribed) setVisible(false);
    };
    window.addEventListener(PUSH_CHANGED_EVENT, onPushChanged);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (pollTimer) clearTimeout(pollTimer);
      window.removeEventListener(PUSH_CHANGED_EVENT, onPushChanged);
    };
  }, [pathname]);

  const handleSnooze = () => {
    try {
      localStorage.setItem(SNOOZE_KEY, String(Date.now() + SNOOZE_MS));
    } catch {}
    setVisible(false);
  };

  const handleEnable = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await NotificationsService.subscribeToPush();
      toast.success('Уведомления о встречах включены');
      setVisible(false);
    } catch (err) {
      toast.error(err?.message || 'Не удалось включить уведомления');
      if (getPushPermission() === 'denied') {
        setVisible(false);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <PromptShell
          data-meet-push-prompt="true"
          role="dialog"
          aria-label="Уведомления о клубных встречах"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
          transition={{ duration: 0.55, ease: EXPO_OUT }}
        >
          <CloseBtn type="button" onClick={handleSnooze} aria-label="Закрыть">
            <CloseOutlined />
          </CloseBtn>
          <TopRow>
            <IconWrap>
              <BellOutlined />
            </IconWrap>
            <TextCol>
              <Title>Уведомления о встречах</Title>
              <Desc>
                Разрешите уведомления в браузере, чтобы узнавать о дате и месте клубных встреч VAGClub21.
              </Desc>
            </TextCol>
          </TopRow>
          <ActionsRow>
            <PrimaryBtn type="button" disabled={busy} onClick={handleEnable}>
              {busy ? 'Подключение...' : 'Включить'}
            </PrimaryBtn>
            <GhostBtn type="button" disabled={busy} onClick={handleSnooze}>
              Позже
            </GhostBtn>
          </ActionsRow>
        </PromptShell>
      )}
    </AnimatePresence>
  );
}
