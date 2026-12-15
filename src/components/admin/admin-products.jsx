'use client';

import { useState } from 'react';
import { Drawer, Popconfirm, Spin } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined, ShoppingOutlined } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import AdminCmsService from '@/services/admin-cms.service';
import { ensureLexical } from '@/lib/lexical-converter';
import RichTextEditor from './rich-text-editor';
import MediaPicker, { resolveMediaUrl } from './media-picker';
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
  SearchInput,
  SelectInput,
  StatusBadge,
  TextArea,
  TextInput,
  Toolbar,
} from './admin-ui';

const PRODUCT_TYPES = [
  { value: 'stickers', label: 'Наклейки' },
  { value: 'flavours', label: 'Ароматизаторы' },
  { value: 'merch', label: 'Одежда' },
  { value: 'frames', label: 'Номерные рамки' },
];

const PRODUCT_MARKS = [
  { value: 'none', label: 'Ничего' },
  { value: 'popular', label: 'Хит' },
  { value: 'new', label: 'Новинка' },
  { value: 'sale', label: 'Распродажа' },
];

const EMPTY_FORM = {
  id: null,
  name: '',
  slug: '',
  type: 'stickers',
  mark: 'none',
  active: false,
  inStock: true,
  price: 0,
  oldPrice: '',
  mainImage: null,
  gallery: [],
  descriptionMarkdown: '',
  seoText: '',
  seoTitle: '',
  seoDescription: '',
};

