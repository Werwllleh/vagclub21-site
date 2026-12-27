'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import styled from 'styled-components';
import { Modal } from 'antd';
import {
  ArrowRightOutlined,
  ExportOutlined,
  RightOutlined,
  SafetyCertificateOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useInfiniteQuery } from '@tanstack/react-query';
import AdminService from '@/services/admin.service';
import { ActionButton, FilterPill, FilterRow } from '@/components/admin/admin-ui';
import { formatCarBrand } from '@/lib/schema-org';
import { customTheme } from '@/styles/theme';

const Wrap = styled.div`
  margin-top: clamp(2.4rem, 4vw, 3.6rem);
`;

const HeaderRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  margin-bottom: 1.6rem;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
  }
`;

const Title = styled.h2`
  font-size: clamp(1.8rem, 3vw, 2.2rem);
  font-weight: 500;
  margin: 0;
`;

const Feed = styled.div`
  background-color: ${customTheme.color.white};
  border-radius: ${customTheme.radius.r15};
  padding: clamp(0.8rem, 2vw, 1.4rem);
  max-height: 54rem;
  overflow-y: auto;
  border: 1px solid rgba(24, 34, 50, 0.06);
`;

const List = styled.ul`
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const Item = styled.li`
  border-bottom: 1px solid ${customTheme.color.greyLight};

  &:last-child {
    border-bottom: none;
  }
`;

const ItemButton = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 1.2rem;
  padding: 1.2rem 1rem;
  border: none;
  border-radius: 1rem;
  background: transparent;
  text-align: left;
  cursor: pointer;
  transition: background-color ${customTheme.transition.small};

  &:hover {
    background-color: #f5f8fc;
  }

  &:focus-visible {
    outline: 2px solid ${customTheme.color.primary};
    outline-offset: -2px;
  }
`;

const Dot = styled.span`
  flex: 0 0 auto;
  width: 1rem;
  height: 1rem;
  border-radius: 50%;
  background-color: ${({ $color }) => $color || customTheme.color.grey};
`;

const Body = styled.div`
  flex: 1 1 auto;
  min-width: 0;
`;

const TextRow = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.6rem;
`;

const Text = styled.p`
  margin: 0;
  font-size: 1.3rem;
  line-height: 1.4;
  color: ${customTheme.color.black};
  word-break: break-word;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    font-size: 1.4rem;
  }
`;

const MetaRow = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.6rem 1rem;
  margin-top: 0.4rem;
`;

const Time = styled.span`
  font-size: 1.15rem;
  color: ${customTheme.color.grey};
`;

const MiniTag = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.15rem 0.7rem;
  border-radius: 999px;
  font-size: 1.1rem;
  font-weight: 500;
  background-color: ${({ $bg }) => $bg || '#eef3f9'};
  color: ${({ $color }) => $color || customTheme.color.primaryDark};
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Chevron = styled.span`
  flex: 0 0 auto;
  color: #9ba7b8;
  font-size: 1.2rem;
  display: inline-flex;
  align-items: center;
`;

const Hint = styled.p`
  padding: 1.4rem;
  font-size: 1.3rem;
  color: ${customTheme.color.grey};
  text-align: center;
  margin: 0;
`;

/* === Стили модального окна подробностей === */

const ModalContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.4rem;
  padding: 0.4rem 0.4rem 0.2rem 0;
  max-height: min(65vh, 54rem);
  overflow-y: auto;
  overscroll-behavior: contain;
`;

const ModalTopMeta = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.8rem;
`;

const TypeBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.35rem 1rem;
  border-radius: 999px;
  font-size: 1.2rem;
  font-weight: 600;
  color: ${customTheme.color.white};
  background-color: ${({ $color }) => $color || customTheme.color.primary};
`;

const TimestampText = styled.span`
  font-size: 1.2rem;
  color: ${customTheme.color.grey};
`;

const SectionCard = styled.div`
  background-color: #f7f9fc;
  border: 1px solid rgba(24, 34, 50, 0.08);
  border-radius: 1.2rem;
  padding: 1.2rem 1.4rem;
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
`;

const SectionTitle = styled.h3`
  margin: 0;
  font-size: 1.2rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: ${customTheme.color.grey};
  display: flex;
  align-items: center;
  gap: 0.6rem;
`;

