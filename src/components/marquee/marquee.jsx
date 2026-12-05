'use client'
import React, {useEffect, useRef, useState} from 'react';
import styled, {keyframes} from 'styled-components';
import {useMeet} from "@/hooks/useMeet";

import dayjs from "dayjs";
import {customTheme} from "@/styles/theme";
import Link from "next/link";
import {usePathname} from "next/navigation";

const marqueeAnimate = keyframes`
  from {
    transform: translateX(0);
  }

  to {
    transform: translateX(-50%);
  }
`;

const MarqueeContainer = styled(Link)`
    display: block;
    background-color: #b90000;
    position: sticky;
    z-index: 3;
    bottom: 0;
    left: 0;
    width: 100%;
    overflow: hidden;
    cursor: pointer;
`;

const MarqueeTrack = styled.div`
  display: flex;
  align-items: center;
  gap: clamp(2rem, 4vw, 5rem);
  padding-block: clamp(1rem, 4vw, 1.6rem);
  width: max-content;
  animation: ${marqueeAnimate} 85s linear infinite;
  will-change: transform;
`;

const MarqueeItem = styled.div`
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: clamp(1.2rem, 3vw, 1.8rem);
    font-weight: 600;
    color: ${customTheme.color.white};
    white-space: nowrap;
    transition: transform ${customTheme.transition.small};

    &:hover {
        transform: scale(1.05);
    }
`

const Marquee = ({initialMeet = null}) => {

  const { meet, isLoading, meetDate, meetTimezone } = useMeet(initialMeet ? {data: initialMeet} : undefined);
  const [isCurrent, setIsCurrent] = useState(false);

  useEffect(() => {

    if (meetDate) {
      const now = dayjs();
      const eventDate = dayjs(meetDate).tz(meetTimezone, true);
      setIsCurrent(now.isBefore(eventDate));
    }
  }, [meetDate, meetTimezone]);

  const path = usePathname();
  const marqueeRef = useRef(null);

  const isVisible = !isLoading && Boolean(meet) && isCurrent && path !== '/meet';

  useEffect(() => {
    const root = document.documentElement;
    if (!isVisible || !marqueeRef.current) {
      root.style.setProperty('--marquee-height', '0px');
      return;
    }

    const updateHeight = () => {
      if (!marqueeRef.current) return;
      const h = Math.round(marqueeRef.current.getBoundingClientRect().height);
      root.style.setProperty('--marquee-height', `${h}px`);
    };

    updateHeight();
    const ro = new ResizeObserver(updateHeight);
    ro.observe(marqueeRef.current);

    return () => {
      ro.disconnect();
      root.style.setProperty('--marquee-height', '0px');
    };
  }, [isVisible]);

  if (!isVisible) return null;

  const formattedDate = dayjs(meet?.date)
    .tz(meet?.date_tz, true)
    .format('DD MMMM YYYY HH:mm');

  const items = Array.from({ length: 10 }, (_, index) => (
    <MarqueeItem key={`a-${index}`} aria-hidden={index > 0 ? 'true' : undefined}>
      {formattedDate}
    </MarqueeItem>
  ));

  const duplicateItems = Array.from({ length: 10 }, (_, index) => (
    <MarqueeItem key={`b-${index}`} aria-hidden="true">
      {formattedDate}
    </MarqueeItem>
  ));

  return (
    <MarqueeContainer
      ref={marqueeRef}
      href="/meet"
      aria-label={`Ближайшая встреча клуба: ${formattedDate}`}
    >
      <MarqueeTrack>
        {items}
        {duplicateItems}
      </MarqueeTrack>
    </MarqueeContainer>
  );
};

export default Marquee;
