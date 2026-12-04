'use client';

import { useState } from 'react';
import styled from 'styled-components';
import { Modal, Spin } from 'antd';
import { DeleteOutlined, PictureOutlined, UploadOutlined } from '@ant-design/icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { customTheme } from '@/styles/theme';
import { CMS_URL } from '@/constants';
const PUBLIC_CMS_URL = process.env.NEXT_PUBLIC_URL_CMS || CMS_URL || '';
import AdminCmsService from '@/services/admin-cms.service';
import { ActionButton, SearchInput } from './admin-ui';

const PickerBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const PreviewList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
`;

const PreviewCard = styled.div`
  position: relative;
  width: 11rem;
  height: 11rem;
  border-radius: ${customTheme.radius.r10};
  overflow: hidden;
  border: 1px solid rgba(24, 34, 50, 0.12);
  background-color: ${customTheme.color.lightBlue};

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const RemoveBtn = styled.button`
  position: absolute;
  top: 0.4rem;
  right: 0.4rem;
  width: 2.8rem;
  height: 2.8rem;
  border-radius: 50%;
  border: none;
  background-color: rgba(24, 34, 50, 0.78);
  color: ${customTheme.color.white};
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
`;

const ModalTop = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.6rem;
`;

const UploadLabel = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  min-height: 4.2rem;
  padding: 0.8rem 1.6rem;
  border-radius: ${customTheme.radius.r15};
  background-color: ${customTheme.color.primary};
  color: ${customTheme.color.white};
  font-size: 1.3rem;
  font-weight: 500;
  cursor: pointer;

  input {
    display: none;
  }
`;

const MediaGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  max-height: 55vh;
  overflow-y: auto;

  @media (min-width: ${customTheme.breakpoint.mobile}) {
    grid-template-columns: repeat(3, 1fr);
  }

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    grid-template-columns: repeat(4, 1fr);
  }
`;

const MediaTile = styled.button`
  border: 2px solid ${({ $selected }) => ($selected ? customTheme.color.primary : 'rgba(24, 34, 50, 0.08)')};
  border-radius: ${customTheme.radius.r10};
  overflow: hidden;
  background-color: ${customTheme.color.lightBlue};
  padding: 0;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  text-align: left;

  img {
    width: 100%;
    aspect-ratio: 4 / 3;
    object-fit: cover;
    display: block;
  }
`;

const MediaCaption = styled.span`
  padding: 0.5rem 0.7rem;
  font-size: 1.1rem;
  color: ${customTheme.color.primaryDark};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  width: 100%;
`;

export function resolveMediaUrl(media) {
  if (!media) return '';
  const url = typeof media === 'string' ? media : media.url;
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${PUBLIC_CMS_URL}${url}`;
}

export default function MediaPicker({
  collection = 'media',
  value,
  onChange,
  multiple = false,
  label = 'Выбрать из медиатеки',
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);
  const queryClient = useQueryClient();

  const items = multiple
    ? (Array.isArray(value) ? value.filter(Boolean) : [])
    : (value ? [value] : []);

  const selectedIds = new Set(items.map((item) => (typeof item === 'object' ? item.id : item)));

  const { data, isLoading } = useQuery({
    queryKey: ['admin-cms-media-picker', collection, search],
    queryFn: () => AdminCmsService.list(collection, { limit: 48, search: search || undefined, sort: '-createdAt' }),
    enabled: open,
  });

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    try {
      const created = await AdminCmsService.uploadMedia(collection, file, file.name.replace(/\.[^.]+$/, ''));
      queryClient.invalidateQueries({ queryKey: ['admin-cms-media-picker', collection] });
      queryClient.invalidateQueries({ queryKey: ['admin-cms-media'] });
      toast.success('Файл загружен');
      if (multiple) {
        onChange([...items, created]);
      } else {
        onChange(created);
        setOpen(false);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Ошибка загрузки файла');
    } finally {
      setUploading(false);
    }
  };

  const handleToggle = (doc) => {
    if (multiple) {
      if (selectedIds.has(doc.id)) {
        onChange(items.filter((it) => (typeof it === 'object' ? it.id : it) !== doc.id));
      } else {
        onChange([...items, doc]);
      }
    } else {
      onChange(doc);
      setOpen(false);
    }
  };

  const handleRemove = (id) => {
    if (multiple) {
      onChange(items.filter((it) => (typeof it === 'object' ? it.id : it) !== id));
    } else {
      onChange(null);
    }
  };

  return (
    <PickerBox>
      {items.length > 0 && (
        <PreviewList>
          {items.map((item) => {
            const id = typeof item === 'object' ? item.id : item;
            const src = resolveMediaUrl(item);
            return (
              <PreviewCard key={id}>
                {src ? <img src={src} alt={item?.alt || ''} /> : null}
                <RemoveBtn type="button" onClick={() => handleRemove(id)} title="Убрать">
                  <DeleteOutlined />
                </RemoveBtn>
              </PreviewCard>
            );
          })}
        </PreviewList>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem' }}>
        <ActionButton type="button" $size="sm" onClick={() => setOpen(true)}>
          <PictureOutlined />
          <span>{label}</span>
        </ActionButton>
        <UploadLabel>
          <UploadOutlined />
          <span>{uploading ? 'Загрузка...' : 'Загрузить с устройства'}</span>
          <input type="file" accept="image/*,video/*" onChange={handleUpload} disabled={uploading} />
        </UploadLabel>
      </div>

      <Modal
        title={collection === 'media_partners' ? 'Медиа партнёров' : 'Медиатека CMS'}
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        width={760}
      >
        <ModalTop>
          <SearchInput
            placeholder="Поиск по названию / alt..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <UploadLabel>
            <UploadOutlined />
            <span>{uploading ? 'Загрузка...' : 'Загрузить файл'}</span>
            <input type="file" accept="image/*,video/*" onChange={handleUpload} disabled={uploading} />
          </UploadLabel>
        </ModalTop>

        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '4rem 0' }}>
            <Spin />
          </div>
        ) : (
          <MediaGrid>
            {(data?.docs || []).map((doc) => {
              const src = resolveMediaUrl(doc);
              return (
                <MediaTile
                  key={doc.id}
                  type="button"
                  $selected={selectedIds.has(doc.id)}
                  onClick={() => handleToggle(doc)}
                >
                  {src ? <img src={src} alt={doc.alt || doc.filename || ''} /> : null}
                  <MediaCaption>{doc.alt || doc.filename || `#${doc.id}`}</MediaCaption>
                </MediaTile>
              );
            })}
          </MediaGrid>
        )}
      </Modal>
    </PickerBox>
  );
}
