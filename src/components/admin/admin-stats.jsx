'use client';

import styled from 'styled-components';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  CalendarOutlined,
  FileTextOutlined,
  PictureOutlined,
  SettingOutlined,
  ShopOutlined,
  ShoppingOutlined,
  SlidersOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import AdminService from '@/services/admin.service';
import { useUser } from '@/hooks/useUser';
import { isFullAdmin } from '@/config/roles';
import { customTheme } from '@/styles/theme';
import { PageHeader, PageSubtitle, PageTitle, PageTitleGroup } from './admin-ui';

const Cards = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.2rem;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    grid-template-columns: repeat(3, 1fr);
    gap: 1.6rem;
  }

  @media (min-width: ${customTheme.breakpoint.desktop}) {
    grid-template-columns: repeat(4, 1fr);
  }
`;

const Card = styled.div`
  padding: clamp(1.6rem, 3vw, 2.4rem);
  background-color: ${customTheme.color.white};
  border-radius: ${customTheme.radius.r15};
  border: 1px solid rgba(24, 34, 50, 0.06);
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
`;

const CardLink = styled(Link)`
  padding: clamp(1.6rem, 3vw, 2.4rem);
  background-color: ${customTheme.color.white};
  border-radius: ${customTheme.radius.r15};
  border: 1px solid rgba(24, 34, 50, 0.06);
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  transition: border-color ${customTheme.transition.small}, transform ${customTheme.transition.small};

  @media (hover: hover) {
    &:hover {
      border-color: ${customTheme.color.primary};
      transform: translateY(-0.2rem);
    }
  }
`;

const CardLabel = styled.span`
  font-size: 1.25rem;
  color: ${customTheme.color.grey};
`;

const CardValue = styled.strong`
  font-family: ${customTheme.font.primary};
  font-size: clamp(2.4rem, 5vw, 3.6rem);
  font-weight: 600;
  color: ${customTheme.color.primaryDark};
  line-height: 1.1;
`;

const CardMeta = styled.span`
  font-size: 1.15rem;
  color: ${customTheme.color.primary};
  font-weight: 500;
`;

const QuickGrid = styled.div`
  margin-top: 2rem;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    grid-template-columns: repeat(4, 1fr);
  }
`;

const QuickTile = styled(Link)`
  display: flex;
  align-items: center;
  gap: 1rem;
  min-height: 5.2rem;
  padding: 1.2rem 1.4rem;
  border-radius: ${customTheme.radius.r15};
  background-color: ${customTheme.color.white};
  border: 1px solid rgba(24, 34, 50, 0.06);
  color: ${customTheme.color.primaryDark};
  font-size: 1.3rem;
  font-weight: 500;
  transition: background-color ${customTheme.transition.small}, color ${customTheme.transition.small};

  .anticon {
    font-size: 1.8rem;
    color: ${customTheme.color.primary};
  }

  @media (hover: hover) {
    &:hover {
      background-color: ${customTheme.color.lightBlue};
      color: ${customTheme.color.primary};
    }
  }
`;

export default function AdminStats() {
  const { user } = useUser({ force: true });
  const canFullAdmin = isFullAdmin(user?.roles);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => AdminService.getStats(),
    staleTime: 60_000,
  });

  const stats = data?.data;
  const cms = stats?.cms;
  const val = (v) => (isError ? '—' : isLoading ? '…' : (v ?? 0));

  return (
    <div>
      <PageHeader>
        <PageTitleGroup>
          <PageTitle>Дашборд</PageTitle>
          <PageSubtitle>Сводка по клубу и быстрый доступ ко всем разделам CMS</PageSubtitle>
        </PageTitleGroup>
      </PageHeader>

      <Cards>
        <CardLink href="/admin/users">
          <CardLabel>Пользователи</CardLabel>
          <CardValue>{val(stats?.users)}</CardValue>
        </CardLink>
        <Card>
          <CardLabel>Автомобили</CardLabel>
          <CardValue>{val(stats?.cars)}</CardValue>
        </Card>
        <CardLink href="/admin/partners">
          <CardLabel>Партнёры</CardLabel>
          <CardValue>{val(cms?.partner?.total ?? stats?.partners)}</CardValue>
          {cms?.partner?.on_check > 0 && (
            <CardMeta>На проверке: {cms.partner.on_check}</CardMeta>
          )}
        </CardLink>
        <CardLink href="/admin/blog">
          <CardLabel>Статьи блога</CardLabel>
          <CardValue>{val(cms?.blog_posts?.total)}</CardValue>
          {cms?.blog_posts && (
            <CardMeta>
              Опубл.: {cms.blog_posts.published} · Черн.: {cms.blog_posts.drafts}
            </CardMeta>
          )}
        </CardLink>
        <CardLink href="/admin/products">
          <CardLabel>Товары</CardLabel>
          <CardValue>{val(cms?.products)}</CardValue>
        </CardLink>
        <CardLink href="/admin/slider">
          <CardLabel>Слайдер</CardLabel>
          <CardValue>{val(cms?.hero_slider)}</CardValue>
        </CardLink>
        <CardLink href="/admin/media">
          <CardLabel>Медиафайлы</CardLabel>
          <CardValue>{val(cms?.media)}</CardValue>
        </CardLink>
        <CardLink href="/admin/blog">
          <CardLabel>Тематики блога</CardLabel>
          <CardValue>{val(cms?.blog_categories)}</CardValue>
        </CardLink>
      </Cards>

      <QuickGrid>
        <QuickTile href="/admin/blog"><FileTextOutlined /> Блог</QuickTile>
        {canFullAdmin && <QuickTile href="/admin/users"><TeamOutlined /> Пользователи</QuickTile>}
        {canFullAdmin && <QuickTile href="/admin/partners"><ShopOutlined /> Партнёры</QuickTile>}
        <QuickTile href="/admin/products"><ShoppingOutlined /> Товары</QuickTile>
        <QuickTile href="/admin/slider"><SlidersOutlined /> Слайдер</QuickTile>
        <QuickTile href="/admin/meet"><CalendarOutlined /> Встреча</QuickTile>
        <QuickTile href="/admin/media"><PictureOutlined /> Медиатека</QuickTile>
        {canFullAdmin && <QuickTile href="/admin/settings"><SettingOutlined /> Настройки</QuickTile>}
      </QuickGrid>
    </div>
  );
}
