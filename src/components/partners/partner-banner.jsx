'use client'
import React, { useState } from 'react';
import styled from "styled-components";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { customTheme } from "@/styles/theme";
import { useUser } from "@/hooks/useUser";
import { useLenis } from "lenis/react";
import { usePathname, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import Loader from "@/components/loader";

const EXPO_OUT = [0.16, 1, 0.3, 1];

const NICHES = ['Автосервисы', 'Детейлинг', 'Запчасти', 'Автомойки', 'Шиномонтаж'];

const BENEFITS = [
  {
    num: '01',
    title: 'Целевая аудитория VAG',
    text: 'Владельцы Volkswagen, Audi, Škoda, SEAT и Porsche в Чувашии',
  },
  {
    num: '02',
    title: 'Бесплатное размещение',
    text: 'Карточка в каталоге и личный кабинет компании без комиссий',
  },
  {
    num: '03',
    title: 'Прямой поток клиентов',
    text: 'Контакты, мессенджеры, адрес на карте и живые рекомендации в чате',
  },
];

// оверлей на время загрузки чанка с модалками: пользователь видит отклик сразу,
// а не паузу до открытия формы (на медленной сети чанк грузится 1-3 сек)
const ModalChunkLoading = styled.div`
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.45);
`;

// модалки с antd-формами грузятся лениво — только после первого клика
const PartnerBannerModals = dynamic(() => import("./partner-banner-modals"), {
  ssr: false,
  loading: () => <ModalChunkLoading><Loader /></ModalChunkLoading>,
});

const BannerShell = styled(motion.section)`
  position: relative;
  width: 100%;
  max-width: 172rem;
  margin-inline: auto;
  border-radius: 2.2rem;
  background-color: #f4f7fb;
  border: 1px solid #e2e9f2;
  overflow: hidden;
  padding: clamp(2.4rem, 4vw, 4.8rem);
  font-family: ${customTheme.font.secondary};

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, #004c9d 0%, #0064cc 55%, #e31e23 100%);
  }
`;

const SplitGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 2.6rem;
  align-items: stretch;

  @media (min-width: ${customTheme.breakpoint.desktop}) {
    grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
    gap: 4.4rem;
    align-items: center;
  }
`;

const LeftCol = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.8rem;
`;

const Kicker = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.8rem;
  font-family: ${customTheme.font.main};
  font-size: 1.2rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${customTheme.color.primary};

  &::before {
    content: "";
    width: 2.2rem;
    height: 2px;
    border-radius: 2px;
    background-color: ${customTheme.color.primary};
  }
`;

const Heading = styled.h2`
  margin: 0;
  font-size: clamp(2.4rem, 3.2vw, 3.8rem);
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.02em;
  color: #182232;
`;

const Lead = styled.p`
  margin: 0;
  max-width: 58rem;
  font-size: clamp(1.5rem, 1.45vw, 1.75rem);
  font-weight: 400;
  line-height: 1.6;
  color: #465366;
`;

const NicheList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
`;

const NicheTag = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 0.5rem 1.1rem;
  border-radius: 999px;
  background-color: ${customTheme.color.white};
  border: 1px solid #dde5f0;
  font-size: 1.25rem;
  font-weight: 500;
  color: #364355;
`;

const ActionsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1.2rem 1.8rem;
  margin-top: 0.6rem;
`;

const PrimaryCta = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 1.35rem 2.4rem;
  border: none;
  border-radius: 1.1rem;
  background-color: #182232;
  color: ${customTheme.color.white};
  font-family: ${customTheme.font.secondary};
  font-size: 1.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.5s cubic-bezier(0.16, 1, 0.3, 1),
    transform 0.6s cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 0.6s cubic-bezier(0.16, 1, 0.3, 1);

  @media (hover: hover) {
    &:hover {
      background-color: ${customTheme.color.primary};
      transform: translateY(-2px);
      box-shadow: 0 12px 26px rgba(0, 76, 157, 0.24);

      .pb-arrow {
        transform: translateX(5px);
      }
    }
  }

  @media (max-width: 576px) {
    width: 100%;
  }
`;

const CtaArrow = styled.span`
  display: inline-block;
  transition: transform 0.55s cubic-bezier(0.16, 1, 0.3, 1);
`;

const SecondaryLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 1.45rem;
  font-weight: 600;
  color: ${customTheme.color.primary};
  text-decoration: none;
  padding-block: 0.6rem;
  transition: color 0.4s cubic-bezier(0.16, 1, 0.3, 1);

  @media (hover: hover) {
    &:hover {
      color: #182232;

      .pb-arrow {
        transform: translateX(4px);
      }
    }
  }
`;

const RightCol = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.4rem;
`;

const VisualFrame = styled.div`
  position: relative;
  border-radius: 1.6rem;
  overflow: hidden;
  aspect-ratio: 16 / 8;
  background-color: #182232;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.9s cubic-bezier(0.16, 1, 0.3, 1);
    will-change: transform;
  }

  &::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(24, 34, 50, 0.08) 0%, rgba(24, 34, 50, 0.55) 100%);
    pointer-events: none;
  }

  @media (hover: hover) {
    &:hover img {
      transform: scale(1.04);
    }
  }
