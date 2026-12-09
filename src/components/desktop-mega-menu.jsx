'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import styled, { keyframes } from 'styled-components';
import { customTheme } from '@/styles/theme';
import { desktopMegaMenuItems } from '@/data/content';

const EASE_EXPO = [0.16, 1, 0.3, 1];

const marqueeScroll = keyframes`
  0% {
    transform: translate3d(0%, 0, 0);
  }
  100% {
    transform: translate3d(-50%, 0, 0);
  }
`;

const Backdrop = styled(motion.div)`
  position: fixed;
  inset: 0;
  z-index: 5;
  background: rgba(24, 34, 50, 0.42);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
`;

const PanelWrap = styled(motion.div)`
  position: fixed;
  top: 8.2rem;
  left: 0;
  right: 0;
  margin-inline: auto;
  max-width: min(95%, 176rem);
  width: 100%;
  z-index: 6;
  padding-top: 1.2rem;

  @media (min-width: ${customTheme.breakpoint.w1250}) {
    top: 8.8rem;
  }
`;

const PanelInner = styled(motion.div)`
  background-color: ${customTheme.color.white};
  border: 1px solid rgba(24, 34, 50, 0.1);
  border-radius: ${customTheme.radius.r15};
  box-shadow: 0 2.4rem 6rem rgba(24, 34, 50, 0.16);
  overflow: hidden;
  display: grid;
  grid-template-columns: 26% 1fr 30rem;
  min-height: 32rem;

  @media (min-width: ${customTheme.breakpoint.w1250}) {
    grid-template-columns: 25% 1fr 34rem;
    min-height: 35rem;
  }
`;

const LeftCol = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 2.4rem 2.8rem;
  border-right: 1px solid rgba(24, 34, 50, 0.08);
  gap: 0.45rem;
`;

const MegaLink = styled(Link)`
  position: relative;
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.95rem 0.6rem;
  font-family: ${customTheme.font.secondary};
  font-size: 1.7rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: ${({ $active }) => ($active ? customTheme.color.primary : customTheme.color.black)};
  transition:
    color 0.45s cubic-bezier(0.16, 1, 0.3, 1),
    transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
  transform: ${({ $active }) => ($active ? 'translateX(1rem)' : 'translateX(0)')};

  &:hover {
    color: ${customTheme.color.primary};
  }
`;

const LinkDot = styled.span`
  width: 0.6rem;
  height: 0.6rem;
  border-radius: 0.15rem;
  background-color: ${customTheme.color.primary};
  opacity: ${({ $active }) => ($active ? 1 : 0)};
  transform: scale(${({ $active }) => ($active ? 1 : 0.2)});
  transition:
    opacity 0.45s cubic-bezier(0.16, 1, 0.3, 1),
    transform 0.55s cubic-bezier(0.16, 1, 0.3, 1);
  flex-shrink: 0;
`;

const ExternalIcon = styled.span`
  font-size: 1.3rem;
  opacity: 0.45;
  margin-left: auto;
  transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.35s ease;

  ${MegaLink}:hover & {
    opacity: 0.9;
    transform: translate(2px, -2px);
  }
`;

const CenterCol = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-right: 1px solid rgba(24, 34, 50, 0.08);
  overflow: hidden;
  background: linear-gradient(180deg, rgba(244, 247, 251, 0.45) 0%, rgba(255, 255, 255, 0) 100%);
`;

const CornerDot = styled.span`
  position: absolute;
  width: 0.45rem;
  height: 0.45rem;
  background-color: rgba(24, 34, 50, 0.35);
  border-radius: 1px;
  pointer-events: none;
  z-index: 3;

  &.tl { top: 1.2rem; left: 1.2rem; }
  &.tr { top: 1.2rem; right: 1.2rem; }
  &.bl { bottom: 1.2rem; left: 1.2rem; }
  &.br { bottom: 1.2rem; right: 1.2rem; }
`;

const MarqueeStage = styled.div`
  position: relative;
  width: 100%;
  height: clamp(10rem, 13.5vw, 17rem);
  overflow: hidden;
  display: flex;
  align-items: center;
`;

const MarqueeLayer = styled(motion.div)`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
`;

const MarqueeTrack = styled.div`
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
  will-change: transform;
  animation: ${marqueeScroll} 20s linear infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const MarqueeChunk = styled.span`
  display: inline-flex;
  align-items: center;
  font-family: ${customTheme.font.secondary};
  font-weight: 800;
  font-size: clamp(8rem, 11vw, 15rem);
  line-height: 0.95;
  letter-spacing: -0.03em;
  text-transform: uppercase;
  color: #182232;
  padding-right: 4rem;
  user-select: none;

  &::after {
    content: '·';
    margin-left: 4rem;
    color: rgba(0, 76, 157, 0.35);
  }
`;

const SubtitleTag = styled(motion.div)`
  position: absolute;
  bottom: 2.2rem;
  left: 0;
  right: 0;
  text-align: center;
  font-family: ${customTheme.font.main};
  font-size: 1.15rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: rgba(24, 34, 50, 0.52);
  white-space: nowrap;
  pointer-events: none;
