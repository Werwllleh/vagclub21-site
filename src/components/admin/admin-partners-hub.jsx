'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import styled from 'styled-components';
import { Drawer, Modal, Popconfirm, Spin } from 'antd';
import {
  BarChartOutlined,
  BellOutlined,
  CarOutlined,
  CheckCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  LinkOutlined,
  PlusOutlined,
  ShopOutlined,
  TagOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import AdminCmsService from '@/services/admin-cms.service';
import AdminService from '@/services/admin.service';
import PartnerStatsService, { PARTNER_STATS_PERIODS } from '@/services/partner-stats.service';
import PartnerStatsModal from '@/components/partners/partner-stats-modal';
import AdminPartners from './admin-partners';
import AdminAttachRequests from './admin-attach-requests';
import MediaPicker, { resolveMediaUrl } from './media-picker';
import RichTextEditor from './rich-text-editor';
import {
  ensureLexical,
  extractPlainDescription,
  parseRichDescription,
  serializeRichDescription,
} from '@/lib/lexical-converter';
import {
  ActionButton,
  CheckboxRow,
  DrawerFooterBar,
  EmptyState,
  FieldLabel,
  FilterPill,
  FilterRow,
  FormField,
  FormGrid,
  HeaderActions,
  ItemActions,
  ItemCard,
  ItemList,
  ItemMain,
  ItemMeta,
  ItemSub,
  ItemThumb,
  ItemThumbPlaceholder,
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

const DISCOUNTS = ['', '5', '10', '15', '20', '25', '30', '35', '40', '45', '50', '60', '70', '80', '90', '100'];

const PUBLIC_SERVER_API = `${process.env.NEXT_PUBLIC_URL_SERVER || ''}/api`;
const CYR_TO_LAT = { А: 'A', В: 'B', Е: 'E', К: 'K', М: 'M', Н: 'H', О: 'O', Р: 'P', С: 'C', Т: 'T', У: 'Y', Х: 'X' };

function normalizeSearch(str) {
  return String(str || '')
    .toUpperCase()
    .replace(/[АВЕКМНОРСТУХ]/g, (ch) => CYR_TO_LAT[ch] || ch);
}

function resolveAvatarUrl(avatar) {
  if (!avatar) return null;
  if (/^https?:\/\//i.test(avatar)) return avatar;
  return `${PUBLIC_SERVER_API}/image/${avatar}`;
}

const BindList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  max-height: 52dvh;
  overflow-y: auto;
  margin-top: 1.2rem;
`;

const PartnerActionsRow = styled(ItemActions)`
  flex-wrap: nowrap;
  gap: 0.6rem;
  width: 100%;
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  @media (min-width: 768px) {
    width: auto;
    overflow-x: visible;
    gap: 0.8rem;
  }

  @media (max-width: 640px) {
    && > ${ActionButton} {
      padding: 0 0.85rem;
      font-size: 1.2rem;
      gap: 0.4rem;
      height: 3.4rem;
      min-width: 0;
      flex-shrink: 0;
    }

    && > ${ActionButton}:last-child {
      margin-left: auto;
      width: 3.4rem;
      padding: 0;
    }
  }

  @media (max-width: 440px) {
    && > ${ActionButton}:not(:last-child) .anticon {
      display: none;
    }
  }
`;

const BindUserRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.2rem;
  padding: 1rem 1.2rem;
  border-radius: 1rem;
  border: 1px solid #e2e8f0;
  background: #f8fafc;

  @media (max-width: 600px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const BindUserLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  min-width: 0;
`;

const BindAvatar = styled.div`
  width: 4rem;
  height: 4rem;
  border-radius: 50%;
  flex-shrink: 0;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ $bg }) => $bg || '#004c9d'};
  color: #ffffff;
  font-size: 1.35rem;
  font-weight: 700;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const BindUserInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  min-width: 0;

  strong {
    font-size: 1.4rem;
    color: #0f172a;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  span {
    font-size: 1.2rem;
    color: #475569;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.6rem;
  }
`;

const BindCarMini = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.2rem 0.6rem;
  border-radius: 0.5rem;
  background: #ffffff;
  border: 1px solid #dce5f2;
  font-size: 1.15rem;
  color: #182232;

  img {
    width: 2.6rem;
    height: 2rem;
    border-radius: 0.3rem;
    object-fit: cover;
  }
`;

const EMPTY_PARTNER = {
  id: null,
  title: '',
  slug: '',
  description: '',
  address: '',
  categories: [],
  discount: '',
  sort: 100,
  active: false,
  on_check: false,
  blacklist: false,
  verified: false,
  logo: null,
  gallery: [],
  lat: '',
  lng: '',
  telegram: '',
  vk: '',
  instagram: '',
  max: '',
  avito: '',
  site: '',
  yandexMaps: '',
  phones: '',
  emails: '',
  seoTitle: '',
  seoDescription: '',
};

export default function AdminPartnersHub() {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const urlTab = searchParams.get('tab');
  const urlStatus = searchParams.get('status');

  const [tab, setTab] = useState(() =>
    urlTab && ['companies', 'categories', 'bindings', 'requests'].includes(urlTab) ? urlTab : 'companies'
  );
  const [statusFilter, setStatusFilter] = useState(() =>
    urlStatus && ['all', 'on_check', 'active', 'blacklist'].includes(urlStatus) ? urlStatus : 'all'
  );

  useEffect(() => {
    if (urlTab && ['companies', 'categories', 'bindings', 'requests'].includes(urlTab)) {
      setTab(urlTab);
    }
    if (urlStatus && ['all', 'on_check', 'active', 'blacklist'].includes(urlStatus)) {
      setTab('companies');
      setStatusFilter(urlStatus);
      setPage(1);
    }
  }, [urlTab, urlStatus]);

  const { data: statsData } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => AdminService.getStats(),
    staleTime: 60_000,
  });
  const pendingRequestsCount = statsData?.data?.pendingAttachRequests || 0;
  const onCheckCount = statsData?.data?.cms?.partner?.on_check || 0;
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_PARTNER);

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [catForm, setCatForm] = useState({ id: null, title: '', slug: '' });

  const [bindModalOpen, setBindModalOpen] = useState(false);
  const [bindingPartner, setBindingPartner] = useState(null);
  const [bindSearch, setBindSearch] = useState('');

  const [statsPeriod, setStatsPeriod] = useState('30');
  const [statsPartner, setStatsPartner] = useState(null);

  const { data: partnerStatsData } = useQuery({
    queryKey: ['admin-partners-stats', statsPeriod],
    queryFn: () => PartnerStatsService.getAdminPartnersStats(statsPeriod),
    staleTime: 30_000,
    enabled: tab === 'companies',
  });
  const statsBySlug = partnerStatsData?.stats || {};

  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ['admin-users-for-partner-bind'],
    queryFn: () => AdminService.getUsers(),
    staleTime: 30_000,
  });

  const allUsers = usersData?.data?.users || [];

  const ownersByCompanyId = useMemo(() => {
    const map = new Map();
    for (const u of allUsers) {
      for (const cid of u.companies || []) {
        const key = Number(cid);
        if (!map.has(key)) map.set(key, []);
        map.get(key).push(u);
      }
    }
    return map;
  }, [allUsers]);

  const filteredBindUsers = useMemo(() => {
    const q = bindSearch.trim();
    if (!q) return allUsers.slice(0, 30);
    const normQ = normalizeSearch(q.replace(/^@+/, ''));
    return allUsers
      .filter((u) => {
        const haystack = [
          u.name,
          u.email,
          u.instagram,
          u.telegramUsername,
          u.adminNote,
          String(u.chatId || ''),
          ...(u.cars || []).flatMap((c) => [c.brand, c.model, c.number]),
        ]
          .filter(Boolean)
          .join(' ');
        return normalizeSearch(haystack).includes(normQ);
      })
      .slice(0, 40);
  }, [allUsers, bindSearch]);

  const attachPartnerMutation = useMutation({
    mutationFn: ({ chatId, companyId }) => AdminService.attachCompany(chatId, Number(companyId)),
    onSuccess: () => {
      toast.success('Компания привязана к пользователю');
      setBindModalOpen(false);
      setBindingPartner(null);
      setBindSearch('');
      queryClient.invalidateQueries({ queryKey: ['admin-users-for-partner-bind'] });
      queryClient.invalidateQueries({ queryKey: ['admin-users-manage'] });
    },
    onError: (err) => toast.error(err?.response?.data?.error || 'Не удалось привязать компанию'),
  });

  const detachPartnerMutation = useMutation({
    mutationFn: ({ chatId, companyId }) => AdminService.detachCompany(chatId, Number(companyId)),
    onSuccess: () => {
      toast.success('Компания отвязана');
      queryClient.invalidateQueries({ queryKey: ['admin-users-for-partner-bind'] });
      queryClient.invalidateQueries({ queryKey: ['admin-users-manage'] });
    },
    onError: (err) => toast.error(err?.response?.data?.error || 'Не удалось отвязать компанию'),
  });

  const openBindModal = (partner) => {
    setBindingPartner(partner);
    setBindSearch('');
    setBindModalOpen(true);
  };

  const { data: categoriesData, isLoading: catsLoading } = useQuery({
    queryKey: ['admin-cms-partner-categories'],
    queryFn: () => AdminCmsService.list('partner_category', { limit: 100, sort: 'title' }),
  });

  const categories = categoriesData?.docs || [];

  const { data: partnersData, isLoading: partnersLoading } = useQuery({
    queryKey: ['admin-cms-partners', statusFilter, search, page],
    queryFn: () => {
      const params = {
        page,
        limit: 15,
        depth: 1,
        sort: 'sort',
        search: search.trim() || undefined,
      };
      if (statusFilter === 'on_check') params.on_check = 'true';
      if (statusFilter === 'active') params.active = 'true';
      if (statusFilter === 'blacklist') params.blacklist = 'true';
      return AdminCmsService.list('partner', params);
    },
    enabled: tab === 'companies',
  });

  const partners = partnersData?.docs || [];

  const openEditPartner = (doc) => {
    setForm({
      id: doc.id,
      title: doc.title || '',
      slug: doc.slug || '',
      description: ensureLexical(parseRichDescription(doc.description) || doc.description || ''),
      address: doc.address || '',
      categories: (doc.categories || []).map((c) => (typeof c === 'object' ? c.id : c)),
      discount: doc.discount ? String(doc.discount) : '',
      sort: doc.sort ?? 100,
      active: Boolean(doc.active),
      on_check: Boolean(doc.on_check),
      blacklist: Boolean(doc.blacklist),
      verified: Boolean(doc.verified),
      logo: doc.logo || null,
      gallery: Array.isArray(doc.gallery) ? doc.gallery : [],
      lat: doc.coordinates?.lat ?? '',
      lng: doc.coordinates?.lng ?? '',
      telegram: doc.contacts?.telegram || '',
      vk: doc.contacts?.vk || '',
      instagram: doc.contacts?.instagram || '',
      max: doc.contacts?.max || '',
      avito: doc.contacts?.avito || '',
      site: doc.contacts?.site || '',
      yandexMaps: doc.contacts?.yandexMaps || '',
      phones: (doc.contacts?.phones || []).map((p) => p.phone).join(', '),
      emails: (doc.contacts?.emails || []).map((e) => e.email).join(', '),
      seoTitle: doc.seo?.title || '',
      seoDescription: doc.seo?.description || '',
    });
    setDrawerOpen(true);
  };

  const toggleCategoryId = (id) => {
    setForm((prev) => {
      const exists = prev.categories.includes(id);
      return {
        ...prev,
        categories: exists ? prev.categories.filter((c) => c !== id) : [...prev.categories, id],
      };
    });
  };

  const savePartnerMutation = useMutation({
    mutationFn: async () => {
      if (!form.title.trim()) throw new Error('Укажите название компании');
      if (!extractPlainDescription(form.description)) throw new Error('Укажите описание компании');
      if (!form.categories.length) throw new Error('Выберите хотя бы одну категорию');

      const phonesArr = form.phones
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((phone) => ({ phone }));

      const emailsArr = form.emails
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((email) => ({ email }));

      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim() || undefined,
        description: serializeRichDescription(ensureLexical(form.description)),
        address: form.address.trim(),
        categories: form.categories,
        discount: form.discount || undefined,
        sort: Number(form.sort) || 100,
        active: Boolean(form.active),
        on_check: Boolean(form.on_check),
        blacklist: Boolean(form.blacklist),
        verified: Boolean(form.verified),
        logo: form.logo ? (typeof form.logo === 'object' ? form.logo.id : form.logo) : null,
        gallery: (form.gallery || []).map((g) => (typeof g === 'object' ? g.id : g)),
        coordinates: {
          lat: form.lat !== '' ? Number(form.lat) : null,
          lng: form.lng !== '' ? Number(form.lng) : null,
        },
        contacts: {
          telegram: form.telegram.trim(),
          vk: form.vk.trim(),
          instagram: form.instagram.trim(),
          max: form.max.trim(),
          avito: form.avito.trim(),
          site: form.site.trim(),
          yandexMaps: form.yandexMaps.trim(),
          phones: phonesArr,
          emails: emailsArr,
        },
        seo: {
          title: form.seoTitle.trim(),
          description: form.seoDescription.trim(),
        },
      };

      return form.id
        ? AdminCmsService.update('partner', form.id, payload)
        : AdminCmsService.create('partner', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cms-partners'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      toast.success('Партнёр сохранён');
      setDrawerOpen(false);
    },
    onError: (err) => toast.error(err?.response?.data?.message || err?.message || 'Ошибка сохранения'),
  });

  const approvePartnerMutation = useMutation({
    mutationFn: (id) =>
      AdminCmsService.update('partner', id, { on_check: false, active: true, blacklist: false }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cms-partners'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      toast.success('Компания одобрена и опубликована');
    },
    onError: () => toast.error('Ошибка публикации'),
  });

  const deletePartnerMutation = useMutation({
    mutationFn: (id) => AdminCmsService.remove('partner', id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cms-partners'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      toast.success('Компания удалена');
    },
    onError: () => toast.error('Ошибка удаления'),
  });

  const saveCatMutation = useMutation({
    mutationFn: async () => {
      if (!catForm.title.trim()) throw new Error('Укажите название категории');
      const payload = {
        title: catForm.title.trim(),
        slug: catForm.slug.trim() || undefined,
      };
      return catForm.id
        ? AdminCmsService.update('partner_category', catForm.id, payload)
        : AdminCmsService.create('partner_category', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cms-partner-categories'] });
      toast.success('Категория сохранена');
      setCatModalOpen(false);
    },
    onError: (err) => toast.error(err?.response?.data?.message || err?.message || 'Ошибка сохранения'),
  });

  const deleteCatMutation = useMutation({
    mutationFn: (id) => AdminCmsService.remove('partner_category', id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cms-partner-categories'] });
      toast.success('Категория удалена');
    },
    onError: () => toast.error('Не удалось удалить категорию'),
  });

  return (
    <div>
      <PageHeader>
        <PageTitleGroup>
          <PageTitle>Партнёры</PageTitle>
          <PageSubtitle>Модерация и редактирование компаний CMS, категории и привязка к пользователям</PageSubtitle>
        </PageTitleGroup>
        <HeaderActions>
          {tab === 'companies' && (
            <ActionButton
              type="button"
              $variant="primary"
              onClick={() => {
                setForm(EMPTY_PARTNER);
                setDrawerOpen(true);
              }}
            >
              <PlusOutlined /> Добавить компанию
            </ActionButton>
          )}
          {tab === 'categories' && (
            <ActionButton
              type="button"
              $variant="primary"
              onClick={() => {
                setCatForm({ id: null, title: '', slug: '' });
                setCatModalOpen(true);
              }}
            >
              <PlusOutlined /> Новая категория
            </ActionButton>
          )}
        </HeaderActions>
      </PageHeader>

      <FilterRow style={{ marginBottom: '2rem' }}>
        <FilterPill type="button" $active={tab === 'companies'} onClick={() => setTab('companies')}>
          <ShopOutlined /> Компании CMS{onCheckCount > 0 ? ` (${onCheckCount} на проверке)` : ''}
        </FilterPill>
        <FilterPill type="button" $active={tab === 'requests'} onClick={() => setTab('requests')}>
          <BellOutlined /> Заявки на привязку{pendingRequestsCount > 0 ? ` (${pendingRequestsCount})` : ''}
        </FilterPill>
        <FilterPill type="button" $active={tab === 'categories'} onClick={() => setTab('categories')}>
          <TagOutlined /> Категории ({categories.length})
        </FilterPill>
        <FilterPill type="button" $active={tab === 'bindings'} onClick={() => setTab('bindings')}>
          <LinkOutlined /> Привязка к пользователям
        </FilterPill>
      </FilterRow>

      {tab === 'requests' && <AdminAttachRequests />}

      {tab === 'bindings' && <AdminPartners />}

      {tab === 'companies' && (
        <>
          <Toolbar>
            <FilterRow>
              <FilterPill type="button" $active={statusFilter === 'all'} onClick={() => { setStatusFilter('all'); setPage(1); }}>
                Все
              </FilterPill>
              <FilterPill type="button" $active={statusFilter === 'on_check'} onClick={() => { setStatusFilter('on_check'); setPage(1); }}>
                На проверке
              </FilterPill>
              <FilterPill type="button" $active={statusFilter === 'active'} onClick={() => { setStatusFilter('active'); setPage(1); }}>
                Опубликованные
              </FilterPill>
              <FilterPill type="button" $active={statusFilter === 'blacklist'} onClick={() => { setStatusFilter('blacklist'); setPage(1); }}>
                ЧС
              </FilterPill>
            </FilterRow>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <SelectInput
                value={statsPeriod}
                onChange={(e) => setStatsPeriod(e.target.value)}
                aria-label="Период статистики партнёров"
                style={{ width: 'auto', minWidth: '14rem' }}
              >
                {PARTNER_STATS_PERIODS.map((p) => (
                  <option key={p.key} value={p.key}>
                    Статистика: {p.label}
                  </option>
                ))}
              </SelectInput>
              <SearchInput
                placeholder="Поиск компании..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
          </Toolbar>

          {partnersLoading ? (
            <EmptyState><Spin /></EmptyState>
          ) : partners.length === 0 ? (
            <EmptyState>Компании не найдены</EmptyState>
          ) : (
            <>
              <ItemList>
                {partners.map((partner) => {
                  const thumb = resolveMediaUrl(partner.logo);
                  return (
                    <ItemCard key={partner.id}>
                      <ItemMain>
                        {thumb ? (
                          <ItemThumb src={thumb} alt={partner.title} />
                        ) : (
                          <ItemThumbPlaceholder><ShopOutlined /></ItemThumbPlaceholder>
                        )}
                        <ItemMeta>
                          <ItemTitle>{partner.title}</ItemTitle>
                          <ItemSub>
                            {partner.blacklist && <StatusBadge $tone="danger">В ЧС</StatusBadge>}
                            {partner.on_check && <StatusBadge $tone="warning">На проверке</StatusBadge>}
                            {partner.active && <StatusBadge $tone="success">Опубликована</StatusBadge>}
                            {!partner.active && !partner.on_check && !partner.blacklist && (
                              <StatusBadge $tone="neutral">Скрыта</StatusBadge>
                            )}
                            {partner.verified && <StatusBadge $tone="info">Проверена</StatusBadge>}
                            {partner.discount && <span>Скидка {partner.discount}%</span>}
                            {partner.slug && (() => {
                              const st = statsBySlug[partner.slug];
                              const views = st?.views ?? 0;
                              const clicks = st?.totalClicks ?? 0;
                              return (
                                <StatusBadge $tone={views > 0 || clicks > 0 ? 'info' : 'neutral'}>
                                  <EyeOutlined /> {views} · переходы: {clicks}
                                </StatusBadge>
                              );
                            })()}
                            {(() => {
                              const owners = ownersByCompanyId.get(Number(partner.id)) || [];
                              if (!owners.length) {
                                return <StatusBadge $tone="neutral">Не привязана</StatusBadge>;
                              }
                              return owners.map((owner) => (
                                <StatusBadge key={owner.chatId} $tone="info">
                                  <UserOutlined /> {owner.name || `#${owner.chatId}`}
                                  {owner.telegramUsername ? ` (@${owner.telegramUsername})` : ''}
                                </StatusBadge>
                              ));
                            })()}
                          </ItemSub>
                        </ItemMeta>
                      </ItemMain>
                      <PartnerActionsRow>
                        {partner.on_check && (
                          <ActionButton
                            type="button"
                            $size="sm"
                            $variant="success"
                            onClick={() => approvePartnerMutation.mutate(partner.id)}
                          >
                            <CheckCircleOutlined /> Одобрить
                          </ActionButton>
                        )}
                        {(() => {
                          const owners = ownersByCompanyId.get(Number(partner.id)) || [];
                          if (!owners.length) {
                            return (
                              <ActionButton
                                type="button"
                                $size="sm"
                                $variant="primary"
                                onClick={() => openBindModal(partner)}
                              >
                                <LinkOutlined /> Привязать
                              </ActionButton>
                            );
                          }
                          return (
                            <Popconfirm
                              title={`Отвязать «${partner.title}» от ${owners[0].name || '#' + owners[0].chatId}?`}
                              okText="Отвязать"
                              cancelText="Отмена"
                              onConfirm={() =>
                                detachPartnerMutation.mutate({
                                  chatId: owners[0].chatId,
                                  companyId: partner.id,
                                })
                              }
                            >
                              <ActionButton type="button" $size="sm">
                                Отвязать
                              </ActionButton>
                            </Popconfirm>
                          );
                        })()}
                        {partner.slug && (
                          <ActionButton
                            type="button"
                            $size="sm"
                            onClick={() => setStatsPartner(partner)}
                          >
                            <BarChartOutlined /> Статистика
                          </ActionButton>
                        )}
                        <ActionButton type="button" $size="sm" onClick={() => openEditPartner(partner)}>
                          <EditOutlined /> Изменить
                        </ActionButton>
                        <Popconfirm
                          title="Удалить компанию?"
                          okText="Удалить"
                          cancelText="Отмена"
                          onConfirm={() => deletePartnerMutation.mutate(partner.id)}
                        >
                          <ActionButton type="button" $size="sm" $variant="danger" aria-label="Удалить">
                            <DeleteOutlined />
                          </ActionButton>
                        </Popconfirm>
                      </PartnerActionsRow>
                    </ItemCard>
                  );
                })}
              </ItemList>

              {partnersData?.totalPages > 1 && (
                <PaginationRow>
                  <ActionButton type="button" $size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                    Назад
                  </ActionButton>
                  <span style={{ fontSize: '1.3rem' }}>
                    Стр. {page} из {partnersData.totalPages}
                  </span>
                  <ActionButton
                    type="button"
                    $size="sm"
                    disabled={!partnersData.hasNextPage}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Вперёд
                  </ActionButton>
                </PaginationRow>
              )}
            </>
          )}
        </>
      )}

      {tab === 'categories' && (
        catsLoading ? (
          <EmptyState><Spin /></EmptyState>
        ) : (
          <ItemList>
            {categories.map((cat) => (
              <ItemCard key={cat.id}>
                <ItemMain>
                  <ItemMeta>
                    <ItemTitle>{cat.title}</ItemTitle>
                    <ItemSub><span>slug: {cat.slug}</span></ItemSub>
                  </ItemMeta>
                </ItemMain>
                <ItemActions>
                  <ActionButton
                    type="button"
                    $size="sm"
                    onClick={() => {
                      setCatForm({ id: cat.id, title: cat.title || '', slug: cat.slug || '' });
                      setCatModalOpen(true);
                    }}
                  >
                    <EditOutlined /> Изменить
                  </ActionButton>
                  <Popconfirm
                    title="Удалить категорию?"
                    okText="Удалить"
                    cancelText="Отмена"
                    onConfirm={() => deleteCatMutation.mutate(cat.id)}
                  >
                    <ActionButton type="button" $size="sm" $variant="danger" aria-label="Удалить">
                      <DeleteOutlined />
                    </ActionButton>
                  </Popconfirm>
                </ItemActions>
              </ItemCard>
            ))}
          </ItemList>
        )
      )}

      {/* Редактор компании */}
      <Drawer
        title={form.id ? 'Редактировать компанию' : 'Новая компания'}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={760}
        footer={
          <DrawerFooterBar>
            <ActionButton type="button" $size="sm" onClick={() => setDrawerOpen(false)}>
              Отмена
            </ActionButton>
            <ActionButton
              type="button"
              $size="sm"
              $variant="primary"
              disabled={savePartnerMutation.isPending}
              onClick={() => savePartnerMutation.mutate()}
            >
              Сохранить
            </ActionButton>
          </DrawerFooterBar>
        }
      >
        <FormGrid>
          <FormGrid $cols={2}>
            <FormField>
              <FieldLabel>Название компании *</FieldLabel>
              <TextInput value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
            </FormField>
            <FormField>
              <FieldLabel>Slug</FieldLabel>
              <TextInput
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                placeholder="Автогенерация из названия"
              />
            </FormField>
          </FormGrid>

          <FormGrid $cols={2}>
            <CheckboxRow>
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    active: e.target.checked,
                    on_check: e.target.checked ? false : f.on_check,
                  }))
                }
              />
              <span>Опубликовать</span>
            </CheckboxRow>
            <CheckboxRow>
              <input
                type="checkbox"
                checked={form.on_check}
                onChange={(e) => setForm((f) => ({ ...f, on_check: e.target.checked }))}
              />
              <span>На проверке</span>
            </CheckboxRow>
            <CheckboxRow>
              <input
                type="checkbox"
                checked={form.verified}
                onChange={(e) => setForm((f) => ({ ...f, verified: e.target.checked }))}
              />
              <span>Проверенная компания</span>
            </CheckboxRow>
            <CheckboxRow>
              <input
                type="checkbox"
                checked={form.blacklist}
                onChange={(e) => setForm((f) => ({ ...f, blacklist: e.target.checked }))}
              />
              <span>В чёрном списке (ЧС)</span>
            </CheckboxRow>
          </FormGrid>

          <FormField>
            <FieldLabel>Категории *</FieldLabel>
            <FilterRow style={{ flexWrap: 'wrap', marginInline: 0, paddingInline: 0, overflowX: 'visible' }}>
              {categories.map((cat) => (
                <FilterPill
                  key={cat.id}
                  type="button"
                  $active={form.categories.includes(cat.id)}
                  onClick={() => toggleCategoryId(cat.id)}
                >
                  {cat.title}
                </FilterPill>
              ))}
            </FilterRow>
          </FormField>

          <FormGrid $cols={2}>
            <FormField>
              <FieldLabel>Скидка (%)</FieldLabel>
              <SelectInput value={form.discount} onChange={(e) => setForm((f) => ({ ...f, discount: e.target.value }))}>
                {DISCOUNTS.map((d) => (
                  <option key={d || 'none'} value={d}>{d ? `${d}%` : 'Не указана'}</option>
                ))}
              </SelectInput>
            </FormField>
            <FormField>
              <FieldLabel>Сортировка</FieldLabel>
              <TextInput
                type="number"
                value={form.sort}
                onChange={(e) => setForm((f) => ({ ...f, sort: e.target.value }))}
              />
            </FormField>
          </FormGrid>

          <FormField>
            <FieldLabel>Описание *</FieldLabel>
            <RichTextEditor
              value={form.description}
              onChange={(val) => setForm((f) => ({ ...f, description: val }))}
              minHeight="20rem"
              enableMedia={true}
              mediaCollection="media_partners"
              enableAi={true}
              aiContext="partner"
              placeholder="Расскажите о компании, услугах, преимуществах и условиях для участников клуба..."
            />
          </FormField>

          <FormField>
            <FieldLabel>Адрес</FieldLabel>
            <TextInput value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
          </FormField>

          <FormGrid $cols={2}>
            <FormField>
              <FieldLabel>Широта (lat)</FieldLabel>
              <TextInput type="number" step="any" value={form.lat} onChange={(e) => setForm((f) => ({ ...f, lat: e.target.value }))} />
            </FormField>
            <FormField>
              <FieldLabel>Долгота (lng)</FieldLabel>
              <TextInput type="number" step="any" value={form.lng} onChange={(e) => setForm((f) => ({ ...f, lng: e.target.value }))} />
            </FormField>
          </FormGrid>

          <FormField>
            <FieldLabel>Логотип</FieldLabel>
            <MediaPicker
              collection="media_partners"
              value={form.logo}
              onChange={(val) => setForm((f) => ({ ...f, logo: val }))}
              label="Выбрать логотип"
            />
          </FormField>

          <FormField>
            <FieldLabel>Галерея</FieldLabel>
            <MediaPicker
              collection="media_partners"
              multiple
              value={form.gallery}
              onChange={(val) => setForm((f) => ({ ...f, gallery: val }))}
              label="Выбрать фото работ"
            />
          </FormField>

          <FormGrid $cols={2}>
            <FormField>
              <FieldLabel>Telegram</FieldLabel>
              <TextInput value={form.telegram} onChange={(e) => setForm((f) => ({ ...f, telegram: e.target.value }))} />
            </FormField>
            <FormField>
              <FieldLabel>VK</FieldLabel>
              <TextInput value={form.vk} onChange={(e) => setForm((f) => ({ ...f, vk: e.target.value }))} />
            </FormField>
            <FormField>
              <FieldLabel>Instagram</FieldLabel>
              <TextInput value={form.instagram} onChange={(e) => setForm((f) => ({ ...f, instagram: e.target.value }))} />
            </FormField>
            <FormField>
              <FieldLabel>Сайт</FieldLabel>
              <TextInput value={form.site} onChange={(e) => setForm((f) => ({ ...f, site: e.target.value }))} />
            </FormField>
            <FormField>
              <FieldLabel>Телефоны (через запятую)</FieldLabel>
              <TextInput value={form.phones} onChange={(e) => setForm((f) => ({ ...f, phones: e.target.value }))} />
            </FormField>
            <FormField>
              <FieldLabel>Email (через запятую)</FieldLabel>
              <TextInput value={form.emails} onChange={(e) => setForm((f) => ({ ...f, emails: e.target.value }))} />
            </FormField>
            <FormField>
              <FieldLabel>Яндекс Карты</FieldLabel>
              <TextInput value={form.yandexMaps} onChange={(e) => setForm((f) => ({ ...f, yandexMaps: e.target.value }))} />
            </FormField>
            <FormField>
              <FieldLabel>Avito</FieldLabel>
              <TextInput value={form.avito} onChange={(e) => setForm((f) => ({ ...f, avito: e.target.value }))} />
            </FormField>
          </FormGrid>
        </FormGrid>
      </Drawer>

      {/* Модалка категории партнёра */}
      <Modal
        title={catForm.id ? 'Редактировать категорию' : 'Новая категория партнёров'}
        open={catModalOpen}
        onCancel={() => setCatModalOpen(false)}
        footer={
          <DrawerFooterBar>
            <ActionButton type="button" $size="sm" onClick={() => setCatModalOpen(false)}>
              Отмена
            </ActionButton>
            <ActionButton
              type="button"
              $size="sm"
              $variant="primary"
              disabled={saveCatMutation.isPending}
              onClick={() => saveCatMutation.mutate()}
            >
              Сохранить
            </ActionButton>
          </DrawerFooterBar>
        }
      >
        <FormGrid>
          <FormField>
            <FieldLabel>Название *</FieldLabel>
            <TextInput value={catForm.title} onChange={(e) => setCatForm((c) => ({ ...c, title: e.target.value }))} />
          </FormField>
          <FormField>
            <FieldLabel>Slug</FieldLabel>
            <TextInput
              value={catForm.slug}
              onChange={(e) => setCatForm((c) => ({ ...c, slug: e.target.value }))}
              placeholder="Автогенерация из названия"
            />
          </FormField>
        </FormGrid>
      </Modal>

      <Modal
        title={bindingPartner ? `Привязать «${bindingPartner.title}» к пользователю` : 'Привязать компанию'}
        open={bindModalOpen}
        onCancel={() => {
          setBindModalOpen(false);
          setBindingPartner(null);
        }}
        footer={false}
        width={680}
      >
        <SearchInput
          value={bindSearch}
          onChange={(e) => setBindSearch(e.target.value)}
          placeholder="Поиск по имени, @telegram, госномеру, авто, заметке или email..."
          style={{ width: '100%' }}
        />

        {usersLoading ? (
          <EmptyState><Spin /></EmptyState>
        ) : filteredBindUsers.length === 0 ? (
          <EmptyState>Пользователи не найдены</EmptyState>
        ) : (
          <BindList data-lenis-prevent>
            {filteredBindUsers.map((user) => {
              const avatarUrl = resolveAvatarUrl(user.avatar);
              const firstCar = user.cars?.[0];
              const firstCarImg = firstCar?.images?.[0]?.source;
              return (
                <BindUserRow key={user.id}>
                  <BindUserLeft>
                    <BindAvatar $bg={user.color}>
                      {avatarUrl ? (
                        <img src={avatarUrl} alt={user.name || 'Аватар'} />
                      ) : (
                        (user.name || 'U').substring(0, 2).toUpperCase()
                      )}
                    </BindAvatar>
                    <BindUserInfo>
                      <strong>
                        {user.name || 'Без имени'}
                        {user.telegramUsername && (
                          <span style={{ color: '#004c9d', fontWeight: 500 }}>@{user.telegramUsername}</span>
                        )}
                        {user.adminNote && <StatusBadge $tone="warning">{user.adminNote}</StatusBadge>}
                      </strong>
                      <span>
                        {firstCar && (
                          <BindCarMini>
                            {firstCarImg && <img src={`${PUBLIC_SERVER_API}/image/${firstCarImg}`} alt="" />}
                            <CarOutlined />
                            {firstCar.brand} {firstCar.model} {firstCar.number ? `· ${firstCar.number}` : ''}
                          </BindCarMini>
                        )}
                        {user.email && <span>{user.email}</span>}
                        <span>#{user.chatId}</span>
                      </span>
                    </BindUserInfo>
                  </BindUserLeft>
                  <ActionButton
                    type="button"
                    $size="sm"
                    $variant="primary"
                    disabled={attachPartnerMutation.isPending}
                    onClick={() =>
                      attachPartnerMutation.mutate({
                        chatId: user.chatId,
                        companyId: bindingPartner.id,
                      })
                    }
                  >
                    <LinkOutlined /> Привязать
                  </ActionButton>
                </BindUserRow>
              );
            })}
          </BindList>
        )}
      </Modal>

      <PartnerStatsModal
        open={Boolean(statsPartner)}
        onClose={() => setStatsPartner(null)}
        partner={statsPartner}
        mode="admin"
        initialPeriod={statsPeriod}
      />
    </div>
  );
}
