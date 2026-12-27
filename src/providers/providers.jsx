'use client';

import {QueryClient, QueryClientProvider} from "@tanstack/react-query";
import dynamic from "next/dynamic";
import {useEffect, useState} from "react";

const ReactQueryDevtools = dynamic(
  () =>
    import('@tanstack/react-query-devtools').then((m) => m.ReactQueryDevtools),
  { ssr: false }
);
import {domAnimation, LazyMotion} from "framer-motion";
import {Toaster} from "react-hot-toast";
import {ConfigProvider} from "antd";
import {theme} from "@/styles/theme";
import {ReactLenis, useLenis} from "lenis/react";
import 'dayjs/locale/ru';
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import Overlay from "@/components/overlay";
import AppContent from "@/components/app-content";
import CarPhotoReminder from "@/components/cars/car-photo-reminder";
import MeetPushPrompt from "@/components/notifications/meet-push-prompt";
import PwaManager from "@/components/pwa/pwa-manager";
import AnimateCursor from "@/components/animate-cursor";
import {tryAutoReloadOnChunkError} from "@/lib/chunk-error";

dayjs.extend(timezone);
dayjs.locale('ru');


const LENIS_PREVENT_SELECTOR = [
  '.ant-drawer',
  '.ant-modal-wrap',
  '.ant-modal-root',
  '.ant-select-dropdown',
  '.ant-picker-dropdown',
  '.ant-image-preview-root',
  '.ant-image-preview',
  '.pswp',
  '.ant-dropdown',
  'textarea',
  '[data-lenis-prevent]',
].join(', ');

const shouldPreventLenis = (node) => {
  if (!node || typeof node.closest !== 'function') return false;
  if (node.closest(LENIS_PREVENT_SELECTOR)) return true;

  let current = node;
  while (current && current !== document.body && current !== document.documentElement) {
    if (current instanceof HTMLElement) {
      const style = getComputedStyle(current);
      const overflowY = style.overflowY;
      if (
        (overflowY === 'auto' || overflowY === 'scroll') &&
        current.scrollHeight > current.clientHeight + 1
      ) {
        return true;
      }
    }
    current = current.parentElement;
  }

  return false;
};

const hasActiveBlockingOverlay = () => {
  if (typeof document === 'undefined') return false;
  if (document.documentElement.classList.contains('block')) return true;
  if (document.body.style.overflow === 'hidden') return true;
  if (document.querySelector('.ant-drawer-open, .pswp--open')) return true;
  const modalWraps = document.querySelectorAll(
    '.ant-modal-wrap, .ant-image-preview-wrap, .ant-image-preview',
  );
  for (const el of modalWraps) {
    const style = getComputedStyle(el);
    if (style.display !== 'none' && style.visibility !== 'hidden') return true;
  }
  return false;
};

const LenisScrollGuard = () => {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;

    const syncLock = () => {
      // AntD scrollLocker добавляет width: calc(100% - 15px) к body,
      // но html уже имеет scrollbar-gutter: stable — убираем двойную компенсацию.
      if (document.body.style.width && document.body.style.width.startsWith('calc(100%')) {
        document.body.style.width = '';
      }

      const locked = hasActiveBlockingOverlay();
      if (locked) {
        lenis.stop();
        if (document.documentElement.style.overflow !== 'hidden') {
          document.documentElement.style.overflow = 'hidden';
        }
        if (document.documentElement.style.overscrollBehavior !== 'none') {
          document.documentElement.style.overscrollBehavior = 'none';
        }
      } else {
        lenis.start();
        if (document.documentElement.style.overflow === 'hidden') {
          document.documentElement.style.overflow = '';
        }
        if (document.documentElement.style.overscrollBehavior === 'none') {
          document.documentElement.style.overscrollBehavior = '';
        }
      }
    };

    syncLock();

    const observer = new MutationObserver(syncLock);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'style'],
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style'],
    });

    return () => {
      observer.disconnect();
      document.documentElement.style.overflow = '';
      document.documentElement.style.overscrollBehavior = '';
      lenis.start();
    };
  }, [lenis]);

  return null;
};

const ChunkErrorListener = () => {
  useEffect(() => {
    const onError = (event) => {
      tryAutoReloadOnChunkError(event?.error || event?.message);
    };
    const onRejection = (event) => {
      tryAutoReloadOnChunkError(event?.reason);
    };
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, []);
  return null;
};

const Providers = ({children, initialTechnicalWork = null}) => {

  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30 * 60 * 1000,
            // refetchOnMount: false,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <>
      <ReactLenis
        root
        options={{
          autoRaf: true,
          prevent: shouldPreventLenis,
        }}
      >
        <LenisScrollGuard />
      </ReactLenis>
      <ChunkErrorListener />
      <QueryClientProvider client={queryClient}>
        <LazyMotion features={domAnimation}>
          <ConfigProvider theme={theme}>
            <AppContent initialTechnicalWork={initialTechnicalWork}>
              {children}
              <CarPhotoReminder />
              <MeetPushPrompt />
              <PwaManager />
              {/*<AnimateCursor />*/}
            </AppContent>
          </ConfigProvider>
        </LazyMotion>
        <Toaster toastOptions={{
          style: {
            fontSize: '1.4rem',
            textAlign: 'center',
            padding: '1.2rem',
            width: '100%',
            maxWidth: '40rem',
          },
        }}/>
        {process.env.NODE_ENV === 'development' && (
          <ReactQueryDevtools initialIsOpen={false}/>
        )}
      </QueryClientProvider>
      <Overlay />
    </>
  );
};

export default Providers;
