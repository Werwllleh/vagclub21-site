'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styled, { keyframes } from 'styled-components';
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from 'motion/react';
import { menuList } from '@/data/content';
import { SOCIAL } from '@/constants';
import { PUBLIC_PAGES } from '@/config/pages/public.config';
import { customTheme } from '@/styles/theme';
import { useUser } from '@/hooks/useUser';
import Logo from '@/components/logo';
import SvgIcon from '@/components/svg-icon';

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];
const EASE_EXIT = [0.4, 0, 1, 1];

const shimmer = keyframes`
  0% { opacity: 0.45; }
  50% { opacity: 0.9; }
  100% { opacity: 0.45; }
`;

const Backdrop = styled(motion.div)`
  position: fixed;
  inset: 0;
  z-index: 59;
  background-color: rgba(24, 34, 50, 0.46);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  will-change: opacity;
`;

const DrawerPanel = styled(motion.aside)`
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 60;
  width: min(92vw, 38rem);
  height: 100vh;
  height: 100dvh;
  display: flex;
  flex-direction: column;
  background-color: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border-radius: 1.8rem 0 0 1.8rem;
  box-shadow: -1.2rem 0 4rem rgba(24, 34, 50, 0.18);
  overflow: hidden;
  outline: none;
  touch-action: pan-y;
  will-change: transform;

  &::before {
    content: '';
    position: absolute;
    left: 0.6rem;
    top: 50%;
    transform: translateY(-50%);
    width: 0.4rem;
    height: 4.4rem;
    border-radius: 999px;
    background-color: rgba(24, 34, 50, 0.14);
    pointer-events: none;
    z-index: 5;
  }

  @media (min-width: ${customTheme.breakpoint.mobile}) {
    width: min(82vw, 41rem);
    border-radius: 2rem 0 0 2rem;
  }

  @media (max-height: 540px) {
    width: min(78vw, 40rem);
    border-radius: 1.6rem 0 0 1.6rem;
    overflow-y: auto;
    overscroll-behavior: contain;
  }
`;

const TopBar = styled.div`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.2rem;
  min-height: 6.6rem;
  padding: max(1.2rem, env(safe-area-inset-top)) 1.8rem 1.2rem;
  border-bottom: 1px solid #e6eaf0;
  background-color: rgba(255, 255, 255, 0.92);

  @media (min-width: ${customTheme.breakpoint.mobile}) {
    padding-inline: 2.4rem;
  }

  @media (max-height: 540px) {
    min-height: 5.4rem;
    padding-block: 0.8rem;
  }
`;

const DrawerLogoLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  min-height: 4.4rem;

  &:focus-visible {
    outline: 2px solid ${customTheme.color.primary};
    outline-offset: 3px;
    border-radius: 0.8rem;
  }
`;

const CloseButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 4.4rem;
  height: 4.4rem;
  border-radius: 1.1rem;
  background-color: ${customTheme.color.lightBlue};
  border: 1px solid #dfe7f2;
  color: ${customTheme.color.primaryDark};
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.22s ease, border-color 0.22s ease, color 0.22s ease, transform 0.22s ease;

  svg {
    width: 1.9rem;
    height: 1.9rem;
    transition: transform 0.22s ease;
  }

  @media (hover: hover) {
    &:hover {
      background-color: ${customTheme.color.primary};
      border-color: ${customTheme.color.primary};
      color: ${customTheme.color.white};

      svg {
        transform: rotate(90deg);
      }
    }
  }

  &:active {
    transform: scale(0.95);
  }

  &:focus-visible {
    outline: 2px solid ${customTheme.color.primary};
    outline-offset: 2px;
  }
`;

const ScrollBody = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  padding: 1.8rem 1.8rem 2rem;
  display: flex;
  flex-direction: column;
  gap: 2.2rem;

  @media (min-width: ${customTheme.breakpoint.mobile}) {
    padding: 2rem 2.4rem 2.4rem;
  }

  @media (max-height: 540px) {
    flex: 0 0 auto;
    overflow-y: visible;
    padding-block: 1.2rem;
    gap: 1.4rem;
  }
