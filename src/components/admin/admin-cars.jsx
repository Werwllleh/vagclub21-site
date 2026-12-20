'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import styled from 'styled-components';
import { Modal, Pagination, Popconfirm } from 'antd';
import {
  AimOutlined,
  BellOutlined,
  CarOutlined,
  DeleteOutlined,
  EditOutlined,
  ExportOutlined,
  LoadingOutlined,
  PictureOutlined,
  RotateRightOutlined,
  SearchOutlined,
  StarFilled,
  StarOutlined,
  SwapOutlined,
  UploadOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import AdminService from '@/services/admin.service';
import UploadService from '@/services/upload.service';
import CarImageFocalModal from '@/components/car-image-focal-modal';
import AdminCarTransferRequests from './admin-car-transfer-requests';
import { normalizeCarNumber } from '@/utils/patterns';
import { useUser } from '@/hooks/useUser';
import { isFullAdmin } from '@/config/roles';
import { PUBLIC_API_URL } from '@/constants';
import { getImageObjectPosition } from '@/utils/imageFocal';
import { customTheme } from '@/styles/theme';
import {
  ActionButton,
  AdminCard,
  DrawerFooterBar,
  EmptyState,
  FieldLabel,
  FilterPill,
  FilterRow,
  FormField,
  FormGrid,
  PageHeader,
  PageSubtitle,
  PageTitle,
  PageTitleGroup,
  SearchInput,
  StatusBadge,
  TextArea,
  TextInput,
  Toolbar,
} from './admin-ui';

const SearchWrap = styled.div`
  position: relative;
  width: 100%;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    max-width: 36rem;
  }

  .search-icon {
    position: absolute;
    left: 1.3rem;
    top: 50%;
    transform: translateY(-50%);
    color: ${customTheme.color.grey};
    font-size: 1.5rem;
    pointer-events: none;
  }

  input {
    max-width: 100%;
    padding-left: 3.8rem;
  }
`;

const CarsGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.4rem;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (min-width: ${customTheme.breakpoint.w1250}) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
`;

const CarItemCard = styled.div`
  display: flex;
  flex-direction: column;
  background-color: ${customTheme.color.white};
  border: 1px solid rgba(24, 34, 50, 0.08);
  border-radius: ${customTheme.radius.r15};
  overflow: hidden;
  transition: border-color 0.25s ease, box-shadow 0.25s ease;

  &:hover {
    border-color: rgba(0, 76, 157, 0.25);
    box-shadow: 0 0.8rem 2.4rem rgba(24, 34, 50, 0.07);
  }
`;

const CarMedia = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  background: linear-gradient(145deg, #182232 0%, #0e1520 100%);
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`;

const NoPhotoBox = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  color: rgba(255, 255, 255, 0.45);
  font-size: 1.25rem;

  svg {
    font-size: 2.8rem;
  }
`;

const PhotoCountBadge = styled.span`
  position: absolute;
  top: 1rem;
  right: 1rem;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.35rem 0.8rem;
  border-radius: 999px;
  background-color: rgba(14, 21, 32, 0.72);
  color: ${customTheme.color.white};
  font-size: 1.15rem;
  font-weight: 600;
`;

const CarContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.4rem 1.6rem;
  flex: 1;
`;

const CarTitleRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.8rem;
`;

const CarName = styled.div`
  font-size: 1.6rem;
  font-weight: 700;
  color: ${customTheme.color.primaryDark};
  line-height: 1.25;
`;

const PlateBadge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 0.3rem 0.8rem;
  border-radius: 0.6rem;
  background-color: ${customTheme.color.lightBlue};
  border: 1px solid rgba(24, 34, 50, 0.12);
  font-size: 1.2rem;
  font-weight: 700;
  color: ${customTheme.color.primaryDark};
  white-space: nowrap;
  flex-shrink: 0;
`;

const OwnerRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 0.8rem 1rem;
  border-radius: ${customTheme.radius.r10};
  background-color: #f7f9fc;
  border: 1px solid rgba(24, 34, 50, 0.06);
`;

const OwnerDot = styled.div`
  width: 3.2rem;
  height: 3.2rem;
  border-radius: 50%;
  background-color: ${({ $bg }) => $bg || customTheme.color.primary};
  color: ${customTheme.color.white};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.35rem;
  font-weight: 700;
  flex-shrink: 0;
`;

const OwnerInfo = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;

  strong {
    font-size: 1.3rem;
    font-weight: 600;
    color: ${customTheme.color.primaryDark};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  span {
    font-size: 1.15rem;
    color: ${customTheme.color.grey};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

const CarActions = styled.div`
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 0.55rem;
  margin-top: auto;
  padding-top: 0.8rem;
  border-top: 1px solid rgba(24, 34, 50, 0.06);

  & > button,
  & > a {
    flex-shrink: 0;
  }
`;

const CompactActionButton = styled(ActionButton)`
  padding: 0.55rem 0.95rem;
  min-height: 3.4rem;
  font-size: 1.25rem;
  white-space: nowrap;
`;

const IconActionButton = styled(ActionButton)`
  padding: 0;
  width: 3.4rem;
  min-width: 3.4rem;
  min-height: 3.4rem;
  justify-content: center;
`;

const PhotosGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
  gap: 1.1rem;
  margin-top: 0.8rem;
`;

const PhotoThumb = styled.div`
  position: relative;
  aspect-ratio: 4 / 3;
  border-radius: ${customTheme.radius.r10};
  overflow: hidden;
  border: 1.5px solid ${({ $isMain }) => ($isMain ? customTheme.color.primary : 'rgba(24, 34, 50, 0.14)')};
  background-color: #0e1520;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`;

const PhotoTopBar = styled.div`
  position: absolute;
  top: 0.5rem;
  left: 0.5rem;
  right: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
  pointer-events: none;

  & > * {
    pointer-events: auto;
  }
`;

const PhotoBottomBar = styled.div`
  position: absolute;
  left: 0.5rem;
  right: 0.5rem;
  bottom: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.45rem;
`;

const PhotoMainBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  background-color: ${customTheme.color.primary};
  color: #ffffff;
  font-size: 1.1rem;
  font-weight: 600;
  line-height: 1.2;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.28);
