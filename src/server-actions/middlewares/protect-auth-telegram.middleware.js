import {applySessionCookies, getTokensFromRequest} from "@/server-actions/utils/get-tokens-from-request";
import {nextRedirect} from "@/server-actions/utils/next-redirect";
import {PUBLIC_PAGES} from "@/config/pages/public.config";
import {jwtVerifyServer} from "@/server-actions/utils/jwt-verify";
import {PROTECTED_PAGES} from "@/config/pages/protected.config";
import {getUserData} from "@/server-actions/utils/get-user-data";
import {NextResponse} from "next/server";

const clearDeadCookies = (res) => {
  res.cookies.delete('accessToken');
  res.cookies.delete('refreshToken');
  res.cookies.delete('auth');
  return res;
};

export async function ProtectAuthTelegramMiddleware(request) {
  try {
    const tokens = await getTokensFromRequest(request);
    if (!tokens) return NextResponse.next();

    const verifiedData = await jwtVerifyServer(tokens.accessToken);
    if (!verifiedData) return clearDeadCookies(NextResponse.next());

    const result = await getUserData(tokens.accessToken);

    if (result?.needsRegistration) {
      return applySessionCookies(nextRedirect(PUBLIC_PAGES.REGISTER, request.url), request, tokens);
    }

    if (!result?.user) {
      return clearDeadCookies(NextResponse.next());
    }

    return applySessionCookies(nextRedirect(PROTECTED_PAGES.PROFILE, request.url), request, tokens);
  } catch (error) {
    console.error('Error in ProtectAuthTelegramMiddleware:', error?.message);
    return NextResponse.next();
  }
}