`;

/* === PILOT PASS (PROFILE / AUTH CARD) === */

const PilotCard = styled(motion.div)`
  position: relative;
  border-radius: 1.6rem;
  padding: 1.6rem;
  background:
    radial-gradient(circle at 100% 0%, rgba(0, 100, 204, 0.34), transparent 62%),
    linear-gradient(155deg, #1b283b 0%, ${customTheme.color.primaryDark} 100%);
  color: ${customTheme.color.white};
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 1rem 2.6rem rgba(24, 34, 50, 0.16);
  display: flex;
  flex-direction: column;
  gap: 1.4rem;

  @media (max-height: 540px) {
    padding: 1.2rem;
    gap: 1rem;
  }
`;

const PilotHeaderLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: 1.2rem;
  color: ${customTheme.color.white};
  border-radius: 1rem;
  padding: 0.2rem;
  transition: opacity 0.2s ease;

  &:focus-visible {
    outline: 2px solid #5aa4ff;
    outline-offset: 3px;
  }

  &:active {
    opacity: 0.85;
  }
`;

const PilotAvatar = styled.span`
  width: 4.4rem;
  height: 4.4rem;
  border-radius: 50%;
  flex-shrink: 0;
  overflow: hidden;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: ${({ $bg }) => $bg || `linear-gradient(135deg, ${customTheme.color.primary}, ${customTheme.color.primaryLight})`};
  border: 2px solid rgba(255, 255, 255, 0.22);
  font-family: ${customTheme.font.secondary};
  font-size: 1.5rem;
  font-weight: 700;
  color: ${customTheme.color.white};
  letter-spacing: 0.02em;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const PilotMeta = styled.div`
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
`;

const PilotName = styled.span`
  font-family: ${customTheme.font.secondary};
  font-size: 1.6rem;
  font-weight: 700;
  line-height: 1.2;
  color: ${customTheme.color.white};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const PilotSub = styled.span`
  font-family: ${customTheme.font.primary};
  font-size: 1.05rem;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.65);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const PilotChevron = styled.span`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.8rem;
  height: 2.8rem;
  border-radius: 0.8rem;
  background-color: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.82);

  svg {
    width: 1.5rem;
    height: 1.5rem;
  }
`;

const PilotQuickGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.8rem;
`;

const PilotQuickLink = styled(Link)`
  min-height: 4.4rem;
  padding: 0.8rem 1rem;
  border-radius: 1rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.7rem;
  font-family: ${customTheme.font.secondary};
  font-size: 1.35rem;
  font-weight: 600;
  color: ${customTheme.color.white};
  background-color: ${({ $active }) => ($active ? customTheme.color.primary : 'rgba(255, 255, 255, 0.08)')};
  border: 1px solid ${({ $active }) => ($active ? customTheme.color.primaryLight : 'rgba(255, 255, 255, 0.13)')};
  transition: background-color 0.2s ease, border-color 0.2s ease, transform 0.15s ease;

  svg {
    width: 1.6rem;
    height: 1.6rem;
    flex-shrink: 0;
  }

  @media (hover: hover) {
    &:hover {
      background-color: ${({ $active }) => ($active ? customTheme.color.primaryLight : 'rgba(255, 255, 255, 0.15)')};
      border-color: rgba(255, 255, 255, 0.26);
    }
  }

  &:active {
    transform: scale(0.98);
  }

  &:focus-visible {
    outline: 2px solid #5aa4ff;
    outline-offset: 2px;
  }
`;

const PilotCount = styled.span`
  font-family: ${customTheme.font.primary};
  font-size: 1.05rem;
  font-weight: 600;
  padding: 0.15rem 0.55rem;
  border-radius: 99px;
  background-color: rgba(255, 255, 255, 0.14);
  color: rgba(255, 255, 255, 0.92);
`;

const GuestTopRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.9rem;
`;

const PlateBadge = styled.span`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.35rem 0.7rem;
  border-radius: 0.6rem;
  border: 1px solid rgba(255, 255, 255, 0.28);
  background-color: rgba(255, 255, 255, 0.06);
  font-family: ${customTheme.font.primary};
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: ${customTheme.color.white};
`;

const GuestTitle = styled.span`
  font-family: ${customTheme.font.secondary};
  font-size: 1.55rem;
  font-weight: 700;
  line-height: 1.2;
  color: ${customTheme.color.white};
`;

const GuestDesc = styled.p`
  font-family: ${customTheme.font.secondary};
  font-size: 1.25rem;
  line-height: 1.45;
  color: rgba(255, 255, 255, 0.74);
  margin: 0;
`;

const GuestCtaLink = styled(Link)`
  min-height: 4.4rem;
  width: 100%;
  padding: 0 1.6rem;
  border-radius: 1rem;
  background-color: ${customTheme.color.primary};
  border: 1px solid ${customTheme.color.primaryLight};
  color: ${customTheme.color.white};
  font-family: ${customTheme.font.secondary};
  font-size: 1.4rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.8rem;
  transition: background-color 0.2s ease, transform 0.15s ease;

  svg {
    width: 1.7rem;
    height: 1.7rem;
    flex-shrink: 0;
  }

  @media (hover: hover) {
    &:hover {
      background-color: ${customTheme.color.primaryLight};
    }
  }

  &:active {
    transform: scale(0.985);
  }

  &:focus-visible {
    outline: 2px solid #5aa4ff;
    outline-offset: 2px;
  }
`;

const SkeletonBox = styled.div`
  background-color: rgba(255, 255, 255, 0.12);
  border-radius: ${({ $r }) => $r || '0.8rem'};
  width: ${({ $w }) => $w || '100%'};
  height: ${({ $h }) => $h || '1.4rem'};
  animation: ${shimmer} 1.4s ease-in-out infinite;
`;

/* === NAVIGATION SECTIONS === */

const NavSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
`;

const SectionKicker = styled.span`
  display: inline-block;
  font-family: ${customTheme.font.primary};
  font-size: 1.05rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #6b7687;
  padding-inline: 0.4rem;
`;

const NavRootList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;

