import { API_URL } from '@/constants';

export async function getUserData(accessToken) {
  try {
    const response = await fetch(`${API_URL}/protect/user`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
        Cookie: `accessToken=${accessToken}`,
      },
      credentials: 'include',
      cache: 'no-store',
    });

    const data = await response.json().catch(() => ({}));
    return {
      ...(data && typeof data === 'object' ? data : {}),
      _status: response.status,
    };
  } catch (error) {
    console.error('Error fetching user data:', error.message);
    return { user: null, _status: 500 };
  }
}
