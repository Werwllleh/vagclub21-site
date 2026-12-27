"use client"
import React, { useRef, useState } from 'react';
import Link from "next/link";
import styled from "styled-components";
import CarForm from "@/components/car-form";
import { Button, Modal } from "antd";
import { LightboxGroup, LightboxImage } from "@/components/UI/lightbox";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import { PUBLIC_API_URL } from "@/constants";
import { getImageObjectPosition } from "@/utils/imageFocal";
import { formatCarBrand } from "@/lib/schema-org";
import { DeleteOutlined, EditOutlined, ExportOutlined, PictureOutlined } from "@ant-design/icons";
import CarService from "@/services/car.service";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useLenis } from "lenis/react";
import { customTheme } from "@/styles/theme";

const Card = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  height: 100%;
  border-radius: 1.8rem;
  background-color: ${customTheme.color.white};
  border: 1px solid #e4ebf4;
  overflow: hidden;
  transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1),
    border-color 0.45s cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 0.6s cubic-bezier(0.16, 1, 0.3, 1);

  @media (hover: hover) {
    &:hover {
      transform: translateY(-4px);
      border-color: rgba(0, 76, 157, 0.38);
      box-shadow: 0 16px 32px rgba(24, 34, 50, 0.08);
    }
  }
`;

const MediaBox = styled.div`
  position: relative;
  width: 100%;
  min-width: 0;
  aspect-ratio: 4 / 3;
  background-color: #eef2f6;
  overflow: hidden;
  user-select: none;

  .swiper {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  .swiper-wrapper {
    height: 100%;
  }

  .swiper-slide {
    width: 100%;
    height: 100%;
    flex-shrink: 0;
  }

  img.lightbox-trigger {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    -webkit-user-drag: none;
  }
`;

const YearBadge = styled.span`
  position: absolute;
  top: 1rem;
  right: 1rem;
  z-index: 4;
  padding: 0.4rem 0.85rem;
  border-radius: 0.6rem;
  background-color: rgba(24, 34, 50, 0.78);
  backdrop-filter: blur(6px);
  color: ${customTheme.color.white};
  font-family: ${customTheme.font.main};
  font-size: 1.2rem;
  font-weight: 600;
  pointer-events: none;
`;

const NoPhotoBox = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.2rem;
  padding: 2rem;
  background: linear-gradient(145deg, #f0f4fa 0%, #e4ecf6 100%);
  color: #5c6878;
  font-size: 1.35rem;
`;

const AddPhotoBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.9rem 1.6rem;
  border: none;
  border-radius: 0.9rem;
  background-color: #182232;
  color: ${customTheme.color.white};
  font-family: ${customTheme.font.secondary};
  font-size: 1.35rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.35s ease;

  &:hover {
    background-color: ${customTheme.color.primary};
  }
`;

const CardFooter = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  padding: 1.6rem 1.8rem 1.8rem;
  flex: 1;
`;

const CarMeta = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.7rem;
`;

const CarName = styled.h3`
  margin: 0;
  font-size: 1.85rem;
  font-weight: 700;
  line-height: 1.25;
  color: #182232;
`;

const CarPlate = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 0.3rem 0.8rem;
  border-radius: 0.55rem;
  background-color: #f4f7fb;
  border: 1px solid #dce4ef;
  font-family: ${customTheme.font.main};
  font-size: 1.2rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  color: #182232;
`;

const CardHeadRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1.2rem;
`;

const CarDetailLink = styled(Link)`
  width: 3.8rem;
  height: 3.8rem;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 1rem;
  border: 1px solid #dde5f0;
  background-color: #f6f9fc;
  color: ${customTheme.color.primary};
  font-size: 1.6rem;
  transition:
    background-color 0.35s cubic-bezier(0.16, 1, 0.3, 1),
    border-color 0.35s cubic-bezier(0.16, 1, 0.3, 1),
    color 0.35s cubic-bezier(0.16, 1, 0.3, 1),
    transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);

  @media (hover: hover) {
    &:hover {
      background-color: ${customTheme.color.primary};
      border-color: ${customTheme.color.primary};
      color: ${customTheme.color.white};
      transform: translateY(-1px);
    }
  }
`;

const ActionsRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.7rem;
  margin-top: auto;
  padding-top: 1.2rem;
  border-top: 1px solid #edf2f8;
`;

const CardActionBtn = styled.button`
  flex: ${({ $iconOnly }) => ($iconOnly ? '0 0 auto' : '1')};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  height: 3.6rem;
  padding: ${({ $iconOnly }) => ($iconOnly ? '0 1.1rem' : '0 1.2rem')};
  border-radius: 0.9rem;
  border: 1px solid ${({ $danger }) => ($danger ? 'rgba(227, 30, 35, 0.22)' : '#dde5f0')};
  background-color: ${({ $danger }) => ($danger ? 'rgba(227, 30, 35, 0.05)' : '#f6f9fc')};
  color: ${({ $danger }) => ($danger ? '#c81d25' : '#182232')};
  font-family: ${customTheme.font.secondary};
  font-size: 1.3rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease;

  &:hover {
    background-color: ${({ $danger }) => ($danger ? '#e31e23' : '#182232')};
    border-color: ${({ $danger }) => ($danger ? '#e31e23' : '#182232')};
    color: ${customTheme.color.white};
  }
`;

