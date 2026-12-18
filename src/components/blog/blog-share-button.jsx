'use client';

import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CheckOutlined, LinkOutlined, ShareAltOutlined } from '@ant-design/icons';
import toast from 'react-hot-toast';
import { customTheme } from '@/styles/theme';
import { YM_ACTION, YM_METHOD } from '@/constants';
import { ymReach } from '@/utils/ym';

const EXPO_OUT = [0.16, 1, 0.3, 1];

function buildShareUrl(baseUrl, source, slug) {
  const params = new URLSearchParams({
    utm_source: source,
    utm_medium: 'share',
    utm_campaign: 'blog',
  });
  if (slug) params.set('utm_content', slug);
  return `${baseUrl}?${params.toString()}`;
}

const ShareWrap = styled.div`
  position: relative;
  margin-left: auto;
  display: inline-flex;
  align-items: center;
`;

const ShareTrigger = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  min-height: 3.4rem;
  padding: 0.5rem 1.3rem;
  border-radius: 999px;
  border: 1px solid rgba(24, 34, 50, 0.14);
  background-color: ${customTheme.color.white};
  color: ${customTheme.color.primaryDark};
  font-family: ${customTheme.font.secondary};
  font-size: 1.3rem;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.3s cubic-bezier(0.16, 1, 0.3, 1),
    border-color 0.3s cubic-bezier(0.16, 1, 0.3, 1),
    color 0.3s ease;

  @media (max-width: 640px) {
    width: 3.4rem;
    height: 3.4rem;
    padding: 0;
    font-size: 1.5rem;

    .share-trigger__label {
      display: none;
    }
  }

  &:hover {
    border-color: ${customTheme.color.primary};
    color: ${customTheme.color.primary};
    background-color: ${customTheme.color.lightBlue};
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const ShareDropdown = styled(motion.div)`
  position: absolute;
  top: calc(100% + 0.8rem);
  right: 0;
  z-index: 40;
  min-width: 21rem;
  padding: 0.7rem;
  border-radius: 1.4rem;
  background-color: ${customTheme.color.white};
  border: 1px solid rgba(24, 34, 50, 0.1);
  box-shadow: 0 14px 36px rgba(24, 34, 50, 0.14);
  font-family: ${customTheme.font.secondary};
`;

const MenuList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

const MenuItemBtn = styled.button`
  display: flex;
  align-items: center;
  gap: 0.9rem;
  width: 100%;
  padding: 0.8rem 1rem;
  border-radius: 0.9rem;
  border: none;
  background: transparent;
  color: ${customTheme.color.primaryDark};
  font-family: ${customTheme.font.secondary};
  font-size: 1.35rem;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.25s cubic-bezier(0.16, 1, 0.3, 1), color 0.25s ease;

  &:hover {
    background-color: ${customTheme.color.lightBlue};
    color: ${customTheme.color.primary};
  }
`;

const MenuItemLink = styled.a`
  display: flex;
  align-items: center;
  gap: 0.9rem;
  width: 100%;
  padding: 0.8rem 1rem;
  border-radius: 0.9rem;
  color: ${customTheme.color.primaryDark};
  font-family: ${customTheme.font.secondary};
  font-size: 1.35rem;
  font-weight: 500;
  text-decoration: none;
  white-space: nowrap;
  transition: background-color 0.25s cubic-bezier(0.16, 1, 0.3, 1), color 0.25s ease;

  &:hover {
    background-color: ${customTheme.color.lightBlue};
    color: ${customTheme.color.primary};
  }
`;

const Dot = styled.span`
  width: 0.8rem;
  height: 0.8rem;
  border-radius: 50%;
  background-color: ${({ $color }) => $color};
  flex-shrink: 0;
`;

export default function BlogShareButton({ slug, title }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const wrapRef = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const baseUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/blog/${encodeURIComponent(slug)}`
      : `https://vagclub21.ru/blog/${encodeURIComponent(slug)}`;

  const encodedTitle = encodeURIComponent(title || 'Статья VAGClub21');
  const telegramUrl = buildShareUrl(baseUrl, 'telegram', slug);
  const vkUrl = buildShareUrl(baseUrl, 'vk', slug);
  const whatsappUrl = buildShareUrl(baseUrl, 'whatsapp', slug);
  const nativeShareUrl = buildShareUrl(baseUrl, 'native_share', slug);

  const trackShare = (channel) => {
    ymReach(YM_METHOD.REACH_GOAL, YM_ACTION.BLOG_SHARE, {
      channel,
      slug: slug || '',
    });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(baseUrl);
      trackShare('copy_link');
      setCopied(true);
      toast.success('Ссылка скопирована');
      setTimeout(() => setCopied(false), 1800);
      setOpen(false);
    } catch {
      toast.error('Не удалось скопировать ссылку');
    }
  };

  const handleTriggerClick = async () => {
    const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 768;
    if (isMobileViewport && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: title || 'VAGClub21',
          url: nativeShareUrl,
        });
        trackShare('native_share');
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }
    setOpen((prev) => !prev);
  };

  return (
    <ShareWrap ref={wrapRef}>
      <ShareTrigger
        type="button"
        onClick={handleTriggerClick}
        aria-label="Поделиться статьёй"
        aria-expanded={open}
      >
        <ShareAltOutlined />
        <span className="share-trigger__label">Поделиться</span>
      </ShareTrigger>

      <AnimatePresence>
        {open && (
          <ShareDropdown
            role="menu"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.28, ease: EXPO_OUT }}
          >
            <MenuList>
              <MenuItemBtn type="button" onClick={handleCopy}>
                {copied ? <CheckOutlined style={{ color: '#10c44c' }} /> : <LinkOutlined />}
                <span>{copied ? 'Скопировано' : 'Скопировать ссылку'}</span>
              </MenuItemBtn>
              <MenuItemLink
                href={`https://t.me/share/url?url=${encodeURIComponent(telegramUrl)}&text=${encodedTitle}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackShare('telegram');
                  setOpen(false);
                }}
              >
                <Dot $color="#229ED9" />
                <span>Telegram</span>
              </MenuItemLink>
              <MenuItemLink
                href={`https://vk.com/share.php?url=${encodeURIComponent(vkUrl)}&title=${encodedTitle}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackShare('vk');
                  setOpen(false);
                }}
              >
                <Dot $color="#0077FF" />
                <span>ВКонтакте</span>
              </MenuItemLink>
              <MenuItemLink
                href={`https://wa.me/?text=${encodeURIComponent(`${title || 'VAGClub21'} ${whatsappUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackShare('whatsapp');
                  setOpen(false);
                }}
              >
                <Dot $color="#25D366" />
                <span>WhatsApp</span>
              </MenuItemLink>
            </MenuList>
          </ShareDropdown>
        )}
      </AnimatePresence>
    </ShareWrap>
  );
}
