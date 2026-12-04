'use client';

import styled from 'styled-components';
import { customTheme } from '@/styles/theme';

export const PageHeader = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  margin-bottom: 2rem;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
`;

export const PageTitleGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;

export const PageTitle = styled.h1`
  font-family: ${customTheme.font.primary};
  font-size: clamp(2.2rem, 4vw, 3.2rem);
  font-weight: 600;
  color: ${customTheme.color.primaryDark};
  line-height: 1.2;
  margin: 0;
`;

export const PageSubtitle = styled.p`
  font-size: 1.3rem;
  color: ${customTheme.color.grey};
  margin: 0;
`;

export const HeaderActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: center;
`;

export const AdminCard = styled.div`
  background-color: ${customTheme.color.white};
  border-radius: ${customTheme.radius.r15};
  padding: clamp(1.6rem, 3vw, 2.4rem);
  border: 1px solid rgba(24, 34, 50, 0.06);
`;

export const Toolbar = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  margin-bottom: 2rem;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
  }
`;

export const FilterRow = styled.div`
  display: flex;
  flex-wrap: nowrap;
  gap: 0.8rem;
  align-items: center;
  overflow-x: auto;
  padding-inline: 1.5rem;
  margin-inline: -1.5rem;
  scroll-padding-inline: 1.5rem;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    flex-wrap: wrap;
    overflow-x: visible;
    padding-inline: 0;
    margin-inline: 0;
  }
`;

export const FilterPill = styled.button.attrs(({ onClick, $active }) => ({
  'data-active': $active ? 'true' : 'false',
  onClick: (e) => {
    if (typeof e.currentTarget?.scrollIntoView === 'function') {
      e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
    onClick?.(e);
  },
}))`
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  min-height: 3.8rem;
  padding: 0.6rem 1.4rem;
  border-radius: ${customTheme.radius.r20};
  border: 1px solid ${({ $active }) => ($active ? customTheme.color.primary : 'rgba(24, 34, 50, 0.12)')};
  background-color: ${({ $active }) => ($active ? customTheme.color.primary : customTheme.color.white)};
  color: ${({ $active }) => ($active ? customTheme.color.white : customTheme.color.primaryDark)};
  font-size: 1.3rem;
  font-weight: 500;
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
  transition: background-color ${customTheme.transition.small}, color ${customTheme.transition.small}, border-color ${customTheme.transition.small};

  @media (hover: hover) {
    &:hover {
      border-color: ${customTheme.color.primary};
      color: ${({ $active }) => ($active ? customTheme.color.white : customTheme.color.primary)};
    }
  }
`;

export const ActionButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.7rem;
  min-height: ${({ $size }) => ($size === 'sm' ? '3.6rem' : '4.4rem')};
  padding: ${({ $size }) => ($size === 'sm' ? '0.6rem 1.2rem' : '0.9rem 1.8rem')};
  border-radius: ${customTheme.radius.r15};
  border: 1px solid
    ${({ $variant }) => {
      if ($variant === 'primary') return customTheme.color.primary;
      if ($variant === 'danger') return customTheme.color.red;
      if ($variant === 'success') return customTheme.color.positive;
      return 'rgba(24, 34, 50, 0.15)';
    }};
  background-color: ${({ $variant }) => {
    if ($variant === 'primary') return customTheme.color.primary;
    if ($variant === 'danger') return 'rgba(255, 70, 70, 0.08)';
    if ($variant === 'success') return 'rgba(16, 196, 76, 0.12)';
    return customTheme.color.white;
  }};
  color: ${({ $variant }) => {
    if ($variant === 'primary') return customTheme.color.white;
    if ($variant === 'danger') return customTheme.color.red_rich;
    if ($variant === 'success') return '#0a7a2e';
    return customTheme.color.primaryDark;
  }};
  font-size: ${({ $size }) => ($size === 'sm' ? '1.2rem' : '1.35rem')};
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: opacity ${customTheme.transition.small}, background-color ${customTheme.transition.small}, color ${customTheme.transition.small};

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  @media (hover: hover) {
    &:hover:not(:disabled) {
      opacity: 0.88;
    }
  }
`;

export const SearchInput = styled.input`
  width: 100%;
  min-height: 4.4rem;
  padding: 0.9rem 1.4rem;
  border-radius: ${customTheme.radius.r15};
  border: 1px solid rgba(24, 34, 50, 0.14);
  background-color: ${customTheme.color.white};
  color: ${customTheme.color.primaryDark};
  font-size: 1.4rem;
  outline: none;

  &:focus {
    border-color: ${customTheme.color.primary};
  }

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    max-width: 32rem;
  }
`;