`;

const VisualBadge = styled.span`
  position: absolute;
  left: 1.4rem;
  bottom: 1.4rem;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.6rem 1.2rem;
  border-radius: 999px;
  background-color: rgba(24, 34, 50, 0.78);
  backdrop-filter: blur(8px);
  color: ${customTheme.color.white};
  font-size: 1.2rem;
  font-weight: 500;

  &::before {
    content: "";
    width: 0.7rem;
    height: 0.7rem;
    border-radius: 50%;
    background-color: #22c55e;
  }
`;

const BenefitsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1.2rem;
  }
`;

const BenefitCard = styled(motion.div)`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1.5rem 1.4rem;
  border-radius: 1.3rem;
  background-color: ${customTheme.color.white};
  border: 1px solid #e4ebf4;
  transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1),
    border-color 0.45s cubic-bezier(0.16, 1, 0.3, 1);

  @media (hover: hover) {
    &:hover {
      transform: translateY(-3px);
      border-color: rgba(0, 76, 157, 0.35);
    }
  }
`;

const BenefitNum = styled.span`
  font-family: ${customTheme.font.main};
  font-size: 1.15rem;
  font-weight: 700;
  color: ${customTheme.color.primary};
  letter-spacing: 0.08em;
`;

const BenefitTitle = styled.h3`
  margin: 0;
  font-size: 1.4rem;
  font-weight: 600;
  line-height: 1.3;
  color: #182232;
`;

const BenefitText = styled.p`
  margin: 0;
  font-size: 1.25rem;
  line-height: 1.45;
  color: #556275;
`;

const PartnerBanner = () => {
  const router = useRouter();
  const pathname = usePathname();
  const reduced = useReducedMotion();

  const { user } = useUser();

  const [isCompanyFormModalActive, setIsCompanyFormModalActive] = useState(false);
  const [isAuthModalActive, setIsAuthModalActive] = useState(false);
  // после первого открытия модалки остаются смонтированными (для анимации закрытия)
  const [modalsRequested, setModalsRequested] = useState(false);

  useLenis((lenis) => {
    lenis._isLocked = isCompanyFormModalActive || isAuthModalActive;
  });

  const openCompanyFormModal = () => {
    setModalsRequested(true);
    setIsCompanyFormModalActive(true);
  };

  const closeCompanyFormModal = () => {
    setIsCompanyFormModalActive(false);
  };

  const openAuthModal = () => {
    if (user && user?.data) {
      router.push('/profile?section=companies', { scroll: true });
    } else {
      setModalsRequested(true);
      setIsAuthModalActive(true);
    }
  };

  const closeAuthModal = () => {
    setIsAuthModalActive(false);
  };

  const isProfilePage = pathname?.includes('/profile');
  const isPartnersPage = pathname === '/partners';

  return (
    <>
      <BannerShell
        initial={reduced ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.8, ease: EXPO_OUT }}
      >
        <SplitGrid>
          <LeftCol>
            <Kicker>Для бизнеса и сервисов</Kicker>
            <Heading>Присоединяйтесь к&nbsp;партнёрам VAG&nbsp;Club&nbsp;21</Heading>
            <Lead>
              Разместите карточку вашего автосервиса, детейлинга, автомойки или магазина запчастей
              в&nbsp;каталоге клуба и&nbsp;получайте обращения от&nbsp;заинтересованных автовладельцев.
            </Lead>

            <NicheList>
              {NICHES.map((niche) => (
                <NicheTag key={niche}>{niche}</NicheTag>
              ))}
            </NicheList>

            <ActionsRow>
              {isProfilePage ? (
                <PrimaryCta type="button" onClick={openCompanyFormModal}>
                  <span>Добавить компанию</span>
                  <CtaArrow className="pb-arrow" aria-hidden="true">→</CtaArrow>
                </PrimaryCta>
              ) : (
                <PrimaryCta type="button" onClick={openAuthModal}>
                  <span>Стать партнёром VAGCLUB21</span>
                  <CtaArrow className="pb-arrow" aria-hidden="true">→</CtaArrow>
                </PrimaryCta>
              )}

              {!isPartnersPage && (
                <SecondaryLink href="/partners">
                  <span>Смотреть каталог партнёров</span>
                  <CtaArrow className="pb-arrow" aria-hidden="true">→</CtaArrow>
                </SecondaryLink>
              )}
            </ActionsRow>
          </LeftCol>

          <RightCol>
            <VisualFrame>
              <Image
                loading="lazy"
                src="/images/partner-banner-editorial.webp"
                alt="Партнёрская программа VAG Club 21"
                width={2336}
                height={1752}
                quality={95}
                sizes="(max-width: 1024px) 100vw, 48vw"
              />
              <VisualBadge>Партнёрская программа клуба</VisualBadge>
            </VisualFrame>

            <BenefitsGrid>
              {BENEFITS.map((item, idx) => (
                <BenefitCard
                  key={item.num}
                  initial={reduced ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ duration: 0.65, delay: idx * 0.08, ease: EXPO_OUT }}
                >
                  <BenefitNum>{item.num}</BenefitNum>
                  <BenefitTitle>{item.title}</BenefitTitle>
                  <BenefitText>{item.text}</BenefitText>
                </BenefitCard>
              ))}
            </BenefitsGrid>
          </RightCol>
        </SplitGrid>
      </BannerShell>

      {modalsRequested && (
        <PartnerBannerModals
          isCompanyFormModalActive={isCompanyFormModalActive}
          closeCompanyFormModal={closeCompanyFormModal}
          isAuthModalActive={isAuthModalActive}
          closeAuthModal={closeAuthModal}
        />
      )}
    </>
  );
};

export default PartnerBanner;
