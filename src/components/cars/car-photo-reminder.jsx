'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styled, { keyframes } from 'styled-components';
import { CameraOutlined, CloseOutlined } from '@ant-design/icons';
import { useUser } from '@/hooks/useUser';
import { customTheme } from '@/styles/theme';

const STORAGE_KEY = 'vagclub21_car_photo_reminder_v1';
const SNOOZE_MS = 24 * 60 * 60 * 1000; // 1 день

const BRAND_LABELS = {
  volkswagen: 'Volkswagen',
  vw: 'Volkswagen',
  audi: 'Audi',
  skoda: 'Škoda',
  seat: 'SEAT',
  porsche: 'Porsche',
  cupra: 'CUPRA',
  bentley: 'Bentley',
  lamborghini: 'Lamborghini',
};

function formatCarLabel(car) {
  if (!car) return 'автомобиля';
  const rawBrand = String(car.brand || '').trim().toLowerCase();
  const brand = BRAND_LABELS[rawBrand] || (rawBrand ? rawBrand[0].toUpperCase() + rawBrand.slice(1) : '');
  const model = String(car.model || '').trim();
  const name = [brand, model].filter(Boolean).join(' ').trim();
  return name || 'автомобиля';
}

function readState() {
  if (typeof window === 'undefined') return { snoozeUntil: 0, dismissedIds: [] };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { snoozeUntil: 0, dismissedIds: [] };
    const parsed = JSON.parse(raw);
    return {
      snoozeUntil: Number(parsed?.snoozeUntil) || 0,
      dismissedIds: Array.isArray(parsed?.dismissedIds) ? parsed.dismissedIds : [],
    };
  } catch {
    return { snoozeUntil: 0, dismissedIds: [] };
  }
}

function writeState(next) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore quota / private mode errors
  }
}

const fadeSlideIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(1.6rem) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
`;

const ReminderCard = styled.aside`
  position: fixed;
  right: 1.2rem;
  left: 1.2rem;
  bottom: 5.4rem;
  z-index: 940;
  max-width: 39rem;
  margin-left: auto;
  padding: 1.4rem 1.5rem 1.2rem;
  border-radius: 1.6rem;
  background-color: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(24, 34, 50, 0.1);
  box-shadow: 0 1.2rem 3.2rem rgba(24, 34, 50, 0.16);
  display: flex;
  flex-direction: column;
  gap: 1rem;
  animation: ${fadeSlideIn} 0.65s cubic-bezier(0.16, 1, 0.3, 1) both;

  @media (min-width: ${customTheme.breakpoint.mobile}) {
    left: auto;
    right: 2.4rem;
    bottom: 6.6rem;
    padding: 1.8rem 2rem 1.5rem;
    border-radius: 1.8rem;
    gap: 1.2rem;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const TopRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
`;

const TitleGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  min-width: 0;
`;

const IconBadge = styled.span`
  width: 3.4rem;
  height: 3.4rem;
  flex-shrink: 0;
  border-radius: 1rem;
  background-color: ${customTheme.color.lightBlue};
  border: 1px solid rgba(0, 76, 157, 0.14);
  color: ${customTheme.color.primary};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.65rem;

  @media (min-width: ${customTheme.breakpoint.mobile}) {
    width: 3.8rem;
    height: 3.8rem;
    border-radius: 1.1rem;
    font-size: 1.8rem;
  }
`;

const Title = styled.p`
  margin: 0;
  font-family: ${customTheme.font.primary};
  font-size: 1.45rem;
  font-weight: 700;
  line-height: 1.25;
  color: ${customTheme.color.primaryDark};

  @media (min-width: ${customTheme.breakpoint.mobile}) {
    font-size: 1.55rem;
  }
`;

const CloseBtn = styled.button`
  width: 2.8rem;
  height: 2.8rem;
  flex-shrink: 0;
  border-radius: 50%;
  border: none;
  background: rgba(24, 34, 50, 0.05);
  color: #6b7280;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  cursor: pointer;
  transition: background-color 0.25s ease, color 0.25s ease;

  &:hover {
    background-color: rgba(24, 34, 50, 0.1);
    color: ${customTheme.color.primaryDark};
  }
`;

const Description = styled.p`
  margin: 0;
  font-size: 1.32rem;
  line-height: 1.5;
  color: #4b5563;

  @media (min-width: ${customTheme.breakpoint.mobile}) {
    font-size: 1.38rem;
    line-height: 1.55;
  }

  strong {
    color: ${customTheme.color.primaryDark};
    font-weight: 600;
  }
`;

const ActionsRow = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.8rem;
  margin-top: 0.2rem;
`;

const PrimaryLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 3.8rem;
  padding: 0.8rem 1.1rem;
  border-radius: 1rem;
  background-color: ${customTheme.color.primaryDark};
  color: ${customTheme.color.white};
  font-size: 1.3rem;
  font-weight: 600;
  text-align: center;
  white-space: nowrap;
  text-decoration: none;
  transition:
    background-color 0.35s cubic-bezier(0.16, 1, 0.3, 1),
    transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);

  @media (min-width: ${customTheme.breakpoint.mobile}) {
    min-height: 4rem;
    padding: 0.9rem 1.4rem;
    font-size: 1.35rem;
  }

  @media (hover: hover) {
    &:hover {
      background-color: ${customTheme.color.primary};
      color: ${customTheme.color.white};
      transform: translateY(-1px);
    }
  }
`;

const SecondaryBtn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 3.8rem;
  padding: 0.8rem 1.1rem;
  border-radius: 1rem;
  border: 1px solid rgba(24, 34, 50, 0.14);
  background-color: #f8fafc;
  color: ${customTheme.color.primaryDark};
  font-size: 1.3rem;
  font-weight: 500;
  text-align: center;
  white-space: nowrap;
  cursor: pointer;
  transition:
    border-color 0.3s ease,
    background-color 0.3s ease,
    color 0.3s ease;

  @media (min-width: ${customTheme.breakpoint.mobile}) {
    min-height: 4rem;
    padding: 0.9rem 1.4rem;
    font-size: 1.35rem;
  }

  @media (hover: hover) {
    &:hover {
      border-color: ${customTheme.color.primary};
      background-color: ${customTheme.color.lightBlue};
      color: ${customTheme.color.primary};
    }
  }
`;

const DismissLink = styled.button`
  align-self: center;
  padding: 0.2rem 0.6rem;
  border: none;
  background: transparent;
  color: #8c96a5;
  font-size: 1.2rem;
  cursor: pointer;
  transition: color 0.25s ease;

  @media (min-width: ${customTheme.breakpoint.mobile}) {
    align-self: flex-start;
    padding: 0;
  }

  &:hover {
    color: ${customTheme.color.primaryDark};
    text-decoration: underline;
  }
`;

const HIDDEN_PATH_PREFIXES = ['/admin', '/login', '/register', '/reset-password'];

export default function CarPhotoReminder() {
  const pathname = usePathname();
  const { user, isLoading } = useUser();
  const [visible, setVisible] = useState(false);

  const isHiddenRoute = useMemo(() => {
    if (!pathname) return false;
    return HIDDEN_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  }, [pathname]);

  const carsWithoutPhotos = useMemo(() => {
    if (!Array.isArray(user?.cars)) return [];
    return user.cars.filter((car) => !Array.isArray(car?.carsImages) || car.carsImages.length === 0);
  }, [user]);

  useEffect(() => {
    if (isLoading || isHiddenRoute || !carsWithoutPhotos.length) {
      setVisible(false);
      return;
    }

    const stored = readState();
    const now = Date.now();
    if (stored.snoozeUntil > now) {
      setVisible(false);
      return;
    }

    const dismissedSet = new Set(stored.dismissedIds.map(String));
    const eligible = carsWithoutPhotos.filter((car) => !dismissedSet.has(String(car.id)));
    if (!eligible.length) {
      setVisible(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setVisible(true);
    }, 2400);

    return () => window.clearTimeout(timer);
  }, [carsWithoutPhotos, isHiddenRoute, isLoading]);

  if (!visible || !carsWithoutPhotos.length) return null;

  const firstCar = carsWithoutPhotos[0];
  const carTitle = formatCarLabel(firstCar);
  const carPlate = firstCar?.number ? ` (${firstCar.number})` : '';

  const handleSnooze = () => {
    const prev = readState();
    writeState({
      ...prev,
      snoozeUntil: Date.now() + SNOOZE_MS,
    });
    setVisible(false);
  };

  const handleDismissForever = () => {
    const prev = readState();
    const merged = Array.from(
      new Set([...prev.dismissedIds.map(String), ...carsWithoutPhotos.map((c) => String(c.id))]),
    );
    writeState({
      ...prev,
      dismissedIds: merged,
    });
    setVisible(false);
  };

  return (
    <ReminderCard role="dialog" aria-label="Напоминание о фото автомобиля" data-car-photo-reminder="true">
      <TopRow>
        <TitleGroup>
          <IconBadge aria-hidden="true">
            <CameraOutlined />
          </IconBadge>
          <Title>Добавьте фото автомобиля</Title>
        </TitleGroup>
        <CloseBtn type="button" onClick={handleSnooze} aria-label="Закрыть напоминание">
          <CloseOutlined />
        </CloseBtn>
      </TopRow>

      <Description>
        {carsWithoutPhotos.length === 1 ? (
          <>
            У&nbsp;вашего авто <strong>{carTitle}{carPlate}</strong> пока нет фотографий — добавьте пару кадров, чтобы оно красиво смотрелось в&nbsp;гараже клуба.
          </>
        ) : (
          <>
            У&nbsp;ваших авто (<strong>{carsWithoutPhotos.length}&nbsp;шт.</strong>) пока нет фотографий — добавьте пару кадров, чтобы они красиво смотрелись в&nbsp;гараже клуба.
          </>
        )}
      </Description>

      <ActionsRow>
        <PrimaryLink href="/profile?section=cars" onClick={() => setVisible(false)}>
          Добавить фото
        </PrimaryLink>
        <SecondaryBtn type="button" onClick={handleSnooze}>
          Напомнить позже
        </SecondaryBtn>
      </ActionsRow>

      <DismissLink type="button" onClick={handleDismissForever}>
        Больше не показывать
      </DismissLink>
    </ReminderCard>
  );
}
