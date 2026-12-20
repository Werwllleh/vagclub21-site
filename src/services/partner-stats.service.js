import { instance } from '@/api/axios';
import { ymReach } from '@/utils/ym';

const PUBLIC_SERVER_API = `${process.env.NEXT_PUBLIC_URL_SERVER || ''}/api`;

export const PARTNER_CLICK_LABELS = {
  phone: 'Телефон',
  site: 'Сайт',
  yandex_maps: 'Яндекс Карты',
  telegram: 'Telegram',
  vk: 'ВКонтакте',
  instagram: 'Instagram',
  avito: 'Авито',
  max: 'MAX',
  email: 'Email',
};

export const PARTNER_STATS_PERIODS = [
  { key: '7', label: '7 дней' },
  { key: '30', label: '30 дней' },
  { key: '90', label: '90 дней' },
  { key: 'all', label: 'Всё время' },
];

export function appendPartnerUtm(rawUrl, slug) {
  const value = String(rawUrl || '').trim();
  if (!value) return value;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return value;
    }
    if (!parsed.searchParams.has('utm_source')) {
      parsed.searchParams.set('utm_source', 'vagclub21');
      parsed.searchParams.set('utm_medium', 'partner');
      if (slug) {
        parsed.searchParams.set('utm_campaign', String(slug));
      }
    }
    return parsed.toString();
  } catch {
    return value;
  }
}

function sendTrackBeacon(payload) {
  if (typeof window === 'undefined') return;
  const endpoint = `${PUBLIC_SERVER_API}/partners/track`;
  const body = JSON.stringify(payload);

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' });
      const queued = navigator.sendBeacon(endpoint, blob);
      if (queued) return;
    }
  } catch {}

  try {
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {}
}

export function trackPartnerView(slug) {
  if (!slug) return;
  sendTrackBeacon({ slug, type: 'view' });
  ymReach('reachGoal', 'partner_view', { slug });
}

export function trackPartnerClick(slug, target) {
  if (!slug || !target) return;
  sendTrackBeacon({ slug, type: 'click', target });
  ymReach('reachGoal', 'partner_click', { slug, target });
  ymReach('reachGoal', `partner_click_${target}`, { slug });
}

class PartnerStatsService {
  async getAdminPartnersStats(days = '30') {
    const res = await instance.get('/admin/partners/stats', { params: { days } });
    return res.data;
  }

  async getAdminPartnerDetailedStats(slug, days = '30') {
    const res = await instance.get(`/admin/partners/${encodeURIComponent(slug)}/stats`, {
      params: { days },
    });
    return res.data;
  }

  async getCompanyStats(companyId, days = '30') {
    const res = await instance.get(`/company/${companyId}/stats`, { params: { days } });
    return res.data;
  }
}

export default new PartnerStatsService();
