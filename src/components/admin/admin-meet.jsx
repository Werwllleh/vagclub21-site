'use client';

import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import styled from 'styled-components';
import { Popconfirm, Spin } from 'antd';
import { BellOutlined, ExperimentOutlined, ReloadOutlined, SaveOutlined, SendOutlined } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import AdminCmsService from '@/services/admin-cms.service';
import NotificationsService from '@/services/notifications.service';
import { ensureLexical } from '@/lib/lexical-converter';
import { customTheme } from '@/styles/theme';
import RichTextEditor from './rich-text-editor';
import {
  ActionButton,
  AdminCard,
  CheckboxRow,
  EmptyState,
  FieldLabel,
  FormField,
  FormGrid,
  HeaderActions,
  PageHeader,
  PageSubtitle,
  PageTitle,
  PageTitleGroup,
  StatusBadge,
  TextArea,
  TextInput,
} from './admin-ui';

const NotifyHeader = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.6rem;
`;

const NotifyTitle = styled.h2`
  margin: 0;
  font-size: 1.85rem;
  font-weight: 700;
  color: ${customTheme.color.primaryDark};
  display: inline-flex;
  align-items: center;
  gap: 0.8rem;

  svg {
    color: ${customTheme.color.primary};
  }
`;

const StatsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.8rem;
`;

const ChannelsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1.8rem;
`;

const NotifyFooter = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-top: 0.6rem;
`;

const NotifyButtons = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.9rem;
`;

const ResultBox = styled.div`
  padding: 1.2rem 1.4rem;
  border-radius: ${customTheme.radius.r10};
  background-color: #f4f7fb;
  border: 1px solid rgba(0, 76, 157, 0.14);
  font-size: 1.3rem;
  line-height: 1.55;
  color: ${customTheme.color.primaryDark};
