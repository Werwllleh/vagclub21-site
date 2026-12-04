import { AuthToken } from '@/constants'
import { getNewTokensByRefresh } from './get-new-tokens-by-refresh'
import { jwtVerifyServer } from './jwt-verify'

export async function getTokensFromRequest(request) {

  const refreshToken = request.cookies.get(AuthToken.REFRESH_TOKEN)?.value
  let accessToken = request.cookies.get(AuthToken.ACCESS_TOKEN)?.value
  let refreshed = false

  if (!refreshToken) {
    request.cookies.delete(AuthToken.ACCESS_TOKEN)
    return null
  }

  const verifiedAccess = accessToken ? await jwtVerifyServer(accessToken) : null

  if (!verifiedAccess) {
    try {
      const data = await getNewTokensByRefresh(refreshToken)
      accessToken = data.accessToken
      refreshed = true
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'invalid token') {
          console.log('не валидный токен')
          request.cookies.delete(AuthToken.ACCESS_TOKEN)
          return null
        }
      }
      return null
    }
  }

  return { accessToken, refreshToken, refreshed }
}

export function applySessionCookies(response, request, tokens) {
  const rawHost =
    request.headers.get('x-forwarded-host') ||
    request.headers.get('host') ||
    request.nextUrl.hostname ||
    '';
  const hostname = rawHost.split(':')[0].toLowerCase();
  const isLocal = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1';
  const isHttps =
    request.nextUrl.protocol === 'https:' ||
    request.headers.get('x-forwarded-proto') === 'https' ||
    !isLocal;
  const cookieDomain = process.env.NEXT_PUBLIC_URL_COOKIE_DOMAIN;
  const normalizedDomain = cookieDomain?.replace(/^\./, '').toLowerCase();
  const domainMatches =
    normalizedDomain &&
    (hostname === normalizedDomain || hostname.endsWith(`.${normalizedDomain}`));
  const domainOpt = domainMatches ? { domain: cookieDomain } : {};

  if (tokens?.refreshed && tokens?.accessToken) {
    response.cookies.set(AuthToken.ACCESS_TOKEN, tokens.accessToken, {
      ...domainOpt,
      httpOnly: true,
      secure: isHttps,
      sameSite: 'lax',
      maxAge: 60 * 60,
      path: '/',
    });
  }

  // Синхронизируем клиентский маркер сессии, если он отсутствует при валидной httpOnly-сессии
  if (!request.cookies.get('auth')?.value) {
    response.cookies.set('auth', '1', {
      ...domainOpt,
      httpOnly: false,
      secure: isHttps,
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60,
      path: '/',
    });
  }

  return response;
}