const NavRootItem = styled(motion.li)`
  display: flex;
  flex-direction: column;
  border-bottom: 1px solid #eef2f7;
  padding-bottom: 0.4rem;

  &:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }
`;

const rowInteractiveStyles = `
  position: relative;
  width: 100%;
  min-height: 5.2rem;
  padding: 1.1rem 1.2rem;
  border-radius: 1.2rem;
  display: flex;
  align-items: center;
  gap: 1.1rem;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease, transform 0.15s ease;

  &:active {
    transform: scale(0.985);
  }

  &:focus-visible {
    outline: 2px solid ${customTheme.color.primary};
    outline-offset: 2px;
  }
`;

const NavRowLink = styled(Link)`
  ${rowInteractiveStyles}
  background-color: ${({ $active }) => ($active ? '#eef4fc' : 'transparent')};
  color: ${({ $active }) => ($active ? customTheme.color.primary : customTheme.color.primaryDark)};

  @media (hover: hover) {
    &:hover {
      background-color: ${({ $active }) => ($active ? '#e5effc' : customTheme.color.lightBlue)};
    }
  }
`;

const NavRowButton = styled.button`
  ${rowInteractiveStyles}
  background-color: ${({ $active, $open }) => ($active ? '#eef4fc' : $open ? '#f6f9fd' : 'transparent')};
  color: ${({ $active, $hasActiveChild }) =>
    $active || $hasActiveChild ? customTheme.color.primary : customTheme.color.primaryDark};

  @media (hover: hover) {
    &:hover {
      background-color: ${({ $active }) => ($active ? '#e5effc' : customTheme.color.lightBlue)};
    }
  }
`;

const ActiveRail = styled(motion.span)`
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 0.32rem;
  height: 2.4rem;
  border-radius: 0 99px 99px 0;
  background-color: ${customTheme.color.primary};
`;

const TelemetryIndex = styled.span`
  font-family: ${customTheme.font.primary};
  font-size: 1.1rem;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: ${({ $active }) => ($active ? customTheme.color.primary : '#8b97a8')};
  min-width: 2rem;
  flex-shrink: 0;
`;

const ItemIcon = styled.span`
  width: 2rem;
  height: 2rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: ${({ $active }) => ($active ? customTheme.color.primary : '#5c6878')};

  svg {
    width: 2rem;
    height: 2rem;
  }
`;

const ItemLabel = styled.span`
  flex: 1;
  min-width: 0;
  font-family: ${customTheme.font.secondary};
  font-size: 1.65rem;
  font-weight: 600;
  line-height: 1.25;
  letter-spacing: -0.01em;
  display: inline-flex;
  align-items: center;
  gap: 0.8rem;
  transform: ${({ $active }) => ($active ? 'translateX(0.2rem)' : 'none')};
  transition: transform 0.2s ease;
`;

const ActiveDot = styled.span`
  width: 0.6rem;
  height: 0.6rem;
  border-radius: 50%;
  background-color: ${customTheme.color.primary};
  flex-shrink: 0;
`;

const RowTrailing = styled.span`
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: ${({ $open, $active }) => ($open || $active ? customTheme.color.primary : '#8b97a8')};
  flex-shrink: 0;

  svg {
    width: 1.7rem;
    height: 1.7rem;
    transform: ${({ $open }) => ($open ? 'rotate(180deg)' : 'rotate(0deg)')};
    transition: transform 0.22s ease, color 0.22s ease;
  }
`;

/* === ACCORDION SUBMENU === */

const AccordionWrap = styled(motion.div)`
  overflow: hidden;
`;

const SubList = styled.ul`
  margin: 0.4rem 0 0.6rem 2.2rem;
  padding-left: 1.4rem;
  border-left: 1px solid #dfe7f2;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

const SubLink = styled(Link)`
  position: relative;
  min-height: 4.4rem;
  padding: 0.9rem 1.2rem;
  border-radius: 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
  font-family: ${customTheme.font.secondary};
  font-size: 1.5rem;
  font-weight: ${({ $active }) => ($active ? 600 : 500)};
  line-height: 1.3;
  color: ${({ $active }) => ($active ? customTheme.color.primary : '#465366')};
  background-color: ${({ $active }) => ($active ? '#eef4fc' : 'transparent')};
  transition: background-color 0.2s ease, color 0.2s ease;

  svg {
    width: 1.6rem;
    height: 1.6rem;
    flex-shrink: 0;
  }

  @media (hover: hover) {
    &:hover {
      background-color: ${({ $active }) => ($active ? '#e5effc' : customTheme.color.lightBlue)};
      color: ${customTheme.color.primary};
    }
  }

  &:focus-visible {
    outline: 2px solid ${customTheme.color.primary};
    outline-offset: 2px;
  }
`;

const LiveDot = styled.span`
  width: 0.7rem;
  height: 0.7rem;
  border-radius: 50%;
  background-color: ${customTheme.color.positive};
  box-shadow: 0 0 0 0.3rem rgba(16, 196, 76, 0.16);
  flex-shrink: 0;
