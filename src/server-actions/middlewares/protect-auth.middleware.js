import {applySessionCookies, getTokensFromRequest} from '@/server-actions/utils/get-tokens-from-request'
import {jwtVerifyServer} from '@/server-actions/utils/jwt-verify'
import {nextRedirect} from '@/server-actions/utils/next-redirect'
import {NextResponse} from "next/server";
import {PUBLIC_PAGES} from "@/config/pages/public.config";
import {getUserData} from "@/server-actions/utils/get-user-data";

const clearDeadCookies = (res) => {
  res.cookies.delete('accessToken');
  res.cookies.delete('refreshToken');
  res.cookies.delete('auth');
  return res;
};

export async function protectAuthPages(request) {
  try {
    const tokens = await getTokensFromRequest(request);
    if (!tokens) {
      return nextRedirect(PUBLIC_PAGES.LOGIN, request.url);
    }

    const verifiedData = await jwtVerifyServer(tokens.accessToken);
    if (!verifiedData) {
      return clearDeadCookies(nextRedirect(PUBLIC_PAGES.LOGIN, request.url));
    }

    const result = await getUserData(tokens.accessToken);

    if (result?.needsRegistration) {
      return applySessionCookies(nextRedirect(PUBLIC_PAGES.REGISTER, request.url), request, tokens);
    }

    if (!result?.user) {
      return clearDeadCookies(nextRedirect(PUBLIC_PAGES.LOGIN, request.url));
    }

    return applySessionCookies(NextResponse.next(), request, tokens);
  } catch (error) {
    console.error('Error in protectAuthPages:', error.message);
    return nextRedirect(PUBLIC_PAGES.LOGIN, request.url);
  }
}
