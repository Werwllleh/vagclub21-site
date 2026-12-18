'use client';

import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { BellFilled, BellOutlined, LoadingOutlined } from '@ant-design/icons';
import toast from 'react-hot-toast';
import { customTheme } from '@/styles/theme';
import NotificationsService, {
  getPushPermission,
  isIosDevice,
  isPushSupported,
  isStandaloneMode,
  PUSH_CHANGED_EVENT,
} from '@/services/notifications.service';

const Wrap = styled.div`
  display: inline-flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.6rem;
`;

const NotifyBtn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.8rem;
  min-height: 4.4rem;
  padding: 1rem 2rem;
  border-radius: 1.2rem;
  font-family: ${customTheme.font.secondary};
  font-size: 1.4rem;
  font-weight: 600;
  cursor: pointer;
  border: 1.5px solid ${({ $active }) => ($active ? 'rgba(16, 196, 76, 0.35)' : customTheme.color.primary)};
  background-color: ${({ $active }) => ($active ? 'rgba(16, 196, 76, 0.1)' : customTheme.color.white)};
  color: ${({ $active }) => ($active ? '#0d7a31' : customTheme.color.primary)};
  transition: background-color 0.3s cubic-bezier(0.16, 1, 0.3, 1),
    border-color 0.3s cubic-bezier(0.16, 1, 0.3, 1),
    color 0.3s cubic-bezier(0.16, 1, 0.3, 1),
    transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover:not(:disabled) {
    background-color: ${({ $active }) => ($active ? 'rgba(16, 196, 76, 0.16)' : customTheme.color.primary)};
    color: ${({ $active }) => ($active ? '#0d7a31' : customTheme.color.white)};
  }

  &:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const HintText = styled.span`
  font-family: ${customTheme.font.secondary};
  font-size: 1.25rem;
  line-height: 1.45;
  color: #5b6a7f;
`;

export default function MeetNotifyButton() {
  const [supported, setSupported] = useState(false);
  const [iosNeedsPwa, setIosNeedsPwa] = useState(false);
  const [permission, setPermission] = useState('default');
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const ios = isIosDevice();
    const standalone = isStandaloneMode();
    if (ios && !standalone) {
      setIosNeedsPwa(true);
      return;
    }

    if (!isPushSupported()) return;
    setSupported(true);

    const refreshState = () => {
      setPermission(getPushPermission());
      NotificationsService.getCurrentSubscription().then((sub) => {
        setSubscribed(Boolean(sub));
      });
    };

    const handlePushChanged = (event) => {
      if (event?.detail) {
        setSubscribed(Boolean(event.detail.subscribed));
        if (event.detail.permission) setPermission(event.detail.permission);
      } else {
        refreshState();
      }
    };

    refreshState();
    window.addEventListener(PUSH_CHANGED_EVENT, handlePushChanged);
    window.addEventListener('focus', refreshState);
    return () => {
      window.removeEventListener(PUSH_CHANGED_EVENT, handlePushChanged);
      window.removeEventListener('focus', refreshState);
    };
  }, []);

  if (iosNeedsPwa) {
    return (
      <Wrap>
        <HintText>
          Чтобы получать push-уведомления на iPhone, нажмите «Поделиться» → «На экран Домой» и откройте сайт с рабочего стола.
        </HintText>
      </Wrap>
    );
  }

  if (!supported) return null;

  const handleClick = async () => {
    if (busy) return;
    if (permission === 'denied') {
      toast.error('Уведомления заблокированы — разрешите их в настройках браузера для vagclub21.ru');
      return;
    }

    setBusy(true);
    try {
      if (subscribed) {
        await NotificationsService.unsubscribeFromPush();
        setSubscribed(false);
        toast('Уведомления о встречах отключены');
      } else {
        await NotificationsService.subscribeToPush();
        setSubscribed(true);
        setPermission('granted');
        toast.success('Вы подписаны на уведомления о встречах');
      }
    } catch (err) {
      setPermission(getPushPermission());
      toast.error(err?.message || 'Не удалось обновить подписку');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Wrap>
      <NotifyBtn type="button" $active={subscribed} disabled={busy} onClick={handleClick}>
        {busy ? <LoadingOutlined /> : subscribed ? <BellFilled /> : <BellOutlined />}
        <span>
          {busy
            ? 'Обработка...'
            : subscribed
              ? 'Уведомления о встречах включены'
              : permission === 'denied'
                ? 'Уведомления заблокированы в браузере'
                : 'Уведомлять о встречах'}
        </span>
      </NotifyBtn>
    </Wrap>
  );
}