export default function AdminProducts() {
  const queryClient = useQueryClient();
  const [typeFilter, setTypeFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-cms-products', typeFilter, search],
    queryFn: () =>
      AdminCmsService.list('products', {
        limit: 100,
        depth: 2,
        sort: '-updatedAt',
        type: typeFilter !== 'all' ? typeFilter : undefined,
        search: search.trim() || undefined,
      }),
  });

  const products = data?.docs || [];

  const openEdit = (doc) => {
    setForm({
      id: doc.id,
      name: doc.name || '',
      slug: doc.slug || '',
      type: doc.type || 'stickers',
      mark: doc.mark || 'none',
      active: Boolean(doc.active),
      inStock: Boolean(doc.inStock),
      price: doc.pricing?.price ?? 0,
      oldPrice: doc.pricing?.oldPrice ?? '',
      mainImage: doc.mainImage || null,
      gallery: Array.isArray(doc.gallery) ? doc.gallery : [],
      descriptionMarkdown: ensureLexical(doc.description),
      seoText: doc.seoText || '',
      seoTitle: doc.seo?.title || '',
      seoDescription: doc.seo?.description || '',
    });
    setDrawerOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!form.name.trim()) throw new Error('Укажите название товара');
      if (!form.mainImage) throw new Error('Выберите главное фото товара');

      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim() || undefined,
        type: form.type,
        mark: form.mark,
        active: Boolean(form.active),
        inStock: Boolean(form.inStock),
        pricing: {
          price: Number(form.price) || 0,
          oldPrice: form.oldPrice !== '' && form.oldPrice != null ? Number(form.oldPrice) : null,
        },
        mainImage: typeof form.mainImage === 'object' ? form.mainImage.id : form.mainImage,
        gallery: (form.gallery || []).map((g) => (typeof g === 'object' ? g.id : g)),
        description: ensureLexical(form.descriptionMarkdown),
        seoText: form.seoText.trim(),
        seo: {
          title: form.seoTitle.trim(),
          description: form.seoDescription.trim(),
        },
      };

      return form.id
        ? AdminCmsService.update('products', form.id, payload)
        : AdminCmsService.create('products', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cms-products'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      toast.success('Товар сохранён');
      setDrawerOpen(false);
    },
    onError: (err) => toast.error(err?.response?.data?.message || err?.message || 'Ошибка сохранения'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => AdminCmsService.remove('products', id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cms-products'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      toast.success('Товар удалён');
    },
    onError: () => toast.error('Ошибка удаления товара'),
  });

  return (
    <div>
      <PageHeader>
        <PageTitleGroup>
          <PageTitle>Товары</PageTitle>
          <PageSubtitle>Каталог клубной атрибутики, цены, наличие и фото</PageSubtitle>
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
            <PlusOutlined /> Добавить товар
          </ActionButton>
        </HeaderActions>
      </PageHeader>

      <Toolbar>
        <FilterRow>
          <FilterPill type="button" $active={typeFilter === 'all'} onClick={() => setTypeFilter('all')}>
            Все
          </FilterPill>
          {PRODUCT_TYPES.map((t) => (
            <FilterPill
              key={t.value}
              type="button"
              $active={typeFilter === t.value}
              onClick={() => setTypeFilter(t.value)}
            >
              {t.label}
            </FilterPill>
          ))}
        </FilterRow>
        <SearchInput placeholder="Поиск товара..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </Toolbar>

      {isLoading ? (
        <EmptyState><Spin /></EmptyState>
      ) : products.length === 0 ? (
        <EmptyState>Товары не найдены</EmptyState>
      ) : (
        <ItemList>
          {products.map((prod) => {
            const thumb = resolveMediaUrl(prod.mainImage);
            const typeLabel = PRODUCT_TYPES.find((t) => t.value === prod.type)?.label || prod.type;
            return (
              <ItemCard key={prod.id}>
                <ItemMain>
                  {thumb ? (
                    <ItemThumb src={thumb} alt={prod.name} />
                  ) : (
                    <ItemThumbPlaceholder><ShoppingOutlined /></ItemThumbPlaceholder>
                  )}
                  <ItemMeta>
                    <ItemTitle>{prod.name}</ItemTitle>
                    <ItemSub>
                      <StatusBadge $tone={prod.active ? 'success' : 'neutral'}>
                        {prod.active ? 'Опубликован' : 'Скрыт'}
                      </StatusBadge>
                      <StatusBadge $tone={prod.inStock ? 'info' : 'warning'}>
                        {prod.inStock ? 'В наличии' : 'Нет в наличии'}
                      </StatusBadge>
                      <span>{typeLabel}</span>
                      <strong>{prod.pricing?.price ?? 0} ₽</strong>
                    </ItemSub>
                  </ItemMeta>
                </ItemMain>
                <ItemActions>
                  <ActionButton type="button" $size="sm" onClick={() => openEdit(prod)}>
                    <EditOutlined /> Изменить
                  </ActionButton>
                  <Popconfirm
                    title="Удалить товар?"
                    okText="Удалить"
                    cancelText="Отмена"
                    onConfirm={() => deleteMutation.mutate(prod.id)}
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
        title={form.id ? 'Редактировать товар' : 'Новый товар'}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={720}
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
            <FieldLabel>Название *</FieldLabel>
            <TextInput value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          </FormField>

          <FormGrid $cols={2}>
            <FormField>
              <FieldLabel>Тип товара *</FieldLabel>
              <SelectInput value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
                {PRODUCT_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </SelectInput>
            </FormField>
            <FormField>
              <FieldLabel>Значок</FieldLabel>
              <SelectInput value={form.mark} onChange={(e) => setForm((f) => ({ ...f, mark: e.target.value }))}>
                {PRODUCT_MARKS.map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </SelectInput>
            </FormField>
          </FormGrid>

          <FormGrid $cols={2}>
            <FormField>
              <FieldLabel>Цена (₽) *</FieldLabel>
              <TextInput
                type="number"
                min={0}
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              />
            </FormField>
            <FormField>
              <FieldLabel>Старая цена (₽)</FieldLabel>
              <TextInput
                type="number"
                min={0}
                value={form.oldPrice}
                onChange={(e) => setForm((f) => ({ ...f, oldPrice: e.target.value }))}
              />
            </FormField>
          </FormGrid>

          <FormGrid $cols={2}>
            <CheckboxRow>
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
              />
              <span>Опубликовать</span>
            </CheckboxRow>
            <CheckboxRow>
              <input
                type="checkbox"
                checked={form.inStock}
                onChange={(e) => setForm((f) => ({ ...f, inStock: e.target.checked }))}
              />
              <span>В наличии</span>
            </CheckboxRow>
          </FormGrid>

          <FormField>
            <FieldLabel>Slug</FieldLabel>
            <TextInput
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
              placeholder="Оставьте пустым для автогенерации"
            />
          </FormField>

          <FormField>
            <FieldLabel>Главное фото *</FieldLabel>
            <MediaPicker
              collection="media"
              value={form.mainImage}
              onChange={(val) => setForm((f) => ({ ...f, mainImage: val }))}
              label="Выбрать главное фото"
            />
          </FormField>

          <FormField>
            <FieldLabel>Галерея</FieldLabel>
            <MediaPicker
              collection="media"
              multiple
              value={form.gallery}
              onChange={(val) => setForm((f) => ({ ...f, gallery: val }))}
              label="Добавить в галерею"
            />
          </FormField>

          <FormField>
            <FieldLabel>Описание</FieldLabel>
            <RichTextEditor
              value={form.descriptionMarkdown}
              onChange={(val) => setForm((f) => ({ ...f, descriptionMarkdown: val }))}
              minHeight="16rem"
              enableMedia={true}
              enableAi={true}
              aiContext="product"
            />
          </FormField>

          <FormField>
            <FieldLabel>SEO текст</FieldLabel>
            <TextArea
              value={form.seoText}
              onChange={(e) => setForm((f) => ({ ...f, seoText: e.target.value }))}
              style={{ minHeight: '8rem' }}
            />
          </FormField>

          <FormGrid $cols={2}>
            <FormField>
              <FieldLabel>Meta Title</FieldLabel>
              <TextInput value={form.seoTitle} onChange={(e) => setForm((f) => ({ ...f, seoTitle: e.target.value }))} />
            </FormField>
            <FormField>
              <FieldLabel>Meta Description</FieldLabel>
              <TextInput
                value={form.seoDescription}
                onChange={(e) => setForm((f) => ({ ...f, seoDescription: e.target.value }))}
              />
            </FormField>
          </FormGrid>
        </FormGrid>
      </Drawer>
    </div>
  );
}