const InfoGrid = styled.dl`
  margin: 0;
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.6rem 1.4rem;

  @media (min-width: ${customTheme.breakpoint.mobile}) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

const InfoPair = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
  grid-column: ${({ $full }) => ($full ? '1 / -1' : 'auto')};

  dt {
    font-size: 1.15rem;
    color: ${customTheme.color.grey};
  }

  dd {
    margin: 0;
    font-size: 1.35rem;
    color: ${customTheme.color.primaryDark};
    font-weight: 500;
    word-break: break-word;
    white-space: pre-wrap;
  }
`;

const InlineLink = styled(Link)`
  color: ${customTheme.color.primary};
  text-decoration: underline;
  text-underline-offset: 2px;
`;

const ExternalAnchor = styled.a`
  color: ${customTheme.color.primary};
  text-decoration: underline;
  text-underline-offset: 2px;
  word-break: break-all;
`;

const ChangesList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
`;

const ChangeCard = styled.div`
  background-color: ${customTheme.color.white};
  border: 1px solid rgba(24, 34, 50, 0.08);
  border-radius: 1rem;
  padding: 0.9rem 1.1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const ChangeFieldLabel = styled.div`
  font-size: 1.2rem;
  font-weight: 600;
  color: ${customTheme.color.primaryDark};
`;

const DiffRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  @media (min-width: ${customTheme.breakpoint.mobile}) {
    flex-direction: row;
    align-items: center;
    gap: 0.8rem;
  }
`;

const DiffValue = styled.div`
  flex: 1 1 0;
  min-width: 0;
  padding: 0.5rem 0.8rem;
  border-radius: 0.7rem;
  font-size: 1.25rem;
  line-height: 1.4;
  word-break: break-word;
  white-space: pre-wrap;
  background-color: ${({ $kind }) =>
    $kind === 'before' ? 'rgba(227, 30, 35, 0.08)' : 'rgba(0, 160, 106, 0.1)'};
  color: ${({ $kind }) => ($kind === 'before' ? '#9c1c20' : '#0a6e4a')};
`;

const DiffArrow = styled.span`
  flex: 0 0 auto;
  color: ${customTheme.color.grey};
  font-size: 1.2rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transform: rotate(90deg);

  @media (min-width: ${customTheme.breakpoint.mobile}) {
    transform: none;
  }
`;

const LegacyNote = styled.p`
  margin: 0;
  font-size: 1.2rem;
  color: ${customTheme.color.grey};
  line-height: 1.45;
`;

const ModalFooterRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.8rem;
`;

const ROLE_LABELS = {
  user: 'Пользователь',
  content_manager: 'Контент-менеджер',
  admin: 'Администратор',
  superadmin: 'Суперадмин',
};

const formatRole = (role) => ROLE_LABELS[role] || role || '—';

const formatCarName = (p, carRef) => {
  const rawBrand = p?.brand || carRef?.brand;
  const model = p?.model || carRef?.model;
  const year = p?.year || carRef?.year;
  const number = p?.number || carRef?.number;
  const brand = rawBrand ? formatCarBrand(rawBrand) : '';
  const main = [brand, model].filter(Boolean).join(' ') || '—';
  const yearPart = year ? ` (${year})` : '';
  const numPart = number ? ` ${number}` : '';
  return `${main}${yearPart}${numPart}`;
};

const FILTER_TABS = [
  { key: 'all', label: 'Все', types: null },
  { key: 'users', label: 'Пользователи', types: 'user_registered,user_login,user_updated' },
  { key: 'cars', label: 'Авто', types: 'car_added,car_updated,car_deleted,car_photo_skipped,car_photo_upload_error' },
  { key: 'partners', label: 'Партнёры', types: 'partner_created,company_updated' },
  {
    key: 'admin',
    label: 'Действия админов',
    types: 'admin_user_updated,admin_role_changed,admin_car_updated,admin_car_deleted,admin_car_owner_changed,admin_car_transfer_approved,admin_car_transfer_rejected,admin_company_attached,admin_company_detached,admin_company_attach_rejected,admin_meet_notified,admin_ai_used',
  },
];

