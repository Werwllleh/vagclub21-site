'use client'
import {useUser} from "@/hooks/useUser";
import {Button, Modal} from "antd";
import {useEffect, useRef, useState} from "react";
import Loader from "@/components/loader";
import UserForm from "@/components/user-form";
import CarForm from "@/components/car-form";
import {CameraOutlined, DeleteOutlined, PlusOutlined, LogoutOutlined} from "@ant-design/icons";
import UploadService from "@/services/upload.service";
import {compressImageFile} from "@/utils/compressImage";
import toast from "react-hot-toast";
import {useQueryClient} from "@tanstack/react-query";
import authService from "@/services/auth.service";
import ProfileCarCard from "@/components/profile-car-card";
import H1 from "@/components/UI/h1";
import {useLenis} from "lenis/react";
import styled from "styled-components";
import Image from "next/image";
import {customTheme} from "@/styles/theme";
import Container from "@/components/container";
import {usePathname, useRouter, useSearchParams} from "next/navigation";
import AnimateSection from "@/components/blocks/animate-section";
import PartnerBanner from "@/components/partners/partner-banner";
import CarExpensesBanner from "@/components/car-expenses-banner";
import {PUBLIC_PAGES} from "@/config/pages/public.config";
import ProfileCompanyCard from "@/components/profile/profile-company-card";
import ProfileSecurity from "@/components/profile/profile-security";
import {hasAdminAccess} from "@/config/roles";

const profileTabs = [
  {
    title: "Профиль",
    link: "?section=main",
  },
  {
    title: "Авто",
    link: "?section=cars",
  },
  {
    title: "Компании",
    link: "?section=companies",
  },
]

const ProfileWrap = styled.div`
`

const ProfileHeader = styled.div`
`

const ProfileHeaderBg = styled.div`
    height: 25rem;
    pointer-events: none;
    user-select: none;

    @media (min-width: ${customTheme.breakpoint.tablet}) {
        height: 40rem;
    }

    img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center;
    }
`

const ProfileBody = styled.div`
`

const ProfileAvatar = styled.div`
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 9.6rem;
    height: 9.6rem;
    margin-top: -4.8rem;
    margin-inline: auto;

    @media (min-width: ${customTheme.breakpoint.tablet}) {
        width: 12.6rem;
        height: 12.6rem;
        margin-top: -6.5rem;
    }

    & > span {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
        border-radius: 100%;
        border: .65rem solid ${customTheme.color.white};
        background-color: ${customTheme.color.white};
        overflow: hidden;
        color: ${customTheme.color.white};
        font-size: 2.8rem;
        font-weight: 700;
        box-shadow: 0 6px 20px rgba(24, 34, 50, 0.12);
    }

    img {
        width: 100%;
        height: 100%;
        border-radius: 100%;
        object-fit: cover;
        object-position: center;
    }
`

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
    font-size: 1.5rem;
    cursor: pointer;
    box-shadow: 0 4px 10px rgba(24, 34, 50, 0.22);
    transition: background-color 0.2s ease, transform 0.2s ease;

    &:hover {
        background-color: ${customTheme.color.primaryLight};
        transform: scale(1.06);
    }

    input {
        display: none;
    }
`

const AvatarRemoveBtn = styled.button`
    position: absolute;
    left: 0;
    bottom: 0;
    z-index: 2;
    width: 3rem;
    height: 3rem;
    border-radius: 50%;
    background-color: rgba(24, 34, 50, 0.82);
    color: ${customTheme.color.white};
    border: 2px solid ${customTheme.color.white};
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.25rem;
    cursor: pointer;
    transition: background-color 0.2s ease;

    &:hover {
        background-color: #e31e23;
    }

    &:disabled {
        opacity: 0.5;
        cursor: wait;
    }
`

const TabButton = styled.button`
    border-radius: ${customTheme.radius.r20};
    font-family: ${customTheme.font.primary};
    font-weight: 300;
    font-size: 1.6rem;
    line-height: 1;
    padding-inline: 4rem;
    padding-block: 1rem;
    background-color: ${({$active}) => (
            $active
                    ? customTheme.color.primaryLight
                    : 'transparent'
    )};
    color: ${({$active}) => (
            $active
                    ? customTheme.color.white
                    : customTheme.color.primaryDark
    )};
