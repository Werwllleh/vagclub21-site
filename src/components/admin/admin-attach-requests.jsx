'use client';

import { useState } from 'react';
import styled from 'styled-components';
import Link from 'next/link';
import { Modal, Spin } from 'antd';
import { CheckOutlined, CloseOutlined, PhoneOutlined, UserOutlined } from '@ant-design/icons';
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
  gap: 0.45rem;
  flex: 1;
  min-width: 0;
`;

const CommentBox = styled.div`
  margin-top: 0.6rem;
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
  margin-top: 0.5rem;
  font-size: 1.25rem;
  color: #c81e1e;
`;

const STATUS_META = {
  pending: { label: 'Ожидает', tone: 'warn' },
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

export default function AdminAttachRequests() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('pending');
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-company-attach-requests', statusFilter],
    queryFn: () => AdminService.getCompanyAttachRequests(statusFilter),
    staleTime: 15_000,
  });

  const requests = data?.data?.requests || [];

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-company-attach-requests'] });
    queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    queryClient.invalidateQueries({ queryKey: ['admin-users-for-partner-bind'] });
    queryClient.invalidateQueries({ queryKey: ['admin-users-manage'] });
    queryClient.invalidateQueries({ queryKey: ['admin-events'] });
  };

  const approveMutation = useMutation({
    mutationFn: (id) => AdminService.approveCompanyAttachRequest(id),
    onSuccess: () => {
      toast.success('Заявка одобрена, компания привязана');
      invalidateAll();
    },
    onError: (err) => toast.error(err?.response?.data?.error || 'Не удалось одобрить заявку'),
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }) => AdminService.rejectCompanyAttachRequest(id, reason),
    onSuccess: () => {
      toast.success('Заявка отклонена');
      setRejectTarget(null);
      setRejectReason('');
      invalidateAll();
    },
    onError: (err) => toast.error(err?.response?.data?.error || 'Не удалось отклонить заявку'),
  });

  return (
    <>
      <Toolbar>
        <FilterRow>
          <FilterPill type="button" $active={statusFilter === 'pending'} onClick={() => setStatusFilter('pending')}>
            Ожидают
          </FilterPill>
          <FilterPill type="button" $active={statusFilter === 'approved'} onClick={() => setStatusFilter('approved')}>
            Одобренные
          </FilterPill>
          <FilterPill type="button" $active={statusFilter === 'rejected'} onClick={() => setStatusFilter('rejected')}>
            Отклонённые
          </FilterPill>
          <FilterPill type="button" $active={statusFilter === 'all'} onClick={() => setStatusFilter('all')}>
            Все
          </FilterPill>
        </FilterRow>
      </Toolbar>

      {isLoading ? (
        <EmptyState><Spin /></EmptyState>
      ) : requests.length === 0 ? (
        <EmptyState>Заявок в этом статусе нет</EmptyState>
      ) : (
        <ItemList>
          {requests.map((req) => {
            const st = STATUS_META[req.status] || { label: req.status, tone: 'default' };
            const u = req.user;
            return (
              <ItemCard key={req.id}>
                <ItemMain>
                  <RequestInfo>
                    <ItemTitle>
                      {req.companySlug ? (
                        <Link href={`/partners/${req.companySlug}`} target="_blank">
                          {req.companyTitle || `Компания #${req.companyId}`}
                        </Link>
                      ) : (
                        <span>{req.companyTitle || `Компания #${req.companyId}`}</span>
                      )}
                      <StatusBadge $tone={st.tone}>{st.label}</StatusBadge>
                    </ItemTitle>

                    <ItemSub>
                      <UserOutlined />{' '}
                      {u?.name || 'Без имени'}
                      {u?.telegramUsername ? ` · @${u.telegramUsername.replace(/^@+/, '')}` : ''}
                      {u?.chatId ? ` · chatId: ${u.chatId}` : ''}
                      {u?.email ? ` · ${u.email}` : ''}
                    </ItemSub>

                    {req.phone && (
                      <ItemSub>
                        <PhoneOutlined /> {req.phone}
                      </ItemSub>
                    )}

                    <ItemMeta>
                      <span>Подана: {formatDate(req.createdAt)}</span>
                      {req.reviewedAt && <span>Рассмотрена: {formatDate(req.reviewedAt)}</span>}
                    </ItemMeta>

                    {req.comment && <CommentBox>{req.comment}</CommentBox>}
                    {req.rejectReason && <RejectNote>Причина отказа: {req.rejectReason}</RejectNote>}
                  </RequestInfo>
                </ItemMain>

                {req.status === 'pending' && (
                  <ItemActions>
                    <ActionButton
                      type="button"
                      $variant="primary"
                      disabled={approveMutation.isPending}
                      onClick={() => approveMutation.mutate(req.id)}
                    >
                      <CheckOutlined /> Одобрить и привязать
                    </ActionButton>
                    <ActionButton
                      type="button"
                      $variant="danger"
                      disabled={rejectMutation.isPending}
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
        title="Отклонить заявку на прикрепление"
        open={Boolean(rejectTarget)}
        onCancel={() => setRejectTarget(null)}
        onOk={() =>
          rejectTarget &&
          rejectMutation.mutate({ id: rejectTarget.id, reason: rejectReason.trim() })
        }
        confirmLoading={rejectMutation.isPending}
        okText="Отклонить заявку"
        okButtonProps={{ danger: true }}
        cancelText="Отмена"
        centered
      >
        <FormField style={{ marginTop: '1rem' }}>
          <FieldLabel>Причина отказа (необязательно, увидит пользователь)</FieldLabel>
          <TextArea
            rows={3}
            maxLength={500}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Например: недостаточно данных для подтверждения принадлежности к компании"
          />
        </FormField>
      </Modal>
    </>
  );
}
