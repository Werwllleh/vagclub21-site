'use client';

import { useState } from 'react';
import styled from 'styled-components';
import { Modal, Spin } from 'antd';
import { BarChartOutlined, DownloadOutlined, EyeOutlined, LinkOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { customTheme } from '@/styles/theme';
import PartnerStatsService, {
  PARTNER_CLICK_LABELS,
  PARTNER_STATS_PERIODS,
} from '@/services/partner-stats.service';

const Wrap = styled.div`
  font-family: ${customTheme.font.secondary};
  display: flex;
  flex-direction: column;
  gap: 1.6rem;
`;

const TopBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
`;

const PeriodRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
`;

const PeriodPill = styled.button`
  padding: 0.55rem 1.2rem;
  border-radius: 999px;
  border: 1px solid ${({ $active }) => ($active ? customTheme.color.primary : '#dbe3ef')};
  background: ${({ $active }) => ($active ? customTheme.color.primary : '#ffffff')};
  color: ${({ $active }) => ($active ? '#ffffff' : '#334155')};
  font-size: 1.25rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.25s ease, color 0.25s ease, border-color 0.25s ease;

  &:hover {
    border-color: ${customTheme.color.primary};
  }
`;

const CsvButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.6rem 1.3rem;
  border-radius: 0.9rem;
  border: 1px solid #cbd8ea;
  background: #f8fbff;
  color: ${customTheme.color.primary};
  font-size: 1.28rem;
  font-weight: 600;
  line-height: 1.2;
  cursor: pointer;
  transition: background-color 0.25s ease, border-color 0.25s ease;

  &:hover:not(:disabled) {
    background: #eaf3ff;
    border-color: ${customTheme.color.primary};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const KpiGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.2rem;

  @media (max-width: 560px) {
    grid-template-columns: 1fr;
  }
`;

const KpiCard = styled.div`
  padding: 1.4rem 1.6rem;
  border-radius: 1.4rem;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;

const KpiLabel = styled.span`
  font-size: 1.22rem;
  color: #64748b;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
`;

const KpiValue = styled.strong`
  font-size: 2.4rem;
  line-height: 1.15;
  color: #182232;
  font-weight: 700;
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
`;

const SectionTitle = styled.h4`
  margin: 0;
  font-size: 1.45rem;
  font-weight: 700;
  color: #182232;
`;

const ChannelList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
`;

const ChannelRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
`;

const ChannelHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 1.3rem;
  color: #334155;

  b {
    color: #182232;
  }
`;

const ProgressTrack = styled.div`
  width: 100%;
  height: 0.7rem;
  border-radius: 999px;
  background: #edf2f8;
  overflow: hidden;
`;

const ProgressFill = styled.div`
  height: 100%;
  border-radius: 999px;
  background: ${customTheme.color.primary};
  width: ${({ $pct }) => `${Math.max(4, Math.min(100, $pct))}%`};
  transition: width 0.5s cubic-bezier(0.16, 1, 0.3, 1);
`;

const DailyWrap = styled.div`
  max-height: 22rem;
  overflow-y: auto;
  border: 1px solid #e2e8f0;
  border-radius: 1.2rem;
`;

const DailyTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 1.3rem;

  th, td {
    padding: 0.85rem 1.2rem;
    text-align: left;
    border-bottom: 1px solid #eef2f7;
  }

  th {
    background: #f8fafc;
    color: #64748b;
    font-weight: 600;
    position: sticky;
    top: 0;
  }

  tr:last-child td {
    border-bottom: none;
  }
`;

const EmptyHint = styled.p`
  margin: 0;
  padding: 1.4rem;
  text-align: center;
  border-radius: 1.2rem;
  background: #f8fafc;
  color: #64748b;
  font-size: 1.3rem;
`;

const CenterBox = styled.div`
  padding: 4rem 1rem;
  display: flex;
  justify-content: center;
`;

function formatDateRu(iso) {
  if (!iso) return '—';
  const [y, m, d] = String(iso).split('-');
  if (!y || !m || !d) return iso;
  return `${d}.${m}.${y}`;
}

function downloadCsv(partnerTitle, slug, periodLabel, data) {
  if (!data) return;
  const rows = [
    ['Партнёр', partnerTitle || slug],
    ['Период', periodLabel],
    ['Просмотры (уникальные в день)', data.views ?? 0],
    ['Переходы всего', data.totalClicks ?? 0],
    ['Конверсия (%)', `${data.ctr ?? 0}%`],
    [],
    ['Канал перехода', 'Количество кликов'],
  ];

  const channels = Object.entries(data.clicksByTarget || {});
  if (channels.length === 0) {
    rows.push(['Нет переходов за выбранный период', 0]);
  } else {
    for (const [key, count] of channels) {
      rows.push([PARTNER_CLICK_LABELS[key] || key, count]);
    }
  }

  rows.push([], ['Дата', 'Просмотры', 'Переходы']);
  for (const item of data.daily || []) {
    rows.push([formatDateRu(item.date), item.views ?? 0, item.clicks ?? 0]);
  }

  const csvContent =
    '\uFEFF' +
    rows
      .map((cols) =>
        cols
          .map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`)
          .join(';'),
      )
      .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `vagclub21-stats-${slug || 'partner'}-${data.days || 'all'}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function PartnerStatsModal({
  open,
  onClose,
  partner,
  mode = 'admin', // 'admin' | 'owner'
  companyId = null,
  initialPeriod = '30',
}) {
  const [period, setPeriod] = useState(String(initialPeriod || '30'));
  const slug = partner?.slug || '';
  const title = partner?.title || slug || 'Партнёр';

  const { data, isLoading, isError } = useQuery({
    queryKey: ['partner-stats-detail', mode, mode === 'owner' ? companyId : slug, period],
    queryFn: () =>
      mode === 'owner'
        ? PartnerStatsService.getCompanyStats(companyId, period)
        : PartnerStatsService.getAdminPartnerDetailedStats(slug, period),
    enabled: Boolean(open && (mode === 'owner' ? companyId : slug)),
  });

  const channelEntries = Object.entries(data?.clicksByTarget || {}).sort((a, b) => b[1] - a[1]);
  const maxChannelClicks = channelEntries.length > 0 ? channelEntries[0][1] : 0;
  const dailyReversed = [...(data?.daily || [])].reverse();
  const periodLabel = PARTNER_STATS_PERIODS.find((p) => p.key === period)?.label || period;

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      centered
      width={680}
      destroyOnHidden
      title={
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.8rem' }}>
          <BarChartOutlined style={{ color: customTheme.color.primary }} />
          <span>Статистика: {title}</span>
        </span>
      }
    >
      <Wrap>
        <TopBar>
          <PeriodRow>
            {PARTNER_STATS_PERIODS.map((p) => (
              <PeriodPill
                key={p.key}
                type="button"
                $active={period === p.key}
                onClick={() => setPeriod(p.key)}
              >
                {p.label}
              </PeriodPill>
            ))}
          </PeriodRow>

          <CsvButton
            type="button"
            disabled={!data}
            onClick={() => downloadCsv(title, slug, periodLabel, data)}
          >
            <DownloadOutlined /> Скачать CSV
          </CsvButton>
        </TopBar>

        {isLoading ? (
          <CenterBox><Spin /></CenterBox>
        ) : isError ? (
          <EmptyHint>Не удалось загрузить статистику. Попробуйте позже.</EmptyHint>
        ) : (
          <>
            <KpiGrid>
              <KpiCard>
                <KpiLabel><EyeOutlined /> Просмотры страницы</KpiLabel>
                <KpiValue>{data?.views ?? 0}</KpiValue>
              </KpiCard>
              <KpiCard>
                <KpiLabel><LinkOutlined /> Переходы по контактам</KpiLabel>
                <KpiValue>{data?.totalClicks ?? 0}</KpiValue>
              </KpiCard>
              <KpiCard>
                <KpiLabel><BarChartOutlined /> Конверсия (CTR)</KpiLabel>
                <KpiValue>{data?.ctr ?? 0}%</KpiValue>
              </KpiCard>
            </KpiGrid>

            <Section>
              <SectionTitle>Переходы по каналам</SectionTitle>
              {channelEntries.length === 0 ? (
                <EmptyHint>За выбранный период переходов по контактам ещё не было.</EmptyHint>
              ) : (
                <ChannelList>
                  {channelEntries.map(([key, count]) => (
                    <ChannelRow key={key}>
                      <ChannelHead>
                        <span>{PARTNER_CLICK_LABELS[key] || key}</span>
                        <b>{count}</b>
                      </ChannelHead>
                      <ProgressTrack>
                        <ProgressFill $pct={maxChannelClicks > 0 ? (count / maxChannelClicks) * 100 : 0} />
                      </ProgressTrack>
                    </ChannelRow>
                  ))}
                </ChannelList>
              )}
            </Section>

            <Section>
              <SectionTitle>Динамика по дням</SectionTitle>
              {dailyReversed.length === 0 ? (
                <EmptyHint>Пока нет данных за выбранный период.</EmptyHint>
              ) : (
                <DailyWrap data-lenis-prevent>
                  <DailyTable>
                    <thead>
                      <tr>
                        <th>Дата</th>
                        <th>Просмотры</th>
                        <th>Переходы</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dailyReversed.map((row) => (
                        <tr key={row.date}>
                          <td>{formatDateRu(row.date)}</td>
                          <td><b>{row.views}</b></td>
                          <td><b>{row.clicks}</b></td>
                        </tr>
                      ))}
                    </tbody>
                  </DailyTable>
                </DailyWrap>
              )}
            </Section>
          </>
        )}
      </Wrap>
    </Modal>
  );
}
