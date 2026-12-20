'use client';

import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { Switch } from 'antd';
import { BellOutlined, MailOutlined, SendOutlined } from '@ant-design/icons';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';
import { customTheme } from '@/styles/theme';
import NotificationsService, {
  getPushPermission,
  isIosDevice,
  isPushSupported,
  isStandaloneMode,
  PUSH_CHANGED_EVENT,
} from '@/services/notifications.service';

const Card = styled.div`
  padding: 2.2rem 2.2rem;
  border-radius: 2rem;
  background-color: ${customTheme.color.white};
  border: 1px solid #e4ebf4;
  box-shadow: 0 10px 26px rgba(24, 34, 50, 0.04);
  font-family: ${customTheme.font.secondary};
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 0.6rem;

  svg {
    font-size: 1.8rem;
    color: ${customTheme.color.primary};
  }
`;

const Title = styled.h3`
  margin: 0;
  font-size: 1.7rem;
  font-weight: 700;
  color: ${customTheme.color.primaryDark};
`;

const Subtitle = styled.p`
  margin: 0 0 1.6rem;
  font-size: 1.3rem;
  line-height: 1.5;
  color: #5b6a7f;
`;

const Row = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1.4rem;
  padding: 1.2rem 1.4rem;
  border-radius: 1.2rem;
  background-color: #f7f9fc;
  border: 1px solid rgba(24, 34, 50, 0.06);

  & + & {
    margin-top: 1rem;
  }
`;

const RowInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
  flex: 1;

  strong {
    font-size: 1.4rem;
    font-weight: 600;
    color: ${customTheme.color.primaryDark};
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
  }

  span {
    font-size: 1.22rem;
    line-height: 1.45;
    color: #5b6a7f;
  }
`;