export const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.35rem 1rem;
  border-radius: ${customTheme.radius.r20};
  font-size: 1.15rem;
  font-weight: 600;
  white-space: nowrap;
  background-color: ${({ $tone }) => {
    if ($tone === 'success') return 'rgba(16, 196, 76, 0.14)';
    if ($tone === 'warning') return 'rgba(235, 105, 0, 0.14)';
    if ($tone === 'danger') return 'rgba(255, 70, 70, 0.14)';
    if ($tone === 'info') return 'rgba(0, 76, 157, 0.12)';
    return 'rgba(24, 34, 50, 0.08)';
  }};
  color: ${({ $tone }) => {
    if ($tone === 'success') return '#0a7a2e';
    if ($tone === 'warning') return '#b85000';
    if ($tone === 'danger') return customTheme.color.red_rich;
    if ($tone === 'info') return customTheme.color.primary;
    return customTheme.color.primaryDark;
  }};
`;

export const ItemList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
`;

export const ItemCard = styled.div`
  background-color: ${customTheme.color.white};
  border-radius: ${customTheme.radius.r15};
  padding: 1.6rem;
  border: 1px solid rgba(24, 34, 50, 0.07);
  display: flex;
  flex-direction: column;
  gap: 1.2rem;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 1.8rem 2rem;
  }
`;

export const ItemMain = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 1.4rem;
  min-width: 0;
  flex: 1;
`;

export const ItemThumb = styled.img`
  width: 6.4rem;
  height: 6.4rem;
  border-radius: ${customTheme.radius.r10};
  object-fit: cover;
  background-color: ${customTheme.color.lightBlue};
  flex-shrink: 0;
`;

export const ItemThumbPlaceholder = styled.div`
  width: 6.4rem;
  height: 6.4rem;
  border-radius: ${customTheme.radius.r10};
  background-color: ${customTheme.color.lightBlue};
  color: ${customTheme.color.grey};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  flex-shrink: 0;
`;

export const ItemMeta = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 0;
  flex: 1;
`;

export const ItemTitle = styled.div`
  font-size: 1.5rem;
  font-weight: 600;
  color: ${customTheme.color.primaryDark};
  word-break: break-word;
`;

export const ItemSub = styled.div`
  font-size: 1.25rem;
  color: ${customTheme.color.grey};
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem 1.2rem;
  align-items: center;
`;

export const ItemActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
  align-items: center;
  justify-content: flex-start;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    justify-content: flex-end;
    flex-shrink: 0;
  }
`;

export const FormGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.6rem;
  min-width: 0;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    grid-template-columns: ${({ $cols }) => ($cols === 2 ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)')};
  }
`;

export const FormField = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  min-width: 0;
`;

export const FieldLabel = styled.label`
  font-size: 1.3rem;
  font-weight: 600;
  color: ${customTheme.color.primaryDark};
`;

export const FieldHint = styled.span`
  font-size: 1.15rem;
  color: ${customTheme.color.grey};
`;

export const TextInput = styled.input`
  width: 100%;
  min-height: 4.4rem;
  padding: 0.9rem 1.3rem;
  border-radius: ${customTheme.radius.r10};
  border: 1px solid rgba(24, 34, 50, 0.16);
  background-color: ${customTheme.color.white};
  color: ${customTheme.color.primaryDark};
  font-size: 1.4rem;
  outline: none;

  &:focus {
    border-color: ${customTheme.color.primary};
  }
`;

export const TextArea = styled.textarea`
  width: 100%;
  min-height: 10rem;
  padding: 1rem 1.3rem;
  border-radius: ${customTheme.radius.r10};
  border: 1px solid rgba(24, 34, 50, 0.16);
  background-color: ${customTheme.color.white};
  color: ${customTheme.color.primaryDark};
  font-size: 1.4rem;
  line-height: 1.5;
  resize: vertical;
  outline: none;

  &:focus {
    border-color: ${customTheme.color.primary};
  }
`;

export const SelectInput = styled.select`
  width: 100%;
  min-height: 4.4rem;
  padding: 0.9rem 1.3rem;
  border-radius: ${customTheme.radius.r10};
  border: 1px solid rgba(24, 34, 50, 0.16);
  background-color: ${customTheme.color.white};
  color: ${customTheme.color.primaryDark};
  font-size: 1.4rem;
  outline: none;

  &:focus {
    border-color: ${customTheme.color.primary};
  }
`;

export const CheckboxRow = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 1rem;
  min-height: 4rem;
  padding: 0.6rem 1.2rem;
  border-radius: ${customTheme.radius.r10};
  background-color: ${customTheme.color.lightBlue};
  color: ${customTheme.color.primaryDark};
  font-size: 1.35rem;
  font-weight: 500;
  cursor: pointer;

  input {
    width: 1.8rem;
    height: 1.8rem;
    accent-color: ${customTheme.color.primary};
  }
`;

export const EmptyState = styled.div`
  padding: 4rem 2rem;
  text-align: center;
  background-color: ${customTheme.color.white};
  border-radius: ${customTheme.radius.r15};
  color: ${customTheme.color.grey};
  font-size: 1.4rem;
`;

export const DrawerFooterBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  justify-content: flex-end;
  align-items: center;
  padding-top: 1.2rem;
`;

export const PaginationRow = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  margin-top: 2rem;
`;