// Описание каждого типа события: цвет-маркер, метка категории, заголовок строки
const EVENT_META = {
  user_registered: {
    color: '#0064cc',
    badge: 'Регистрация',
    text: (p, ev) => `Регистрация: ${p?.name || ev?.actor?.name || '—'}`,
  },
  user_login: {
    color: '#16a34a',
    badge: 'Вход',
    text: (p, ev) => {
      const who = p?.name || ev?.actor?.name || (p?.username ? `@${p.username}` : '—');
      const via = p?.method === 'telegram' ? 'Telegram' : p?.method === 'email' ? 'Email' : null;
      return via ? `Вход (${via}): ${who}` : `Вход: ${who}`;
    },
  },
  user_updated: {
    color: '#eab000',
    badge: 'Профиль',
    text: (p, ev) => {
      const who = p?.name || ev?.actor?.name || '—';
      if (p?.action === 'forgot_password_requested') {
        return `Запрос сброса пароля: ${who}`;
      }
      if (p?.action === 'password_reset_completed') {
        return `Пароль обновлён: ${who}`;
      }
      if (p?.action === 'avatar_updated') {
        return `Обновлён аватар: ${who}`;
      }
      if (p?.action === 'avatar_deleted') {
        return `Удалён аватар: ${who}`;
      }
      return `Обновление профиля: ${who}`;
    },
  },
  car_added: {
    color: '#00a06a',
    badge: 'Новое авто',
    text: (p, ev) => `Добавлено авто: ${formatCarName(p, ev?.carRef)}`,
  },
  car_updated: {
    color: '#0891b2',
    badge: 'Обновление авто',
    text: (p, ev) => {
      const carLabel = formatCarName(p, ev?.carRef);
      if (p?.action === 'images_added') {
        return `Добавлены фото (${p?.addedCount || 1} шт.) к авто: ${carLabel}`;
      }
      if (p?.action === 'image_deleted') {
        return `Удалено фото авто: ${carLabel}`;
      }
      return `Обновлено авто: ${carLabel}`;
    },
  },
  car_deleted: {
    color: '#dc2626',
    badge: 'Удаление авто',
    text: (p, ev) => `Удалено авто: ${formatCarName(p, ev?.carRef)}`,
  },
  car_photo_skipped: {
    color: '#f59e0b',
    badge: 'Пропуск фото',
    text: (p, ev) => `Пропущена загрузка фото: ${formatCarName(p, ev?.carRef)}`,
  },
  car_photo_upload_error: {
    color: '#e11d48',
    badge: 'Ошибка фото',
    text: (p, ev) =>
      `Ошибка загрузки фото${p?.stage ? ` (${p.stage})` : ''}: ${formatCarName(p, ev?.carRef)}`,
  },
  partner_created: {
    color: '#e31e23',
    badge: 'Новый партнёр',
    text: (p) => `Новый партнёр: ${p?.title ?? '—'}`,
  },
  company_updated: {
    color: '#8a5cf6',
    badge: 'Компания',
    text: (p) => `Обновление компании: ${p?.title ?? '—'}`,
  },
  admin_user_updated: {
    color: '#d97706',
    badge: 'Админ · Пользователь',
    isAdmin: true,
    text: (p, ev) => {
      const target = p?.targetName || ev?.targetUser?.name || `#${p?.targetChatId ?? '—'}`;
      const banChange = p?.changes?.find((c) => c.field === 'banned');
      if (banChange) {
        return banChange.after === 'Заблокирован'
          ? `Блокировка пользователя: ${target}`
          : `Разблокировка пользователя: ${target}`;
      }
      return `Правка пользователя админом: ${target}`;
    },
  },
  admin_role_changed: {
    color: '#7c3aed',
    badge: 'Админ · Роль',
    isAdmin: true,
    text: (p, ev) => {
      const target = p?.targetName || ev?.targetUser?.name || `#${p?.targetChatId ?? '—'}`;
      return `Смена роли (${target}): ${formatRole(p?.previousRole)} → ${formatRole(p?.newRole)}`;
    },
  },
  admin_car_updated: {
    color: '#0284c7',
    badge: 'Админ · Авто',
    isAdmin: true,
    text: (p, ev) => {
      const carLabel = formatCarName(p, ev?.carRef);
      if (p?.action === 'images_added') {
        return `Админ добавил фото (${p?.addedCount || 1} шт.) к авто: ${carLabel}`;
      }
      if (p?.action === 'image_deleted') {
        return `Админ удалил фото авто: ${carLabel}`;
      }
      return `Правка авто админом: ${carLabel}`;
    },
  },
  admin_car_deleted: {
    color: '#b91c1c',
    badge: 'Админ · Удаление авто',
    isAdmin: true,
    text: (p, ev) => `Админ удалил авто: ${formatCarName(p, ev?.carRef)}`,
  },
  admin_car_owner_changed: {
    color: '#0284c7',
    badge: 'Админ · Смена владельца',
    isAdmin: true,
    text: (p, ev) =>
      `Смена владельца авто ${formatCarName(p, ev?.carRef)}: ${p?.prevOwnerName || p?.prevChatId || '—'} → ${p?.newOwnerName || p?.newChatId || '—'}`,
  },
  admin_company_attached: {
    color: '#16a34a',
    badge: 'Админ · Привязка',
    isAdmin: true,
    text: (p, ev) => {
      const target = ev?.targetUser?.name || `#${p?.targetChatId ?? '—'}`;
      return `Привязка компании «${p?.title || `#${p?.companyId}`}» к ${target}`;
    },
  },
  admin_company_detached: {
    color: '#ea580c',
    badge: 'Админ · Отвязка',
    isAdmin: true,
    text: (p, ev) => {
      const target = ev?.targetUser?.name || `#${p?.targetChatId ?? '—'}`;
      return `Отвязка компании «${p?.title || `#${p?.companyId}`}» от ${target}`;
    },
  },
  admin_company_attach_rejected: {
    color: '#dc2626',
    badge: 'Админ · Отказ привязки',
    isAdmin: true,
    text: (p) => `Отклонена заявка на компанию «${p?.title || `#${p?.companyId}`}»`,
  },
  admin_car_transfer_approved: {
    color: '#16a34a',
    badge: 'Админ · Перенос авто',
    isAdmin: true,
    text: (p) => `Одобрен перенос авто ${p?.carTitle || p?.carNumber || `#${p?.carId}`}`,
  },
  admin_car_transfer_rejected: {
    color: '#dc2626',
    badge: 'Админ · Отказ переноса',
    isAdmin: true,
    text: (p) => `Отклонён перенос авто ${p?.carTitle || p?.carNumber || `#${p?.carId}`}`,
  },
  admin_meet_notified: {
    color: '#0284c7',
    badge: 'Админ · Рассылка',
    isAdmin: true,
    text: (p) => `Рассылка о встрече: «${p?.title || 'Уведомление'}»`,
  },
  admin_ai_used: {
    color: '#7c3aed',
    badge: 'Админ · ИИ',
    isAdmin: true,
    text: (p) => `ИИ-генерация (${p?.endpoint || 'text'}): ${p?.status === 'ok' ? 'успешно' : 'ошибка'}`,
  },
  company_attach_requested: {
    color: '#f59e0b',
    badge: 'Заявка на привязку',
    text: (p, ev) => {
      const who = ev?.actor?.name || `#${ev?.chatId ?? '—'}`;
      return `Заявка на привязку «${p?.title || `#${p?.companyId}`}» от ${who}`;
    },
  },
  admin_company_attach_rejected: {
    color: '#e31e23',
    badge: 'Админ · Отказ привязки',
    isAdmin: true,
    text: (p, ev) => {
      const target = ev?.targetUser?.name || `#${p?.targetChatId ?? '—'}`;
      return `Отклонена заявка на «${p?.title || `#${p?.companyId}`}» (${target})`;
    },
  },
  car_transfer_requested: {
    color: '#f59e0b',
    badge: 'Заявка на перенос авто',
    text: (p, ev) => {
      const who = ev?.actor?.name || `#${ev?.chatId ?? '—'}`;
      return `Заявка на перенос ${p?.carTitle || p?.carNumber || `#${p?.carId}`} от ${who}`;
    },
  },
  admin_car_transfer_approved: {
    color: '#10c44c',
    badge: 'Админ · Перенос одобрен',
    isAdmin: true,
    text: (p) => `Одобрен перенос ${p?.carTitle || p?.carNumber || `#${p?.carId}`} → ${p?.newOwnerName || `#${p?.newChatId}`}`,
  },
  admin_car_transfer_rejected: {
    color: '#e31e23',
    badge: 'Админ · Перенос отклонён',
    isAdmin: true,
    text: (p) => `Отклонена заявка на перенос ${p?.carTitle || p?.carNumber || `#${p?.carId}`}`,
  },
};