`;

const RightCol = styled.div`
  position: relative;
  overflow: hidden;
  background-color: #f4f7fb;
`;

const PreviewImageLayer = styled.div`
  position: absolute;
  inset: 0;
  clip-path: ${({ $active }) => ($active ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)')};
  opacity: ${({ $active }) => ($active ? 1 : 0)};
  transition:
    clip-path 1.05s cubic-bezier(0.16, 1, 0.3, 1),
    opacity 0.85s cubic-bezier(0.16, 1, 0.3, 1);
  z-index: ${({ $active }) => ($active ? 2 : 1)};
  will-change: clip-path, opacity;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transform: scale(${({ $active }) => ($active ? 1 : 1.12)});
    transition: transform 1.35s cubic-bezier(0.16, 1, 0.3, 1);
    will-change: transform;
  }
`;

const DesktopMegaMenu = ({ isOpen, onClose, onPanelMouseEnter, onPanelMouseLeave }) => {
  const pathname = usePathname() || '/';
  const [hoveredKey, setHoveredKey] = useState(desktopMegaMenuItems[0].key);

  useEffect(() => {
    if (!isOpen) return undefined;
    const activeByRoute = desktopMegaMenuItems.find(
      (item) => item.path && !item.target && (pathname === item.path || pathname.startsWith(`${item.path}/`))
    );
    setHoveredKey(activeByRoute ? activeByRoute.key : desktopMegaMenuItems[0].key);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, pathname, onClose]);

  const activeItem =
    desktopMegaMenuItems.find((item) => item.key === hoveredKey) || desktopMegaMenuItems[0];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <Backdrop
            key="mega-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE_EXPO }}
            onClick={onClose}
            aria-hidden="true"
          />

          <PanelWrap
            key="mega-panel"
            role="dialog"
            aria-label="Меню разделов клуба"
            style={{ pointerEvents: isOpen ? 'auto' : 'none' }}
            initial={{ opacity: 0.5, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8, pointerEvents: 'none' }}
            transition={{ duration: 0.45, ease: EASE_EXPO }}
            onMouseEnter={onPanelMouseEnter}
            onMouseLeave={onPanelMouseLeave}
          >
            <PanelInner
              initial={{ clipPath: 'inset(0% 0% 100% 0% round 1.5rem)' }}
              animate={{ clipPath: 'inset(0% 0% 0% 0% round 1.5rem)' }}
              exit={{ clipPath: 'inset(0% 0% 100% 0% round 1.5rem)' }}
              transition={{ duration: 0.55, ease: EASE_EXPO }}
            >
              <LeftCol>
                {desktopMegaMenuItems.map((item) => {
                  const isActive = hoveredKey === item.key;
                  const isExternal = item.target === '_blank';
                  return (
                    <MegaLink
                      key={item.key}
                      href={item.path}
                      $active={isActive}
                      target={item.target || undefined}
                      rel={isExternal ? 'noopener noreferrer' : undefined}
                      onMouseEnter={() => setHoveredKey(item.key)}
                      onFocus={() => setHoveredKey(item.key)}
                      onClick={onClose}
                    >
                      <LinkDot $active={isActive} />
                      <span>{item.label}</span>
                      {isExternal && <ExternalIcon aria-hidden="true">↗</ExternalIcon>}
                    </MegaLink>
                  );
                })}
              </LeftCol>

              <CenterCol>
                <CornerDot className="tl" />
                <CornerDot className="tr" />
                <CornerDot className="bl" />
                <CornerDot className="br" />

                <MarqueeStage>
                  <AnimatePresence initial={false}>
                    <MarqueeLayer
                      key={activeItem.key}
                      initial={{ y: '100%', opacity: 0 }}
                      animate={{ y: '0%', opacity: 1 }}
                      exit={{ y: '-100%', opacity: 0 }}
                      transition={{ duration: 0.72, ease: EASE_EXPO }}
                    >
                      <MarqueeTrack>
                        {[0, 1, 2, 3].map((idx) => (
                          <MarqueeChunk key={idx}>{activeItem.label}</MarqueeChunk>
                        ))}
                      </MarqueeTrack>
                    </MarqueeLayer>
                  </AnimatePresence>
                </MarqueeStage>

                <SubtitleTag
                  key={`sub-${activeItem.key}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: EASE_EXPO }}
                >
                  {activeItem.index} // {activeItem.subtitle}
                </SubtitleTag>
              </CenterCol>

              <RightCol>
                <CornerDot className="tl" />
                <CornerDot className="tr" />
                <CornerDot className="bl" />
                <CornerDot className="br" />

                {desktopMegaMenuItems.map((item) => (
                  <PreviewImageLayer key={item.key} $active={item.key === activeItem.key}>
                    <img src={item.image} alt={item.label} loading="eager" />
                  </PreviewImageLayer>
                ))}
              </RightCol>
            </PanelInner>
          </PanelWrap>
        </>
      )}
    </AnimatePresence>
  );
};

export default DesktopMegaMenu;