`;

/* === UTILITY CARD (SINGLE CHILD GROUP LIKE "ПОЛЕЗНОЕ") === */

const UtilityCard = styled(Link)`
  min-height: 5.6rem;
  padding: 1.2rem 1.4rem;
  border-radius: 1.3rem;
  background-color: ${customTheme.color.lightBlue};
  border: 1px solid #dfe7f2;
  display: flex;
  align-items: center;
  gap: 1.2rem;
  color: ${customTheme.color.primaryDark};
  transition: background-color 0.2s ease, border-color 0.2s ease, transform 0.15s ease;

  @media (hover: hover) {
    &:hover {
      background-color: #e9f1fb;
      border-color: rgba(0, 76, 157, 0.35);
    }
  }

  &:active {
    transform: scale(0.985);
  }

  &:focus-visible {
    outline: 2px solid ${customTheme.color.primary};
    outline-offset: 2px;
  }
`;

const UtilityIconWrap = styled.span`
  width: 3.8rem;
  height: 3.8rem;
  border-radius: 1rem;
  background-color: ${customTheme.color.white};
  border: 1px solid #dfe7f2;
  color: ${customTheme.color.primary};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  svg {
    width: 1.9rem;
    height: 1.9rem;
  }
`;

const UtilityText = styled.div`
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
`;

const UtilityTitle = styled.span`
  font-family: ${customTheme.font.secondary};
  font-size: 1.5rem;
  font-weight: 600;
  color: ${customTheme.color.primaryDark};
`;

const UtilityHost = styled.span`
  font-family: ${customTheme.font.primary};
  font-size: 1.1rem;
  color: #6b7687;
`;

/* === FOOTER DOCK === */

const FooterDock = styled.div`
  flex-shrink: 0;
  padding: 1.4rem 1.8rem max(1.6rem, env(safe-area-inset-bottom));
  border-top: 1px solid #e6eaf0;
  background-color: #fafcfe;
  display: flex;
  flex-direction: column;
  gap: 1.2rem;

  @media (min-width: ${customTheme.breakpoint.mobile}) {
    padding-inline: 2.4rem;
  }

  @media (max-height: 540px) {
    flex-shrink: 1;
    padding-block: 1.2rem;
  }
`;

const SocialGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
`;

const SocialButton = styled(Link)`
  min-height: 4.4rem;
  padding: 0.8rem 1.2rem;
  border-radius: 1rem;
  background-color: ${customTheme.color.white};
  border: 1px solid #dfe7f2;
  color: ${customTheme.color.primaryDark};
  font-family: ${customTheme.font.secondary};
  font-size: 1.35rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.8rem;
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, transform 0.15s ease;

  svg {
    width: 1.9rem;
    height: 1.9rem;
    color: ${customTheme.color.primary};
    flex-shrink: 0;
  }

  @media (hover: hover) {
    &:hover {
      background-color: ${customTheme.color.primary};
      border-color: ${customTheme.color.primary};
      color: ${customTheme.color.white};

      svg {
        color: ${customTheme.color.white};
      }
    }
  }

  &:active {
    transform: scale(0.98);
  }

  &:focus-visible {
    outline: 2px solid ${customTheme.color.primary};
    outline-offset: 2px;
  }
`;

const FooterMetaRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
`;

const FooterEmailLink = styled(Link)`
  font-family: ${customTheme.font.primary};
  font-size: 1.15rem;
  color: ${customTheme.color.primary};
  transition: opacity 0.2s ease;

  &:hover {
    opacity: 0.78;
  }

  &:focus-visible {
    outline: 2px solid ${customTheme.color.primary};
    outline-offset: 2px;
    border-radius: 0.4rem;
  }
`;

const FooterCity = styled.span`
  font-family: ${customTheme.font.primary};
  font-size: 1.05rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #8b97a8;
