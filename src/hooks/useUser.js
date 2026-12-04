import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import UserService from '@/services/user.service';
import AuthTokenService from '@/services/auth-token.service';

export function useUser({ force = false, initialUser = null } = {}) {

  // Проверяем маркер сессии только на клиенте (js-cookie недоступен при SSR).
  // На защищённых страницах (force = true) запрашиваем профиль всегда,
  // даже если клиентский маркер auth отсутствует или устарел.
  const [checked, setChecked] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const updateSession = () => {
      setEnabled(force || AuthTokenService.hasSession());
    };

    updateSession();
    setChecked(true);

    window.addEventListener('auth-session-change', updateSession);
    return () => {
      window.removeEventListener('auth-session-change', updateSession);
    };
  }, [force]);

  const queryEnabled = force ? checked : enabled;

  const { data, isLoading, isError } = useQuery({
    queryKey: ['user'],
    queryFn: async () => {
      const response = await UserService.fetchUser();
      if (response?.data?.user && !AuthTokenService.hasSession()) {
        AuthTokenService.setSession();
      }
      return response;
    },
    retry: false,
    enabled: queryEnabled, // аноним на публичных страницах → запрос не уходит, никаких 401
    ...(initialUser
      ? {
          initialData: { data: { user: initialUser } },
          initialDataUpdatedAt: 0,
        }
      : {}),
  });

  const resolvedUser = queryEnabled
    ? (data?.data?.user ?? null)
    : (force ? initialUser : null);

  return {
    // пока не проверили маркер — держим загрузку; при наличии initialUser не скрываем контент
    isLoading: (!checked && !initialUser) || (queryEnabled && isLoading && !resolvedUser),
    isError,
    user: resolvedUser,
  };
}
