import ProfileContent from "@/components/profile/profile-content";
import {Suspense} from "react";
import Loading from "@/components/loading";
import {cookies} from "next/headers";
import {AuthToken} from "@/constants";
import {jwtVerifyServer} from "@/server-actions/utils/jwt-verify";
import {getNewTokensByRefresh} from "@/server-actions/utils/get-new-tokens-by-refresh";
import {getUserData} from "@/server-actions/utils/get-user-data";

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Личный кабинет',
  description: 'Профиль участника автомобильного сообщества VAGClub21',
  robots: { index: false, follow: false },
};

async function fetchInitialProfileUser() {
  try {
    const cookieStore = await cookies();
    let accessToken = cookieStore.get(AuthToken.ACCESS_TOKEN)?.value;
    const refreshToken = cookieStore.get(AuthToken.REFRESH_TOKEN)?.value;

    if (!refreshToken && !accessToken) {
      return null;
    }

    const verified = accessToken ? await jwtVerifyServer(accessToken) : null;
    if (!verified) {
      if (!refreshToken) return null;
      const refreshed = await getNewTokensByRefresh(refreshToken);
      accessToken = refreshed?.accessToken;
    }

    if (!accessToken) return null;

    const result = await getUserData(accessToken);
    return result?.user ?? null;
  } catch {
    return null;
  }
}

const Page = async ({searchParams}) => {

  const [params, initialUser] = await Promise.all([
    searchParams,
    fetchInitialProfileUser(),
  ]);

  const selectedSection = params.section;

  return <Suspense fallback={<Loading />}>
    <ProfileContent activeSection={selectedSection ?? null} initialUser={initialUser} />
  </Suspense>
};

export default Page;