`

const ProfileTabs = styled.div`

    display: flex;
    margin-top: 2rem;
    max-width: max-content;
    overflow-x: auto;
    margin-inline: -1.5rem;
    padding-inline: 1.5rem;

    &::-webkit-scrollbar {
        display: none;
    }

    @media (min-width: ${customTheme.breakpoint.tablet}) {
        margin-inline: auto;
        padding-inline: 0;
    }

    ul {
        display: flex;
        align-items: center;
        padding-inline: 1rem;
        padding-block: .5rem;
        background-color: ${customTheme.color.lightBlue};
        border-radius: ${customTheme.radius.r25};
        gap: 1rem;

        li {

        }
    }
`

const ProfileSection = styled.div`
    margin-top: 5rem;
`

const ProfileSectionInner = styled(AnimateSection)`
    h1 {
        margin-bottom: 5rem;

        sup {
            color: ${customTheme.color.primary};
            font-size: 3.2rem;
            pointer-events: none;
            user-select: none;
        }
    }
`

const ProfileSectionDescription = styled.div`
    font-size: 2.4rem;
    margin-bottom: 3rem;
`

const UserProfile = styled.div``

const LogoutWrap = styled.div`
    margin-top: 4rem;
    display: flex;
    justify-content: center;

    button {
        font-size: 1.5rem;
        padding-inline: 3rem;
        padding-block: 1.2rem;
        line-height: 1;
    }
`

const UserCars = styled.div``

const CarsList = styled.ul`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(30rem, 1fr));
    gap: 3rem 2rem;
`

const CarAddButton = styled.button`
    margin-top: 5rem;
    margin-inline: auto;
    font-size: 1.5rem;
    gap: 0 1rem;
    padding-inline: 3rem;
    padding-block: 1.2rem;
    line-height: 1;
`

const ExpensesBanner = styled.div`
  margin-block: 5rem;
`

const UserCompanies = styled.div``

const UserCompaniesList = styled.div`
    margin-bottom: 5rem;

    & > ul {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(30rem, 1fr));
        align-items: stretch;

        li {
            height: 100%;
        }
    }
