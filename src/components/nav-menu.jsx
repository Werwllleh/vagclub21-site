"use client";
import { useEffect, useRef, useState } from 'react';
import { menuList } from '@/data/content';
import styled from 'styled-components';
import { customTheme } from '@/styles/theme';
import { useUiStore } from '@/store/ui.store';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const CLOSE_DELAY = 140;

const NavMenuContainer = styled.nav``;

const NavMenuList = styled.ul`
    display: flex;
    align-items: center;
    flex-direction: row;
    gap: 0 clamp(1rem, 5vw, 2rem);
`;

const NavMenuItem = styled.li`
    position: relative;

    & > a, & > span {
        position: relative;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 1.6rem;
        color: ${({ $active }) => ($active ? customTheme.color.primary : customTheme.color.black)};
        padding-block: .5rem;
        padding-inline: .7rem;
        white-space: nowrap;
        cursor: pointer;
        transition: color 0.22s ease;

        @media (min-width: ${customTheme.breakpoint.mobile}) {
            font-size: clamp(1.6rem, 1.5vw, 1.85rem);
            padding-inline: clamp(.7rem, 1.4vw, 1.2rem);
            padding-block: .7rem;
        }

        &::after {
            content: '';
            position: absolute;
            left: 0.9rem;
            right: 0.9rem;
            bottom: 0.2rem;
            height: 2px;
            border-radius: 2px;
            background-color: ${customTheme.color.primary};
            transform: scaleX(${({ $active }) => ($active ? 1 : 0)});
            transform-origin: left center;
            transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1);
        }

        @media (hover: hover) {
            &:hover {
                color: ${customTheme.color.primary};

                &::after {
                    transform: scaleX(1);
                }
            }
        }
    }
`;

const NavChevron = styled.svg`
    width: 1.2rem;
    height: 1.2rem;
    flex-shrink: 0;
    opacity: 0.55;
    transform: rotate(${({ $isOpen }) => ($isOpen ? '180deg' : '0deg')});
    transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease;
`;

const NavSubMenu = styled.ul`
    position: absolute;
    top: calc(100% + 0.8rem);
    left: 50%;
    width: 24.5rem;
    transform: translateX(-50%) ${({ $isOpen }) => ($isOpen ? 'translateY(0) scale(1)' : 'translateY(8px) scale(0.98)')};
    background-color: ${customTheme.color.white};
    border: 1px solid rgba(24, 34, 50, 0.08);
    box-shadow: 0 1.4rem 3.4rem rgba(24, 34, 50, 0.12);
    z-index: 6;
    display: flex;
    flex-direction: column;
    gap: .25rem 0;
    padding: .8rem;
    border-radius: ${customTheme.radius.r15};

    &::before {
        content: '';
        position: absolute;
        top: -1rem;
        left: 0;
        right: 0;
        height: 1rem;
    }

    opacity: ${({ $isOpen }) => ($isOpen ? 1 : 0)};
    visibility: ${({ $isOpen }) => ($isOpen ? 'visible' : 'hidden')};
    pointer-events: ${({ $isOpen }) => ($isOpen ? 'auto' : 'none')};

    transition:
      visibility 0.22s cubic-bezier(0.22, 1, 0.36, 1),
      opacity 0.22s cubic-bezier(0.22, 1, 0.36, 1),
      transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
`;

const NavSubItem = styled.li`
    a {
        display: flex;
        align-items: center;
        font-size: 1.5rem;
        color: ${({ $active }) => ($active ? customTheme.color.primary : customTheme.color.black)};
        background-color: ${({ $active }) => ($active ? 'rgba(0, 76, 157, 0.06)' : 'transparent')};
        padding: 0.75rem 1.1rem;
        border-radius: 0.8rem;
        white-space: nowrap;
        transition: color 0.18s ease, background-color 0.18s ease, transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);

        @media (hover: hover) {
            &:hover {
                color: ${customTheme.color.primary};
                background-color: rgba(0, 76, 157, 0.06);
                transform: translateX(3px);
            }
        }
    }
`;

const NavMenu = ({ onLinkClick }) => {
  const pathname = usePathname() || '/';
  const setOverlayActive = useUiStore((state) => state.setOverlayActive);
  const closeTimerRef = useRef(null);
  const [openKey, setOpenKey] = useState(null);

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const open = (key) => {
    clearCloseTimer();
    setOpenKey(key);
  };

  const scheduleClose = (key) => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setOpenKey((current) => (current === key ? null : current));
    }, CLOSE_DELAY);
  };

  const closeNow = () => {
    clearCloseTimer();
    setOpenKey(null);
    setOverlayActive(false);
  };

  useEffect(() => {
    setOverlayActive(false);
  }, [setOverlayActive]);

  useEffect(() => {
    return () => {
      clearCloseTimer();
    };
  }, []);

  return (
    <NavMenuContainer aria-label="Основная навигация">
      <NavMenuList>
        {menuList.map((item) => {
          const hasChildren = Boolean(item.children?.length);
          const isOpen = openKey === item.key;
          const isChildActive = hasChildren && item.children.some(
            (sub) => sub.path && (pathname === sub.path || pathname.startsWith(`${sub.path}/`))
          );
          const isItemActive = Boolean(
            (item.path && (pathname === item.path || (item.path !== '/' && pathname.startsWith(`${item.path}/`)))) ||
            isChildActive
          );

          return (
            <NavMenuItem
              key={item.key}
              $active={isItemActive}
              onMouseEnter={() => hasChildren && open(item.key)}
              onMouseLeave={() => hasChildren && scheduleClose(item.key)}
              onFocus={() => hasChildren && open(item.key)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) {
                  hasChildren && scheduleClose(item.key);
                }
              }}
            >
              {item.path ? (
                <Link
                  href={item.path}
                  onClick={() => item.path && onLinkClick?.()}
                >
                  {item.label}
                </Link>
              ) : (
                <span tabIndex={0}>
                  {item.label}
                  {hasChildren && (
                    <NavChevron $isOpen={isOpen} viewBox="0 0 12 12" fill="none" aria-hidden="true">
                      <path
                        d="M2.5 4.5L6 8L9.5 4.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </NavChevron>
                  )}
                </span>
              )}

              {hasChildren && (
                <NavSubMenu
                  $isOpen={isOpen}
                  role="menu"
                  aria-hidden={!isOpen}
                  onMouseEnter={clearCloseTimer}
                  onMouseLeave={() => scheduleClose(item.key)}
                >
                  {item.children.map((subItem) => {
                    const isExternal = subItem.target === '_blank';
                    const isSubActive = Boolean(
                      subItem.path && (pathname === subItem.path || pathname.startsWith(`${subItem.path}/`))
                    );
                    return (
                      <NavSubItem
                        key={subItem.key}
                        $active={isSubActive}
                        role="none"
                      >
                        <Link
                          href={subItem.path}
                          role="menuitem"
                          tabIndex={isOpen ? 0 : -1}
                          target={subItem.target || undefined}
                          rel={isExternal ? 'noopener noreferrer' : undefined}
                          onClick={() => {
                            closeNow();
                            onLinkClick?.();
                          }}
                        >
                          {subItem.label}
                        </Link>
                      </NavSubItem>
                    );
                  })}
                </NavSubMenu>
              )}
            </NavMenuItem>
          );
        })}
      </NavMenuList>
    </NavMenuContainer>
  );
};

export default NavMenu;
