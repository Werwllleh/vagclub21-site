import {applySessionCookies, getTokensFromRequest} from '@/server-actions/utils/get-tokens-from-request'
import {jwtVerifyServer} from '@/server-actions/utils/jwt-verify'
import {nextRedirect} from '@/server-actions/utils/next-redirect'
import {NextResponse} from "next/server";
import {PUBLIC_PAGES} from "@/config/pages/public.config";
import {getUserData} from "@/server-actions/utils/get-user-data";
import {hasAdminAccess, isFullAdmin} from "@/config/roles";
import {PROTECTED_PAGES} from "@/config/pages/protected.config";

// Разделы, доступные только ADMIN и SUPERADMIN (не контент-менеджеру).
const FULL_ADMIN_ONLY_PREFIXES = [
  `${PROTECTED_PAGES.ADMIN}/users`,
  `${PROTECTED_PAGES.ADMIN}/cars`,
  `${PROTECTED_PAGES.ADMIN}/partners`,
  `${PROTECTED_PAGES.ADMIN}/settings`,
];

// Пропускает в /admin только пользователей с ролью CONTENT_MANAGER / ADMIN / SUPERADMIN.
// Аноним/без профиля → /login; авторизован без прав → на главную.
export async function protectAdminPages(request) {
  try {
    const tokens = await getTokensFromRequest(request);
    if (!tokens) {
      return nextRedirect(PUBLIC_PAGES.LOGIN, request.url);
    }

    const verifiedData = await jwtVerifyServer(tokens.accessToken);
    if (!verifiedData) {
      return nextRedirect(PUBLIC_PAGES.LOGIN, request.url);
    }

    const result = await getUserData(tokens.accessToken);
    const userData = result?.user;

    if (!userData) {
      return nextRedirect(PUBLIC_PAGES.LOGIN, request.url);
    }

    if (!hasAdminAccess(userData.roles)) {
      return nextRedirect('/', request.url);
    }

    const pathname = request.nextUrl.pathname;

    // Старый маршрут /admin/roles перенаправляем на /admin/users
    if (pathname.startsWith(`${PROTECTED_PAGES.ADMIN}/roles`)) {
      return nextRedirect(
        isFullAdmin(userData.roles) ? `${PROTECTED_PAGES.ADMIN}/users` : PROTECTED_PAGES.ADMIN,
        request.url,
      );
    }

    // Разграничение прав: контент-менеджер не имеет доступа к пользователям, партнёрам и настройкам
    if (
      FULL_ADMIN_ONLY_PREFIXES.some((prefix) => pathname.startsWith(prefix)) &&
      !isFullAdmin(userData.roles)
    ) {
      return nextRedirect(PROTECTED_PAGES.ADMIN, request.url);
    }

    return applySessionCookies(NextResponse.next(), request, tokens);
  } catch (error) {
    console.error('Error in protectAdminPages:', error.message);
    return nextRedirect(PUBLIC_PAGES.LOGIN, request.url);
  }
}
