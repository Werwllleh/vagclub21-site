'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PUBLIC_PAGES } from '@/config/pages/public.config';
import { desktopRightMenuItems } from '@/data/content';
import Burger from '@/components/burger';
import MobileNavDrawer from '@/components/mobile-nav-drawer';
import DesktopMegaMenu from '@/components/desktop-mega-menu';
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
    max-width: min(95%, 176rem);
    opacity: ${({ $headerIsVisible }) => ($headerIsVisible ? 1 : 0)};
    visibility: ${({ $headerIsVisible }) => ($headerIsVisible ? 'visible' : 'hidden')};
    width: 100%;
    z-index: 7;
    background-color: rgba(255, 255, 255, 0.96);
    border: 1px solid rgba(24, 34, 50, 0.1);
    border-radius: ${customTheme.radius.r15};
    box-shadow: 0 0.8rem 2.8rem rgba(24, 34, 50, 0.08);
    overflow: hidden;
    will-change: transform, opacity;
    transition: ${({ $mounted }) =>
      $mounted
        ? `opacity ${customTheme.transition.medium}, visibility ${customTheme.transition.medium}, transform ${customTheme.transition.medium}`
        : 'none'};

    @media (min-width: ${customTheme.breakpoint.mobile}) {
        transform: ${({ $headerIsVisible }) => ($headerIsVisible ? 'translateY(2rem)' : 'translateY(calc(-100% - 2rem))')};
    }

    @media (min-width: ${customTheme.breakpoint.semiDesktop}) {
        background-color: rgba(255, 255, 255, 0.92);
        backdrop-filter: blur(1.2rem);
        -webkit-backdrop-filter: blur(1.2rem);
    }
`;

const HeaderBody = styled.div`
    display: flex;
    align-items: stretch;
    min-height: 6rem;
    padding-inline: 1.4rem;

    @media (min-width: ${customTheme.breakpoint.mobile}) {
        padding-inline: 1.8rem;
    }

    @media (min-width: ${customTheme.breakpoint.semiDesktop}) {
        min-height: 6.4rem;
        padding-inline: 0;
    }

    @media (min-width: ${customTheme.breakpoint.w1250}) {
        min-height: 6.8rem;
    }
`;

const HeaderLogo = styled(Link)`
    display: flex;
    align-items: center;
    max-width: max-content;

    @media (min-width: ${customTheme.breakpoint.semiDesktop}) {
        padding-inline: 2.6rem;
        border-right: 1px solid rgba(24, 34, 50, 0.08);
    }
