'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import styled from 'styled-components';
import { customTheme } from '@/styles/theme';

const Nav = styled.nav`
  margin-bottom: clamp(1.2rem, 2vw, 2rem);
`;

const List = styled.ol`
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 0.7rem;
  list-style: none;
  margin: 0 -1.5rem;
  padding: 0 1.5rem;
  overflow-x: auto;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
  font-size: 1.25rem;
  line-height: 1.4;

  &::-webkit-scrollbar {
    display: none;
  }

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    margin: 0 -3rem;
    padding: 0 3rem;
    font-size: 1.35rem;
  }

  @media (min-width: ${customTheme.breakpoint.laptop}) {
    margin: 0;
    padding: 0;
  }
`;

const Item = styled.li`
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  flex-shrink: 0;
  white-space: nowrap;
`;

const CrumbLink = styled(Link)`
  color: ${customTheme.color.grey};
  text-decoration: none;
  transition: color ${customTheme.transition.small};

  @media (hover: hover) {
    &:hover {
      color: ${customTheme.color.primary};
    }
  }
`;

const Current = styled.span`
  color: ${customTheme.color.primaryDark};
  font-weight: 500;
  white-space: nowrap;
`;

const Separator = styled.span`
  color: rgba(24, 34, 50, 0.32);
  user-select: none;
`;

export default function Breadcrumbs({ items = [] }) {
  const listRef = useRef(null);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    // Прокручиваем к активной (последней) странице, чтобы она была видна сразу на мобильных
    if (el.scrollWidth > el.clientWidth) {
      el.scrollLeft = el.scrollWidth - el.clientWidth;
    }
  }, [items]);

  if (!Array.isArray(items) || items.length < 2) return null;

  return (
    <Nav aria-label="Хлебные крошки">
      <List ref={listRef} data-lenis-prevent>
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <Item key={`${item.url || item.name}-${idx}`}>
              {isLast ? (
                <Current aria-current="page">{item.name}</Current>
              ) : (
                <>
                  <CrumbLink href={item.url || '/'}>{item.name}</CrumbLink>
                  <Separator aria-hidden="true">/</Separator>
                </>
              )}
            </Item>
          );
        })}
      </List>
    </Nav>
  );
}
