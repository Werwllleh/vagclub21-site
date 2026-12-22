"use client"

import React, { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from "next/navigation";
import Script from "next/script";
import { ymReach } from "@/utils/ym";
import { YM_METHOD } from "@/constants";

const base = "https://vagclub21.ru";

const YandexMetrica = () => {
  const pathName = usePathname();
  const searchParams = useSearchParams();
  const prevUrlRef = useRef(null);

  useEffect(() => {
    const params = searchParams.toString();
    const url = base + pathName + (params ? "?" + params : "");

    // Первый хит отправляется автоматически в ym(..., "init", ...) с корректным document.referrer;
    // при последующих SPA-переходах отправляем hit вручную с предыдущим URL в referer.
    if (prevUrlRef.current === null) {
      prevUrlRef.current = url;
      return;
    }

    if (prevUrlRef.current !== url) {
      ymReach(YM_METHOD.HIT, url, { referer: prevUrlRef.current });
      prevUrlRef.current = url;
    }
  }, [pathName, searchParams]);

  return (
    <>
      <Script id="yandex-metrika" strategy="afterInteractive">
        {`
            (function(m,e,t,r,i,k,a){
              m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
              m[i].l=1*new Date();
              for (var j = 0; j < document.scripts.length; j++) {
                if (document.scripts[j].src === r) { return; }
              }
              k=e.createElement(t),a=e.getElementsByTagName(t)[0],
              k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
            })(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");

            ym(${Number(process.env.NEXT_PUBLIC_YMETRIKA)}, "init", {
              clickmap: true,
              trackLinks: true,
              accurateTrackBounce: true,
              webvisor: true
            });
          `}
      </Script>
      <noscript>
        <div>
          <img
            src={`https://mc.yandex.ru/watch/${Number(process.env.NEXT_PUBLIC_YMETRIKA)}`}
            style={{ position: "absolute", left: "-9999px" }}
            alt=""
          />
        </div>
      </noscript>
    </>
  );
};

export default YandexMetrica;
