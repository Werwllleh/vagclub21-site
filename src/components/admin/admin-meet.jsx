'use client';

import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { Spin } from 'antd';
import { SaveOutlined } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import AdminCmsService from '@/services/admin-cms.service';
import { ensureLexical } from '@/lib/lexical-converter';
import RichTextEditor from './rich-text-editor';
import {
  ActionButton,
  AdminCard,
  CheckboxRow,
  EmptyState,
  FieldLabel,
  FormField,
  FormGrid,
  HeaderActions,
  PageHeader,
  PageSubtitle,
  PageTitle,
  PageTitleGroup,
  TextInput,
} from './admin-ui';

export default function AdminMeet() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    title: '',
    address: '',
    address_link: '',
    lat: '',
    lng: '',
    date: '',
    active: false,
    descriptionMarkdown: '',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['admin-cms-global-meet'],
    queryFn: () => AdminCmsService.getGlobal('meet'),
  });

  useEffect(() => {
    if (!data) return;
    setForm({
      title: data.title || '',
      address: data.address || '',
      address_link: data.address_link || '',
      lat: data.coordinates?.lat ?? '',
      lng: data.coordinates?.lng ?? '',
      date: data.date ? dayjs(data.date).format('YYYY-MM-DDTHH:mm') : '',
      active: Boolean(data.active),
      descriptionMarkdown: ensureLexical(data.description),
    });
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!form.title.trim()) throw new Error('Укажите название встречи');
      if (!form.address.trim()) throw new Error('Укажите адрес');
      if (!form.date) throw new Error('Укажите дату и время');

      return AdminCmsService.updateGlobal('meet', {
        title: form.title.trim(),
        address: form.address.trim(),
        address_link: form.address_link.trim(),
        coordinates: {
          lat: Number(form.lat),
          lng: Number(form.lng),
        },
        date: new Date(form.date).toISOString(),
        active: Boolean(form.active),
        description: ensureLexical(form.descriptionMarkdown),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cms-global-meet'] });
      toast.success('Данные встречи сохранены');
    },
    onError: (err) => toast.error(err?.response?.data?.message || err?.message || 'Ошибка сохранения'),
  });

  if (isLoading) return <EmptyState><Spin /></EmptyState>;

  return (
    <div>
      <PageHeader>
        <PageTitleGroup>
          <PageTitle>Встреча клуба</PageTitle>
          <PageSubtitle>Управление анонсом ближайшей клубной встречи (/meet и бегущая строка)</PageSubtitle>
        </PageTitleGroup>
        <HeaderActions>
          <ActionButton
            type="button"
            $variant="primary"
            disabled={saveMutation.isPending}
            onClick={() => saveMutation.mutate()}
          >
            <SaveOutlined /> {saveMutation.isPending ? 'Сохраняем...' : 'Сохранить'}
          </ActionButton>
        </HeaderActions>
      </PageHeader>

      <AdminCard>
        <FormGrid>
          <CheckboxRow>
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
            />
            <span>Опубликовать встречу на сайте</span>
          </CheckboxRow>

          <FormGrid $cols={2}>
            <FormField>
              <FieldLabel>Заголовок *</FieldLabel>
              <TextInput
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              />
            </FormField>
            <FormField>
              <FieldLabel>Дата и время *</FieldLabel>
              <TextInput
                type="datetime-local"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              />
            </FormField>
          </FormGrid>

          <FormGrid $cols={2}>
            <FormField>
              <FieldLabel>Адрес текстом *</FieldLabel>
              <TextInput
                value={form.address}
                onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              />
            </FormField>
            <FormField>
              <FieldLabel>Ссылка на карту</FieldLabel>
              <TextInput
                value={form.address_link}
                onChange={(e) => setForm((f) => ({ ...f, address_link: e.target.value }))}
              />
            </FormField>
          </FormGrid>

          <FormGrid $cols={2}>
            <FormField>
              <FieldLabel>Широта (lat) *</FieldLabel>
              <TextInput
                type="number"
                step="any"
                value={form.lat}
                onChange={(e) => setForm((f) => ({ ...f, lat: e.target.value }))}
              />
            </FormField>
            <FormField>
              <FieldLabel>Долгота (lng) *</FieldLabel>
              <TextInput
                type="number"
                step="any"
                value={form.lng}
                onChange={(e) => setForm((f) => ({ ...f, lng: e.target.value }))}
              />
            </FormField>
          </FormGrid>

          <FormField>
            <FieldLabel>Описание встречи</FieldLabel>
            <RichTextEditor
              value={form.descriptionMarkdown}
              onChange={(val) => setForm((f) => ({ ...f, descriptionMarkdown: val }))}
              enableMedia={true}
              enableAi={true}
              aiContext="meet"
            />
          </FormField>
        </FormGrid>
      </AdminCard>
    </div>
  );
}
