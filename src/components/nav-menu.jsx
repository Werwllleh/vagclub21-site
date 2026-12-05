"use client";
import { useEffect, useRef, useState } from 'react';
import { menuList } from '@/data/content';
import styled from 'styled-components';
import { customTheme } from '@/styles/theme';
import { useUiStore } from '@/store/ui.store';
import Link from 'next/link';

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

    a, span {
        display: flex;
        align-items: center;
        font-size: 1.6rem;
        color: ${customTheme.color.black};
        padding-block: .5rem;
        padding-inline: .7rem;
        white-space: nowrap;
        cursor: pointer;

        @media (min-width: ${customTheme.breakpoint.mobile}) {
            font-size: clamp(1.6rem, 3vw, 2rem);
            padding-inline: clamp(.7rem, 5vw, 1.2rem);
            padding-block: .7rem;
        }

        @media (hover: hover) {
            &:hover {
                color: ${customTheme.color.primary};
            }
        }
    }
`;

const NavSubMenu = styled.ul`
    position: absolute;
    top: 100%;
    left: 50%;
    width: 24rem;
    transform: translateX(-50%);
    background-color: ${customTheme.color.white};
    border: 1px solid rgba(24, 34, 50, 0.08);
    box-shadow: 0 1.2rem 3rem rgba(24, 34, 50, 0.12);
    z-index: 6;
    display: flex;
    flex-direction: column;
    gap: .5rem 0;
    padding-block: 1rem;
    padding-inline: 1.5rem;
    border-radius: ${customTheme.radius.r15};
    overflow: hidden;

    opacity: ${({ $isOpen }) => ($isOpen ? 1 : 0)};
    visibility: ${({ $isOpen }) => ($isOpen ? 'visible' : 'hidden')};
    pointer-events: ${({ $isOpen }) => ($isOpen ? 'auto' : 'none')};

    transition: visibility ${customTheme.transition.small},
    opacity ${customTheme.transition.small};
`;

const NavMenu = ({ onLinkClick }) => {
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

          return (
            <NavMenuItem
              key={item.key}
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
                    return (
                      <NavMenuItem
                        key={subItem.key}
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
                      </NavMenuItem>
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