const ProfileCarCard = ({ carId, data }) => {
  const queryClient = useQueryClient();

  const [isModalUpdateCarActive, setIsModalUpdateCarActive] = useState(false);
  const updateCarCloseGuardRef = useRef(null);
  const [modalStep, setModalStep] = useState(1);
  const [modalOpenSeq, setModalOpenSeq] = useState(0);
  const [isModalDeleteCarActive, setIsModalDeleteCarActive] = useState(false);

  const openUpdateCarModal = (step = 1) => {
    setModalStep(step);
    setModalOpenSeq((seq) => seq + 1);
    setIsModalUpdateCarActive(true);
  };

  const closeUpdateCarModal = () => {
    setIsModalUpdateCarActive(false);
  };

  const deleteCar = async (id) => {
    try {
      const res = await CarService.deleteUserCar(id);
      if (res.status === 200) {
        await queryClient.invalidateQueries({ queryKey: ['user'] });
        await queryClient.invalidateQueries({ queryKey: ['user-cars'] });
        setIsModalDeleteCarActive(false);
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Ошибка на сервере');
    }
  };

  useLenis((lenis) => {
    lenis._isLocked = isModalUpdateCarActive || isModalDeleteCarActive;
  });

  const brandLabel = data?.brand ? formatCarBrand(data.brand) : '';
  const fullName = `${brandLabel} ${data?.model || ''}`.trim() || 'Автомобиль';
  const carHref = `/cars/${data?.brand?.substring(0, 1) || 'c'}${data?.model?.substring(0, 1) || 'a'}_${carId}`;

  return (
    <>
      <Card>
        <MediaBox>
          {data?.year && <YearBadge>{data.year}</YearBadge>}
          {data?.carsImages?.length ? (
            <LightboxGroup
              items={data.carsImages.map((image) => ({
                src: `${PUBLIC_API_URL}/image/${image.source}`,
                alt: fullName,
              }))}
            >
              <Swiper
                modules={[Pagination]}
                spaceBetween={0}
                className="custom-pagination"
                speed={750}
                pagination={{ enabled: true, clickable: true }}
                slidesPerView={1}
              >
                {data.carsImages.map((image, idx) => (
                  <SwiperSlide key={image.id}>
                    <LightboxImage
                      src={`${PUBLIC_API_URL}/image/${image.source}`}
                      index={idx}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        objectPosition: getImageObjectPosition(image),
                      }}
                      alt={fullName}
                    />
                  </SwiperSlide>
                ))}
              </Swiper>
            </LightboxGroup>
          ) : (
            <NoPhotoBox>
              <span>Фото ещё не добавлены</span>
              <AddPhotoBtn type="button" onClick={() => openUpdateCarModal(2)}>
                <PictureOutlined />
                <span>Добавить фото</span>
              </AddPhotoBtn>
            </NoPhotoBox>
          )}
        </MediaBox>

        <CardFooter>
          <CardHeadRow>
            <CarMeta>
              <CarName>{fullName}</CarName>
              {data?.number && <CarPlate>{data.number}</CarPlate>}
            </CarMeta>
            <CarDetailLink
              href={carHref}
              title="Открыть страницу автомобиля"
              aria-label={`Открыть страницу ${fullName}`}
            >
              <ExportOutlined />
            </CarDetailLink>
          </CardHeadRow>

          <ActionsRow>
            <CardActionBtn
              type="button"
              onClick={() => openUpdateCarModal(2)}
              title="Фотографии и кадрирование"
            >
              <PictureOutlined />
              <span>Фото</span>
            </CardActionBtn>
            <CardActionBtn
              type="button"
              onClick={() => openUpdateCarModal(1)}
              title="Редактировать автомобиль"
            >
              <EditOutlined />
              <span>Изменить</span>
            </CardActionBtn>
            <CardActionBtn
              type="button"
              $danger
              $iconOnly
              onClick={() => setIsModalDeleteCarActive(true)}
              title="Удалить автомобиль"
              aria-label="Удалить автомобиль"
            >
              <DeleteOutlined />
            </CardActionBtn>
          </ActionsRow>
        </CardFooter>
      </Card>

      <Modal
        open={isModalUpdateCarActive}
        onCancel={() => {
          if (updateCarCloseGuardRef.current) {
            updateCarCloseGuardRef.current();
          } else {
            closeUpdateCarModal();
          }
        }}
        footer={false}
        destroyOnHidden
      >
        <CarForm
          key={`${carId}-${modalStep}-${modalOpenSeq}`}
          type="update"
          step={modalStep}
          carIndex={carId}
          closeGuardRef={updateCarCloseGuardRef}
          onClose={closeUpdateCarModal}
          images={data?.carsImages}
          initialValues={{
            brand: data?.brand,
            model: data?.model,
            number: data?.number,
            year: data?.year,
            drive2: data?.drive2,
            note: data?.note,
          }}
        />
      </Modal>

      <Modal
        className="confirm-delete-car-modal"
        centered
        open={isModalDeleteCarActive}
        onCancel={() => setIsModalDeleteCarActive(false)}
        footer={false}
      >
        <div className="confirm-delete-car">
          <h3 className="confirm-delete-car__title">Удалить автомобиль из вашего профиля?</h3>
          <div className="confirm-delete-car__actions">
            <Button onClick={() => deleteCar(carId)} className="btn m agree">
              Да
            </Button>
            <Button onClick={() => setIsModalDeleteCarActive(false)} className="btn m disagree">
              Нет
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default ProfileCarCard;
