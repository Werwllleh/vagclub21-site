'use client';

import { useState } from 'react';
import styled from 'styled-components';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Drawer } from 'antd';
import toast from 'react-hot-toast';
import AdminService from '@/services/admin.service';
import {
  AppstoreOutlined,
  CalendarOutlined,
  CarOutlined,
  DashboardOutlined,
  FileTextOutlined,
  MenuOutlined,
  PictureOutlined,
  ReloadOutlined,
  SettingOutlined,
  ShopOutlined,
  ShoppingOutlined,
  SlidersOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { customTheme } from '@/styles/theme';
import { useUser } from '@/hooks/useUser';
import { isFullAdmin } from '@/config/roles';

export const ADMIN_SECTIONS = [
  {
    group: 'Обзор',
    items: [
      { title: 'Дашборд', href: '/admin', icon: DashboardOutlined, exact: true },
    ],
  },
  {
    group: 'Контент CMS',
    items: [
      { title: 'Блог и тематики', href: '/admin/blog', icon: FileTextOutlined },
      { title: 'Слайдер главной', href: '/admin/slider', icon: SlidersOutlined },
      { title: 'Товары', href: '/admin/products', icon: ShoppingOutlined },
      { title: 'Встреча клуба', href: '/admin/meet', icon: CalendarOutlined },
    ],
  },
  {
    group: 'Партнёры',
    items: [
      { title: 'Партнёры и привязка', href: '/admin/partners', icon: ShopOutlined, adminOnly: true },
    ],
  },
  {
    group: 'Медиа и сайт',
    items: [
      { title: 'Медиатека', href: '/admin/media', icon: PictureOutlined },
      { title: 'Настройки и политика', href: '/admin/settings', icon: SettingOutlined, adminOnly: true },
    ],
  },
  {
    group: 'Пользователи и доступ',
    items: [
      { title: 'Пользователи и роли', href: '/admin/users', icon: TeamOutlined, adminOnly: true },
      { title: 'Автомобили', href: '/admin/cars', icon: CarOutlined, adminOnly: true },
    ],
  },
];

const ShellWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
  padding-bottom: 8rem;

  @media (min-width: ${customTheme.breakpoint.semiDesktop}) {
    flex-direction: row;
    align-items: flex-start;
    gap: 2.8rem;
    padding-bottom: 0;
  }
`;

const DesktopSidebar = styled.aside`
  display: none;

  @media (min-width: ${customTheme.breakpoint.semiDesktop}) {
    display: flex;
    flex-direction: column;
    gap: 2rem;
    width: 26rem;
    flex-shrink: 0;
    position: sticky;
    top: 11rem;
    background-color: ${customTheme.color.white};
    border-radius: ${customTheme.radius.r20};
    padding: 2rem 1.4rem;
    border: 1px solid rgba(24, 34, 50, 0.06);
  }
`;

const SidebarGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;

const GroupTitle = styled.div`
  font-size: 1.1rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: ${customTheme.color.grey};
  padding: 0 1.2rem 0.4rem;
`;

const NavItemLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: 1rem;
  min-height: 4.4rem;
  padding: 0.9rem 1.2rem;
  border-radius: ${customTheme.radius.r15};
  font-size: 1.35rem;
  font-weight: 500;
  background-color: ${({ $active }) => ($active ? customTheme.color.primary : 'transparent')};
  color: ${({ $active }) => ($active ? customTheme.color.white : customTheme.color.primaryDark)};
  transition: background-color ${customTheme.transition.small}, color ${customTheme.transition.small};

  .anticon {
    font-size: 1.6rem;
  }

  @media (hover: hover) {
    &:hover {
      background-color: ${({ $active }) => ($active ? customTheme.color.primary : customTheme.color.lightBlue)};
      color: ${({ $active }) => ($active ? customTheme.color.white : customTheme.color.primary)};
    }
  }
`;

const MainContent = styled.div`
  flex: 1;
  min-width: 0;
  width: 100%;
`;

const MobileTopBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.2rem;
  background-color: ${customTheme.color.white};
  border-radius: ${customTheme.radius.r15};
  padding: 1.2rem 1.4rem;
  border: 1px solid rgba(24, 34, 50, 0.06);

  @media (min-width: ${customTheme.breakpoint.semiDesktop}) {
    display: none;
  }
`;

const MobileCurrentTitle = styled.div`
  font-family: ${customTheme.font.primary};
  font-size: 1.4rem;
  font-weight: 600;
  color: ${customTheme.color.primaryDark};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const MobileMenuTrigger = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  min-height: 4rem;
  padding: 0.7rem 1.4rem;
  border-radius: ${customTheme.radius.r15};
  border: none;
  background-color: ${customTheme.color.primary};
  color: ${customTheme.color.white};
  font-size: 1.3rem;
  font-weight: 500;
  cursor: pointer;
  flex-shrink: 0;
`;

const MobileBottomNav = styled.nav`
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  /* Выше бегущей строки (3) и контента, но ниже SnowMode (5), чтобы снег и трактор шли поверх панели */
  z-index: 4;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  background-color: ${customTheme.color.white};
  border-top: 1px solid rgba(24, 34, 50, 0.1);
  padding: 0.6rem 0.8rem calc(0.6rem + env(safe-area-inset-bottom, 0px));
  box-shadow: 0 -0.4rem 2rem rgba(24, 34, 50, 0.08);

  @media (min-width: ${customTheme.breakpoint.semiDesktop}) {
    display: none;
  }
`;

const BottomNavLink = styled(Link)`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.3rem;
  min-height: 4.8rem;
  border-radius: ${customTheme.radius.r10};
  font-size: 1.05rem;
  font-weight: 500;
  color: ${({ $active }) => ($active ? customTheme.color.primary : customTheme.color.grey)};
  background-color: ${({ $active }) => ($active ? customTheme.color.lightBlue : 'transparent')};

  .anticon {
    font-size: 1.8rem;
  }
`;

const BottomNavButton = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.3rem;
  min-height: 4.8rem;
  border: none;
  border-radius: ${customTheme.radius.r10};
  font-size: 1.05rem;
  font-weight: 500;
  color: ${({ $active }) => ($active ? customTheme.color.primary : customTheme.color.grey)};
  background-color: ${({ $active }) => ($active ? customTheme.color.lightBlue : 'transparent')};
  cursor: pointer;

  .anticon {
    font-size: 1.8rem;
  }
`;

const NavBadge = styled.span`
  margin-left: auto;
  min-width: 2.2rem;
  height: 2.2rem;
  padding: 0 0.65rem;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.15rem;
  font-weight: 600;
  background-color: ${({ $active }) => ($active ? 'rgba(255, 255, 255, 0.24)' : '#e31e23')};
  color: ${customTheme.color.white};
`;

const DrawerNavBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.8rem;
`;

const CacheResetBtn = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.8rem;
  width: 100%;
  min-height: 4.2rem;
  padding: 0.9rem 1.2rem;
  margin-top: 0.6rem;
  border-radius: ${customTheme.radius.r15};
  border: 1px solid rgba(0, 76, 157, 0.22);
  background-color: #f4f7fb;
  color: ${customTheme.color.primary};
  font-family: ${customTheme.font.secondary};
  font-size: 1.3rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.35s ease, color 0.35s ease, border-color 0.35s ease;

  &:hover:not(:disabled) {
    background-color: ${customTheme.color.primary};
    border-color: ${customTheme.color.primary};
    color: ${customTheme.color.white};
  }

  &:disabled {
    opacity: 0.6;
    cursor: wait;
  }
`;

function isActivePath(pathname, href, exact) {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function AdminShell({ children }) {
  const pathname = usePathname();
  const { user } = useUser({ force: true });
  const canFullAdmin = isFullAdmin(user?.roles);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [revalidating, setRevalidating] = useState(false);

  const handleRevalidateCache = async () => {
    if (revalidating) return;
    setRevalidating(true);
    try {
      const res = await AdminService.revalidateSite();
      toast.success(res?.data?.message || 'Кеш сайта сброшен');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Не удалось сбросить кеш');
    } finally {
      setRevalidating(false);
    }
  };

  const { data: statsData } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => AdminService.getStats(),
    enabled: canFullAdmin,
    staleTime: 60_000,
  });

  const partnersAttentionCount =
    (statsData?.data?.cms?.partner?.on_check || 0) +
    (statsData?.data?.pendingAttachRequests || 0);
  const carsAttentionCount = statsData?.data?.pendingCarTransferRequests || 0;

  const visibleSections = ADMIN_SECTIONS.map((sec) => ({
    ...sec,
    items: sec.items.filter((item) => !item.adminOnly || canFullAdmin),
  })).filter((sec) => sec.items.length > 0);

  const allItems = visibleSections.flatMap((s) => s.items);
  const currentItem = allItems.find((item) => isActivePath(pathname, item.href, item.exact));

  const renderLinks = (onNavigate) =>
    visibleSections.map((section) => (
      <SidebarGroup key={section.group}>
        <GroupTitle>{section.group}</GroupTitle>
        {section.items.map((item) => {
          const Icon = item.icon;
          const active = isActivePath(pathname, item.href, item.exact);
          const badgeCount =
            item.href === '/admin/partners'
              ? partnersAttentionCount
              : item.href === '/admin/cars'
              ? carsAttentionCount
              : 0;
          return (
            <NavItemLink
              key={item.href}
              href={item.href}
              prefetch={false}
              $active={active}
              onClick={onNavigate}
            >
              <Icon />
              <span>{item.title}</span>
              {badgeCount > 0 && <NavBadge $active={active}>{badgeCount}</NavBadge>}
            </NavItemLink>
          );
        })}
      </SidebarGroup>
    ));

  return (
    <ShellWrapper>
      <MobileTopBar>
        <MobileCurrentTitle>
          Админка · {currentItem?.title || 'CMS'}
        </MobileCurrentTitle>
        <MobileMenuTrigger type="button" onClick={() => setDrawerOpen(true)}>
          <MenuOutlined />
          <span>Разделы</span>
        </MobileMenuTrigger>
      </MobileTopBar>

      <DesktopSidebar aria-label="Навигация админ-панели">
        {renderLinks()}
        <CacheResetBtn type="button" onClick={handleRevalidateCache} disabled={revalidating}>
          <ReloadOutlined spin={revalidating} />
          <span>{revalidating ? 'Сбрасываем...' : 'Сбросить кеш сайта'}</span>
        </CacheResetBtn>
      </DesktopSidebar>

      <MainContent>{children}</MainContent>

      <MobileBottomNav aria-label="Быстрая навигация админ-панели">
        <BottomNavLink href="/admin" prefetch={false} $active={isActivePath(pathname, '/admin', true)}>
          <DashboardOutlined />
          <span>Дашборд</span>
        </BottomNavLink>
        <BottomNavLink href="/admin/blog" prefetch={false} $active={isActivePath(pathname, '/admin/blog', false)}>
          <FileTextOutlined />
          <span>Блог</span>
        </BottomNavLink>
        {canFullAdmin ? (
          <BottomNavLink href="/admin/users" prefetch={false} $active={isActivePath(pathname, '/admin/users', false)}>
            <TeamOutlined />
            <span>Юзеры</span>
          </BottomNavLink>
        ) : (
          <BottomNavLink href="/admin/products" prefetch={false} $active={isActivePath(pathname, '/admin/products', false)}>
            <ShoppingOutlined />
            <span>Товары</span>
          </BottomNavLink>
        )}
        <BottomNavButton type="button" $active={drawerOpen} onClick={() => setDrawerOpen(true)}>
          <AppstoreOutlined />
          <span>Ещё</span>
        </BottomNavButton>
      </MobileBottomNav>

      <Drawer
        title="Управление CMS"
        placement="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        size="default"
      >
        <DrawerNavBody>
          {renderLinks(() => setDrawerOpen(false))}
          <CacheResetBtn type="button" onClick={handleRevalidateCache} disabled={revalidating}>
            <ReloadOutlined spin={revalidating} />
            <span>{revalidating ? 'Сбрасываем...' : 'Сбросить кеш сайта'}</span>
          </CacheResetBtn>
        </DrawerNavBody>
      </Drawer>
    </ShellWrapper>
  );
}