`;

const HeaderDesktopTrigger = styled.button`
    display: none;

    @media (min-width: ${customTheme.breakpoint.semiDesktop}) {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 22rem;
        padding-inline: 2.8rem;
        border-right: 1px solid rgba(24, 34, 50, 0.08);
        font-family: ${customTheme.font.secondary};
        font-size: 1.5rem;
        font-weight: 600;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: ${({ $active }) => ($active ? customTheme.color.white : customTheme.color.black)};
        overflow: hidden;
        cursor: pointer;
    }

    .btn-panel {
        position: absolute;
        inset: 0;
        background-color: #182232;
        transform: translateY(${({ $active }) => ($active ? '0%' : '102%')});
        transition: transform 0.62s cubic-bezier(0.16, 1, 0.3, 1);
        z-index: 0;
    }

    .btn-label {
        position: relative;
        z-index: 1;
        display: inline-flex;
        align-items: center;
        gap: 0.8rem;
        transition: color 0.45s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @media (hover: hover) {
        &:hover {
            color: ${customTheme.color.white};

            .btn-panel {
                transform: translateY(0%);
            }
        }
    }
`;

const TriggerChevron = styled.svg`
    width: 1.15rem;
    height: 1.15rem;
    transform: rotate(${({ $isOpen }) => ($isOpen ? '180deg' : '0deg')});
    transition: transform 0.38s cubic-bezier(0.16, 1, 0.3, 1);
`;

const HeaderSpacer = styled.div`
    flex: 1;
`;

const HeaderDesktopRight = styled.nav`
    display: none;

    @media (min-width: ${customTheme.breakpoint.semiDesktop}) {
        display: flex;
        align-items: stretch;
    }
`;

const HeaderRightLink = styled(Link)`
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 16rem;
    padding-inline: 2.6rem;
    border-left: 1px solid rgba(24, 34, 50, 0.08);
    font-family: ${customTheme.font.secondary};
    font-size: 1.5rem;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: ${({ $active }) => ($active ? customTheme.color.white : customTheme.color.black)};
    overflow: hidden;

    .btn-panel {
        position: absolute;
        inset: 0;
        background-color: ${({ $active }) => ($active ? customTheme.color.primary : '#182232')};
        transform: translateY(${({ $active }) => ($active ? '0%' : '102%')});
        transition:
            transform 0.62s cubic-bezier(0.16, 1, 0.3, 1),
            background-color 0.4s ease;
        z-index: 0;
    }

    .btn-label {
        position: relative;
        z-index: 1;
        transition: color 0.45s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @media (hover: hover) {
        &:hover {
            color: ${customTheme.color.white};

            .btn-panel {
                transform: translateY(0%);
            }
        }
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
  const pathname = usePathname() || '/';
  const mobileMenuActive = useUiStore((state) => state.mobileMenuActive);
  const setMobileMenuActive = useUiStore((state) => state.setMobileMenuActive);

  const [mounted, setMounted] = useState(false);
  const [headerIsVisible, setHeaderIsVisible] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);

  const burgerBtnRef = useRef(null);
  const megaCloseTimerRef = useRef(null);

  const clearMegaCloseTimer = useCallback(() => {
    if (megaCloseTimerRef.current) {
      clearTimeout(megaCloseTimerRef.current);
      megaCloseTimerRef.current = null;
    }
  }, []);

  const openMegaMenu = useCallback(() => {
    clearMegaCloseTimer();
    setMegaMenuOpen(true);
  }, [clearMegaCloseTimer]);

  const keepMegaMenuOpen = useCallback(() => {
    clearMegaCloseTimer();
  }, [clearMegaCloseTimer]);

  const scheduleCloseMegaMenu = useCallback(() => {
    clearMegaCloseTimer();
    megaCloseTimerRef.current = setTimeout(() => {
      setMegaMenuOpen(false);
    }, 180);
  }, [clearMegaCloseTimer]);

  const closeMegaMenu = useCallback(() => {
    clearMegaCloseTimer();
    setMegaMenuOpen(false);
  }, [clearMegaCloseTimer]);

  const toggleMegaMenu = useCallback(() => {
    clearMegaCloseTimer();
    setMegaMenuOpen((prev) => !prev);
  }, [clearMegaCloseTimer]);

  useEffect(() => () => clearMegaCloseTimer(), [clearMegaCloseTimer]);

  useLenis((lenis) => {
    if (mobileMenuActive || megaMenuOpen) {
      setHeaderIsVisible(true);
      lenis._isLocked = Boolean(mobileMenuActive);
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

  useEffect(() => {
    setMegaMenuOpen(false);
  }, [pathname]);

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
      } else {
        setMegaMenuOpen(false);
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
        $headerIsVisible={headerIsVisible || mobileMenuActive || megaMenuOpen}
      >
        <HeaderBody>
          <HeaderLogo
            href={PUBLIC_PAGES.HOME.URL}
            onClick={() => {
              closeMobileMenu();
              closeMegaMenu();
            }}
            aria-label="На главную — VAGCLUB21"
          >
            <Logo />
          </HeaderLogo>

          <HeaderDesktopTrigger
            type="button"
            $active={megaMenuOpen}
            onMouseEnter={openMegaMenu}
            onMouseLeave={scheduleCloseMegaMenu}
            onClick={toggleMegaMenu}
            aria-expanded={megaMenuOpen}
            aria-haspopup="dialog"
          >
            <span className="btn-panel" aria-hidden="true" />
            <span className="btn-label">
              <span>Клуб</span>
              <TriggerChevron $isOpen={megaMenuOpen} viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path
                  d="M2.5 4.5L6 8L9.5 4.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </TriggerChevron>
            </span>
          </HeaderDesktopTrigger>

          <HeaderSpacer />

          <HeaderDesktopRight aria-label="Основная навигация">
            {desktopRightMenuItems.map((item) => {
              const isActive = pathname === item.path || pathname.startsWith(`${item.path}/`);
              return (
                <HeaderRightLink
                  key={item.key}
                  href={item.path}
                  $active={isActive}
                  onClick={closeMegaMenu}
                >
                  <span className="btn-panel" aria-hidden="true" />
                  <span className="btn-label">{item.label}</span>
                </HeaderRightLink>
              );
            })}
          </HeaderDesktopRight>

          <HeaderBurgerWrap>
            <Burger ref={burgerBtnRef} onClick={toggleMobileMenu} />
          </HeaderBurgerWrap>
        </HeaderBody>
      </HeaderContainer>

      <DesktopMegaMenu
        isOpen={megaMenuOpen}
        onClose={closeMegaMenu}
        onPanelMouseEnter={keepMegaMenuOpen}
        onPanelMouseLeave={scheduleCloseMegaMenu}
      />

      <MobileNavDrawer
        isOpen={mobileMenuActive}
        onClose={closeMobileMenu}
        returnFocusRef={burgerBtnRef}
      />
    </>
  );
};

export default Header;
