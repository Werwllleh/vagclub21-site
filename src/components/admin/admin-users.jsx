'use client';

import { useMemo, useState } from 'react';
import styled from 'styled-components';
import Link from 'next/link';
import dayjs from 'dayjs';
import { Drawer, Modal, Popconfirm, Spin } from 'antd';
import {
  AimOutlined,
  CarOutlined,
  DeleteOutlined,
  EditOutlined,
  LinkOutlined,
  SafetyCertificateOutlined,
  ShopOutlined,
  StarFilled,
  StarOutlined,
  StopOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { customTheme } from '@/styles/theme';
import { PUBLIC_API_URL } from '@/constants';
import AdminService from '@/services/admin.service';
import AdminCmsService from '@/services/admin-cms.service';
import UploadService from '@/services/upload.service';
import { getImageObjectPosition } from '@/utils/imageFocal';
import CarImageFocalModal from '@/components/car-image-focal-modal';
import { normalizeCarNumber } from '@/utils/patterns';
import { resolveMediaUrl } from './media-picker';
import { useUser } from '@/hooks/useUser';
import { isSuperadmin, ROLE_LABELS, ROLES } from '@/config/roles';
import {
  ActionButton,
  CheckboxRow,
  DrawerFooterBar,
  EmptyState,
  FieldHint,
  FieldLabel,
  FilterPill,
  FilterRow,
  FormField,
  FormGrid,
  ItemActions,
  ItemCard,
  ItemList,
  ItemMain,
  ItemMeta,
  ItemSub,
  ItemTitle,
  PageHeader,
  PageSubtitle,
  PageTitle,
  PageTitleGroup,
  PaginationRow,
  SearchInput,
  SelectInput,
  StatusBadge,
  TextArea,
  TextInput,
  Toolbar,
} from './admin-ui';

const CarsSection = styled.div`
  margin-top: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const CarRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.2rem 1.4rem;
  border-radius: ${customTheme.radius.r15};
  background-color: ${customTheme.color.lightBlue};

  @media (min-width: ${customTheme.breakpoint.mobile}) {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
`;

const CarLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 1.2rem;
  min-width: 0;
`;

const CarThumb = styled.img`
  width: 5.6rem;
  height: 4.4rem;
  border-radius: ${customTheme.radius.r7};
  object-fit: cover;
  flex-shrink: 0;
  background-color: ${customTheme.color.white};
`;

const CarInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  font-size: 1.35rem;
  color: ${customTheme.color.primaryDark};
  min-width: 0;

  a {
    color: ${customTheme.color.primary};
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
  }

  span {
    font-size: 1.15rem;
    color: ${customTheme.color.grey};
  }
`;

const CarActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  flex-shrink: 0;
`;

const CarPhotosGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;

  @media (min-width: ${customTheme.breakpoint.mobile}) {
    grid-template-columns: repeat(3, 1fr);
  }
`;

const CarPhotoCard = styled.div`
  position: relative;
  border-radius: ${customTheme.radius.r10};
  overflow: hidden;
  aspect-ratio: 4 / 3;
  background-color: ${customTheme.color.lightBlue};
  border: 1px solid rgba(24, 34, 50, 0.08);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`;

const PhotoDeleteBtn = styled.button`
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  border: none;
  background-color: rgba(24, 34, 50, 0.8);
  color: ${customTheme.color.white};
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
`;

const PhotoFocalBtn = styled.button`
  position: absolute;
  right: 0.5rem;
  bottom: 0.5rem;
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  border: none;
  background-color: rgba(24, 34, 50, 0.82);
  color: ${customTheme.color.white};
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: ${customTheme.color.primary};
  }
`;

const UploadCarPhotoLabel = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  min-height: 4rem;
  padding: 0.7rem 1.4rem;
  border-radius: ${customTheme.radius.r10};
  background-color: ${customTheme.color.primary};
  color: ${customTheme.color.white};
  font-size: 1.3rem;
  font-weight: 500;
  cursor: pointer;
  width: fit-content;

  input {
    display: none;
  }
`;

const PAGE_SIZE = 20;

function resolveUserAvatar(avatar) {
  if (!avatar) return null;
  if (/^https?:\/\//i.test(avatar)) return avatar;
  return `${PUBLIC_API_URL}/image/${avatar}`;
}

const UserAvatarThumb = styled.div`
  width: 4.2rem;
  height: 4.2rem;
  border-radius: 50%;
  flex-shrink: 0;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ $bg }) => $bg || '#004c9d'};
  color: #ffffff;
  font-size: 1.45rem;
  font-weight: 700;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`;

const BindCompanyRow = styled.div`
  display: flex;
  gap: 0.8rem;
  align-items: stretch;

  select {
    flex: 1;
    min-width: 0;
  }
