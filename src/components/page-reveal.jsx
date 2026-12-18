'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { motion, useReducedMotion } from 'motion/react';
import { useLenis } from 'lenis/react';

const EASE_OAKAME = [0.16, 1, 0.3, 1];
const OUT_DURATION_MS = 230;
const FAILSAFE_MS = 1800;

const PageReveal = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const lenis = useLenis();
  const shouldReduceMotion = useReducedMotion();

  const [isLeaving, setIsLeaving] = useState(false);
  const [hasNavigated, setHasNavigated] = useState(false);

  const leavingRef = useRef(false);
  const prevPathnameRef = useRef(pathname);
  const pushTimerRef = useRef(null);
  const failsafeTimerRef = useRef(null);
  const targetHashRef = useRef('');

  const clearTimers = () => {
    clearTimeout(pushTimerRef.current);
    clearTimeout(failsafeTimerRef.current);
  };

  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      clearTimers();
      leavingRef.current = false;
      setIsLeaving(false);
      setHasNavigated(true);

      if (typeof window !== 'undefined' && !targetHashRef.current) {
        if (lenis) {
          lenis.scrollTo(0, { immediate: true });
        } else {
          window.scrollTo(0, 0);
        }
      }
      targetHashRef.current = '';
    }
  }, [pathname, lenis]);

  useEffect(() => {
    if (shouldReduceMotion) return undefined;

    const handleClick = (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;

      const link = target.closest('a[href]');
      if (!link) return;

      if (
        link.target === '_blank' ||
        link.hasAttribute('download') ||
        link.hasAttribute('data-no-transition') ||
        link.closest('.ant-image-preview-root, .ant-image-preview, .pswp')
      ) {
        return;
      }

      const rawHref = link.getAttribute('href');
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
        return;
      }

      let url;
      try {
        url = new URL(link.href, window.location.href);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;

      event.preventDefault();
      if (leavingRef.current) return;

      clearTimers();
      leavingRef.current = true;
      targetHashRef.current = url.hash || '';
      setIsLeaving(true);

      const nextUrl = `${url.pathname}${url.search}${url.hash}`;

      pushTimerRef.current = setTimeout(() => {
        router.push(nextUrl);
      }, OUT_DURATION_MS);

      failsafeTimerRef.current = setTimeout(() => {
        if (leavingRef.current) {
          leavingRef.current = false;
          setIsLeaving(false);
        }
      }, FAILSAFE_MS);
    };

    document.addEventListener('click', handleClick, true);
    return () => {
      document.removeEventListener('click', handleClick, true);
      clearTimers();
    };
  }, [router, shouldReduceMotion]);

  if (shouldReduceMotion) {
    return (
      <div className="page-reveal" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      key={pathname}
      className="page-reveal"
      initial={hasNavigated ? { opacity: 0, y: 10 } : false}
      animate={isLeaving ? { opacity: 0, y: -4 } : { opacity: 1, y: 0 }}
      transition={{
        duration: isLeaving ? OUT_DURATION_MS / 1000 : 0.58,
        ease: EASE_OAKAME,
      }}
      style={{ display: 'flex', flexDirection: 'column', flex: 1 }}
    >
      {children}
    </motion.div>
  );
};

export default PageReveal;