`;

export default function AdminMeet() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    title: '',
    address: '',
    address_link: '',
    lat: '',
    lng: '',
    date: '',
    active: false,
    descriptionMarkdown: '',
  });
  const [notifyForm, setNotifyForm] = useState({
    title: '',
    body: '',
    webPush: true,
    telegram: true,
    email: true,
  });
  const [notifyInitialized, setNotifyInitialized] = useState(false);
  const [lastResult, setLastResult] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-cms-global-meet'],
    queryFn: () => AdminCmsService.getGlobal('meet'),
  });

  const { data: statsData, refetch: refetchStats } = useQuery({
    queryKey: ['admin-meet-notification-stats'],
    queryFn: () => NotificationsService.getMeetNotificationStats(),
  });

  const NOTIFY_DRAFT_KEY = 'vagclub21_admin_meet_notify_draft';

  const buildDefaultNotify = (src) => {
    const formattedDate = src?.date ? dayjs(src.date).format('DD MMMM в HH:mm') : '';
    const parts = [];
    if (formattedDate) parts.push(`Когда: ${formattedDate}`);
    if (src?.address) parts.push(`Где: ${src.address}`);
    parts.push('Все подробности и точка на карте — на странице встречи.');
    return {
      title: src?.title?.trim() || 'Клубная встреча VAGClub21',
      body: parts.join('\n'),
    };
  };

  const persistNotifyDraft = (nextTitle, nextBody, meetKey) => {
    try {
      localStorage.setItem(
        NOTIFY_DRAFT_KEY,
        JSON.stringify({ meetKey, title: nextTitle, body: nextBody }),
      );
    } catch {}
  };

  const currentMeetKey = `${form.title}|${form.date}`;

  useEffect(() => {
    if (!data) return;
    const nextForm = {
      title: data.title || '',
      address: data.address || '',
      address_link: data.address_link || '',
      lat: data.coordinates?.lat ?? '',
      lng: data.coordinates?.lng ?? '',
      date: data.date ? dayjs(data.date).format('YYYY-MM-DDTHH:mm') : '',
      active: Boolean(data.active),
      descriptionMarkdown: ensureLexical(data.description),
    };
    setForm(nextForm);
    if (!notifyInitialized) {
      const meetKey = `${nextForm.title}|${nextForm.date}`;
      let restored = null;
      try {
        const raw = localStorage.getItem(NOTIFY_DRAFT_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.meetKey === meetKey && (parsed.title || parsed.body)) {
            restored = { title: parsed.title || '', body: parsed.body || '' };
          }
        }
      } catch {}
      const def = restored || buildDefaultNotify(nextForm);
      setNotifyForm((prev) => ({ ...prev, ...def }));
      setNotifyInitialized(true);
    }
  }, [data, notifyInitialized]);

  const sendNotificationMutation = useMutation({
    mutationFn: async ({ testOnly }) => {
      if (!notifyForm.title.trim() || !notifyForm.body.trim()) {
        throw new Error('Заполните заголовок и текст уведомления');
      }
      if (!notifyForm.webPush && !notifyForm.telegram && !notifyForm.email) {
        throw new Error('Выберите хотя бы один канал рассылки');
      }

      let adminEndpoint = null;
      if (testOnly && notifyForm.webPush) {
        const sub = await NotificationsService.getCurrentSubscription();
        adminEndpoint = sub?.endpoint || null;
      }

      return NotificationsService.sendMeetNotification({
        title: notifyForm.title.trim(),
        body: notifyForm.body.trim(),
        url: '/meet',
        channels: {
          webPush: notifyForm.webPush,
          telegram: notifyForm.telegram,
          email: notifyForm.email,
        },
        testOnly: Boolean(testOnly),
        adminEndpoint,
      });
    },
    onSuccess: (res) => {
      setLastResult(res);
      refetchStats();
      const totalSent =
        Number(res?.webPush?.sent || 0) +
        Number(res?.telegram?.sent || 0) +
        Number(res?.email?.sent || 0);
      if (res?.testOnly && totalSent === 0) {
        toast.error('Тестовое уведомление никуда не доставлено — проверьте вашу подписку на выбранные каналы');
      } else {
        toast.success(res?.testOnly ? `Тестовое уведомление отправлено (${totalSent})` : 'Рассылка завершена');
      }
    },
    onError: (err) => {
      toast.error(err?.response?.data?.error || err?.message || 'Ошибка отправки уведомления');
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!form.title.trim()) throw new Error('Укажите название встречи');
      if (!form.address.trim()) throw new Error('Укажите адрес');
      if (!form.date) throw new Error('Укажите дату и время');

      return AdminCmsService.updateGlobal('meet', {
        title: form.title.trim(),
        address: form.address.trim(),
        address_link: form.address_link.trim(),
        coordinates: {
          lat: Number(form.lat),
          lng: Number(form.lng),
        },
        date: new Date(form.date).toISOString(),
        active: Boolean(form.active),
        description: ensureLexical(form.descriptionMarkdown),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cms-global-meet'] });
      toast.success('Данные встречи сохранены');
    },
    onError: (err) => toast.error(err?.response?.data?.message || err?.message || 'Ошибка сохранения'),
  });

  if (isLoading) return <EmptyState><Spin /></EmptyState>;

  return (
    <div>
      <PageHeader>
        <PageTitleGroup>
          <PageTitle>Встреча клуба</PageTitle>
          <PageSubtitle>Управление анонсом ближайшей клубной встречи (/meet и бегущая строка)</PageSubtitle>
        </PageTitleGroup>
        <HeaderActions>
          <ActionButton
            type="button"
            $variant="primary"
            disabled={saveMutation.isPending}
            onClick={() => saveMutation.mutate()}
          >
            <SaveOutlined /> {saveMutation.isPending ? 'Сохраняем...' : 'Сохранить'}
          </ActionButton>
        </HeaderActions>
      </PageHeader>

      <AdminCard>
        <FormGrid>
          <CheckboxRow>
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
            />
            <span>Опубликовать встречу на сайте</span>
          </CheckboxRow>

          <FormGrid $cols={2}>
            <FormField>
              <FieldLabel>Заголовок *</FieldLabel>
              <TextInput
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              />
            </FormField>
            <FormField>
              <FieldLabel>Дата и время *</FieldLabel>
              <TextInput
                type="datetime-local"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              />
            </FormField>
          </FormGrid>

          <FormGrid $cols={2}>
            <FormField>
              <FieldLabel>Адрес текстом *</FieldLabel>
              <TextInput
                value={form.address}
                onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              />
            </FormField>
            <FormField>
              <FieldLabel>Ссылка на карту</FieldLabel>
              <TextInput
                value={form.address_link}
                onChange={(e) => setForm((f) => ({ ...f, address_link: e.target.value }))}
              />
            </FormField>
          </FormGrid>

          <FormGrid $cols={2}>
            <FormField>
              <FieldLabel>Широта (lat) *</FieldLabel>
              <TextInput
                type="number"
                step="any"
                value={form.lat}
                onChange={(e) => setForm((f) => ({ ...f, lat: e.target.value }))}
              />
            </FormField>
            <FormField>
              <FieldLabel>Долгота (lng) *</FieldLabel>
              <TextInput
                type="number"
                step="any"
                value={form.lng}
                onChange={(e) => setForm((f) => ({ ...f, lng: e.target.value }))}
              />
            </FormField>
          </FormGrid>

          <FormField>
            <FieldLabel>Описание встречи</FieldLabel>
            <RichTextEditor
              value={form.descriptionMarkdown}
              onChange={(val) => setForm((f) => ({ ...f, descriptionMarkdown: val }))}
              enableMedia={true}
              enableAi={true}
              aiContext="meet"
            />
          </FormField>
        </FormGrid>
      </AdminCard>

      <AdminCard style={{ marginTop: '2rem' }}>
        <NotifyHeader>
          <NotifyTitle>
            <BellOutlined /> Рассылка уведомлений о встрече
          </NotifyTitle>
          <StatsRow>
            <StatusBadge $tone="info">
              Web Push: {statsData?.pushCount ?? '—'}
              {statsData ? ` (польз.: ${statsData.pushUsersCount ?? 0}, гости: ${statsData.pushGuestsCount ?? 0})` : ''}
            </StatusBadge>
            <StatusBadge $tone="success">
              Telegram: {statsData?.telegramCount ?? '—'}
              {statsData?.telegramTotal !== undefined ? ` из ${statsData.telegramTotal}` : ''}
            </StatusBadge>
            <StatusBadge $tone="warning">
              Email: {statsData?.emailCount ?? '—'}
              {statsData?.emailTotal !== undefined ? ` из ${statsData.emailTotal}` : ''}
            </StatusBadge>
          </StatsRow>
        </NotifyHeader>

        <FormGrid>
          <ChannelsRow>
            <CheckboxRow>
              <input
                type="checkbox"
                checked={notifyForm.webPush}
                onChange={(e) => setNotifyForm((f) => ({ ...f, webPush: e.target.checked }))}
              />
              <span>Web Push на сайте ({statsData?.pushCount ?? 0})</span>
            </CheckboxRow>
            <CheckboxRow>
              <input
                type="checkbox"
                checked={notifyForm.telegram}
                onChange={(e) => setNotifyForm((f) => ({ ...f, telegram: e.target.checked }))}
              />
              <span>Telegram-бот ({statsData?.telegramCount ?? 0})</span>
            </CheckboxRow>
            <CheckboxRow>
              <input
                type="checkbox"
                checked={notifyForm.email}
                onChange={(e) => setNotifyForm((f) => ({ ...f, email: e.target.checked }))}
              />
              <span>Email ({statsData?.emailCount ?? 0})</span>
            </CheckboxRow>
          </ChannelsRow>

          <FormField>
            <FieldLabel>Заголовок уведомления</FieldLabel>
            <TextInput
              value={notifyForm.title}
              maxLength={120}
              onChange={(e) => {
                const nextTitle = e.target.value;
                setNotifyForm((f) => {
                  persistNotifyDraft(nextTitle, f.body, currentMeetKey);
                  return { ...f, title: nextTitle };
                });
              }}
              placeholder="Например: Клубная встреча VAGClub21"
            />
          </FormField>

          <FormField>
            <FieldLabel>Текст уведомления</FieldLabel>
            <TextArea
              rows={4}
              maxLength={500}
              value={notifyForm.body}
              onChange={(e) => {
                const nextBody = e.target.value;
                setNotifyForm((f) => {
                  persistNotifyDraft(f.title, nextBody, currentMeetKey);
                  return { ...f, body: nextBody };
                });
              }}
              placeholder="Дата, время и место встречи..."
            />
          </FormField>

          <NotifyFooter>
            <ActionButton
              type="button"
              $size="sm"
              onClick={() => {
                const def = buildDefaultNotify(form);
                try {
                  localStorage.removeItem(NOTIFY_DRAFT_KEY);
                } catch {}
                setNotifyForm((prev) => ({ ...prev, ...def }));
              }}
            >
              <ReloadOutlined /> Подставить из встречи
            </ActionButton>

            <NotifyButtons>
              <ActionButton
                type="button"
                $size="sm"
                disabled={sendNotificationMutation.isPending}
                onClick={() => sendNotificationMutation.mutate({ testOnly: true })}
              >
                <ExperimentOutlined /> Тест себе
              </ActionButton>

              <Popconfirm
                title="Запустить рассылку?"
                description={`Уведомление уйдёт подписчикам: ${[
                  notifyForm.webPush ? `Web Push (${statsData?.pushCount ?? 0})` : null,
                  notifyForm.telegram ? `Telegram (${statsData?.telegramCount ?? 0})` : null,
                  notifyForm.email ? `Email (${statsData?.emailCount ?? 0})` : null,
                ]
                  .filter(Boolean)
                  .join(', ')}.`}
                okText="Разослать"
                cancelText="Отмена"
                onConfirm={() => sendNotificationMutation.mutate({ testOnly: false })}
              >
                <ActionButton
                  type="button"
                  $variant="primary"
                  $size="sm"
                  disabled={
                    sendNotificationMutation.isPending ||
                    (!notifyForm.webPush && !notifyForm.telegram && !notifyForm.email)
                  }
                >
                  <SendOutlined /> {sendNotificationMutation.isPending ? 'Отправка...' : 'Разослать'}
                </ActionButton>
              </Popconfirm>
            </NotifyButtons>
          </NotifyFooter>

          {lastResult && (
            <ResultBox>
              <strong>{lastResult.testOnly ? 'Результат теста:' : 'Результат рассылки:'}</strong>
              {lastResult.webPush && (
                <div>
                  Web Push — доставлено: <b>{lastResult.webPush.sent}</b>, удалено неактивных:{' '}
                  <b>{lastResult.webPush.removed}</b>, ошибок: <b>{lastResult.webPush.failed}</b>
                </div>
              )}
              {lastResult.telegram && (
                <div>
                  Telegram — доставлено: <b>{lastResult.telegram.sent}</b>, заблокировали бота:{' '}
                  <b>{lastResult.telegram.blocked}</b>, ошибок: <b>{lastResult.telegram.failed}</b>
                </div>
              )}
              {lastResult.email && (
                <div>
                  Email — доставлено: <b>{lastResult.email.sent}</b>, ошибок:{' '}
                  <b>{lastResult.email.failed}</b>
                  {lastResult.email.error ? ` (${lastResult.email.error})` : ''}
                  {!lastResult.email.error && lastResult.email.lastError ? ` (${lastResult.email.lastError})` : ''}
                </div>
              )}
            </ResultBox>
          )}
        </FormGrid>
      </AdminCard>
    </div>
  );
}
