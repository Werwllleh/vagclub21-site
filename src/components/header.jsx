'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { PUBLIC_PAGES } from '@/config/pages/public.config';
import NavMenu from '@/components/nav-menu';
import Burger from '@/components/burger';
import MobileNavDrawer from '@/components/mobile-nav-drawer';
import { useBlockWrap } from '@/hooks/useBlockWrap';
import { useLenis } from 'lenis/react';
import { useUiStore } from '../store/ui.store';
import styled from 'styled-components';
import { customTheme } from '../styles/theme';
import Logo from './logo';

const HeaderContainer = styled.header`
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    margin-inline: auto;
    transform: ${({ $headerIsVisible }) => ($headerIsVisible ? 'translateY(1rem)' : 'translateY(calc(-100% - 2rem))')};
    max-width: min(95%, 172rem);
    opacity: ${({ $headerIsVisible }) => ($headerIsVisible ? 1 : 0)};
    visibility: ${({ $headerIsVisible }) => ($headerIsVisible ? 'visible' : 'hidden')};
    width: 100%;
    z-index: 6;
    background-color: rgba(255, 255, 255, 0.86);
    backdrop-filter: blur(1.2rem);
    -webkit-backdrop-filter: blur(1.2rem);
    border: 1px solid rgba(24, 34, 50, 0.06);
    border-radius: ${customTheme.radius.r15};
    box-shadow: 0 0.6rem 2.4rem rgba(24, 34, 50, 0.08);
    will-change: transform, opacity;
    transition: ${({ $mounted }) =>
      $mounted
        ? `opacity ${customTheme.transition.medium}, visibility ${customTheme.transition.medium}, transform ${customTheme.transition.medium}`
        : 'none'};

    @media (min-width: ${customTheme.breakpoint.mobile}) {
        transform: ${({ $headerIsVisible }) => ($headerIsVisible ? 'translateY(2rem)' : 'translateY(calc(-100% - 2rem))')};
    }
`;

const HeaderInner = styled.div`
    padding-block: 1rem;
    padding-inline: 1.4rem;

    @media (min-width: ${customTheme.breakpoint.mobile}) {
        padding-block: 1.2rem;
        padding-inline: 1.8rem;
    }

    @media (min-width: ${customTheme.breakpoint.semiDesktop}) {
        padding-block: 1.6rem;
        padding-inline: 2rem;
    }

    @media (min-width: ${customTheme.breakpoint.w1250}) {
        padding-block: 2rem;
        padding-inline: 3rem;
    }
`;

const HeaderBody = styled.div`
    display: flex;
    align-items: center;
    gap: 0 2rem;
`;

const HeaderLogo = styled(Link)`
    display: flex;
    align-items: center;
    max-width: max-content;
`;

const HeaderDesktopNavWrap = styled.div`
    margin-left: auto;
    display: none;

    @media (min-width: ${customTheme.breakpoint.semiDesktop}) {
        display: block;
    }
`;

const HeaderBurgerWrap = styled.div`
    margin-left: auto;
    display: flex;
    align-items: center;

    @media (min-width: ${customTheme.breakpoint.semiDesktop}) {
        display: none;
    }
`;

const Header = () => {
  const mobileMenuActive = useUiStore((state) => state.mobileMenuActive);
  const setMobileMenuActive = useUiStore((state) => state.setMobileMenuActive);

  const [mounted, setMounted] = useState(false);
  const [headerIsVisible, setHeaderIsVisible] = useState(false);

  const burgerBtnRef = useRef(null);

  useLenis((lenis) => {
    if (mobileMenuActive) {
      setHeaderIsVisible(true);
      lenis._isLocked = true;
      return;
    }

    if (lenis.animatedScroll >= 300) {
      if (lenis.direction === 1) {
        setHeaderIsVisible(false);
      } else if (lenis.direction === -1) {
        setHeaderIsVisible(true);
      }
    } else {
      setHeaderIsVisible(true);
    }

    lenis._isLocked = false;
  });

  useEffect(() => {
    requestAnimationFrame(() => {
      setMounted(true);
      setHeaderIsVisible(true);
    });
  }, []);

  const closeMobileMenu = useCallback(() => {
    setMobileMenuActive(false);
  }, [setMobileMenuActive]);

  const toggleMobileMenu = useCallback(() => {
    setMobileMenuActive(!mobileMenuActive);
  }, [mobileMenuActive, setMobileMenuActive]);

  useBlockWrap(mobileMenuActive);

  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${customTheme.breakpoint.semiDesktop})`);
    const handleMediaChange = (e) => {
      if (e.matches) {
        setMobileMenuActive(false);
      }
    };

    if (mq.matches) {
      setMobileMenuActive(false);
    }

    mq.addEventListener('change', handleMediaChange);
    return () => {
      mq.removeEventListener('change', handleMediaChange);
    };
  }, [setMobileMenuActive]);

  return (
    <>
      <HeaderContainer
        $mounted={mounted}
        $headerIsVisible={headerIsVisible || mobileMenuActive}
      >
        <HeaderInner>
          <HeaderBody>
            <HeaderLogo
              href={PUBLIC_PAGES.HOME.URL}
              onClick={closeMobileMenu}
              aria-label="На главную — VAGCLUB21"
            >
              <Logo />
            </HeaderLogo>
            <HeaderDesktopNavWrap>
              <NavMenu onLinkClick={closeMobileMenu} />
            </HeaderDesktopNavWrap>
            <HeaderBurgerWrap>
              <Burger ref={burgerBtnRef} onClick={toggleMobileMenu} />
            </HeaderBurgerWrap>
          </HeaderBody>
        </HeaderInner>
      </HeaderContainer>

      <MobileNavDrawer
        isOpen={mobileMenuActive}
        onClose={closeMobileMenu}
        returnFocusRef={burgerBtnRef}
      />
    </>
  );
};

export default Header;
