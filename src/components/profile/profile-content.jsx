'use client'
import { useUser } from "@/hooks/useUser";
import { Modal } from "antd";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import Loader from "@/components/loader";
import UserForm from "@/components/user-form";
import CarForm from "@/components/car-form";
import {
  CameraOutlined,
  CarOutlined,
  DeleteOutlined,
  LogoutOutlined,
  PlusOutlined,
  SettingOutlined,
  ShopOutlined,
  UserOutlined,
} from "@ant-design/icons";
import UploadService from "@/services/upload.service";
import { compressImageFile } from "@/utils/compressImage";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import authService from "@/services/auth.service";
import ProfileCarCard from "@/components/profile-car-card";
import { useLenis } from "lenis/react";
import styled from "styled-components";
import { customTheme } from "@/styles/theme";
import Container from "@/components/container";
import { useRouter, useSearchParams } from "next/navigation";
import PartnerBanner from "@/components/partners/partner-banner";
import CarExpensesBanner from "@/components/car-expenses-banner";
import { PUBLIC_PAGES } from "@/config/pages/public.config";
import ProfileCompanyCard from "@/components/profile/profile-company-card";
import ProfileSecurity from "@/components/profile/profile-security";
import ProfileNotifications from "@/components/profile/profile-notifications";
import { hasAdminAccess } from "@/config/roles";

const EXPO_OUT = [0.16, 1, 0.3, 1];

const ProfileWrap = styled.div`
  min-height: 75vh;
  background-color: #f8fafc;
  padding-bottom: clamp(5rem, 7vw, 8rem);
  font-family: ${customTheme.font.secondary};
`;

const IdentityCard = styled(motion.div)`
  position: relative;
  overflow: hidden;
  padding: 2.4rem 2rem;
  border-radius: 2.2rem;
  background-color: ${customTheme.color.white};
  border: 1px solid #e4ebf4;
  box-shadow: 0 12px 32px rgba(24, 34, 50, 0.05);
  display: flex;
  flex-direction: column;
  gap: 2rem;

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, #004c9d 0%, #0064cc 55%, #e31e23 100%);
  }

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    padding: 2.8rem 3.2rem;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
`;

const IdentityLeft = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 1.6rem;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    flex-direction: row;
    text-align: left;
    gap: 2.2rem;
  }
`;

const AvatarBox = styled.div`
  position: relative;
  flex: 0 0 auto;
  width: 9.6rem;
  height: 9.6rem;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    width: 10.8rem;
    height: 10.8rem;
  }

  & > span {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    border: 4px solid ${customTheme.color.white};
    background-color: #f4f7fb;
    overflow: hidden;
    color: ${customTheme.color.white};
    font-size: 2.8rem;
    font-weight: 700;
    box-shadow: 0 8px 22px rgba(24, 34, 50, 0.14);
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`;

const AvatarUploadBtn = styled.label`
  position: absolute;
  right: 0;
  bottom: 0;
  z-index: 2;
  width: 3.4rem;
  height: 3.4rem;
  border-radius: 50%;
  background-color: ${customTheme.color.primary};
  color: ${customTheme.color.white};
  border: 2.5px solid ${customTheme.color.white};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.45rem;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(24, 34, 50, 0.22);
  transition: background-color 0.35s ease, transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    background-color: #182232;
    transform: scale(1.06);
  }

  input {
    display: none;
  }
`;

const AvatarRemoveBtn = styled.button`
  position: absolute;
  left: 0;
  bottom: 0;
  z-index: 2;
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  background-color: rgba(24, 34, 50, 0.85);
  color: ${customTheme.color.white};
  border: 2px solid ${customTheme.color.white};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  cursor: pointer;
  transition: background-color 0.3s ease;

  &:hover {
    background-color: #e31e23;
  }

  &:disabled {
    opacity: 0.5;
    cursor: wait;
  }
`;

const IdentityInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
`;

const UserName = styled.h1`
  margin: 0;
  font-size: clamp(2.1rem, 2.6vw, 2.8rem);
  font-weight: 700;
  line-height: 1.15;
  color: #182232;
`;

const IdentityMeta = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.6rem;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    justify-content: flex-start;
  }
