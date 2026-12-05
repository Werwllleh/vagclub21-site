import { useQuery } from '@tanstack/react-query';
import UserService from '@/services/user.service';

export function useUserCars({ page = 1, limit = 20, number, initialData } = {}) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['user-cars', page, limit, number || ''],
    queryFn: () =>
      UserService.getUserCars({
        page,
        limit,
        number: number || undefined,
      }),
    ...(initialData ? { initialData: { data: initialData } } : {}),
    staleTime: 60 * 60 * 1000,
    placeholderData: (previousData) => previousData,
  });

  return {
    userCars: data,
    isLoading,
    isError,
  };
}