`;

/* === INLINE SVG ICONS === */

const IconClose = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

const IconChevronDown = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const IconChevronRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m9 18 6-6-6-6" />
  </svg>
);

const IconArrowRight = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </svg>
);

const IconExternal = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17 17 7" />
    <path d="M8 7h9v9" />
  </svg>
);

const IconCar = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 17h14v-5l-2-5H7l-2 5v5Z" />
    <path d="M3 12h18" />
    <circle cx="7.5" cy="17" r="1.8" />
    <circle cx="16.5" cy="17" r="1.8" />
  </svg>
);

const IconProducts = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82Z" />
    <circle cx="7" cy="7" r="1.2" />
  </svg>
);

const IconClub = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

const IconUtility = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 2v20l3-2 3 2 2-2 2 2 3-2 3 2V2H4Z" />
    <path d="M8 8h8" />
    <path d="M8 12h8" />
    <path d="M8 16h5" />
  </svg>
);

const IconBuilding = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="4" y="3" width="16" height="18" rx="2" />
    <path d="M9 21v-4h6v4" />
    <path d="M8 7h.01M12 7h.01M16 7h.01M8 11h.01M12 11h.01M16 11h.01" />
  </svg>
);

const NAV_ICONS = {
  cars: IconCar,
  products: IconProducts,
  club: IconClub,
  useful: IconUtility,
};

function getHostLabel(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

function getInitials(name) {
  if (!name) return '21';
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return parts[0].slice(0, 2).toUpperCase();
}

function isRouteActive(pathname, targetPath, { exact = false } = {}) {
  if (!pathname || !targetPath || targetPath.startsWith('http')) return false;
  const cleanTarget = targetPath.split('?')[0];
  if (!cleanTarget) return false;
  if (exact) return pathname === cleanTarget;
  return pathname === cleanTarget || pathname.startsWith(`${cleanTarget}/`);
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

const MobileNavDrawer = ({ isOpen, onClose, returnFocusRef }) => {
  const pathname = usePathname() || '/';
  const prefersReducedMotion = useReducedMotion();
  const { user, isLoading } = useUser();

  const [mounted, setMounted] = useState(false);
  const [profileSection, setProfileSection] = useState(null);
  const [openAccordion, setOpenAccordion] = useState(null);

  const drawerRef = useRef(null);
  const closeBtnRef = useRef(null);
  const prevPathRef = useRef(pathname);
  const [closingByDrag, setClosingByDrag] = useState(false);
  const dragX = useMotionValue(0);
  const backdropOpacity = useMotionValue(0);

  // Плавное открытие шторки и бэкдропа через единые MotionValues (без рывков)
  useEffect(() => {
    if (!isOpen) return;
    setClosingByDrag(false);

    if (prefersReducedMotion) {
      dragX.set(0);
      backdropOpacity.set(1);
      return;
    }

    const panelWidth =
      drawerRef.current?.getBoundingClientRect().width ||
      (typeof window !== 'undefined' ? Math.min(window.innerWidth * 0.92, 410) : 380);

    dragX.set(panelWidth);
    backdropOpacity.set(0);

    const xAnim = animate(dragX, 0, {
      duration: 0.46,
      ease: EASE_OUT_EXPO,
    });
    const bgAnim = animate(backdropOpacity, 1, {
      duration: 0.36,
      ease: EASE_OUT_EXPO,
    });

    return () => {
      xAnim.stop();
      bgAnim.stop();
    };
  }, [isOpen, prefersReducedMotion, dragX, backdropOpacity]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Разделяем пункты из menuList: Профиль -> Pilot Pass, одиночная группа (Полезное) -> Utility Card, остальное -> Навигация
  const { mainNavItems, utilityItems, profileMenu } = useMemo(() => {
    const profile = menuList.find((item) => item.key === 'profile') || null;
    const nav = [];
    const utilities = [];

    menuList.forEach((item) => {
      if (item.key === 'profile') return;
      const hasSingleChildOnly = !item.path && Array.isArray(item.children) && item.children.length === 1;
      if (hasSingleChildOnly) {
        utilities.push(item);
      } else {
        nav.push(item);
      }
    });

    return { mainNavItems: nav, utilityItems: utilities, profileMenu: profile };
  }, []);

  // Считываем ?section=... только на клиенте (без useSearchParams, чтобы не ломать SSR/пререндер)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    setProfileSection(params.get('section'));
  }, [pathname, isOpen]);

  // Автозакрытие при смене маршрута
  useEffect(() => {
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;
      if (isOpen) onClose();
    }
  }, [pathname, isOpen, onClose]);

  // Автораскрытие аккордеона, содержащего текущий маршрут
  useEffect(() => {
    if (!isOpen) return;

    const activeParent = mainNavItems.find((item) => {
      if (!item.children?.length) return false;
      if (item.path && isRouteActive(pathname, item.path)) return true;
      return item.children.some((child) => isRouteActive(pathname, child.path));
    });

    setOpenAccordion(activeParent ? activeParent.key : null);
  }, [isOpen, pathname, mainNavItems]);

  // Focus management + Escape + Focus trap
  useEffect(() => {
    if (!isOpen) return;

    const timer = requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && drawerRef.current) {
        const focusables = Array.from(drawerRef.current.querySelectorAll(FOCUSABLE_SELECTOR));
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(timer);
      document.removeEventListener('keydown', handleKeyDown);
      returnFocusRef?.current?.focus?.({ preventScroll: true });
    };
  }, [isOpen, onClose, returnFocusRef]);

  const handleToggleAccordion = (key) => {
    setOpenAccordion((prev) => (prev === key ? null : key));
  };

  // Интерактивное 1-к-1 перетягивание шторки вправо для закрытия (touch + mouse)
  useEffect(() => {
    if (!isOpen || prefersReducedMotion) return;
    const panel = drawerRef.current;
    if (!panel) return;

    let active = false;
    let closing = false;
    let axis = null; // 'x' | 'y' | null
    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let lastX = 0;
    let pointerId = null;

    const getWidth = () => panel.getBoundingClientRect().width || 360;

    const startDrag = (clientX, clientY) => {
      if (closing) return;
      active = true;
      axis = null;
      startX = clientX;
      startY = clientY;
      lastX = 0;
      startTime = Date.now();
    };

    const moveDrag = (clientX, clientY, preventDefault) => {
      if (!active || closing) return;
      const dx = clientX - startX;
      const dy = clientY - startY;

      if (axis === null) {
        if (Math.hypot(dx, dy) < 8) return;
        if (dx > 0 && Math.abs(dx) > Math.abs(dy) * 1.15) {
          axis = 'x';
        } else {
          axis = 'y';
          return;
        }
      }

      if (axis !== 'x') return;

      preventDefault?.();
      const offsetX = Math.max(0, dx);
      lastX = offsetX;
      const width = getWidth();
      const progress = Math.min(1, offsetX / width);

      dragX.set(offsetX);
      backdropOpacity.set(Math.max(0, 1 - progress));
    };

    const endDrag = () => {
      if (!active || closing) return;
      const wasDraggingX = axis === 'x';
      active = false;
      axis = null;
      pointerId = null;

      if (!wasDraggingX) return;

      const width = getWidth();
      const elapsed = Math.max(1, Date.now() - startTime);
      const velocity = lastX / elapsed; // px/ms

      if (lastX > width * 0.28 || velocity > 0.45) {
        closing = true;
        setClosingByDrag(true);
        animate(backdropOpacity, 0, {
          duration: 0.22,
          ease: 'easeOut',
        });
        animate(dragX, width, {
          duration: 0.24,
          ease: EASE_EXIT,
        }).then(() => {
          onClose();
        });
      } else {
        animate(backdropOpacity, 1, {
          duration: 0.35,
          ease: EASE_OUT_EXPO,
        });
        animate(dragX, 0, {
          duration: 0.42,
          ease: EASE_OUT_EXPO,
        });
      }
    };

    const onTouchStart = (e) => {
      if (e.touches.length !== 1) return;
      startDrag(e.touches[0].clientX, e.touches[0].clientY);
    };

    const onTouchMove = (e) => {
      if (!active || e.touches.length !== 1) return;
      moveDrag(e.touches[0].clientX, e.touches[0].clientY, () => {
        if (e.cancelable) e.preventDefault();
      });
    };

    const onTouchEnd = () => endDrag();

    const onPointerDown = (e) => {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      pointerId = e.pointerId;
      startDrag(e.clientX, e.clientY);
    };

    const onPointerMove = (e) => {
      if (!active || e.pointerType === 'touch' || e.pointerId !== pointerId) return;
      moveDrag(e.clientX, e.clientY, () => e.preventDefault());
    };

    const onPointerUp = (e) => {
      if (e.pointerType === 'touch') return;
      endDrag();
    };

    panel.addEventListener('touchstart', onTouchStart, { passive: true });
    panel.addEventListener('touchmove', onTouchMove, { passive: false });
    panel.addEventListener('touchend', onTouchEnd, { passive: true });
    panel.addEventListener('touchcancel', onTouchEnd, { passive: true });
    panel.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    return () => {
      panel.removeEventListener('touchstart', onTouchStart);
      panel.removeEventListener('touchmove', onTouchMove);
      panel.removeEventListener('touchend', onTouchEnd);
      panel.removeEventListener('touchcancel', onTouchEnd);
      panel.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [isOpen, onClose, prefersReducedMotion, dragX, backdropOpacity]);

  if (!mounted) return null;

  const userName = user?.data?.name || user?.data?.username || user?.data?.email || 'Участник клуба';
  const userSub = user?.data?.username ? `@${user.data.username} · 21 RUS` : 'Участник клуба · 21 RUS';
  const carsCount = Array.isArray(user?.data?.cars) ? user.data.cars.length : 0;
  const companiesCount = Array.isArray(user?.companies) ? user.companies.length : 0;

  const profileCarsLink = profileMenu?.children?.find((c) => c.key === 'profile-cars')?.path || '/profile?section=cars';
  const profileCompaniesLink = profileMenu?.children?.find((c) => c.key === 'profile-companies')?.path || '/profile?section=companies';

  const panelAnimation = prefersReducedMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: 0.15 } },
        exit: { opacity: 0, transition: { duration: 0.12 } },
      }
    : {
        initial: false,
        animate: false,
        exit: closingByDrag
          ? { opacity: 0, transition: { duration: 0.01 } }
          : { x: '100%', transition: { duration: 0.26, ease: EASE_EXIT } },
      };

  const content = (
    <AnimatePresence>
      {isOpen && (
        <>
          <Backdrop
            key="mobile-nav-backdrop"
            style={{ opacity: backdropOpacity }}
            initial={false}
            animate={false}
            exit={{ opacity: 0, transition: { duration: closingByDrag ? 0.01 : (prefersReducedMotion ? 0.12 : 0.22) } }}
            onClick={onClose}
            aria-hidden="true"
          />

          <DrawerPanel
            key="mobile-nav-panel"
            ref={drawerRef}
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Мобильное меню навигации"
            tabIndex={-1}
            data-lenis-prevent
            style={prefersReducedMotion ? undefined : { x: dragX }}
            {...panelAnimation}
          >
            <TopBar>
              <DrawerLogoLink
                href={PUBLIC_PAGES.HOME.URL}
                onClick={onClose}
                aria-label="На главную — VAGCLUB21"
              >
                <Logo />
              </DrawerLogoLink>
              <CloseButton
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Закрыть меню"
              >
                <IconClose />
              </CloseButton>
            </TopBar>

            <ScrollBody data-lenis-prevent>
              {/* ЗОНА A: PILOT PASS (Профиль / Вход в клуб) */}
              <PilotCard
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.28, delay: 0.05, ease: EASE_OUT_EXPO } }}
              >
                {isLoading && !user ? (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
                      <SkeletonBox $w="4.4rem" $h="4.4rem" $r="50%" />
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                        <SkeletonBox $w="65%" $h="1.6rem" />
                        <SkeletonBox $w="45%" $h="1.1rem" />
                      </div>
                    </div>
                    <PilotQuickGrid>
                      <SkeletonBox $h="4.4rem" $r="1rem" />
                      <SkeletonBox $h="4.4rem" $r="1rem" />
                    </PilotQuickGrid>
                  </>
                ) : user ? (
                  <>
                    <PilotHeaderLink href={profileMenu?.path || '/profile'} onClick={onClose}>
                      <PilotAvatar $bg={user?.data?.color}>
                        {user?.userPhoto ? (
                          <img src={user.userPhoto} alt={userName} />
                        ) : (
                          getInitials(userName)
                        )}
                      </PilotAvatar>
                      <PilotMeta>
                        <PilotName>{userName}</PilotName>
                        <PilotSub>{userSub}</PilotSub>
                      </PilotMeta>
                      <PilotChevron aria-hidden="true">
                        <IconChevronRight />
                      </PilotChevron>
                    </PilotHeaderLink>
                    <PilotQuickGrid>
                      <PilotQuickLink
                        href={profileCarsLink}
                        onClick={onClose}
                        $active={pathname === '/profile' && profileSection === 'cars'}
                      >
                        <IconCar />
                        <span>Гараж</span>
                        {carsCount > 0 && <PilotCount>{carsCount}</PilotCount>}
                      </PilotQuickLink>
                      <PilotQuickLink
                        href={profileCompaniesLink}
                        onClick={onClose}
                        $active={pathname === '/profile' && profileSection === 'companies'}
                      >
                        <IconBuilding />
                        <span>Компании</span>
                        {companiesCount > 0 && <PilotCount>{companiesCount}</PilotCount>}
                      </PilotQuickLink>
                    </PilotQuickGrid>
                  </>
                ) : (
                  <>
                    <GuestTopRow>
                      <PlateBadge>21 RUS</PlateBadge>
                      <GuestTitle>Клубная карта</GuestTitle>
                    </GuestTopRow>
                    <GuestDesc>
                      Добавь свой авто в гараж и&nbsp;получай скидки у&nbsp;партнёров клуба
                    </GuestDesc>
                    <GuestCtaLink href={PUBLIC_PAGES.LOGIN} onClick={onClose}>
                      <span>Войти в клуб</span>
                      <IconArrowRight />
                    </GuestCtaLink>
                  </>
                )}
              </PilotCard>

              {/* ЗОНА B: ОСНОВНАЯ НАВИГАЦИЯ */}
              <NavSection as="nav" aria-label="Основная навигация">
                <SectionKicker>Навигация</SectionKicker>
                <NavRootList>
                  {mainNavItems.map((item, idx) => {
                    const indexLabel = String(idx + 1).padStart(2, '0');
                    const IconComp = NAV_ICONS[item.key] || IconClub;
                    const hasChildren = Array.isArray(item.children) && item.children.length > 0;
                    const isOpenGroup = openAccordion === item.key;

                    const directActive = !hasChildren && isRouteActive(pathname, item.path);
                    const hasActiveChild =
                      hasChildren &&
                      ((item.path && isRouteActive(pathname, item.path)) ||
                        item.children.some((child) => isRouteActive(pathname, child.path)));

                    const subItems = hasChildren
                      ? [
                          ...(item.path
                            ? [{ key: `${item.key}-all`, label: `Вся ${item.label.toLowerCase()}`, path: item.path, exact: true }]
                            : []),
                          ...item.children,
                        ]
                      : [];

                    const panelId = `mobile-nav-sub-${item.key}`;

                    return (
                      <NavRootItem
                        key={item.key}
                        initial={prefersReducedMotion ? false : { opacity: 0, x: 12 }}
                        animate={{
                          opacity: 1,
                          x: 0,
                          transition: { duration: 0.26, delay: 0.08 + idx * 0.04, ease: EASE_OUT_EXPO },
                        }}
                      >
                        {hasChildren ? (
                          <>
                            <NavRowButton
                              type="button"
                              onClick={() => handleToggleAccordion(item.key)}
                              aria-expanded={isOpenGroup}
                              aria-controls={panelId}
                              $open={isOpenGroup}
                              $active={false}
                              $hasActiveChild={hasActiveChild}
                            >
                              {hasActiveChild && !isOpenGroup && <ActiveRail layoutId="mobile-nav-rail" />}
                              <TelemetryIndex $active={hasActiveChild}>{indexLabel}</TelemetryIndex>
                              <ItemIcon $active={hasActiveChild || isOpenGroup}>
                                <IconComp />
                              </ItemIcon>
                              <ItemLabel $active={false}>
                                {item.label}
                                {hasActiveChild && !isOpenGroup && <ActiveDot aria-hidden="true" />}
                              </ItemLabel>
                              <RowTrailing $open={isOpenGroup} $active={hasActiveChild}>
                                <IconChevronDown />
                              </RowTrailing>
                            </NavRowButton>

                            <AnimatePresence initial={false}>
                              {isOpenGroup && (
                                <AccordionWrap
                                  id={panelId}
                                  initial={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                                  animate={
                                    prefersReducedMotion
                                      ? { opacity: 1, transition: { duration: 0.15 } }
                                      : { height: 'auto', opacity: 1, transition: { duration: 0.24, ease: EASE_OUT_EXPO } }
                                  }
                                  exit={
                                    prefersReducedMotion
                                      ? { opacity: 0, transition: { duration: 0.12 } }
                                      : { height: 0, opacity: 0, transition: { duration: 0.2, ease: EASE_EXIT } }
                                  }
                                >
                                  <SubList>
                                    {subItems.map((subItem) => {
                                      const subActive = isRouteActive(pathname, subItem.path, {
                                        exact: Boolean(subItem.exact),
                                      });
                                      const isExternal = subItem.target === '_blank' || subItem.path?.startsWith('http');
                                      return (
                                        <li key={subItem.key}>
                                          <SubLink
                                            href={subItem.path}
                                            $active={subActive}
                                            target={isExternal ? '_blank' : undefined}
                                            rel={isExternal ? 'noopener noreferrer' : undefined}
                                            aria-current={subActive ? 'page' : undefined}
                                            onClick={onClose}
                                          >
                                            <span>{subItem.label}</span>
                                            {subItem.key === 'meet' && <LiveDot aria-hidden="true" />}
                                            {isExternal && <IconExternal />}
                                          </SubLink>
                                        </li>
                                      );
                                    })}
                                  </SubList>
                                </AccordionWrap>
                              )}
                            </AnimatePresence>
                          </>
                        ) : (
                          <NavRowLink
                            href={item.path}
                            $active={directActive}
                            aria-current={directActive ? 'page' : undefined}
                            onClick={onClose}
                          >
                            {directActive && <ActiveRail layoutId="mobile-nav-rail" />}
                            <TelemetryIndex $active={directActive}>{indexLabel}</TelemetryIndex>
                            <ItemIcon $active={directActive}>
                              <IconComp />
                            </ItemIcon>
                            <ItemLabel $active={directActive}>{item.label}</ItemLabel>
                            <RowTrailing $active={directActive}>
                              <IconArrowRight />
                            </RowTrailing>
                          </NavRowLink>
                        )}
                      </NavRootItem>
                    );
                  })}
                </NavRootList>
              </NavSection>

              {/* ЗОНА C: ПОЛЕЗНОЕ (Утилитарные внешние сервисы) */}
              {utilityItems.length > 0 && (
                <NavSection>
                  {utilityItems.map((group) => {
                    const child = group.children[0];
                    if (!child) return null;
                    const host = getHostLabel(child.path);
                    const isExternal = child.target === '_blank' || child.path?.startsWith('http');

                    return (
                      <div key={group.key} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                        <SectionKicker>{group.label}</SectionKicker>
                        <UtilityCard
                          href={child.path}
                          target={isExternal ? '_blank' : undefined}
                          rel={isExternal ? 'noopener noreferrer' : undefined}
                          onClick={onClose}
                        >
                          <UtilityIconWrap>
                            <IconUtility />
                          </UtilityIconWrap>
                          <UtilityText>
                            <UtilityTitle>{child.label}</UtilityTitle>
                            {host && <UtilityHost>{host}</UtilityHost>}
                          </UtilityText>
                          <RowTrailing>
                            <IconExternal />
                          </RowTrailing>
                        </UtilityCard>
                      </div>
                    );
                  })}
                </NavSection>
              )}
            </ScrollBody>

            {/* ЗОНА D: FOOTER DOCK (Соцсети + контакт) */}
            <FooterDock>
              <SocialGrid>
                <SocialButton
                  href={SOCIAL.TELEGRAM}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onClose}
                >
                  <SvgIcon name="telegram" />
                  <span>Telegram</span>
                </SocialButton>
                <SocialButton
                  href={SOCIAL.INSTAGRAM}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onClose}
                >
                  <SvgIcon name="instagram" />
                  <span>Instagram</span>
                </SocialButton>
              </SocialGrid>
              <FooterMetaRow>
                <FooterEmailLink href={`mailto:${SOCIAL.EMAIL}`}>
                  {SOCIAL.EMAIL}
                </FooterEmailLink>
                <FooterCity>Чебоксары · 21</FooterCity>
              </FooterMetaRow>
            </FooterDock>
          </DrawerPanel>
        </>
      )}
    </AnimatePresence>
  );

  return createPortal(content, document.body);
};

export default MobileNavDrawer;
