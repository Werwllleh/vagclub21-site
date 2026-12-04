'use client'
import { usePathname } from "next/navigation";
import { useTechnicalWorkStatus } from "@/hooks/useTechnicalWorkStatus";
import TechnicalWork from "./pages/_technical-work";
import Loading from "@/components/loading";
import SnowMode from "./snow-mode";
import CookieAlert from "@/components/cookie-alert";

const BYPASS_TECHNICAL_WORK_PREFIXES = ['/admin', '/login'];

const AppContent = ({ children, initialTechnicalWork = null }) => {
  const pathname = usePathname() || '';
  const bypassTechnicalWork = BYPASS_TECHNICAL_WORK_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  const { isLoading, status } = useTechnicalWorkStatus(initialTechnicalWork);

  if (!bypassTechnicalWork) {
    if (isLoading) {
      return <Loading />;
    }

    if (!Boolean(status)) {
      return <TechnicalWork />;
    }
  }

  return (
    <>
      {children}
      <CookieAlert />
      <SnowMode />
    </>
  );
};

export default AppContent;
