'use client';

import { useState } from 'react';
import { Drawer, Popconfirm, Spin } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined, ScissorOutlined, SlidersOutlined } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import AdminCmsService from '@/services/admin-cms.service';
import { ensureLexical } from '@/lib/lexical-converter';
import RichTextEditor from './rich-text-editor';
import MediaPicker, { resolveMediaUrl } from './media-picker';
import MobileCropModal from './mobile-crop-modal';
import {
  ActionButton,
  CheckboxRow,
  DrawerFooterBar,
  EmptyState,
  FieldLabel,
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
  StatusBadge,
  TextInput,
} from './admin-ui';

const EMPTY_FORM = {
  id: null,
  title: '',
  sort: 100,
  active: true,
  descriptionMarkdown: '',
  linkTitle: '',
  linkUrl: '',
  bg_image: null,
  bg_image_mobile: null,
};

export default function AdminSlider() {
  const queryClient = useQueryClient();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-cms-slider'],
    queryFn: () => AdminCmsService.list('hero_slider', { limit: 50, sort: 'sort', depth: 2 }),
  });

  const slides = data?.docs || [];

  const openEdit = (doc) => {
    setForm({
      id: doc.id,
      title: doc.title || '',
      sort: doc.sort ?? 100,
      active: Boolean(doc.active),
      descriptionMarkdown: ensureLexical(doc.description),
      linkTitle: doc.detail_link?.title || '',
      linkUrl: doc.detail_link?.url === '#' ? '' : (doc.detail_link?.url || ''),
      bg_image: doc.bg_image || null,
      bg_image_mobile: doc.bg_image_mobile || null,
    });
    setDrawerOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!form.title.trim()) throw new Error('Укажите заголовок слайда');
      if (!form.bg_image) throw new Error('Выберите фоновое фото для десктопа');

      const payload = {
        title: form.title.trim(),
        sort: Number(form.sort) || 100,
        active: Boolean(form.active),
        description: ensureLexical(form.descriptionMarkdown),
        detail_link: {
          title: form.linkTitle.trim(),
          url: form.linkUrl.trim(),
        },
        bg_image: typeof form.bg_image === 'object' ? form.bg_image.id : form.bg_image,
        bg_image_mobile: form.bg_image_mobile
          ? typeof form.bg_image_mobile === 'object'
            ? form.bg_image_mobile.id
            : form.bg_image_mobile
          : null,
      };

      return form.id
        ? AdminCmsService.update('hero_slider', form.id, payload)
        : AdminCmsService.create('hero_slider', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cms-slider'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      toast.success('Слайд сохранён');
      setDrawerOpen(false);
    },
    onError: (err) => toast.error(err?.response?.data?.message || err?.message || 'Ошибка сохранения'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => AdminCmsService.remove('hero_slider', id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cms-slider'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      toast.success('Слайд удалён');
    },
    onError: () => toast.error('Ошибка удаления'),
  });

  return (
    <div>
      <PageHeader>
        <PageTitleGroup>
          <PageTitle>Слайдер на главной</PageTitle>
          <PageSubtitle>Баннеры главного экрана с отдельной обложкой для мобильных устройств</PageSubtitle>
        </PageTitleGroup>
        <HeaderActions>
          <ActionButton
            type="button"
            $variant="primary"
            onClick={() => {
              setForm(EMPTY_FORM);
              setDrawerOpen(true);
            }}
          >
            <PlusOutlined /> Добавить слайд
          </ActionButton>
        </HeaderActions>
      </PageHeader>

      {isLoading ? (
        <EmptyState><Spin /></EmptyState>
      ) : slides.length === 0 ? (
        <EmptyState>Слайдов пока нет</EmptyState>
      ) : (
        <ItemList>
          {slides.map((slide) => {
            const thumb = resolveMediaUrl(slide.bg_image);
            return (
              <ItemCard key={slide.id}>
                <ItemMain>
                  {thumb ? (
                    <ItemThumb src={thumb} alt={slide.title} />
                  ) : (
                    <ItemThumbPlaceholder><SlidersOutlined /></ItemThumbPlaceholder>
                  )}
                  <ItemMeta>
                    <ItemTitle>{slide.title}</ItemTitle>
                    <ItemSub>
                      <StatusBadge $tone={slide.active ? 'success' : 'neutral'}>
                        {slide.active ? 'Опубликован' : 'Скрыт'}
                      </StatusBadge>
                      <span>Сортировка: {slide.sort}</span>
                      {slide.detail_link?.url && <span>Ссылка: {slide.detail_link.url}</span>}
                    </ItemSub>
                  </ItemMeta>
                </ItemMain>
                <ItemActions>
                  <ActionButton type="button" $size="sm" onClick={() => openEdit(slide)}>
                    <EditOutlined /> Изменить
                  </ActionButton>
                  <Popconfirm
                    title="Удалить слайд?"
                    okText="Удалить"
                    cancelText="Отмена"
                    onConfirm={() => deleteMutation.mutate(slide.id)}
                  >
                    <ActionButton type="button" $size="sm" $variant="danger" aria-label="Удалить">
                      <DeleteOutlined />
                    </ActionButton>
                  </Popconfirm>
                </ItemActions>
              </ItemCard>
            );
          })}
        </ItemList>
      )}

      <Drawer
        title={form.id ? 'Редактировать слайд' : 'Новый слайд'}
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
              disabled={saveMutation.isPending}
              onClick={() => saveMutation.mutate()}
            >
              Сохранить
            </ActionButton>
          </DrawerFooterBar>
        }
      >
        <FormGrid>
          <FormField>
            <FieldLabel>Заголовок слайда *</FieldLabel>
            <TextInput
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            />
          </FormField>

          <FormGrid $cols={2}>
            <FormField>
              <FieldLabel>Сортировка</FieldLabel>
              <TextInput
                type="number"
                value={form.sort}
                onChange={(e) => setForm((f) => ({ ...f, sort: e.target.value }))}
              />
            </FormField>
            <FormField style={{ justifyContent: 'flex-end' }}>
              <CheckboxRow>
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
                />
                <span>Опубликовать</span>
              </CheckboxRow>
            </FormField>
          </FormGrid>

          <FormGrid $cols={2}>
            <FormField>
              <FieldLabel>Текст кнопки</FieldLabel>
              <TextInput
                value={form.linkTitle}
                onChange={(e) => setForm((f) => ({ ...f, linkTitle: e.target.value }))}
              />
            </FormField>
            <FormField>
              <FieldLabel>Ссылка кнопки</FieldLabel>
              <TextInput
                value={form.linkUrl}
                onChange={(e) => setForm((f) => ({ ...f, linkUrl: e.target.value }))}
              />
            </FormField>
          </FormGrid>

          <FormField>
            <FieldLabel>Фоновое фото (Десктоп) *</FieldLabel>
            <MediaPicker
              collection="media"
              value={form.bg_image}
              onChange={(val) => setForm((f) => ({ ...f, bg_image: val }))}
              label="Выбрать десктоп-фото"
            />
          </FormField>

          <FormField>
            <FieldLabel>Фоновое фото (Мобильное, вертикальное)</FieldLabel>
            <MediaPicker
              collection="media"
              value={form.bg_image_mobile}
              onChange={(val) => setForm((f) => ({ ...f, bg_image_mobile: val }))}
              label="Выбрать мобильное фото"
            />
            {form.bg_image && (
              <div style={{ marginTop: '0.4rem' }}>
                <ActionButton
                  type="button"
                  $size="sm"
                  onClick={() => setCropModalOpen(true)}
                >
                  <ScissorOutlined />
                  <span>Кадрировать из десктоп-фото</span>
                </ActionButton>
              </div>
            )}
          </FormField>

          <FormField>
            <FieldLabel>Описание</FieldLabel>
            <RichTextEditor
              value={form.descriptionMarkdown}
              onChange={(val) => setForm((f) => ({ ...f, descriptionMarkdown: val }))}
              minHeight="14rem"
              enableMedia={false}
              enableAi={true}
              aiContext="slider"
            />
          </FormField>
        </FormGrid>
      </Drawer>

      <MobileCropModal
        open={cropModalOpen}
        sourceUrl={resolveMediaUrl(form.bg_image)}
        slideTitle={form.title}
        onCancel={() => setCropModalOpen(false)}
        onCropped={(mediaDoc) => {
          setForm((f) => ({ ...f, bg_image_mobile: mediaDoc }));
          setCropModalOpen(false);
        }}
      />
    </div>
  );
}
