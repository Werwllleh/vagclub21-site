'use client';

import { useEffect, useState } from 'react';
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
  FieldHint,
  FieldLabel,
  FormField,
  FormGrid,
  HeaderActions,
  PageHeader,
  PageSubtitle,
  PageTitle,
  PageTitleGroup,
  StatusBadge,
} from './admin-ui';

export default function AdminSettings() {
  const queryClient = useQueryClient();
  const [siteActive, setSiteActive] = useState(true);
  const [policyMarkdown, setPolicyMarkdown] = useState('');

  const { data: techData, isLoading: techLoading } = useQuery({
    queryKey: ['admin-cms-global-technical_work'],
    queryFn: () => AdminCmsService.getGlobal('technical_work'),
  });

  const { data: policyData, isLoading: policyLoading } = useQuery({
    queryKey: ['admin-cms-global-policy'],
    queryFn: () => AdminCmsService.getGlobal('policy'),
  });

  useEffect(() => {
    if (techData) setSiteActive(Boolean(techData.active));
  }, [techData]);

  useEffect(() => {
    if (policyData) setPolicyMarkdown(ensureLexical(policyData.description));
  }, [policyData]);

  const saveTechMutation = useMutation({
    mutationFn: () => AdminCmsService.updateGlobal('technical_work', { active: Boolean(siteActive) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cms-global-technical_work'] });
      toast.success('Режим работы сайта обновлён');
    },
    onError: () => toast.error('Ошибка сохранения режима работы'),
  });

  const savePolicyMutation = useMutation({
    mutationFn: () =>
      AdminCmsService.updateGlobal('policy', { description: ensureLexical(policyMarkdown) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cms-global-policy'] });
      toast.success('Политика конфиденциальности сохранена');
    },
    onError: () => toast.error('Ошибка сохранения политики'),
  });

  if (techLoading || policyLoading) return <EmptyState><Spin /></EmptyState>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.4rem' }}>
      <PageHeader style={{ marginBottom: 0 }}>
        <PageTitleGroup>
          <PageTitle>Настройки и политика</PageTitle>
          <PageSubtitle>Режим технических работ и текст политики конфиденциальности</PageSubtitle>
        </PageTitleGroup>
      </PageHeader>

      <AdminCard>
        <FormGrid>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1.2rem' }}>
            <div>
              <FieldLabel>Состояние сайта</FieldLabel>
              <div style={{ marginTop: '0.6rem' }}>
                <StatusBadge $tone={siteActive ? 'success' : 'danger'}>
                  {siteActive ? 'Сайт работает в штатном режиме' : 'Включён режим технических работ'}
                </StatusBadge>
              </div>
            </div>
            <HeaderActions>
              <CheckboxRow>
                <input
                  type="checkbox"
                  checked={siteActive}
                  onChange={(e) => setSiteActive(e.target.checked)}
                />
                <span>Сайт работает</span>
              </CheckboxRow>
              <ActionButton
                type="button"
                $variant="primary"
                $size="sm"
                disabled={saveTechMutation.isPending}
                onClick={() => saveTechMutation.mutate()}
              >
                <SaveOutlined /> Сохранить статус
              </ActionButton>
            </HeaderActions>
          </div>
          <FieldHint>
            Если снять галочку «Сайт работает», посетители увидят заглушку технических работ.
          </FieldHint>
        </FormGrid>
      </AdminCard>

      <AdminCard>
        <FormGrid>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1.2rem' }}>
            <FieldLabel style={{ fontSize: '1.6rem' }}>Политика конфиденциальности (/policy)</FieldLabel>
            <ActionButton
              type="button"
              $variant="primary"
              $size="sm"
              disabled={savePolicyMutation.isPending}
              onClick={() => savePolicyMutation.mutate()}
            >
              <SaveOutlined /> Сохранить политику
            </ActionButton>
          </div>
          <FormField>
            <RichTextEditor
              value={policyMarkdown}
              onChange={setPolicyMarkdown}
              minHeight="28rem"
              enableMedia={false}
              enableAi={true}
              aiContext="settings"
            />
          </FormField>
        </FormGrid>
      </AdminCard>
    </div>
  );
}