export default function ProfileNotifications({ user }) {
  const queryClient = useQueryClient();
  const userData = user?.data || user;
  const hasTelegram = Number(userData?.chatId) > 0;
  const userEmail = String(userData?.email || '').trim();
  const hasEmail = Boolean(userEmail);

  const [telegramEnabled, setTelegramEnabled] = useState(
    Boolean(userData?.notifyMeetTelegram),
  );
  const [savingTelegram, setSavingTelegram] = useState(false);

  const [emailEnabled, setEmailEnabled] = useState(
    Boolean(userData?.notifyMeetEmail),
  );
  const [savingEmail, setSavingEmail] = useState(false);

  const [pushSupported, setPushSupported] = useState(false);
  const [iosNeedsPwa, setIosNeedsPwa] = useState(false);
  const [pushSubscribed, setPushSubscribed] = useState(false);
  const [pushPermission, setPushPermission] = useState('default');
  const [pushBusy, setPushBusy] = useState(false);

  useEffect(() => {
    if (userData?.notifyMeetTelegram !== undefined) {
      setTelegramEnabled(Boolean(userData.notifyMeetTelegram));
    }
  }, [userData?.notifyMeetTelegram]);

  useEffect(() => {
    if (userData?.notifyMeetEmail !== undefined) {
      setEmailEnabled(Boolean(userData.notifyMeetEmail));
    }
  }, [userData?.notifyMeetEmail]);

  useEffect(() => {
    const ios = isIosDevice();
    const standalone = isStandaloneMode();
    if (ios && !standalone) {
      setIosNeedsPwa(true);
      return;
    }

    if (!isPushSupported()) return;
    setPushSupported(true);

    let permissionStatus = null;

    const refreshState = async () => {
      const perm = getPushPermission();
      setPushPermission(perm);
      if (perm !== 'granted') {
        setPushSubscribed(false);
        return;
      }
      const sub = await NotificationsService.getCurrentSubscription();
      setPushSubscribed(Boolean(sub));
    };

    const handlePushChanged = (event) => {
      if (event?.detail) {
        setPushSubscribed(Boolean(event.detail.subscribed));
        if (event.detail.permission) setPushPermission(event.detail.permission);
      } else {
        refreshState();
      }
    };

    const handlePermissionChange = async () => {
      const perm = getPushPermission();
      setPushPermission(perm);
      if (perm === 'granted') {
        try {
          await NotificationsService.subscribeToPush();
          setPushSubscribed(true);
        } catch {
          refreshState();
        }
      } else {
        setPushSubscribed(false);
      }
    };

    refreshState();
    window.addEventListener(PUSH_CHANGED_EVENT, handlePushChanged);
    window.addEventListener('focus', refreshState);

    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'notifications' })
        .then((status) => {
          permissionStatus = status;
          status.addEventListener('change', handlePermissionChange);
        })
        .catch(() => {});
    }

    return () => {
      window.removeEventListener(PUSH_CHANGED_EVENT, handlePushChanged);
      window.removeEventListener('focus', refreshState);
      if (permissionStatus) {
        permissionStatus.removeEventListener('change', handlePermissionChange);
      }
    };
  }, []);

  const handleToggleTelegram = async (checked) => {
    const nextVal = Boolean(checked);
    if (savingTelegram) return;
    setTelegramEnabled(nextVal);
    setSavingTelegram(true);
    try {
      await NotificationsService.updateTelegramPreference(nextVal);
      queryClient.invalidateQueries({ queryKey: ['user'] });
      toast.success(
        nextVal ? 'Уведомления о встречах в Telegram включены' : 'Уведомления в Telegram отключены',
      );
    } catch (err) {
      setTelegramEnabled(!nextVal);
      toast.error(err?.response?.data?.error || 'Не удалось сохранить настройку');
    } finally {
      setSavingTelegram(false);
    }
  };

  const handleToggleEmail = async (checked) => {
    const nextVal = Boolean(checked);
    if (savingEmail) return;
    setEmailEnabled(nextVal);
    setSavingEmail(true);
    try {
      await NotificationsService.updateEmailPreference(nextVal);
      queryClient.invalidateQueries({ queryKey: ['user'] });
      toast.success(
        nextVal ? 'Email-уведомления о встречах включены' : 'Email-уведомления отключены',
      );
    } catch (err) {
      setEmailEnabled(!nextVal);
      toast.error(err?.response?.data?.error || 'Не удалось сохранить настройку');
    } finally {
      setSavingEmail(false);
    }
  };

  const handleTogglePush = async (checked) => {
    if (pushBusy) return;
    if (checked && pushPermission === 'denied') {
      toast.error('Уведомления запрещены в настройках браузера для vagclub21.ru');
      return;
    }

    setPushBusy(true);
    try {
      if (checked) {
        await NotificationsService.subscribeToPush();
        setPushSubscribed(true);
        setPushPermission('granted');
        toast.success('Push-уведомления о встречах включены');
      } else {
        await NotificationsService.unsubscribeFromPush();
        setPushSubscribed(false);
        toast('Push-уведомления отключены');
      }
    } catch (err) {
      setPushPermission(getPushPermission());
      toast.error(err?.message || 'Не удалось изменить статус уведомлений');
    } finally {
      setPushBusy(false);
    }
  };

  return (
    <Card>
      <Header>
        <BellOutlined />
        <Title>Уведомления о встречах</Title>
      </Header>
      <Subtitle>
        Получайте анонсы дат и мест клубных встреч VAGClub21 удобным способом.
      </Subtitle>

      <Row>
        <RowInfo>
          <strong>
            <BellOutlined /> Push в браузере
          </strong>
          <span>
            {iosNeedsPwa
              ? 'На iPhone добавьте сайт на экран «Домой» через меню «Поделиться», чтобы включить уведомления.'
              : !pushSupported
                ? 'Этот браузер не поддерживает Web Push-уведомления.'
                : pushPermission === 'denied'
                  ? 'Заблокировано в браузере — разрешите уведомления в настройках сайта.'
                  : pushSubscribed
                    ? 'Включено на этом устройстве.'
                    : 'Мгновенные оповещения о новых встречах прямо в браузере.'}
          </span>
        </RowInfo>
        {pushSupported && !iosNeedsPwa && (
          <Switch
            checked={pushSubscribed}
            loading={pushBusy}
            disabled={pushBusy}
            onChange={handleTogglePush}
            aria-label="Push-уведомления о встречах в браузере"
          />
        )}
      </Row>

      <Row>
        <RowInfo>
          <strong>
            <SendOutlined /> Уведомлять в Telegram
          </strong>
          <span>
            {hasTelegram
              ? 'Бот пришлёт сообщение о новой встрече клуба прямо в Telegram.'
              : 'Привяжите Telegram в блоке «Безопасность и вход» выше, чтобы получать уведомления от бота.'}
          </span>
        </RowInfo>
        <Switch
          checked={hasTelegram ? telegramEnabled : false}
          loading={savingTelegram}
          disabled={!hasTelegram || savingTelegram}
          onChange={handleToggleTelegram}
          aria-label="Уведомлять в Telegram"
        />
      </Row>

      <Row>
        <RowInfo>
          <strong>
            <MailOutlined /> Уведомлять на Email
          </strong>
          <span>
            {hasEmail
              ? `Письма о новых встречах клуба на ${userEmail} (ответить можно на connect@vagclub21.ru).`
              : 'Привяжите email в блоке «Безопасность и вход» выше, чтобы получать рассылки о встречах на почту.'}
          </span>
        </RowInfo>
        <Switch
          checked={hasEmail ? emailEnabled : false}
          loading={savingEmail}
          disabled={!hasEmail || savingEmail}
          onChange={handleToggleEmail}
          aria-label="Уведомлять на Email"
        />
      </Row>
    </Card>
  );
}