const dateFmt = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

const fullDateFmt = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

const formatTime = (iso, withSeconds = false) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return (withSeconds ? fullDateFmt : dateFmt).format(d);
};

const renderUserBlock = (title, user, fallbackChatId, fallbackName, icon) => {
  if (!user && fallbackChatId == null && !fallbackName) return null;
  const displayName = user?.name || fallbackName || 'Неизвестно';
  const chatId = user?.chatId ?? fallbackChatId;
  const tg = user?.telegramUsername ? String(user.telegramUsername).replace(/^@+/, '') : '';

  return (
    <SectionCard>
      <SectionTitle>
        {icon}
        {title}
      </SectionTitle>
      <InfoGrid>
        <InfoPair>
          <dt>Имя</dt>
          <dd>{displayName}</dd>
        </InfoPair>
        {chatId != null && (
          <InfoPair>
            <dt>Chat ID</dt>
            <dd>{String(chatId)}</dd>
          </InfoPair>
        )}
        {tg && (
          <InfoPair>
            <dt>Telegram</dt>
            <dd>
              <ExternalAnchor href={`https://t.me/${tg}`} target="_blank" rel="noopener noreferrer">
                @{tg}
              </ExternalAnchor>
            </dd>
          </InfoPair>
        )}
        {user?.email && (
          <InfoPair>
            <dt>Email</dt>
            <dd>{user.email}</dd>
          </InfoPair>
        )}
        {user?.instagram && (
          <InfoPair>
            <dt>Instagram</dt>
            <dd>{user.instagram}</dd>
          </InfoPair>
        )}
      </InfoGrid>
    </SectionCard>
  );
};

