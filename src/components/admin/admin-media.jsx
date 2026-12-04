'use client';

import { useState } from 'react';
import styled from 'styled-components';
import { Popconfirm, Spin } from 'antd';
import { CopyOutlined, DeleteOutlined, UploadOutlined } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { customTheme } from '@/styles/theme';
import AdminCmsService from '@/services/admin-cms.service';
import { resolveMediaUrl } from './media-picker';
import {
  ActionButton,
  EmptyState,
  FilterPill,
  FilterRow,
  HeaderActions,
  PageHeader,
  PageSubtitle,
  PageTitle,
  PageTitleGroup,
  PaginationRow,
  SearchInput,
  Toolbar,
} from './admin-ui';

const UploadBtnLabel = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  min-height: 4.4rem;
  padding: 0.9rem 1.8rem;
  border-radius: ${customTheme.radius.r15};
  background-color: ${customTheme.color.primary};
  color: ${customTheme.color.white};
  font-size: 1.35rem;
  font-weight: 500;
  cursor: pointer;

  input {
    display: none;
  }
`;

const MediaCardsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.2rem;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    grid-template-columns: repeat(3, 1fr);
    gap: 1.6rem;
  }

  @media (min-width: ${customTheme.breakpoint.desktop}) {
    grid-template-columns: repeat(4, 1fr);
  }
`;

const MediaItemCard = styled.div`
  background-color: ${customTheme.color.white};
  border-radius: ${customTheme.radius.r15};
  overflow: hidden;
  border: 1px solid rgba(24, 34, 50, 0.08);
  display: flex;
  flex-direction: column;
`;

const MediaPreview = styled.div`
  width: 100%;
  aspect-ratio: 4 / 3;
  background-color: ${customTheme.color.lightBlue};
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`;

const MediaBody = styled.div`
  padding: 1rem 1.2rem;
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
`;

const MediaName = styled.div`
  font-size: 1.25rem;
  font-weight: 500;
  color: ${customTheme.color.primaryDark};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const MediaCardActions = styled.div`
  display: flex;
  gap: 0.6rem;
`;

export default function AdminMedia() {
  const queryClient = useQueryClient();
  const [collection, setCollection] = useState('media');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [uploading, setUploading] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-cms-media', collection, search, page],
    queryFn: () =>
      AdminCmsService.list(collection, {
        page,
        limit: 24,
        sort: '-createdAt',
        search: search.trim() || undefined,
      }),
  });

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    try {
      await AdminCmsService.uploadMedia(collection, file, file.name.replace(/\.[^.]+$/, ''));
      queryClient.invalidateQueries({ queryKey: ['admin-cms-media'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      toast.success('Файл загружен');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Ошибка загрузки');
    } finally {
      setUploading(false);
    }
  };

  const deleteMutation = useMutation({
    mutationFn: (id) => AdminCmsService.remove(collection, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cms-media'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      toast.success('Файл удалён');
    },
    onError: () => toast.error('Не удалось удалить файл'),
  });

  const docs = data?.docs || [];

  return (
    <div>
      <PageHeader>
        <PageTitleGroup>
          <PageTitle>Медиатека</PageTitle>
          <PageSubtitle>Изображения и файлы сайта (обложки блога, товары, слайдер, партнёры)</PageSubtitle>
        </PageTitleGroup>
        <HeaderActions>
          <UploadBtnLabel>
            <UploadOutlined />
            <span>{uploading ? 'Загрузка...' : 'Загрузить файл'}</span>
            <input type="file" accept="image/*,video/*" onChange={handleUpload} disabled={uploading} />
          </UploadBtnLabel>
        </HeaderActions>
      </PageHeader>

      <Toolbar>
        <FilterRow>
          <FilterPill
            type="button"
            $active={collection === 'media'}
            onClick={() => { setCollection('media'); setPage(1); }}
          >
            Общие медиа
          </FilterPill>
          <FilterPill
            type="button"
            $active={collection === 'media_partners'}
            onClick={() => { setCollection('media_partners'); setPage(1); }}
          >
            Медиа партнёров
          </FilterPill>
        </FilterRow>
        <SearchInput
          placeholder="Поиск по alt / имени файла..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
      </Toolbar>

      {isLoading ? (
        <EmptyState><Spin /></EmptyState>
      ) : docs.length === 0 ? (
        <EmptyState>Файлов не найдено</EmptyState>
      ) : (
        <>
          <MediaCardsGrid>
            {docs.map((item) => {
              const src = resolveMediaUrl(item);
              return (
                <MediaItemCard key={item.id}>
                  <MediaPreview>
                    {src ? <img src={src} alt={item.alt || item.filename || ''} loading="lazy" /> : null}
                  </MediaPreview>
                  <MediaBody>
                    <MediaName title={item.alt || item.filename}>{item.alt || item.filename || `#${item.id}`}</MediaName>
                    <MediaCardActions>
                      <ActionButton
                        type="button"
                        $size="sm"
                        style={{ flex: 1 }}
                        onClick={() => {
                          navigator.clipboard?.writeText(src);
                          toast.success('Ссылка скопирована');
                        }}
                      >
                        <CopyOutlined /> URL
                      </ActionButton>
                      <Popconfirm
                        title="Удалить файл?"
                        okText="Удалить"
                        cancelText="Отмена"
                        onConfirm={() => deleteMutation.mutate(item.id)}
                      >
                        <ActionButton type="button" $size="sm" $variant="danger" aria-label="Удалить">
                          <DeleteOutlined />
                        </ActionButton>
                      </Popconfirm>
                    </MediaCardActions>
                  </MediaBody>
                </MediaItemCard>
              );
            })}
          </MediaCardsGrid>

          {data?.totalPages > 1 && (
            <PaginationRow>
              <ActionButton type="button" $size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Назад
              </ActionButton>
              <span style={{ fontSize: '1.3rem' }}>
                Стр. {page} из {data.totalPages}
              </span>
              <ActionButton
                type="button"
                $size="sm"
                disabled={!data.hasNextPage}
                onClick={() => setPage((p) => p + 1)}
              >
                Вперёд
              </ActionButton>
            </PaginationRow>
          )}
        </>
      )}
    </div>
  );
}
