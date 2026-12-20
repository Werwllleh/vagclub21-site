import { instance } from '@/api/axios';

const urlBase64ToUint8Array = (base64String) => {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
};

export const isPushSupported = () => {
  if (typeof window === 'undefined') return false;
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
};

export const isIosDevice = () => {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
};

export const isStandaloneMode = () => {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    window.navigator?.standalone === true
  );
};

export const getPushPermission = () => {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
};

const getSwRegistration = async () => {
  const existing = await navigator.serviceWorker.getRegistration('/sw.js');
  if (existing) return existing;
  return navigator.serviceWorker.register('/sw.js', { scope: '/' });
};

export const PUSH_CHANGED_EVENT = 'vagclub21:push-changed';

const emitPushChanged = (subscribed) => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(PUSH_CHANGED_EVENT, {
      detail: { subscribed: Boolean(subscribed), permission: getPushPermission() },
    }),
  );
};

class NotificationsService {
  async getVapidPublicKey() {
    const res = await instance.get('/notifications/vapid-public-key');
    return res.data?.publicKey || '';
  }

  async getCurrentSubscription() {
    if (!isPushSupported()) return null;
    try {
      const reg = await navigator.serviceWorker.getRegistration('/sw.js');
      if (!reg) return null;
      return await reg.pushManager.getSubscription();
    } catch {
      return null;
    }
  }

  async subscribeToPush() {
    if (!isPushSupported()) {
      throw new Error('Браузер не поддерживает Push-уведомления');
    }

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      throw new Error(
        permission === 'denied'
          ? 'Уведомления заблокированы в настройках браузера'
          : 'Разрешение на уведомления не выдано',
      );
    }

    const reg = await getSwRegistration();
    await navigator.serviceWorker.ready;

    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      const publicKey = await this.getVapidPublicKey();
      if (!publicKey) {
        throw new Error('Ключ уведомлений на сервере не настроен');
      }
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });
    }

    const json = sub.toJSON();
    await instance.post('/notifications/push/subscribe', { subscription: json });
    emitPushChanged(true);
    return json;
  }

  async syncPushSubscriptionIfGranted() {
    if (!isPushSupported() || Notification.permission !== 'granted') return null;
    try {
      const sub = await this.getCurrentSubscription();
      if (!sub) return null;
      const json = sub.toJSON();
      await instance.post('/notifications/push/subscribe', { subscription: json });
      emitPushChanged(true);
      return json;
    } catch {
      return null;
    }
  }

  async unsubscribeFromPush() {
    if (!isPushSupported()) return;
    const sub = await this.getCurrentSubscription();
    if (sub) {
      const endpoint = sub.endpoint;
      await sub.unsubscribe().catch(() => {});
      await instance.post('/notifications/push/unsubscribe', { endpoint }).catch(() => {});
    }
    emitPushChanged(false);
  }

  async updateTelegramPreference(notifyMeetTelegram) {
    const res = await instance.patch('/notifications/preferences', {
      notifyMeetTelegram: Boolean(notifyMeetTelegram),
    });
    return res.data;
  }

  async updateEmailPreference(notifyMeetEmail) {
    const res = await instance.patch('/notifications/preferences', {
      notifyMeetEmail: Boolean(notifyMeetEmail),
    });
    return res.data;
  }

  // Админка
  async getMeetNotificationStats() {
    const res = await instance.get('/admin/meet/notifications/stats');
    return res.data;
  }

  async sendMeetNotification(payload) {
    const res = await instance.post('/admin/meet/notifications/send', payload);
    return res.data;
  }
}

export default new NotificationsService();