const AdminEvents = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [selectedEvent, setSelectedEvent] = useState(null);

  const currentFilter = FILTER_TABS.find((t) => t.key === activeTab) || FILTER_TABS[0];

  const {
    data,
    isLoading,
    isError,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['admin-events', activeTab],
    queryFn: ({ pageParam }) =>
      AdminService.getEvents({
        cursor: pageParam,
        limit: 15,
        types: currentFilter.types || undefined,
      }),
    initialPageParam: null,
    getNextPageParam: (lastPage) => lastPage?.data?.nextCursor ?? undefined,
    staleTime: 30_000,
  });

  const events = data?.pages?.flatMap((page) => page?.data?.events ?? []) ?? [];

  // автозагрузка при доскролле до сентинела
  const sentinelRef = useRef(null);
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const selectedMeta = selectedEvent ? EVENT_META[selectedEvent.type] : null;
  const p = selectedEvent?.payload || {};
  const carRef = selectedEvent?.carRef || null;
  const changes = Array.isArray(p.changes) ? p.changes : [];

  const isCarEvent = selectedEvent
    ? [
        'car_added',
        'car_updated',
        'car_deleted',
        'car_photo_skipped',
        'car_photo_upload_error',
        'admin_car_updated',
        'admin_car_deleted',
        'admin_car_owner_changed',
      ].includes(selectedEvent.type)
    : false;
  const isDeletedCar = selectedEvent
    ? ['car_deleted', 'admin_car_deleted'].includes(selectedEvent.type)
    : false;
  const carSlug = isCarEvent && !isDeletedCar ? p.slug || carRef?.slug || null : null;

  const isPartnerEvent = selectedEvent
    ? [
        'partner_created',
        'company_updated',
        'admin_company_attached',
        'admin_company_detached',
      ].includes(selectedEvent.type)
    : false;

  const carBrand = p.brand || carRef?.brand;
  const carModel = p.model || carRef?.model;
  const carYear = p.year || carRef?.year;
  const carNumber = p.number || carRef?.number;
  const carNote = p.note ?? carRef?.note;
  const carDrive2 = p.drive2 ?? carRef?.drive2;

  const hasDetailedData =
    changes.length > 0 ||
    isCarEvent ||
    isPartnerEvent ||
    selectedEvent?.type === 'user_registered' ||
    Boolean(p.action);

  return (
    <Wrap>
      <HeaderRow>
        <Title>Журнал событий</Title>
        <FilterRow>
          {FILTER_TABS.map((tab) => (
            <FilterPill
              key={tab.key}
              type="button"
              $active={activeTab === tab.key}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </FilterPill>
          ))}
        </FilterRow>
      </HeaderRow>

      <Feed data-lenis-prevent>
        {isLoading && <Hint>Загрузка…</Hint>}
        {isError && <Hint>Не удалось загрузить журнал</Hint>}
        {!isLoading && !isError && !events.length && <Hint>Событий пока нет</Hint>}

        <List>
          {events.map((event) => {
            const meta = EVENT_META[event.type];
            const evPayload = event.payload || {};
            const changesCount = Array.isArray(evPayload.changes) ? evPayload.changes.length : 0;
            const actorLabel =
              event.actor?.name ||
              (event.actor?.telegramUsername ? `@${event.actor.telegramUsername}` : null);

            return (
              <Item key={event.id}>
                <ItemButton
                  type="button"
                  onClick={() => setSelectedEvent(event)}
                  aria-label={`Подробности события: ${meta ? meta.text(evPayload, event) : event.type}`}
                >
                  <Dot $color={meta?.color} />
                  <Body>
                    <TextRow>
                      <Text>{meta ? meta.text(evPayload, event) : event.type}</Text>
                    </TextRow>
                    <MetaRow>
                      <Time>{formatTime(event.createdAt)}</Time>
                      {actorLabel && (
                        <MiniTag $bg="#eef3f9" $color="#334155">
                          {meta?.isAdmin ? `Админ: ${actorLabel}` : actorLabel}
                        </MiniTag>
                      )}
                      {changesCount > 0 && (
                        <MiniTag $bg="rgba(138, 92, 246, 0.12)" $color="#6d28d9">
                          изменено полей: {changesCount}
                        </MiniTag>
                      )}
                    </MetaRow>
                  </Body>
                  <Chevron>
                    <RightOutlined />
                  </Chevron>
                </ItemButton>
              </Item>
            );
          })}
        </List>

        {/* сентинел для IntersectionObserver */}
        {hasNextPage && <div ref={sentinelRef} style={{ height: 1 }} />}
        {isFetchingNextPage && <Hint>Загрузка…</Hint>}
      </Feed>

      <Modal
        open={Boolean(selectedEvent)}
        onCancel={() => setSelectedEvent(null)}
        title={
          selectedEvent
            ? selectedMeta
              ? selectedMeta.text(p, selectedEvent)
              : selectedEvent.type
            : ''
        }
        width={640}
        centered
        footer={
          <ModalFooterRow>
            {carSlug && (
              <Link href={`/cars/${carSlug}`} target="_blank" rel="noopener noreferrer">
                <ActionButton type="button" $size="sm" $variant="primary">
                  Открыть авто <ExportOutlined />
                </ActionButton>
              </Link>
            )}
            {isPartnerEvent && p.slug && (
              <Link href={`/partner/${p.slug}`} target="_blank" rel="noopener noreferrer">
                <ActionButton type="button" $size="sm" $variant="primary">
                  Открыть партнёра <ExportOutlined />
                </ActionButton>
              </Link>
            )}
            <ActionButton type="button" $size="sm" onClick={() => setSelectedEvent(null)}>
              Закрыть
            </ActionButton>
          </ModalFooterRow>
        }
      >
        {selectedEvent && (
          <ModalContent data-lenis-prevent>
            <ModalTopMeta>
              <TypeBadge $color={selectedMeta?.color}>
                {selectedMeta?.badge || selectedEvent.type}
              </TypeBadge>
              <TimestampText>{formatTime(selectedEvent.createdAt, true)}</TimestampText>
              <TimestampText>ID #{selectedEvent.id}</TimestampText>
            </ModalTopMeta>

            {renderUserBlock(
              selectedMeta?.isAdmin ? 'Администратор (кто выполнил)' : 'Пользователь',
              selectedEvent.actor,
              selectedEvent.chatId,
              selectedMeta?.isAdmin ? null : p.name,
              selectedMeta?.isAdmin ? <SafetyCertificateOutlined /> : <UserOutlined />,
            )}

            {selectedMeta?.isAdmin &&
              renderUserBlock(
                'Целевой пользователь',
                selectedEvent.targetUser,
                p.targetChatId,
                p.targetName,
                <UserOutlined />,
              )}

            {selectedEvent.type === 'user_registered' && (
              <SectionCard>
                <SectionTitle>Данные регистрации</SectionTitle>
                <InfoGrid>
                  <InfoPair>
                    <dt>Способ</dt>
                    <dd>
                      {p.method === 'email' || p.email ? 'Email и пароль' : 'Telegram'}
                    </dd>
                  </InfoPair>
                  {p.name && (
                    <InfoPair>
                      <dt>Имя</dt>
                      <dd>{p.name}</dd>
                    </InfoPair>
                  )}
                  {p.email && (
                    <InfoPair>
                      <dt>Email</dt>
                      <dd>{p.email}</dd>
                    </InfoPair>
                  )}
                  {p.instagram && (
                    <InfoPair>
                      <dt>Instagram</dt>
                      <dd>{p.instagram}</dd>
                    </InfoPair>
                  )}
                </InfoGrid>
              </SectionCard>
            )}

            {selectedEvent.type === 'user_updated' && p.action && (
              <SectionCard>
                <SectionTitle>Операция безопасности</SectionTitle>
                <InfoGrid>
                  <InfoPair $full>
                    <dt>Действие</dt>
                    <dd>
                      {p.action === 'forgot_password_requested'
                        ? 'Запрос ссылки на сброс пароля'
                        : p.action === 'password_reset_completed'
                          ? 'Пароль успешно изменён по ссылке сброса'
                          : p.action}
                    </dd>
                  </InfoPair>
                  {Array.isArray(p.deliveredVia) && p.deliveredVia.length > 0 && (
                    <InfoPair $full>
                      <dt>Канал доставки ссылки</dt>
                      <dd>{p.deliveredVia.join(', ')}</dd>
                    </InfoPair>
                  )}
                </InfoGrid>
              </SectionCard>
            )}

            {isCarEvent && (
              <SectionCard>
                <SectionTitle>
                  {isDeletedCar ? 'Удалённый автомобиль' : 'Данные автомобиля'}
                </SectionTitle>
                <InfoGrid>
                  {carBrand && (
                    <InfoPair>
                      <dt>Марка</dt>
                      <dd>{formatCarBrand(carBrand)}</dd>
                    </InfoPair>
                  )}
                  {carModel && (
                    <InfoPair>
                      <dt>Модель</dt>
                      <dd>{carModel}</dd>
                    </InfoPair>
                  )}
                  {carYear && (
                    <InfoPair>
                      <dt>Год выпуска</dt>
                      <dd>{carYear}</dd>
                    </InfoPair>
                  )}
                  {carNumber && (
                    <InfoPair>
                      <dt>Госномер</dt>
                      <dd>{carNumber}</dd>
                    </InfoPair>
                  )}
                  {(p.carId || carRef?.id) && (
                    <InfoPair>
                      <dt>ID авто</dt>
                      <dd>#{p.carId || carRef?.id}</dd>
                    </InfoPair>
                  )}
                  {p.action === 'images_added' && (
                    <InfoPair>
                      <dt>Добавлено фото</dt>
                      <dd>{p.addedCount || 1} шт.</dd>
                    </InfoPair>
                  )}
                  {p.action === 'image_deleted' && (
                    <InfoPair>
                      <dt>Удалено фото</dt>
                      <dd>ID #{p.imageId}</dd>
                    </InfoPair>
                  )}
                  {typeof p.photosCount === 'number' && (
                    <InfoPair>
                      <dt>Удалено фотографий</dt>
                      <dd>{p.photosCount} шт.</dd>
                    </InfoPair>
                  )}
                  {carDrive2 && (
                    <InfoPair $full>
                      <dt>Drive2</dt>
                      <dd>
                        <ExternalAnchor href={carDrive2} target="_blank" rel="noopener noreferrer">
                          {carDrive2}
                        </ExternalAnchor>
                      </dd>
                    </InfoPair>
                  )}
                  {carNote && (
                    <InfoPair $full>
                      <dt>Описание</dt>
                      <dd>{carNote}</dd>
                    </InfoPair>
                  )}
                  {carSlug && (
                    <InfoPair $full>
                      <dt>Страница на сайте</dt>
                      <dd>
                        <InlineLink href={`/cars/${carSlug}`} target="_blank" rel="noopener noreferrer">
                          /cars/{carSlug}
                        </InlineLink>
                      </dd>
                    </InfoPair>
                  )}
                  {p.reason && (
                    <InfoPair>
                      <dt>Причина пропуска</dt>
                      <dd>{p.reason === 'modal_close' ? 'Закрыл окно без фото' : p.reason}</dd>
                    </InfoPair>
                  )}
                  {p.stage && (
                    <InfoPair>
                      <dt>Этап ошибки</dt>
                      <dd>{p.stage}</dd>
                    </InfoPair>
                  )}
                  {p.fileName && (
                    <InfoPair>
                      <dt>Файл</dt>
                      <dd>
                        {p.fileName}
                        {p.fileType ? ` (${p.fileType})` : ''}
                        {typeof p.fileSize === 'number'
                          ? `, ${(p.fileSize / (1024 * 1024)).toFixed(2)} МБ`
                          : ''}
                      </dd>
                    </InfoPair>
                  )}
                  {p.status != null && (
                    <InfoPair>
                      <dt>HTTP статус</dt>
                      <dd>{p.status}</dd>
                    </InfoPair>
                  )}
                  {p.error && (
                    <InfoPair $full>
                      <dt>Текст ошибки</dt>
                      <dd>{p.error}</dd>
                    </InfoPair>
                  )}
                  {p.userAgent && (
                    <InfoPair $full>
                      <dt>Устройство / браузер</dt>
                      <dd>{p.userAgent}</dd>
                    </InfoPair>
                  )}
                </InfoGrid>
              </SectionCard>
            )}

            {isPartnerEvent && (
              <SectionCard>
                <SectionTitle>Данные партнёра / компании</SectionTitle>
                <InfoGrid>
                  {p.title && (
                    <InfoPair>
                      <dt>Название</dt>
                      <dd>{p.title}</dd>
                    </InfoPair>
                  )}
                  {p.companyId != null && (
                    <InfoPair>
                      <dt>ID компании в CMS</dt>
                      <dd>#{p.companyId}</dd>
                    </InfoPair>
                  )}
                  {p.discount != null && p.discount !== '' && (
                    <InfoPair>
                      <dt>Скидка</dt>
                      <dd>до {p.discount}%</dd>
                    </InfoPair>
                  )}
                  {p.address && (
                    <InfoPair $full>
                      <dt>Адрес</dt>
                      <dd>{p.address}</dd>
                    </InfoPair>
                  )}
                  {p.description && (
                    <InfoPair $full>
                      <dt>Описание</dt>
                      <dd>{p.description}</dd>
                    </InfoPair>
                  )}
                  {p.slug && (
                    <InfoPair $full>
                      <dt>Страница партнёра</dt>
                      <dd>
                        <InlineLink href={`/partner/${p.slug}`} target="_blank" rel="noopener noreferrer">
                          /partner/{p.slug}
                        </InlineLink>
                      </dd>
                    </InfoPair>
                  )}
                </InfoGrid>
              </SectionCard>
            )}

            {changes.length > 0 && (
              <SectionCard>
                <SectionTitle>Что изменилось ({changes.length})</SectionTitle>
                <ChangesList>
                  {changes.map((ch, idx) => {
                    const beforeVal =
                      ch.field === 'role' ? formatRole(ch.before) : ch.before || '— (не заполнено)';
                    const afterVal =
                      ch.field === 'role' ? formatRole(ch.after) : ch.after || '— (удалено)';

                    return (
                      <ChangeCard key={`${ch.field || 'field'}-${idx}`}>
                        <ChangeFieldLabel>{ch.label || ch.field}</ChangeFieldLabel>
                        <DiffRow>
                          <DiffValue $kind="before">{beforeVal}</DiffValue>
                          <DiffArrow>
                            <ArrowRightOutlined />
                          </DiffArrow>
                          <DiffValue $kind="after">{afterVal}</DiffValue>
                        </DiffRow>
                      </ChangeCard>
                    );
                  })}
                </ChangesList>
              </SectionCard>
            )}

            {changes.length === 0 &&
              ['user_updated', 'company_updated', 'car_updated', 'admin_user_updated'].includes(
                selectedEvent.type,
              ) &&
              !p.action && (
                <SectionCard>
                  <SectionTitle>Детали изменений</SectionTitle>
                  <LegacyNote>
                    Подробный список изменённых полей не зафиксирован (событие записано до
                    включения детального аудита или значения полей не изменились).
                  </LegacyNote>
                </SectionCard>
              )}

            {!hasDetailedData && (
              <SectionCard>
                <SectionTitle>Сохранённые данные</SectionTitle>
                <LegacyNote>
                  {Object.keys(p).length
                    ? JSON.stringify(p, null, 2)
                    : 'Дополнительные поля отсутствуют.'}
                </LegacyNote>
              </SectionCard>
            )}
          </ModalContent>
        )}
      </Modal>
    </Wrap>
  );
};

export default AdminEvents;