`

const ProfileContent = ({activeSection, initialUser = null}) => {

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selectedSection = searchParams.get('section');
  const currentSection = selectedSection ?? activeSection;

  const {isLoading, user} = useUser({ force: true, initialUser });

  // для admin/superadmin добавляем таб «Управление» → /admin
  const tabs = hasAdminAccess(user?.roles)
    ? [...profileTabs, {title: "Управление", link: "/admin"}]
    : profileTabs;

  const queryClient = useQueryClient();

  const [mounted, setMounted] = useState(false);

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await authService.logout();
      // сбрасываем кэш пользователя, чтобы UI не показывал старые данные
      queryClient.removeQueries({queryKey: ['user']});
      router.push('/');
      router.refresh();
    } catch (e) {
      console.error('Ошибка при выходе из аккаунта', e);
      setIsLoggingOut(false);
    }
  };

  const [isModalActive, setIsModalActive] = useState(false);
  const [selectCarData, setSelectCarData] = useState({});

  const [isModalAddCarActive, setIsModalAddCarActive] = useState(false);
  const openAddCarModal = () => {
    setIsModalAddCarActive(true)
  }
  const closeAddCarModal = () => {
    setIsModalAddCarActive(false)
  }

  const handleOpenModal = (data) => {
    setSelectCarData(data);
    setIsModalActive(true);
  }

  const handleCloseModal = () => {
    setIsModalActive(false);
    setSelectCarData({});
  }

  useLenis((lenis) => {
    lenis._isLocked = isModalAddCarActive
  })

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

  const [avatarBusy, setAvatarBusy] = useState(false);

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
      <ProfileWrap className="page ppb">
        <ProfileHeader>
          <ProfileHeaderBg>
            <Image
              src={"/images/profile-header.webp"}
              alt={"Profile background image"}
              width={2500}
              height={1250}
              sizes="(max-width: 768px) 100vw, 1920px"
              loading="lazy"
            />
          </ProfileHeaderBg>
          <ProfileAvatar>
            {(isLoading && !user) ? (
              <Loader/>
            ) : (
              <>
                {user?.userPhoto ? (
                  <span>
                    <img
                      src={user.userPhoto}
                      alt="Аватар пользователя"
                    />
                  </span>
                ) : (
                  <span style={{backgroundColor: user?.data?.color || customTheme.color.primary}}>
                    {user?.data?.name?.substring(0, 2)?.toUpperCase() || ''}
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
          </ProfileAvatar>
        </ProfileHeader>
        <Container>
          <ProfileBody>
            <ProfileTabs ref={profileTabsRef} data-lenis-prevent>
              <ul>
                {tabs.map((item, index) => {

                  const param = item.link.replace('?section=', '')
                  const active = selectedSection ? selectedSection === param : index === 0;

                  return (
                    <li key={index}>
                      <TabButton
                        $active={active}
                        data-active={active ? 'true' : 'false'}
                        onClick={(e) => {
                          router.push(item.link, {scroll: false})
                          e.currentTarget.scrollIntoView({
                            behavior: "smooth",
                            block: "nearest",
                            inline: "center",
                          })
                        }}
                        className="btn"
                      >
                        {item.title}
                      </TabButton>
                    </li>
                  )
                })}
              </ul>
            </ProfileTabs>
            <ProfileSection>
              {isLoading && !user ? (
                <Loader/>
              ) : (
                <>
                  {(currentSection === null || currentSection === 'main') && (
                    <ProfileSectionInner>
                      <H1>Профиль</H1>
                      <UserProfile>
                        {user && user?.data && (
                          <UserForm type={'update'} initialValues={{
                            name: user?.data?.name,
                            instagram: user?.data?.instagram,
                          }}/>
                        )}
                      </UserProfile>
                      {user && user?.data && (
                        <ProfileSecurity user={user} />
                      )}
                      {user && user?.data && (
                        <LogoutWrap>
                          <Button
                            onClick={handleLogout}
                            loading={isLoggingOut}
                            danger
                            className="btn"
                          >
                            <LogoutOutlined/>
                            Выйти из аккаунта
                          </Button>
                        </LogoutWrap>
                      )}
                    </ProfileSectionInner>
                  )}
                  {currentSection === 'cars' && (
                    <ProfileSectionInner>
                      <H1>Ваши авто</H1>
                      {user?.data?.cars && !!user.data.cars.length ? (
                        <UserCars>
                          <CarsList>
                            {user.data.cars.map((car) => {
                              return (
                                <li key={car.id}>
                                  <ProfileCarCard carId={car.id} data={car}/>
                                </li>
                              )
                            })}
                          </CarsList>
                          <ExpensesBanner>
                            <CarExpensesBanner />
                          </ExpensesBanner>
                          <CarAddButton
                            onClick={openAddCarModal}
                            type="primary"
                            className="btn default"
                          >
                            <PlusOutlined/>
                            Добавить авто
                          </CarAddButton>
                        </UserCars>
                      ) : (
                        <UserCars>
                          <ProfileSectionDescription>
                            <h2>Сейчас нет добавленных автомобилей</h2>
                          </ProfileSectionDescription>
                          <CarAddButton
                            onClick={openAddCarModal}
                            type="primary"
                            className="btn default"
                          >
                            <PlusOutlined/>
                            Добавить авто
                          </CarAddButton>
                        </UserCars>
                      )}
                    </ProfileSectionInner>
                  )}
                  {currentSection === 'companies' && (
                    <ProfileSectionInner>
                      <H1>Компании{!!user?.companies?.length ? <sup>{user.companies.length}</sup> : ''}</H1>
                      {!user?.companies?.length && (
                        <ProfileSectionDescription>
                          <h2>Еще нет добавленных компаний</h2>
                        </ProfileSectionDescription>
                      )}
                      <UserCompanies>
                        {!!user?.companies?.length && (
                          <UserCompaniesList>
                            <ul>
                              {user.companies.map((company) => {
                                return (
                                  <li key={company.id}>
                                    <ProfileCompanyCard company={company} />
                                  </li>
                                )
                              })}
                            </ul>
                          </UserCompaniesList>
                        )}
                        <PartnerBanner/>
                      </UserCompanies>
                    </ProfileSectionInner>
                  )}
                </>
              )}
            </ProfileSection>
          </ProfileBody>
        </Container>
      </ProfileWrap>
      <Modal className="profile-car-form" open={isModalAddCarActive} onCancel={closeAddCarModal} footer={false} destroyOnHidden>
        <CarForm type={'register'} onClose={closeAddCarModal}/>
      </Modal>
    </>
  );
};

export default ProfileContent;