`;

const MetaPill = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 0.35rem 1rem;
  border-radius: 999px;
  background-color: ${({ $accent }) => ($accent ? 'rgba(0, 76, 157, 0.1)' : '#f4f7fb')};
  color: ${({ $accent }) => ($accent ? customTheme.color.primary : '#556275')};
  font-size: 1.25rem;
  font-weight: 500;
`;

const IdentityRight = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  justify-content: center;
  gap: 1.2rem;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    justify-content: flex-end;
  }
`;

const MiniStat = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 7.8rem;
  min-height: 5.8rem;
  padding: 0.9rem 1.4rem;
  border-radius: 1.2rem;
  background-color: #f4f7fb;
  border: 1px solid #e4ebf4;

  strong {
    font-size: 2rem;
    font-weight: 700;
    line-height: 1.1;
    color: #182232;
  }

  span {
    font-size: 1.15rem;
    font-weight: 500;
    color: #5c6878;
    margin-top: 0.2rem;
  }
`;

const LogoutBtn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.7rem;
  min-height: 5.8rem;
  padding: 0.9rem 1.8rem;
  border-radius: 1.2rem;
  border: 1px solid rgba(227, 30, 35, 0.25);
  background-color: rgba(227, 30, 35, 0.05);
  color: #c81d25;
  font-family: ${customTheme.font.secondary};
  font-size: 1.35rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.35s ease, color 0.35s ease, border-color 0.35s ease;

  &:hover:not(:disabled) {
    background-color: #e31e23;
    border-color: #e31e23;
    color: ${customTheme.color.white};
  }

  &:disabled {
    opacity: 0.6;
    cursor: wait;
  }
`;

const TabsBar = styled.nav`
  margin-top: 2.4rem;
  overflow-x: auto;
  padding-bottom: 0.4rem;

  &::-webkit-scrollbar {
    display: none;
  }

  ul {
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
    padding: 0.6rem;
    border-radius: 1.6rem;
    background-color: ${customTheme.color.white};
    border: 1px solid #e4ebf4;
    margin: 0;
    list-style: none;
  }
`;

const TabBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 1.8rem;
  border: none;
  border-radius: 1.1rem;
  background-color: ${({ $active }) => ($active ? '#182232' : 'transparent')};
  color: ${({ $active }) => ($active ? customTheme.color.white : '#465366')};
  font-family: ${customTheme.font.secondary};
  font-size: 1.4rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.4s cubic-bezier(0.16, 1, 0.3, 1),
    color 0.4s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    background-color: ${({ $active }) => ($active ? '#182232' : '#f1f5fa')};
    color: ${({ $active }) => ($active ? customTheme.color.white : '#182232')};
  }
`;

const TabCount = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2.1rem;
  height: 2.1rem;
  padding: 0 0.55rem;
  border-radius: 999px;
  font-size: 1.15rem;
  font-weight: 700;
  background-color: ${({ $active }) => ($active ? 'rgba(255, 255, 255, 0.18)' : '#e8eff8')};
  color: ${({ $active }) => ($active ? customTheme.color.white : customTheme.color.primary)};
`;

const SectionWrap = styled(motion.section)`
  margin-top: 2.8rem;
`;

const SectionHead = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1.4rem;
  margin-bottom: 2.2rem;
`;

const SectionTitle = styled.h2`
  margin: 0;
  font-size: clamp(2.1rem, 2.5vw, 2.8rem);
  font-weight: 700;
  color: #182232;
`;

const PrimaryActionBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.8rem;
  padding: 1.15rem 2rem;
  border: none;
  border-radius: 1.1rem;
  background-color: ${customTheme.color.primary};
  color: ${customTheme.color.white};
  font-family: ${customTheme.font.secondary};
  font-size: 1.45rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.4s cubic-bezier(0.16, 1, 0.3, 1),
    transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    background-color: #182232;
    transform: translateY(-2px);
  }
`;

const ProfileMainGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 2.2rem;
  align-items: start;

  @media (min-width: ${customTheme.breakpoint.desktop}) {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 2.6rem;
  }
`;

