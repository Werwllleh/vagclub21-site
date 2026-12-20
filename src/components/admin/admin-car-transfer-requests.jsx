'use client';

import { useState } from 'react';
import styled from 'styled-components';
import Link from 'next/link';
import { Modal, Popconfirm, Spin } from 'antd';
import {
  BellOutlined,
  CarOutlined,
  CheckOutlined,
  CloseOutlined,
  SwapOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import AdminService from '@/services/admin.service';
import { customTheme } from '@/styles/theme';
import {
  ActionButton,
  EmptyState,
  FieldLabel,
  FilterPill,
  FilterRow,
  FormField,
  ItemActions,
  ItemCard,
  ItemList,
  ItemMain,
  ItemMeta,
  ItemSub,
  ItemTitle,
  StatusBadge,
  TextArea,
  Toolbar,
} from './admin-ui';

const RequestInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  flex: 1;
  min-width: 0;
`;

const CompareGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.8rem;
  margin-top: 0.4rem;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

const UserBox = styled.div`
  padding: 0.9rem 1.1rem;
  border-radius: ${customTheme.radius.r10};
  background-color: ${({ $highlight }) => ($highlight ? '#f0f6ff' : '#f8fafc')};
  border: 1px solid ${({ $highlight }) => ($highlight ? '#cce0ff' : 'rgba(24, 34, 50, 0.08)')};
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
`;

const UserBoxLabel = styled.div`
  font-size: 1.1rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: ${customTheme.color.grey};
`;

const UserBoxName = styled.div`
  font-size: 1.35rem;
  font-weight: 600;
  color: ${customTheme.color.primaryDark};
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
`;

const UserBoxMeta = styled.div`
  font-size: 1.2rem;
  color: #475569;
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  word-break: break-word;
`;

const CommentBox = styled.div`
  margin-top: 0.4rem;
  padding: 0.9rem 1.2rem;
  border-radius: ${customTheme.radius.r10};
  background-color: ${customTheme.color.greyLight};
  color: ${customTheme.color.primaryDark};
  font-size: 1.3rem;
  line-height: 1.45;
  white-space: pre-wrap;
  word-break: break-word;
`;

const RejectNote = styled.div`
  margin-top: 0.4rem;
  font-size: 1.25rem;
  color: #c81e1e;
`;

const STATUS_META = {
  pending: { label: 'Ожидает', tone: 'warning' },
  approved: { label: 'Одобрена', tone: 'success' },
  rejected: { label: 'Отклонена', tone: 'danger' },
};

const formatDate = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
};

export default function AdminCarTransferRequests() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('pending');
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-car-transfer-requests', statusFilter],
    queryFn: () => AdminService.getCarTransferRequests(statusFilter),
    staleTime: 15_000,
  });

  const requests = data?.data?.requests || [];

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-car-transfer-requests'] });
    queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    queryClient.invalidateQueries({ queryKey: ['admin-cars'] });
    queryClient.invalidateQueries({ queryKey: ['admin-users-manage'] });
    queryClient.invalidateQueries({ queryKey: ['admin-events'] });
  };

  const approveMutation = useMutation({
    mutationFn: (id) => AdminService.approveCarTransferRequest(id),
    onSuccess: () => {
      toast.success('Заявка одобрена — автомобиль перенесён новому владельцу');
      invalidateAll();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.error || 'Не удалось одобрить заявку');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }) => AdminService.rejectCarTransferRequest(id, reason),
    onSuccess: () => {
      toast.success('Заявка отклонена');
      setRejectTarget(null);
      setRejectReason('');
      invalidateAll();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.error || 'Не удалось отклонить заявку');
    },
  });

  return (
    <div>
      <Toolbar>
        <FilterRow>
          {[
            { key: 'pending', label: 'Ожидают' },
            { key: 'approved', label: 'Одобренные' },
            { key: 'rejected', label: 'Отклонённые' },
            { key: 'all', label: 'Все' },
          ].map((item) => (
            <FilterPill
              key={item.key}
              type="button"
              $active={statusFilter === item.key}
              onClick={() => setStatusFilter(item.key)}
            >
              {item.label}
            </FilterPill>
          ))}
        </FilterRow>
      </Toolbar>

      {isLoading ? (
        <EmptyState><Spin /></EmptyState>
      ) : requests.length === 0 ? (
        <EmptyState>
          {statusFilter === 'pending'
            ? 'Нет новых заявок на перенос автомобилей'
            : 'Заявок в этом разделе пока нет'}
        </EmptyState>
      ) : (
        <ItemList>
          {requests.map((req) => {
            const st = STATUS_META[req.status] || { label: req.status, tone: 'neutral' };
            const carHref = req.car?.slug ? `/cars/${req.car.slug}` : null;

            return (
              <ItemCard key={req.id} style={{ alignItems: 'flex-start' }}>
                <ItemMain style={{ alignItems: 'flex-start', width: '100%' }}>
                  <ItemMeta style={{ width: '100%' }}>
                    <RequestInfo>
                      <ItemTitle>
                        <CarOutlined style={{ marginRight: '0.6rem', color: customTheme.color.primary }} />
                        {carHref ? (
                          <Link href={carHref} target="_blank" rel="noopener noreferrer">
                            {req.carTitle || `Авто #${req.carId}`}
                          </Link>
                        ) : (
                          <span>{req.carTitle || `Авто #${req.carId}`}</span>
                        )}
                        {' · '}
                        <code>{req.carNumber}</code>
                      </ItemTitle>

                      <ItemSub>
                        <StatusBadge $tone={st.tone}>{st.label}</StatusBadge>
                        {req.ownerNotified && (
                          <StatusBadge $tone="info">
                            <BellOutlined /> Владелец уведомлён в TG
                          </StatusBadge>
                        )}
                        <span>Подана: {formatDate(req.createdAt)}</span>
                        {req.reviewedAt && <span>Обработана: {formatDate(req.reviewedAt)}</span>}
                      </ItemSub>

                      <CompareGrid>
                        <UserBox>
                          <UserBoxLabel>Текущий владелец</UserBoxLabel>
                          <UserBoxName>
                            <UserOutlined />
                            <span>{req.currentOwner?.name || `#${req.currentOwnerChatId}`}</span>
                            <StatusBadge $tone={req.currentOwner?.isTelegram ? 'info' : 'neutral'}>
                              {req.currentOwner?.isTelegram ? 'Telegram' : 'Email'}
                            </StatusBadge>
                          </UserBoxName>
                          <UserBoxMeta>
                            {req.currentOwner?.telegramUsername && (
                              <span>@{req.currentOwner.telegramUsername}</span>
                            )}
                            {req.currentOwner?.email && <span>{req.currentOwner.email}</span>}
                            {req.currentOwner?.createdAt && (
                              <span>Рег: {formatDate(req.currentOwner.createdAt)}</span>
                            )}
                          </UserBoxMeta>
                        </UserBox>

                        <UserBox $highlight>
                          <UserBoxLabel>Заявитель (кому перенести)</UserBoxLabel>
                          <UserBoxName>
                            <SwapOutlined />
                            <span>{req.requester?.name || `#${req.requesterChatId}`}</span>
                            <StatusBadge $tone={req.requester?.isTelegram ? 'info' : 'neutral'}>
                              {req.requester?.isTelegram ? 'Telegram' : 'Email'}
                            </StatusBadge>
                          </UserBoxName>
                          <UserBoxMeta>
                            {req.requester?.telegramUsername && (
                              <span>@{req.requester.telegramUsername}</span>
                            )}
                            {req.requester?.email && <span>{req.requester.email}</span>}
                            {req.requester?.createdAt && (
                              <span>Рег: {formatDate(req.requester.createdAt)}</span>
                            )}
                          </UserBoxMeta>
                        </UserBox>
                      </CompareGrid>

                      <CommentBox>{req.comment}</CommentBox>

                      {req.rejectReason && (
                        <RejectNote>Причина отклонения: {req.rejectReason}</RejectNote>
                      )}
                    </RequestInfo>
                  </ItemMeta>
                </ItemMain>

                {req.status === 'pending' && (
                  <ItemActions style={{ flexShrink: 0 }}>
                    <Popconfirm
                      title={`Перенести ${req.carNumber} пользователю ${req.requester?.name || '#' + req.requesterChatId}?`}
                      okText="Перенести"
                      cancelText="Отмена"
                      onConfirm={() => approveMutation.mutate(req.id)}
                    >
                      <ActionButton
                        type="button"
                        $size="sm"
                        $variant="success"
                        disabled={approveMutation.isPending}
                      >
                        <CheckOutlined /> Одобрить
                      </ActionButton>
                    </Popconfirm>
                    <ActionButton
                      type="button"
                      $size="sm"
                      $variant="danger"
                      onClick={() => {
                        setRejectTarget(req);
                        setRejectReason('');
                      }}
                    >
                      <CloseOutlined /> Отклонить
                    </ActionButton>
                  </ItemActions>
                )}
              </ItemCard>
            );
          })}
        </ItemList>
      )}

      <Modal
        open={Boolean(rejectTarget)}
        title="Отклонить заявку на перенос"
        okText="Отклонить"
        cancelText="Отмена"
        okButtonProps={{ danger: true, loading: rejectMutation.isPending }}
        onCancel={() => setRejectTarget(null)}
        onOk={() =>
          rejectMutation.mutate({
            id: rejectTarget.id,
            reason: rejectReason.trim(),
          })
        }
      >
        <FormField>
          <FieldLabel>Причина отклонения (необязательно)</FieldLabel>
          <TextArea
            rows={3}
            maxLength={500}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Например: войдите в свой исходный профиль через Telegram, там уже есть ваш автомобиль"
          />
        </FormField>
      </Modal>
    </div>
  );
}