`;

const PhotoActionBtn = styled.button`
  width: 2.8rem;
  height: 2.8rem;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background-color: rgba(24, 34, 50, 0.78);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  cursor: pointer;
  backdrop-filter: blur(4px);
  transition: background-color 0.25s cubic-bezier(0.16, 1, 0.3, 1),
    transform 0.25s cubic-bezier(0.16, 1, 0.3, 1),
    opacity 0.2s ease;

  &:hover:not(:disabled) {
    background-color: ${({ $tone }) =>
      $tone === 'danger'
        ? customTheme.color.red
        : $tone === 'star'
          ? '#d98a00'
          : customTheme.color.primary};
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.65;
    cursor: wait;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
    &:hover:not(:disabled) {
      transform: none;
    }
  }
`;

const OwnerPickList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  max-height: 30rem;
  overflow-y: auto;
  margin-top: 1rem;
`;

const OwnerPickItem = styled.button`
  display: flex;
  align-items: center;
  gap: 1rem;
  width: 100%;
  text-align: left;
  padding: 0.9rem 1.2rem;
  border-radius: ${customTheme.radius.r10};
  border: 1.5px solid ${({ $selected }) => ($selected ? customTheme.color.primary : 'rgba(24, 34, 50, 0.1)')};
  background-color: ${({ $selected }) => ($selected ? 'rgba(0, 76, 157, 0.06)' : customTheme.color.white)};
  cursor: pointer;
  transition: border-color 0.2s ease, background-color 0.2s ease;

  &:hover {
    border-color: ${customTheme.color.primary};
  }
`;