const SurfaceCard = styled.div`
  padding: 2.4rem 2rem;
  border-radius: 2rem;
  background-color: ${customTheme.color.white};
  border: 1px solid #e4ebf4;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    padding: 3rem;
  }

  .user-form__form--fields {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .user-form__form--footer {
    margin-top: 1.2rem;
  }
`;

const SecurityWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2.2rem;

  & > div {
    margin-top: 0;
  }
`;

const CardTitle = styled.h3`
  margin: 0 0 0.6rem;
  font-size: 1.9rem;
  font-weight: 700;
  color: #182232;
`;

const CardSubtitle = styled.p`
  margin: 0 0 2.2rem;
  font-size: 1.4rem;
  line-height: 1.5;
  color: #5c6878;
`;

const CarsGrid = styled.ul`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2rem;
  margin: 0;
  padding: 0;
  list-style: none;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (min-width: ${customTheme.breakpoint.desktop}) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 2.4rem;
  }

  li {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
`;

const CompaniesGrid = styled.ul`
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;
  margin: 0 0 3.6rem;
  padding: 0;
  list-style: none;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (min-width: ${customTheme.breakpoint.desktop}) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 2.4rem;
  }

  li {
    display: flex;
    flex-direction: column;
  }
`;

const EmptyBox = styled.div`
  padding: 4.2rem 2.4rem;
  border-radius: 2rem;
  background-color: ${customTheme.color.white};
  border: 1px dashed #cbd6e4;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.4rem;

  h3 {
    margin: 0;
    font-size: 2rem;
    font-weight: 700;
    color: #182232;
  }

  p {
    margin: 0;
    max-width: 46rem;
    font-size: 1.45rem;
    line-height: 1.55;
    color: #5c6878;
  }
`;

const ExpensesWrap = styled.div`
  margin-top: 3.6rem;