`;

const PhotoMainBtn = styled.button`
  position: absolute;
  top: 0.5rem;
  left: 0.5rem;
  width: 2.6rem;
  height: 2.6rem;
  border-radius: 50%;
  background: rgba(15, 23, 42, 0.72);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;

  &:hover {
    background: #004c9d;
    color: #fdda02;
  }
`;

const PhotoMainBadge = styled.span`
  position: absolute;
  left: 0.5rem;
  bottom: 0.5rem;
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
  background: #004c9d;
  color: #ffffff;
  font-size: 1rem;
  font-weight: 600;
`;

const ROLE_OPTIONS = [
  { value: ROLES.USER, label: ROLE_LABELS[ROLES.USER] },
  { value: ROLES.CONTENT_MANAGER, label: ROLE_LABELS[ROLES.CONTENT_MANAGER] },
  { value: ROLES.ADMIN, label: ROLE_LABELS[ROLES.ADMIN] },
  { value: ROLES.SUPERADMIN, label: ROLE_LABELS[ROLES.SUPERADMIN] },
];

export function buildCarDetailHref(car) {
  const b = (car?.brand || '').substring(0, 1);
  const m = (car?.model || '').substring(0, 1);
  return `/cars/${b}${m}_${car?.id}`;
}

function getPrimaryRole(roles = []) {
  if (roles.includes(ROLES.SUPERADMIN)) return ROLES.SUPERADMIN;
  if (roles.includes(ROLES.ADMIN)) return ROLES.ADMIN;
  if (roles.includes(ROLES.CONTENT_MANAGER)) return ROLES.CONTENT_MANAGER;
  return ROLES.USER;
}

export default function AdminUsers() {
  const queryClient = useQueryClient();
  const { user: currentUser } = useUser({ force: true });
  const canManageRoles = isSuperadmin(currentUser?.roles);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all | active | banned | with_cars | staff
  const [page, setPage] = useState(1);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    instagram: '',
    telegramUsername: '',
    adminNote: '',
    color: '',
    banned: false,
    banReason: '',
    role: ROLES.USER,
  });
  const [selectedCompanyId, setSelectedCompanyId] = useState('');

  const [carModalOpen, setCarModalOpen] = useState(false);
  const [editingCar, setEditingCar] = useState(null);
  const [carForm, setCarForm] = useState({
    brand: '',
    model: '',
    year: '',
    number: '',
    note: '',
    drive2: '',
  });
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [focalEditingImg, setFocalEditingImg] = useState(null);
  const [savingFocal, setSavingFocal] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users-manage', search],
    queryFn: () => AdminService.getUsers(search.trim() || undefined),
    staleTime: 30_000,
  });

  const { data: partnersListData } = useQuery({
    queryKey: ['admin-cms-partners-all-for-bind'],
    queryFn: () => AdminCmsService.list('partner', { limit: 200, depth: 1, sort: 'title' }),
    staleTime: 60_000,
  });

  const allPartners = partnersListData?.docs || [];
  const partnersById = useMemo(() => {
    const map = new Map();
    for (const p of allPartners) map.set(Number(p.id), p);
    return map;
  }, [allPartners]);

  const allUsers = data?.data?.users || [];

  const filteredUsers = useMemo(() => {
    return allUsers.filter((u) => {
      if (filter === 'active') return !u.banned;
      if (filter === 'banned') return u.banned;
      if (filter === 'with_cars') return (u.carsCount || 0) > 0;
      if (filter === 'without_cars') return (u.carsCount || 0) === 0;
      if (filter === 'staff') {
        return (u.roles || []).some(
          (r) => r === ROLES.CONTENT_MANAGER || r === ROLES.ADMIN || r === ROLES.SUPERADMIN,
        );
      }
      return true;
    });
  }, [allUsers, filter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleUsers = filteredUsers.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openEdit = (user) => {
    setEditingUser(user);
    setSelectedCompanyId('');
    setForm({
      name: user.name || '',
      email: user.email || '',
      instagram: user.instagram || '',
      telegramUsername: user.telegramUsername || '',
      adminNote: user.adminNote || '',
      color: user.color || '',
      banned: Boolean(user.banned),
      banReason: user.banReason || '',
      role: getPrimaryRole(user.roles),
    });
    setDrawerOpen(true);
  };

  const attachCompanyMutation = useMutation({
    mutationFn: ({ chatId, companyId }) => AdminService.attachCompany(chatId, Number(companyId)),
    onSuccess: (_, { companyId }) => {
      const cid = Number(companyId);
      toast.success('Компания привязана');
      setSelectedCompanyId('');
      setEditingUser((prev) =>
        prev
          ? { ...prev, companies: Array.from(new Set([...(prev.companies || []), cid])) }
          : prev,
      );
      queryClient.invalidateQueries({ queryKey: ['admin-users-manage'] });
    },
    onError: (err) => toast.error(err?.response?.data?.error || 'Не удалось привязать компанию'),
  });

  const detachCompanyMutation = useMutation({
    mutationFn: ({ chatId, companyId }) => AdminService.detachCompany(chatId, Number(companyId)),
    onSuccess: (_, { companyId }) => {
      const cid = Number(companyId);
      toast.success('Компания отвязана');
      setEditingUser((prev) =>
        prev
          ? { ...prev, companies: (prev.companies || []).filter((id) => Number(id) !== cid) }
          : prev,
      );
      queryClient.invalidateQueries({ queryKey: ['admin-users-manage'] });
    },
    onError: (err) => toast.error(err?.response?.data?.error || 'Не удалось отвязать компанию'),
  });

  const openEditCar = (car) => {
    setEditingCar(car);
    setCarForm({
      brand: car.brand || '',
      model: car.model || '',
      year: car.year || '',
      number: car.number || '',
      note: car.note || '',
      drive2: car.drive2 || '',
    });
    setCarModalOpen(true);
  };

  const updateMutation = useMutation({
    mutationFn: async () => {
      await AdminService.updateUser(editingUser.chatId, {
        name: form.name,
        email: form.email,
        instagram: form.instagram,
        telegramUsername: form.telegramUsername,
        adminNote: form.adminNote,
        color: form.color,
        banned: form.banned,
        banReason: form.banReason,
      });

      const currentRole = getPrimaryRole(editingUser.roles);
      if (canManageRoles && form.role && form.role !== currentRole) {
        await AdminService.setRole(editingUser.chatId, form.role);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users-manage'] });
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      toast.success('Данные пользователя сохранены');
      setDrawerOpen(false);
    },
    onError: (err) => toast.error(err?.response?.data?.error || 'Ошибка обновления пользователя'),
  });

  const toggleBanMutation = useMutation({
    mutationFn: (user) =>
      AdminService.updateUser(user.chatId, {
        banned: !user.banned,
        banReason: !user.banned ? 'Заблокирован администратором' : '',
      }),
    onSuccess: (_, user) => {
      queryClient.invalidateQueries({ queryKey: ['admin-users-manage'] });
      toast.success(user.banned ? 'Пользователь разблокирован' : 'Пользователь заблокирован');
    },
    onError: (err) => toast.error(err?.response?.data?.error || 'Не удалось изменить статус'),
  });

  const updateCarMutation = useMutation({
    mutationFn: () => AdminService.updateUserCar(editingUser.chatId, editingCar.id, carForm),
    onSuccess: (res) => {
      const updated = res?.data?.car;
      queryClient.invalidateQueries({ queryKey: ['admin-users-manage'] });
      if (updated) {
        setEditingCar(updated);
        setEditingUser((prev) =>
          prev
            ? { ...prev, cars: (prev.cars || []).map((c) => (c.id === updated.id ? updated : c)) }
            : prev,
        );
      }
      toast.success('Данные автомобиля сохранены');
      setCarModalOpen(false);
    },
    onError: (err) => toast.error(err?.response?.data?.error || 'Ошибка сохранения авто'),
  });

  const handleUploadCarPhotos = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length || !editingUser || !editingCar) return;

    setUploadingPhotos(true);
    try {
      const res = await AdminService.uploadUserCarImages(editingUser.chatId, editingCar.id, files);
      const added = res?.data?.images || [];
      setEditingCar((prev) =>
        prev ? { ...prev, images: [...(prev.images || []), ...added] } : prev,
      );
      setEditingUser((prev) =>
        prev
          ? {
              ...prev,
              cars: (prev.cars || []).map((c) =>
                c.id === editingCar.id ? { ...c, images: [...(c.images || []), ...added] } : c,
              ),
            }
          : prev,
      );
      queryClient.invalidateQueries({ queryKey: ['admin-users-manage'] });
      toast.success('Фотографии загружены');
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Ошибка загрузки фото');
    } finally {
      setUploadingPhotos(false);
    }
  };

  const deleteCarImageMutation = useMutation({
    mutationFn: (imageId) => AdminService.deleteUserCarImage(editingUser.chatId, editingCar.id, imageId),
    onSuccess: (_, imageId) => {
      setEditingCar((prev) =>
        prev ? { ...prev, images: (prev.images || []).filter((img) => img.id !== imageId) } : prev,
      );
      setEditingUser((prev) =>
        prev
          ? {
              ...prev,
              cars: (prev.cars || []).map((c) =>
                c.id === editingCar.id
                  ? { ...c, images: (c.images || []).filter((img) => img.id !== imageId) }
                  : c,
              ),
            }
          : prev,
      );
      queryClient.invalidateQueries({ queryKey: ['admin-users-manage'] });
      toast.success('Фото удалено');
    },
    onError: (err) => toast.error(err?.response?.data?.error || 'Ошибка удаления фото'),
  });

  const deleteCarMutation = useMutation({
    mutationFn: ({ chatId, carId }) => AdminService.deleteUserCar(chatId, carId),
    onSuccess: (_, { carId }) => {
      queryClient.invalidateQueries({ queryKey: ['admin-users-manage'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setEditingUser((prev) =>
        prev ? { ...prev, cars: (prev.cars || []).filter((c) => c.id !== carId) } : prev,
      );
      toast.success('Автомобиль удалён');
    },
    onError: (err) => toast.error(err?.response?.data?.error || 'Ошибка удаления авто'),
  });

  return (
    <div>
      <PageHeader>
        <PageTitleGroup>
          <PageTitle>Пользователи и роли</PageTitle>
          <PageSubtitle>
            Участники клуба ({allUsers.length}), профили, автомобили, фото, блокировки и права доступа
          </PageSubtitle>
        </PageTitleGroup>
      </PageHeader>

      <Toolbar>
        <FilterRow>
          <FilterPill type="button" $active={filter === 'all'} onClick={() => { setFilter('all'); setPage(1); }}>
            Все ({allUsers.length})
          </FilterPill>
          <FilterPill type="button" $active={filter === 'active'} onClick={() => { setFilter('active'); setPage(1); }}>
            Активные
          </FilterPill>
          <FilterPill type="button" $active={filter === 'banned'} onClick={() => { setFilter('banned'); setPage(1); }}>
            Заблокированные
          </FilterPill>
          <FilterPill type="button" $active={filter === 'with_cars'} onClick={() => { setFilter('with_cars'); setPage(1); }}>
            С авто
          </FilterPill>
          <FilterPill type="button" $active={filter === 'without_cars'} onClick={() => { setFilter('without_cars'); setPage(1); }}>
            Без авто
          </FilterPill>
          <FilterPill type="button" $active={filter === 'staff'} onClick={() => { setFilter('staff'); setPage(1); }}>
            Команда / Роли
          </FilterPill>
        </FilterRow>

        <SearchInput
          placeholder="Поиск: имя, chatId, email, instagram..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
      </Toolbar>

      {isLoading ? (
        <EmptyState><Spin /></EmptyState>
      ) : visibleUsers.length === 0 ? (
        <EmptyState>Пользователи не найдены</EmptyState>
      ) : (
        <>
          <ItemList>
            {visibleUsers.map((user) => {
              const isSuper = (user.roles || []).includes(ROLES.SUPERADMIN);
              const primaryRole = getPrimaryRole(user.roles);
              const avatarUrl = resolveUserAvatar(user.avatar);
              return (
                <ItemCard key={user.id}>
                  <ItemMain>
                    <UserAvatarThumb $bg={user.color}>
                      {avatarUrl ? (
                        <img src={avatarUrl} alt={user.name || 'Аватар'} />
                      ) : (
                        (user.name || 'U').substring(0, 2).toUpperCase()
                      )}
                    </UserAvatarThumb>
                    <ItemMeta>
                      <ItemTitle>
                        {user.name || 'Без имени'}{' '}
                        {user.telegramUsername && (
                          <span style={{ fontWeight: 500, color: customTheme.color.primary, fontSize: '1.25rem' }}>
                            @{user.telegramUsername}
                          </span>
                        )}{' '}
                        <span style={{ fontWeight: 400, color: customTheme.color.grey, fontSize: '1.25rem' }}>
                          #{user.chatId}
                        </span>
                      </ItemTitle>
                      <ItemSub>
                        {user.banned ? (
                          <StatusBadge $tone="danger">Заблокирован</StatusBadge>
                        ) : (
                          <StatusBadge $tone="success">Активен</StatusBadge>
                        )}
                        <StatusBadge $tone={primaryRole === ROLES.USER ? 'neutral' : 'info'}>
                          {ROLE_LABELS[primaryRole] || primaryRole}
                        </StatusBadge>
                        {user.adminNote && <StatusBadge $tone="warning">{user.adminNote}</StatusBadge>}
                        <span><CarOutlined /> Авто: {user.carsCount ?? 0}</span>
                        {user.companies?.length > 0 && <span>Компаний: {user.companies.length}</span>}
                        {user.email && <span>{user.email}</span>}
                        {user.createdAt && <span>с {dayjs(user.createdAt).format('DD.MM.YYYY')}</span>}
                      </ItemSub>
                    </ItemMeta>
                  </ItemMain>

                  <ItemActions>
                    <ActionButton type="button" $size="sm" onClick={() => openEdit(user)}>
                      <EditOutlined /> Профиль
                    </ActionButton>
                    {!isSuper && (
                      <Popconfirm
                        title={user.banned ? 'Разблокировать пользователя?' : 'Заблокировать пользователя?'}
                        okText="Да"
                        cancelText="Отмена"
                        onConfirm={() => toggleBanMutation.mutate(user)}
                      >
                        <ActionButton
                          type="button"
                          $size="sm"
                          $variant={user.banned ? 'success' : 'danger'}
                        >
                          <StopOutlined /> {user.banned ? 'Разбан' : 'Бан'}
                        </ActionButton>
                      </Popconfirm>
                    )}
                  </ItemActions>
                </ItemCard>
              );
            })}
          </ItemList>

          {totalPages > 1 && (
            <PaginationRow>
              <ActionButton type="button" $size="sm" disabled={safePage <= 1} onClick={() => setPage((p) => p - 1)}>
                Назад
              </ActionButton>
              <span style={{ fontSize: '1.3rem' }}>
                Стр. {safePage} из {totalPages}
              </span>
              <ActionButton
                type="button"
                $size="sm"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Вперёд
              </ActionButton>
            </PaginationRow>
          )}
        </>
      )}

      {/* Drawer редактирования пользователя, его роли и списка авто */}
      <Drawer
        title={editingUser ? `${editingUser.name || 'Пользователь'} (#${editingUser.chatId})` : 'Пользователь'}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={680}
        footer={
          <DrawerFooterBar>
            <ActionButton type="button" $size="sm" onClick={() => setDrawerOpen(false)}>
              Отмена
            </ActionButton>
            <ActionButton
              type="button"
              $size="sm"
              $variant="primary"
              disabled={updateMutation.isPending}
              onClick={() => updateMutation.mutate()}
            >
              Сохранить
            </ActionButton>
          </DrawerFooterBar>
        }
      >
        {editingUser && (
          <FormGrid>
            <FormGrid $cols={2}>
              <FormField>
                <FieldLabel>Имя</FieldLabel>
                <TextInput value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
              </FormField>
              <FormField>
                <FieldLabel>Email</FieldLabel>
                <TextInput value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
              </FormField>
            </FormGrid>

            <FormGrid $cols={2}>
              <FormField>
                <FieldLabel>Telegram (@username)</FieldLabel>
                <TextInput
                  value={form.telegramUsername}
                  placeholder="username без @"
                  onChange={(e) => setForm((f) => ({ ...f, telegramUsername: e.target.value }))}
                />
              </FormField>
              <FormField>
                <FieldLabel>Instagram</FieldLabel>
                <TextInput
                  value={form.instagram}
                  onChange={(e) => setForm((f) => ({ ...f, instagram: e.target.value }))}
                />
              </FormField>
            </FormGrid>

            <FormGrid $cols={2}>
              <FormField>
                <FieldLabel>Заметка админа (видна только админам)</FieldLabel>
                <TextInput
                  value={form.adminNote}
                  placeholder="Например: Владелец CarMaster 21"
                  onChange={(e) => setForm((f) => ({ ...f, adminNote: e.target.value }))}
                />
              </FormField>
              <FormField>
                <FieldLabel>Цвет профиля</FieldLabel>
                <TextInput value={form.color} onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))} />
              </FormField>
            </FormGrid>

            {canManageRoles && (
              <FormField>
                <FieldLabel>
                  <SafetyCertificateOutlined /> Роль и уровень доступа
                </FieldLabel>
                <SelectInput
                  value={form.role}
                  onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                >
                  {ROLE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </SelectInput>
                <FieldHint>
                  Контент-менеджер: блог, слайдер, товары, встреча, медиатека. Администратор: полный доступ кроме назначения ролей.
                </FieldHint>
              </FormField>
            )}

            {!(editingUser.roles || []).includes(ROLES.SUPERADMIN) && (
              <>
                <CheckboxRow>
                  <input
                    type="checkbox"
                    checked={form.banned}
                    onChange={(e) => setForm((f) => ({ ...f, banned: e.target.checked }))}
                  />
                  <span>Заблокировать пользователя</span>
                </CheckboxRow>

                {form.banned && (
                  <FormField>
                    <FieldLabel>Причина блокировки</FieldLabel>
                    <TextArea
                      value={form.banReason}
                      onChange={(e) => setForm((f) => ({ ...f, banReason: e.target.value }))}
                      style={{ minHeight: '7rem' }}
                    />
                  </FormField>
                )}
              </>
            )}

            <CarsSection>
              <FieldLabel>
                <CarOutlined /> Автомобили пользователя ({editingUser.cars?.length || 0})
              </FieldLabel>
              {editingUser.cars?.length ? (
                editingUser.cars.map((car) => {
                  const firstImg = car.images?.[0]?.source;
                  const href = buildCarDetailHref(car);
                  return (
                    <CarRow key={car.id}>
                      <CarLeft>
                        {firstImg ? (
                          <CarThumb
                            src={`${PUBLIC_API_URL}/image/${firstImg}`}
                            style={{ objectPosition: getImageObjectPosition(car.images?.[0]) }}
                            alt={`${car.brand} ${car.model}`}
                          />
                        ) : null}
                        <CarInfo>
                          <Link href={href} target="_blank">
                            {car.brand} {car.model} {car.year ? `(${car.year})` : ''} <LinkOutlined />
                          </Link>
                          <span>
                            Госномер: {car.number || '—'} · Фото: {car.images?.length || 0} · ID #{car.id}
                          </span>
                        </CarInfo>
                      </CarLeft>
                      <CarActions>
                        <ActionButton type="button" $size="sm" onClick={() => openEditCar(car)}>
                          <EditOutlined /> Изменить
                        </ActionButton>
                        <Popconfirm
                          title="Удалить автомобиль?"
                          okText="Удалить"
                          cancelText="Отмена"
                          onConfirm={() => deleteCarMutation.mutate({ chatId: editingUser.chatId, carId: car.id })}
                        >
                          <ActionButton type="button" $size="sm" $variant="danger" aria-label="Удалить авто">
                            <DeleteOutlined />
                          </ActionButton>
                        </Popconfirm>
                      </CarActions>
                    </CarRow>
                  );
                })
              ) : (
                <span style={{ fontSize: '1.3rem', color: customTheme.color.grey }}>Автомобили не добавлены</span>
              )}
            </CarsSection>

            <CarsSection>
              <FieldLabel>
                <ShopOutlined /> Компании пользователя ({editingUser.companies?.length || 0})
              </FieldLabel>
              {editingUser.companies?.length > 0 ? (
                editingUser.companies.map((companyId) => {
                  const partner = partnersById.get(Number(companyId));
                  const logoUrl = partner?.logo ? resolveMediaUrl(partner.logo) : null;
                  return (
                    <CarRow key={companyId}>
                      <CarLeft>
                        {logoUrl ? (
                          <CarThumb src={logoUrl} alt={partner?.title || 'Компания'} style={{ objectFit: 'contain', background: '#fff', padding: '0.2rem' }} />
                        ) : null}
                        <CarInfo>
                          <Link href={partner?.slug ? `/partner/${partner.slug}` : '/partners'} target="_blank">
                            {partner?.title || `Компания #${companyId}`} <LinkOutlined />
                          </Link>
                          <span>ID #{companyId}{partner?.address ? ` · ${partner.address}` : ''}</span>
                        </CarInfo>
                      </CarLeft>
                      <CarActions>
                        <Popconfirm
                          title="Отвязать компанию от пользователя?"
                          okText="Отвязать"
                          cancelText="Отмена"
                          onConfirm={() =>
                            detachCompanyMutation.mutate({ chatId: editingUser.chatId, companyId })
                          }
                        >
                          <ActionButton type="button" $size="sm" $variant="danger">
                            Отвязать
                          </ActionButton>
                        </Popconfirm>
                      </CarActions>
                    </CarRow>
                  );
                })
              ) : (
                <span style={{ fontSize: '1.3rem', color: customTheme.color.grey }}>Компании не привязаны</span>
              )}

              <BindCompanyRow>
                <SelectInput
                  value={selectedCompanyId}
                  onChange={(e) => setSelectedCompanyId(e.target.value)}
                >
                  <option value="">— Выберите компанию для привязки —</option>
                  {allPartners
                    .filter((p) => !(editingUser.companies || []).map(Number).includes(Number(p.id)))
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} (#{p.id})
                      </option>
                    ))}
                </SelectInput>
                <ActionButton
                  type="button"
                  $size="sm"
                  $variant="primary"
                  disabled={!selectedCompanyId || attachCompanyMutation.isPending}
                  onClick={() =>
                    attachCompanyMutation.mutate({
                      chatId: editingUser.chatId,
                      companyId: selectedCompanyId,
                    })
                  }
                >
                  <LinkOutlined /> Привязать
                </ActionButton>
              </BindCompanyRow>
            </CarsSection>
          </FormGrid>
        )}
      </Drawer>

      {/* Модалка редактирования данных и фото автомобиля */}
      <Modal
        title={editingCar ? `Автомобиль: ${editingCar.brand} ${editingCar.model} (#${editingCar.id})` : 'Автомобиль'}
        open={carModalOpen}
        onCancel={() => setCarModalOpen(false)}
        width={680}
        footer={
          <DrawerFooterBar>
            <ActionButton type="button" $size="sm" onClick={() => setCarModalOpen(false)}>
              Отмена
            </ActionButton>
            <ActionButton
              type="button"
              $size="sm"
              $variant="primary"
              disabled={updateCarMutation.isPending}
              onClick={() => updateCarMutation.mutate()}
            >
              Сохранить авто
            </ActionButton>
          </DrawerFooterBar>
        }
      >
        {editingCar && (
          <FormGrid>
            <FormGrid $cols={2}>
              <FormField>
                <FieldLabel>Марка *</FieldLabel>
                <TextInput
                  value={carForm.brand}
                  onChange={(e) => setCarForm((c) => ({ ...c, brand: e.target.value }))}
                />
              </FormField>
              <FormField>
                <FieldLabel>Модель *</FieldLabel>
                <TextInput
                  value={carForm.model}
                  onChange={(e) => setCarForm((c) => ({ ...c, model: e.target.value }))}
                />
              </FormField>
            </FormGrid>

            <FormGrid $cols={2}>
              <FormField>
                <FieldLabel>Год выпуска</FieldLabel>
                <TextInput
                  value={carForm.year}
                  onChange={(e) => setCarForm((c) => ({ ...c, year: e.target.value }))}
                />
              </FormField>
              <FormField>
                <FieldLabel>Госномер</FieldLabel>
                <TextInput
                  value={carForm.number}
                  onChange={(e) => setCarForm((c) => ({ ...c, number: normalizeCarNumber(e.target.value) }))}
                />
              </FormField>
            </FormGrid>

            <FormField>
              <FieldLabel>Drive2 (ссылка)</FieldLabel>
              <TextInput
                value={carForm.drive2}
                onChange={(e) => setCarForm((c) => ({ ...c, drive2: e.target.value }))}
                placeholder="https://www.drive2.ru/..."
              />
            </FormField>

            <FormField>
              <FieldLabel>Примечание</FieldLabel>
              <TextArea
                value={carForm.note}
                onChange={(e) => setCarForm((c) => ({ ...c, note: e.target.value }))}
                style={{ minHeight: '7rem' }}
              />
            </FormField>

            <FormField>
              <FieldLabel>Фотографии автомобиля ({editingCar.images?.length || 0})</FieldLabel>
              {editingCar.images?.length > 0 && (
                <CarPhotosGrid>
                  {editingCar.images.map((img, idx) => {
                    const hasExplicitMain = editingCar.images.some((i) => i.isMain);
                    const isMain = hasExplicitMain ? Boolean(img.isMain) : idx === 0;
                    return (
                      <CarPhotoCard
                        key={img.id}
                        style={isMain ? { borderColor: '#004c9d', borderWidth: '2px' } : undefined}
                      >
                        <img
                          src={`${PUBLIC_API_URL}/image/${img.source}`}
                          style={{ objectPosition: getImageObjectPosition(img) }}
                          alt={`${editingCar.brand} ${editingCar.model}`}
                        />
                        {isMain ? (
                          <PhotoMainBadge>
                            <StarFilled /> Главное
                          </PhotoMainBadge>
                        ) : (
                          <PhotoMainBtn
                            type="button"
                            title="Сделать главным фото"
                            aria-label="Сделать главным фото"
                            onClick={async () => {
                              try {
                                await UploadService.setMainCarImage(editingCar.id, {
                                  imageId: img.id,
                                  source: img.source,
                                });
                                setEditingCar((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        images: [...(prev.images || [])]
                                          .map((item) => ({ ...item, isMain: item.id === img.id }))
                                          .sort((a, b) => (b.isMain ? 1 : 0) - (a.isMain ? 1 : 0)),
                                      }
                                    : prev,
                                );
                                queryClient.invalidateQueries({ queryKey: ['admin-users-manage'] });
                                toast.success('Главное фото обновлено');
                              } catch (err) {
                                toast.error(err?.response?.data?.message || 'Не удалось обновить главное фото');
                              }
                            }}
                          >
                            <StarOutlined />
                          </PhotoMainBtn>
                        )}
                        <PhotoFocalBtn
                          type="button"
                          title="Настроить кадр фото"
                          aria-label="Настроить кадр фото"
                          onClick={() => setFocalEditingImg(img)}
                        >
                          <AimOutlined />
                        </PhotoFocalBtn>
                        <Popconfirm
                          title="Удалить это фото?"
                          okText="Удалить"
                          cancelText="Отмена"
                          onConfirm={() => deleteCarImageMutation.mutate(img.id)}
                        >
                          <PhotoDeleteBtn type="button" aria-label="Удалить фото">
                            <DeleteOutlined />
                          </PhotoDeleteBtn>
                        </Popconfirm>
                      </CarPhotoCard>
                    );
                  })}
                </CarPhotosGrid>
              )}

              <UploadCarPhotoLabel>
                <UploadOutlined />
                <span>{uploadingPhotos ? 'Загрузка...' : 'Добавить фото авто'}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleUploadCarPhotos}
                  disabled={uploadingPhotos}
                />
              </UploadCarPhotoLabel>
            </FormField>
          </FormGrid>
        )}
      </Modal>

      <CarImageFocalModal
        open={Boolean(focalEditingImg && editingCar)}
        imageUrl={focalEditingImg ? `${PUBLIC_API_URL}/image/${focalEditingImg.source}` : ''}
        initialFocalX={focalEditingImg?.focalX ?? 50}
        initialFocalY={focalEditingImg?.focalY ?? 50}
        saving={savingFocal}
        onCancel={() => setFocalEditingImg(null)}
        onSave={async ({ focalX, focalY }) => {
          if (!editingCar || !focalEditingImg || savingFocal) return;
          setSavingFocal(true);
          try {
            await UploadService.setCarImageFocal(editingCar.id, {
              imageId: focalEditingImg.id,
              source: focalEditingImg.source,
              focalX,
              focalY,
            });
            setEditingCar((prev) =>
              prev
                ? {
                    ...prev,
                    images: (prev.images || []).map((item) =>
                      item.id === focalEditingImg.id ? { ...item, focalX, focalY } : item
                    ),
                  }
                : prev
            );
            queryClient.invalidateQueries({ queryKey: ['admin-users-manage'] });
            queryClient.invalidateQueries({ queryKey: ['user-cars'] });
            queryClient.invalidateQueries({ queryKey: ['other-cars'] });
            toast.success('Кадр фото обновлён');
            setFocalEditingImg(null);
          } catch (err) {
            toast.error(err?.response?.data?.message || 'Не удалось обновить кадр фото');
          } finally {
            setSavingFocal(false);
          }
        }}
      />
    </div>
  );
}