const PaginationWrap = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 2.4rem;
`;

const buildCarUrl = (car) => {
  const b = String(car?.brand || '').slice(0, 1);
  const m = String(car?.model || '').slice(0, 1);
  return `/cars/${b}${m}_${car?.id}`;
};

export default function AdminCars() {
  const { user } = useUser();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const urlTab = searchParams.get('tab');

  const [activeTab, setActiveTab] = useState(() => (urlTab === 'requests' ? 'requests' : 'cars'));

  useEffect(() => {
    if (urlTab === 'requests' || urlTab === 'cars') {
      setActiveTab(urlTab);
    }
  }, [urlTab]);

  const { data: statsData } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => AdminService.getStats(),
    staleTime: 60_000,
  });
  const pendingTransferCount = statsData?.data?.pendingCarTransferRequests || 0;

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [photoFilter, setPhotoFilter] = useState('');
  const [page, setPage] = useState(1);

  // Редактирование авто
  const [editingCar, setEditingCar] = useState(null);
  const [carForm, setCarForm] = useState({
    brand: '',
    model: '',
    year: '',
    number: '',
    drive2: '',
    note: '',
  });
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [focalTarget, setFocalTarget] = useState(null);
  const [savingFocal, setSavingFocal] = useState(false);
  const [rotatingImageId, setRotatingImageId] = useState(null);
  const [settingMainImageId, setSettingMainImageId] = useState(null);

  // Перепривязка владельца
  const [ownerCar, setOwnerCar] = useState(null);
  const [ownerSearchInput, setOwnerSearchInput] = useState('');
  const [ownerSearch, setOwnerSearch] = useState('');
  const [selectedNewChatId, setSelectedNewChatId] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 280);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    const t = setTimeout(() => {
      setOwnerSearch(ownerSearchInput.trim());
    }, 250);
    return () => clearTimeout(t);
  }, [ownerSearchInput]);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-cars', search, brandFilter, photoFilter, page],
    queryFn: async () => {
      const res = await AdminService.getCars({
        search,
        brand: brandFilter,
        hasPhotos: photoFilter,
        page,
        limit: 24,
      });
      return res.data;
    },
    enabled: isFullAdmin(user?.roles),
  });

  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ['admin-users-picker', ownerSearch],
    queryFn: async () => {
      const res = await AdminService.getUsers(ownerSearch);
      return res.data?.users || [];
    },
    enabled: Boolean(ownerCar),
  });

  const cars = data?.cars || [];
  const total = data?.total || 0;
  const brands = data?.brands || [];

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-cars'] });
    queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    queryClient.invalidateQueries({ queryKey: ['admin-events'] });
  };

  const updateCarMutation = useMutation({
    mutationFn: ({ chatId, carId, payload }) => AdminService.updateUserCar(chatId, carId, payload),
    onSuccess: () => {
      toast.success('Автомобиль обновлён');
      setEditingCar(null);
      invalidateAll();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.error || 'Не удалось обновить автомобиль');
    },
  });

  const deleteCarMutation = useMutation({
    mutationFn: ({ chatId, carId }) => AdminService.deleteUserCar(chatId, carId),
    onSuccess: () => {
      toast.success('Автомобиль удалён');
      invalidateAll();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.error || 'Не удалось удалить автомобиль');
    },
  });

  const deleteImageMutation = useMutation({
    mutationFn: ({ chatId, carId, imageId }) => AdminService.deleteUserCarImage(chatId, carId, imageId),
    onSuccess: (_, vars) => {
      toast.success('Фото удалено');
      setEditingCar((prev) =>
        prev ? { ...prev, carsImages: (prev.carsImages || []).filter((i) => i.id !== vars.imageId) } : null
      );
      invalidateAll();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.error || 'Не удалось удалить фото');
    },
  });

  const changeOwnerMutation = useMutation({
    mutationFn: ({ carId, newChatId }) => AdminService.changeCarOwner(carId, newChatId),
    onSuccess: (res) => {
      if (res?.data?.changed === false) {
        toast('Этот пользователь уже является владельцем');
      } else {
        toast.success('Владелец автомобиля изменён');
      }
      setOwnerCar(null);
      setSelectedNewChatId('');
      setOwnerSearchInput('');
      invalidateAll();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.error || 'Не удалось перепривязать автомобиль');
    },
  });

  const openEditModal = (car) => {
    setEditingCar(car);
    setCarForm({
      brand: car.brand || '',
      model: car.model || '',
      year: car.year ?? '',
      number: car.number || '',
      drive2: car.drive2 || '',
      note: car.note || '',
    });
  };

  const handleUploadPhotos = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length || !editingCar) return;
    setUploadingPhotos(true);
    try {
      const res = await AdminService.uploadUserCarImages(editingCar.chatId, editingCar.id, files);
      const created = res?.data?.images || [];
      setEditingCar((prev) =>
        prev ? { ...prev, carsImages: [...(prev.carsImages || []), ...created] } : null
      );
      toast.success(`Загружено фото: ${created.length}`);
      invalidateAll();
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Ошибка загрузки фото');
    } finally {
      setUploadingPhotos(false);
    }
  };

  const handleSetMainPhoto = async (img) => {
    if (!editingCar || settingMainImageId) return;
    setSettingMainImageId(img.id);
    try {
      await UploadService.setMainCarImage(editingCar.id, {
        imageId: img.id,
        source: img.source,
      });
      setEditingCar((prev) => {
        if (!prev) return null;
        const nextImages = (prev.carsImages || [])
          .map((item) => ({ ...item, isMain: item.id === img.id }))
          .sort((a, b) => Number(Boolean(b.isMain)) - Number(Boolean(a.isMain)) || a.id - b.id);
        return { ...prev, carsImages: nextImages };
      });
      toast.success('Главное фото обновлено');
      invalidateAll();
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.response?.data?.error || 'Не удалось обновить главное фото');
    } finally {
      setSettingMainImageId(null);
    }
  };

  const handleSaveFocal = async ({ focalX, focalY }) => {
    if (!editingCar || !focalTarget) return;
    setSavingFocal(true);
    try {
      await UploadService.setCarImageFocal(editingCar.id, {
        imageId: focalTarget.id,
        source: focalTarget.source,
        focalX,
        focalY,
      });
      setEditingCar((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          carsImages: (prev.carsImages || []).map((item) =>
            item.id === focalTarget.id ? { ...item, focalX, focalY } : item
          ),
        };
      });
      toast.success('Кадр фото сохранён');
      setFocalTarget(null);
      invalidateAll();
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.response?.data?.error || 'Не удалось сохранить кадр');
    } finally {
      setSavingFocal(false);
    }
  };

  const handleRotatePhoto = async (img) => {
    if (!editingCar || rotatingImageId) return;
    setRotatingImageId(img.id);
    try {
      const res = await AdminService.rotateCarImage(editingCar.id, img.id, 90);
      const updated = res?.data?.image;
      if (updated) {
        setEditingCar((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            carsImages: (prev.carsImages || []).map((item) =>
              item.id === img.id
                ? {
                    ...item,
                    source: updated.source,
                    focalX: updated.focalX,
                    focalY: updated.focalY,
                  }
                : item
            ),
          };
        });
      }
      toast.success('Фото повёрнуто на 90°');
      invalidateAll();
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Не удалось повернуть фото');
    } finally {
      setRotatingImageId(null);
    }
  };

  const openOwnerModal = (car) => {
    setOwnerCar(car);
    setSelectedNewChatId(String(car.chatId || ''));
    setOwnerSearchInput('');
    setOwnerSearch('');
  };

  if (!isFullAdmin(user?.roles)) {
    return (
      <AdminCard>
        <EmptyState>Раздел «Автомобили» доступен только администраторам.</EmptyState>
      </AdminCard>
    );
  }

  return (
    <>
      <PageHeader>
        <PageTitleGroup>
          <PageTitle>Автомобили</PageTitle>
          <PageSubtitle>
            Всего найдено: {total}. Редактирование, фото, удаление и перепривязка владельца.
          </PageSubtitle>
        </PageTitleGroup>
      </PageHeader>

      <FilterRow style={{ marginBottom: '2rem' }}>
        <FilterPill
          type="button"
          $active={activeTab === 'cars'}
          onClick={() => setActiveTab('cars')}
        >
          <CarOutlined /> Все автомобили ({total})
        </FilterPill>
        <FilterPill
          type="button"
          $active={activeTab === 'requests'}
          onClick={() => setActiveTab('requests')}
        >
          <BellOutlined /> Заявки на перенос{pendingTransferCount > 0 ? ` (${pendingTransferCount})` : ''}
        </FilterPill>
      </FilterRow>

      {activeTab === 'requests' ? (
        <AdminCard>
          <AdminCarTransferRequests />
        </AdminCard>
      ) : (
      <AdminCard>
        <Toolbar>
          <SearchWrap>
            <SearchOutlined className="search-icon" />
            <SearchInput
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Поиск по марке, модели, госномеру, владельцу..."
            />
          </SearchWrap>

          <FilterRow>
            <FilterPill
              type="button"
              $active={photoFilter === ''}
              onClick={() => {
                setPhotoFilter('');
                setPage(1);
              }}
            >
              Все
            </FilterPill>
            <FilterPill
              type="button"
              $active={photoFilter === 'yes'}
              onClick={() => {
                setPhotoFilter('yes');
                setPage(1);
              }}
            >
              С фото
            </FilterPill>
            <FilterPill
              type="button"
              $active={photoFilter === 'no'}
              onClick={() => {
                setPhotoFilter('no');
                setPage(1);
              }}
            >
              Без фото
            </FilterPill>
          </FilterRow>
        </Toolbar>

        {brands.length > 0 && (
          <FilterRow style={{ marginBottom: '2rem' }}>
            <FilterPill
              type="button"
              $active={brandFilter === ''}
              onClick={() => {
                setBrandFilter('');
                setPage(1);
              }}
            >
              Все марки
            </FilterPill>
            {brands.map((b) => (
              <FilterPill
                key={b}
                type="button"
                $active={brandFilter === b}
                onClick={() => {
                  setBrandFilter(b);
                  setPage(1);
                }}
              >
                {b}
              </FilterPill>
            ))}
          </FilterRow>
        )}

        {isLoading ? (
          <EmptyState>Загрузка автомобилей...</EmptyState>
        ) : cars.length === 0 ? (
          <EmptyState>Автомобили не найдены</EmptyState>
        ) : (
          <>
            <CarsGrid>
              {cars.map((car) => {
                const cover = car.carsImages?.[0];
                const ownerName = car.user?.name || `Пользователь #${car.chatId}`;
                const ownerInitial = ownerName.trim().charAt(0).toUpperCase() || 'U';
                return (
                  <CarItemCard key={car.id}>
                    <CarMedia>
                      {cover?.source ? (
                        <img
                          src={`${PUBLIC_API_URL}/image/${cover.source}`}
                          alt={`${car.brand} ${car.model}`}
                          loading="lazy"
                          style={{ objectPosition: getImageObjectPosition(cover) }}
                        />
                      ) : (
                        <NoPhotoBox>
                          <CarOutlined />
                          <span>Нет фото</span>
                        </NoPhotoBox>
                      )}
                      <PhotoCountBadge>
                        <PictureOutlined /> {car.carsImages?.length || 0}
                      </PhotoCountBadge>
                    </CarMedia>

                    <CarContent>
                      <CarTitleRow>
                        <CarName>
                          {car.brand} {car.model} {car.year ? `(${car.year})` : ''}
                        </CarName>
                        {car.number && <PlateBadge>{car.number}</PlateBadge>}
                      </CarTitleRow>

                      <OwnerRow>
                        <OwnerDot $bg={car.user?.color}>{ownerInitial}</OwnerDot>
                        <OwnerInfo>
                          <strong>{ownerName}</strong>
                          <span>
                            {car.user?.telegramUsername
                              ? `@${car.user.telegramUsername}`
                              : car.user?.email || `ID: ${car.chatId}`}
                          </span>
                        </OwnerInfo>
                        {car.user?.banned && <StatusBadge $tone="danger">Бан</StatusBadge>}
                      </OwnerRow>

                      <CarActions>
                        <CompactActionButton type="button" $size="sm" onClick={() => openEditModal(car)}>
                          <EditOutlined /> Править
                        </CompactActionButton>
                        <CompactActionButton type="button" $size="sm" onClick={() => openOwnerModal(car)}>
                          <SwapOutlined /> Владелец
                        </CompactActionButton>
                        <Link
                          href={buildCarUrl(car)}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Открыть на сайте"
                          style={{ display: 'inline-flex', marginLeft: 'auto' }}
                        >
                          <IconActionButton as="span" $size="sm">
                            <ExportOutlined />
                          </IconActionButton>
                        </Link>
                        <Popconfirm
                          title="Удалить автомобиль?"
                          description="Автомобиль и все его фотографии будут удалены безвозвратно."
                          okText="Удалить"
                          cancelText="Отмена"
                          okButtonProps={{ danger: true }}
                          onConfirm={() => deleteCarMutation.mutate({ chatId: car.chatId, carId: car.id })}
                        >
                          <IconActionButton type="button" $size="sm" $variant="danger" title="Удалить автомобиль">
                            <DeleteOutlined />
                          </IconActionButton>
                        </Popconfirm>
                      </CarActions>
                    </CarContent>
                  </CarItemCard>
                );
              })}
            </CarsGrid>

            {total > 24 && (
              <PaginationWrap>
                <Pagination
                  current={page}
                  pageSize={24}
                  total={total}
                  showSizeChanger={false}
                  onChange={(nextPage) => setPage(nextPage)}
                />
              </PaginationWrap>
            )}
          </>
        )}
      </AdminCard>
      )}

      {/* Модалка редактирования авто и фото */}
      <Modal
        open={Boolean(editingCar)}
        onCancel={() => setEditingCar(null)}
        title={editingCar ? `Редактирование: ${editingCar.brand} ${editingCar.model}` : 'Автомобиль'}
        width={640}
        footer={
          <DrawerFooterBar>
            <ActionButton type="button" $size="sm" onClick={() => setEditingCar(null)}>
              Отмена
            </ActionButton>
            <ActionButton
              type="button"
              $variant="primary"
              $size="sm"
              disabled={updateCarMutation.isPending}
              onClick={() => {
                if (!editingCar) return;
                updateCarMutation.mutate({
                  chatId: editingCar.chatId,
                  carId: editingCar.id,
                  payload: {
                    brand: carForm.brand.trim(),
                    model: carForm.model.trim(),
                    year: Number(carForm.year) || editingCar.year,
                    number: carForm.number.trim(),
                    drive2: carForm.drive2.trim(),
                    note: carForm.note.trim(),
                  },
                });
              }}
            >
              {updateCarMutation.isPending ? 'Сохранение...' : 'Сохранить'}
            </ActionButton>
          </DrawerFooterBar>
        }
      >
        {editingCar && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem', marginTop: '1.2rem' }}>
            <FormGrid>
              <FormField>
                <FieldLabel>Марка</FieldLabel>
                <TextInput
                  value={carForm.brand}
                  onChange={(e) => setCarForm((f) => ({ ...f, brand: e.target.value }))}
                />
              </FormField>
              <FormField>
                <FieldLabel>Модель</FieldLabel>
                <TextInput
                  value={carForm.model}
                  onChange={(e) => setCarForm((f) => ({ ...f, model: e.target.value }))}
                />
              </FormField>
              <FormField>
                <FieldLabel>Год выпуска</FieldLabel>
                <TextInput
                  type="number"
                  value={carForm.year}
                  onChange={(e) => setCarForm((f) => ({ ...f, year: e.target.value }))}
                />
              </FormField>
              <FormField>
                <FieldLabel>Госномер</FieldLabel>
                <TextInput
                  value={carForm.number}
                  onChange={(e) => setCarForm((f) => ({ ...f, number: normalizeCarNumber(e.target.value) }))}
                />
              </FormField>
            </FormGrid>

            <FormField>
              <FieldLabel>Drive2 (ссылка)</FieldLabel>
              <TextInput
                value={carForm.drive2}
                onChange={(e) => setCarForm((f) => ({ ...f, drive2: e.target.value }))}
                placeholder="https://www.drive2.ru/..."
              />
            </FormField>

            <FormField>
              <FieldLabel>Описание / заметка</FieldLabel>
              <TextArea
                rows={3}
                value={carForm.note}
                onChange={(e) => setCarForm((f) => ({ ...f, note: e.target.value }))}
              />
            </FormField>

            <FormField>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                <FieldLabel style={{ margin: 0 }}>Фотографии ({editingCar.carsImages?.length || 0})</FieldLabel>
                <label style={{ display: 'inline-flex', cursor: 'pointer' }}>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    style={{ display: 'none' }}
                    onChange={handleUploadPhotos}
                    disabled={uploadingPhotos}
                  />
                  <ActionButton as="span" $variant="primary">
                    <UploadOutlined /> {uploadingPhotos ? 'Загрузка...' : 'Добавить фото'}
                  </ActionButton>
                </label>
              </div>

              {editingCar.carsImages?.length > 0 ? (
                <PhotosGrid>
                  {editingCar.carsImages.map((img, idx) => {
                    const isMain = Boolean(img.isMain) || (idx === 0 && !editingCar.carsImages.some((i) => i.isMain));
                    const isRotating = rotatingImageId === img.id;
                    const isSettingMain = settingMainImageId === img.id;
                    return (
                      <PhotoThumb key={img.id} $isMain={isMain}>
                        <img
                          src={`${PUBLIC_API_URL}/image/${img.source}`}
                          alt=""
                          style={{ objectPosition: getImageObjectPosition(img) }}
                        />
                        <PhotoTopBar>
                          {isMain ? (
                            <PhotoMainBadge>
                              <StarFilled /> Главное
                            </PhotoMainBadge>
                          ) : (
                            <PhotoActionBtn
                              type="button"
                              $tone="star"
                              title="Сделать главным фото"
                              aria-label="Сделать главным фото"
                              disabled={Boolean(settingMainImageId)}
                              onClick={() => handleSetMainPhoto(img)}
                            >
                              {isSettingMain ? <LoadingOutlined /> : <StarOutlined />}
                            </PhotoActionBtn>
                          )}

                          <Popconfirm
                            title="Удалить фото?"
                            okText="Да"
                            cancelText="Нет"
                            onConfirm={() =>
                              deleteImageMutation.mutate({
                                chatId: editingCar.chatId,
                                carId: editingCar.id,
                                imageId: img.id,
                              })
                            }
                          >
                            <PhotoActionBtn
                              type="button"
                              $tone="danger"
                              title="Удалить фото"
                              aria-label="Удалить фото"
                            >
                              <DeleteOutlined />
                            </PhotoActionBtn>
                          </Popconfirm>
                        </PhotoTopBar>

                        <PhotoBottomBar>
                          <PhotoActionBtn
                            type="button"
                            title="Повернуть на 90°"
                            aria-label="Повернуть на 90°"
                            disabled={Boolean(rotatingImageId)}
                            onClick={() => handleRotatePhoto(img)}
                          >
                            {isRotating ? <LoadingOutlined /> : <RotateRightOutlined />}
                          </PhotoActionBtn>
                          <PhotoActionBtn
                            type="button"
                            title="Настроить кадр (фокус)"
                            aria-label="Настроить кадр"
                            onClick={() => setFocalTarget(img)}
                          >
                            <AimOutlined />
                          </PhotoActionBtn>
                        </PhotoBottomBar>
                      </PhotoThumb>
                    );
                  })}
                </PhotosGrid>
              ) : (
                <span style={{ fontSize: '1.25rem', color: customTheme.color.grey }}>Фотографии не загружены</span>
              )}
            </FormField>
          </div>
        )}
      </Modal>

      {/* Модалка перепривязки владельца */}
      <Modal
        open={Boolean(ownerCar)}
        onCancel={() => setOwnerCar(null)}
        title={
          ownerCar
            ? `Перепривязать владельца: ${ownerCar.brand} ${ownerCar.model} (${ownerCar.number || `#${ownerCar.id}`})`
            : 'Смена владельца'
        }
        width={560}
        footer={
          <DrawerFooterBar>
            <ActionButton type="button" $size="sm" onClick={() => setOwnerCar(null)}>
              Отмена
            </ActionButton>
            <ActionButton
              type="button"
              $variant="primary"
              $size="sm"
              disabled={
                changeOwnerMutation.isPending ||
                !selectedNewChatId ||
                String(selectedNewChatId) === String(ownerCar?.chatId)
              }
              onClick={() => {
                if (!ownerCar || !selectedNewChatId) return;
                changeOwnerMutation.mutate({
                  carId: ownerCar.id,
                  newChatId: selectedNewChatId,
                });
              }}
            >
              {changeOwnerMutation.isPending ? 'Сохранение...' : 'Перепривязать'}
            </ActionButton>
          </DrawerFooterBar>
        }
      >
        {ownerCar && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
            <div style={{ fontSize: '1.3rem', color: customTheme.color.grey }}>
              Текущий владелец:{' '}
              <strong style={{ color: customTheme.color.primaryDark }}>
                {ownerCar.user?.name || `ID ${ownerCar.chatId}`}
              </strong>{' '}
              ({ownerCar.user?.telegramUsername ? `@${ownerCar.user.telegramUsername}` : ownerCar.chatId})
            </div>

            <SearchWrap style={{ maxWidth: '100%' }}>
              <SearchOutlined className="search-icon" />
              <SearchInput
                value={ownerSearchInput}
                onChange={(e) => setOwnerSearchInput(e.target.value)}
                placeholder="Найти нового владельца (имя, @username, email, chatId)..."
              />
            </SearchWrap>

            <OwnerPickList data-lenis-prevent>
              {usersLoading ? (
                <EmptyState>Поиск пользователей...</EmptyState>
              ) : (usersData || []).length === 0 ? (
                <EmptyState>Пользователи не найдены</EmptyState>
              ) : (
                (usersData || []).slice(0, 40).map((u) => {
                  const uid = String(u.chatId);
                  const isCurrent = uid === String(ownerCar.chatId);
                  const isSelected = uid === String(selectedNewChatId);
                  return (
                    <OwnerPickItem
                      key={uid}
                      type="button"
                      $selected={isSelected}
                      onClick={() => setSelectedNewChatId(uid)}
                    >
                      <OwnerDot $bg={u.color}>
                        {(u.name || 'U').trim().charAt(0).toUpperCase()}
                      </OwnerDot>
                      <OwnerInfo>
                        <strong>{u.name || `ID ${uid}`}</strong>
                        <span>
                          {u.telegramUsername ? `@${u.telegramUsername}` : u.email || `chatId: ${uid}`}
                          {' · '}авто: {u.cars?.length || 0}
                        </span>
                      </OwnerInfo>
                      {isCurrent && <StatusBadge $tone="neutral">Текущий</StatusBadge>}
                      {!isCurrent && isSelected && (
                        <StatusBadge $tone="success">
                          <UserOutlined /> Выбран
                        </StatusBadge>
                      )}
                    </OwnerPickItem>
                  );
                })
              )}
            </OwnerPickList>
          </div>
        )}
      </Modal>

      <CarImageFocalModal
        open={Boolean(focalTarget)}
        imageUrl={focalTarget?.source ? `${PUBLIC_API_URL}/image/${focalTarget.source}` : ''}
        initialFocalX={focalTarget?.focalX ?? 50}
        initialFocalY={focalTarget?.focalY ?? 50}
        saving={savingFocal}
        onCancel={() => {
          if (!savingFocal) setFocalTarget(null);
        }}
        onSave={handleSaveFocal}
      />
    </>
  );
}