`;

const ProfileContent = ({ activeSection, initialUser = null }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reduced = useReducedMotion();

  const selectedSection = searchParams.get('section');
  const currentSection = selectedSection ?? activeSection ?? 'main';

  const { isLoading, user } = useUser({ force: true, initialUser });

  const carsCount = user?.data?.cars?.length || 0;
  const companiesCount = user?.companies?.length || 0;

  const baseTabs = [
    { key: 'main', title: 'Профиль', link: '?section=main', icon: <UserOutlined /> },
    { key: 'cars', title: 'Гараж', link: '?section=cars', icon: <CarOutlined />, count: carsCount },
    { key: 'companies', title: 'Компании', link: '?section=companies', icon: <ShopOutlined />, count: companiesCount },
  ];

  const tabs = hasAdminAccess(user?.roles)
    ? [...baseTabs, { key: 'admin', title: 'Управление', link: '/admin', icon: <SettingOutlined /> }]
    : baseTabs;

  const queryClient = useQueryClient();
  const [mounted, setMounted] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isModalAddCarActive, setIsModalAddCarActive] = useState(false);
  const addCarCloseGuardRef = useRef(null);
  const [avatarBusy, setAvatarBusy] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await authService.logout();
      queryClient.removeQueries({ queryKey: ['user'] });
      router.push('/');
      router.refresh();
    } catch (e) {
      console.error('Ошибка при выходе из аккаунта', e);
      setIsLoggingOut(false);
    }
  };

  useLenis((lenis) => {
    lenis._isLocked = isModalAddCarActive;
  });

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (mounted && !isLoading && !user && !isLoggingOut) {
      router.replace(PUBLIC_PAGES.LOGIN);
    }
  }, [mounted, isLoading, user, isLoggingOut, router]);

  const profileTabsRef = useRef(null);

  useEffect(() => {
    if (!mounted) return;
    const container = profileTabsRef.current;
    if (!container) return;
    const activeBtn = container.querySelector('[data-active="true"]');
    if (activeBtn && typeof activeBtn.scrollIntoView === 'function') {
      activeBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [mounted, selectedSection]);

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || avatarBusy) return;
    setAvatarBusy(true);
    try {
      const prepared = await compressImageFile(file, { maxSide: 640, quality: 0.9 });
      const res = await UploadService.uploadFiles('avatar', [prepared]);
      if (res.status === 200) {
        await queryClient.refetchQueries({ queryKey: ['user'] });
        toast.success('Аватар обновлён');
      } else {
        toast.error(res.data?.message || 'Не удалось обновить аватар');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || 'Ошибка загрузки аватара');
    } finally {
      setAvatarBusy(false);
    }
  };

  const handleAvatarRemove = async () => {
    if (avatarBusy) return;
    setAvatarBusy(true);
    try {
      const res = await UploadService.deleteFile('avatar', 'avatar');
      if (res.status === 200) {
        await queryClient.refetchQueries({ queryKey: ['user'] });
        toast.success('Аватар удалён');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Не удалось удалить аватар');
    } finally {
      setAvatarBusy(false);
    }
  };

  if (!mounted) return null;

  return (
    <>
      <ProfileWrap className="page ppt">
        <Container>
          <IdentityCard
            initial={reduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EXPO_OUT }}
          >
            <IdentityLeft>
              <AvatarBox>
                {isLoading && !user ? (
                  <Loader />
                ) : (
                  <>
                    {user?.userPhoto ? (
                      <span>
                        <img src={user.userPhoto} alt="Аватар пользователя" />
                      </span>
                    ) : (
                      <span style={{ backgroundColor: user?.data?.color || customTheme.color.primary }}>
                        {user?.data?.name?.substring(0, 2)?.toUpperCase() || 'VC'}
                      </span>
                    )}
                    {user?.data && (
                      <>
                        <AvatarUploadBtn title="Загрузить свой аватар" aria-label="Загрузить свой аватар">
                          <CameraOutlined />
                          <input
                            type="file"
                            accept="image/*,.heic,.heif"
                            onChange={handleAvatarChange}
                            disabled={avatarBusy}
                          />
                        </AvatarUploadBtn>
                        {user?.avatarSource === 'custom' && (
                          <AvatarRemoveBtn
                            type="button"
                            onClick={handleAvatarRemove}
                            disabled={avatarBusy}
                            title="Удалить свой аватар"
                            aria-label="Удалить свой аватар"
                          >
                            <DeleteOutlined />
                          </AvatarRemoveBtn>
                        )}
                      </>
                    )}
                  </>
                )}
              </AvatarBox>

              <IdentityInfo>
                <UserName>{user?.data?.name || 'Участник клуба'}</UserName>
                <IdentityMeta>
                  {user?.data?.telegramUsername && (
                    <MetaPill $accent>@{user.data.telegramUsername}</MetaPill>
                  )}
                  {user?.data?.email && <MetaPill>{user.data.email}</MetaPill>}
                  {user?.data?.instagram && <MetaPill>IG: {user.data.instagram}</MetaPill>}
                  {hasAdminAccess(user?.roles) && <MetaPill $accent>Команда клуба</MetaPill>}
                </IdentityMeta>
              </IdentityInfo>
            </IdentityLeft>

            {user?.data && (
              <IdentityRight>
                <MiniStat>
                  <strong>{carsCount}</strong>
                  <span>Авто</span>
                </MiniStat>
                <MiniStat>
                  <strong>{companiesCount}</strong>
                  <span>Компании</span>
                </MiniStat>
                <LogoutBtn type="button" onClick={handleLogout} disabled={isLoggingOut}>
                  <LogoutOutlined />
                  <span>{isLoggingOut ? 'Выход...' : 'Выйти'}</span>
                </LogoutBtn>
              </IdentityRight>
            )}
          </IdentityCard>

          <TabsBar ref={profileTabsRef} data-lenis-prevent aria-label="Разделы профиля">
            <ul>
              {tabs.map((item) => {
                const active = currentSection === item.key;
                return (
                  <li key={item.key}>
                    <TabBtn
                      type="button"
                      $active={active}
                      data-active={active ? 'true' : 'false'}
                      onClick={(e) => {
                        router.push(item.link, { scroll: false });
                        e.currentTarget.scrollIntoView({
                          behavior: 'smooth',
                          block: 'nearest',
                          inline: 'center',
                        });
                      }}
                    >
                      {item.icon}
                      <span>{item.title}</span>
                      {typeof item.count === 'number' && item.count > 0 && (
                        <TabCount $active={active}>{item.count}</TabCount>
                      )}
                    </TabBtn>
                  </li>
                );
              })}
            </ul>
          </TabsBar>

          {isLoading && !user ? (
            <div style={{ padding: '6rem 0', textAlign: 'center' }}>
              <Loader />
            </div>
          ) : (
            <>
              {(currentSection === null || currentSection === 'main') && (
                <SectionWrap
                  key="main"
                  initial={reduced ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: EXPO_OUT }}
                >
                  <ProfileMainGrid>
                    <SurfaceCard>
                      <CardTitle>Личные данные</CardTitle>
                      <CardSubtitle>
                        Имя и социальные сети отображаются на карточках ваших автомобилей в гараже клуба.
                      </CardSubtitle>
                      {user?.data && (
                        <UserForm
                          type="update"
                          initialValues={{
                            name: user.data.name,
                            instagram: user.data.instagram,
                          }}
                        />
                      )}
                    </SurfaceCard>

                    <SecurityWrap>
                      {user?.data && <ProfileSecurity user={user} />}
                      {user?.data && <ProfileNotifications user={user} />}
                    </SecurityWrap>
                  </ProfileMainGrid>
                </SectionWrap>
              )}

              {currentSection === 'cars' && (
                <SectionWrap
                  key="cars"
                  initial={reduced ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: EXPO_OUT }}
                >
                  <SectionHead>
                    <SectionTitle>Ваш гараж</SectionTitle>
                    <PrimaryActionBtn type="button" onClick={() => setIsModalAddCarActive(true)}>
                      <PlusOutlined />
                      <span>Добавить авто</span>
                    </PrimaryActionBtn>
                  </SectionHead>

                  {user?.data?.cars?.length ? (
                    <>
                      <CarsGrid>
                        {user.data.cars.map((car) => (
                          <li key={car.id}>
                            <ProfileCarCard carId={car.id} data={car} />
                          </li>
                        ))}
                      </CarsGrid>
                      <ExpensesWrap>
                        <CarExpensesBanner />
                      </ExpensesWrap>
                    </>
                  ) : (
                    <EmptyBox>
                      <h3>В гараже пока пусто</h3>
                      <p>
                        Добавьте свой автомобиль VAG — он появится в клубном гараже и откроет доступ к партнёрским скидкам.
                      </p>
                      <PrimaryActionBtn type="button" onClick={() => setIsModalAddCarActive(true)}>
                        <PlusOutlined />
                        <span>Добавить первый автомобиль</span>
                      </PrimaryActionBtn>
                    </EmptyBox>
                  )}
                </SectionWrap>
              )}

              {currentSection === 'companies' && (
                <SectionWrap
                  key="companies"
                  initial={reduced ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: EXPO_OUT }}
                >
                  <SectionHead>
                    <SectionTitle>Ваши компании</SectionTitle>
                  </SectionHead>

                  {user?.companies?.length ? (
                    <CompaniesGrid>
                      {user.companies.map((company) => (
                        <li key={company.id}>
                          <ProfileCompanyCard company={company} />
                        </li>
                      ))}
                    </CompaniesGrid>
                  ) : (
                    <div style={{ marginBottom: '3rem' }}>
                      <EmptyBox>
                        <h3>Пока нет привязанных компаний</h3>
                        <p>
                          Если у вас автосервис, детейлинг, автомойка или магазин — добавьте карточку компании ниже.
                        </p>
                      </EmptyBox>
                    </div>
                  )}

                  <PartnerBanner />
                </SectionWrap>
              )}
            </>
          )}
        </Container>
      </ProfileWrap>

      <Modal
        className="profile-car-form"
        open={isModalAddCarActive}
        onCancel={() => {
          if (addCarCloseGuardRef.current) {
            addCarCloseGuardRef.current();
          } else {
            setIsModalAddCarActive(false);
          }
        }}
        footer={false}
        destroyOnHidden
      >
        <CarForm
          type="register"
          closeGuardRef={addCarCloseGuardRef}
          onClose={() => setIsModalAddCarActive(false)}
        />
      </Modal>
    </>
  );
};

export default ProfileContent;
