import getRandomNumber from "@/functions/getRandomNumber";
import Link from "next/link";
import {API_URL} from "@/constants";

// Import Swiper
import {Swiper, SwiperSlide} from 'swiper/react';
import {Pagination} from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-fade';
import 'swiper/css/pagination';

import React from "react";
import {useRouter} from "next/navigation";
import Image from "next/image";

const CarCard = ({car, non_gallery = false, cardIndex}) => {

  const router = useRouter()
  const link = `/cars/${car.brand?.substring(0, 1)}${car.model?.substring(0, 1)}_${car.id}`;
  const hasImages = Array.isArray(car?.carsImages) && car.carsImages.length > 0;

  return (
    <div className={`car-card ${!hasImages ? 'car-card--no-photo' : ''}`} onClick={() => router.push(link)}>
      <div className="car-card__body">
        <div className="car-card__images">
          {hasImages ? (
            !non_gallery ? (
              <Swiper
                modules={[Pagination]}
                spaceBetween={0}
                className="custom-pagination"
                speed={1200}
                pagination={{
                  enabled: true,
                  clickable: true,
                }}
                slidesPerView={1}
              >
                {car.carsImages?.map((image, index) => {
                  return (
                    <SwiperSlide key={image.id}>
                      <div className="car-card__image">
                        <Image
                          width={720}
                          height={540}
                          quality={90}
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 480px"
                          style={{width: '100%', height: '100%'}}
                          loading={cardIndex < 3 ? "eager" : "lazy"}
                          className="car-card__image--main"
                          src={`${API_URL}/image/${image.source}`}
                          alt={car?.model ? `${car.brand} ${car.model}` : "Автомобиль клуба"}
                        />
                        <Image
                          width={400}
                          height={400}
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                          style={{width: "100%", height: "100%"}}
                          loading="lazy"
                          className="car-card__image--bg"
                          src={`${API_URL}/image/${image.source}`}
                          alt=""
                        />
                      </div>
                    </SwiperSlide>
                  )
                })}
              </Swiper>
            ) : (
              <div className="car-card__image">
                <Image
                  width={720}
                  height={540}
                  quality={90}
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 480px"
                  loading={cardIndex < 3 ? "eager" : "lazy"}
                  className="car-card__image--main"
                  src={`${API_URL}/image/${car?.carsImages[0]?.source}`}
                  alt={car?.model ? `${car.brand} ${car.model}` : "Автомобиль клуба"}
                />
                <Image
                  width={400}
                  height={400}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                  style={{width: '100%', height: '100%'}}
                  loading="lazy"
                  className="car-card__image--bg"
                  src={`${API_URL}/image/${car?.carsImages[0]?.source}`}
                  alt=""
                />
              </div>
            )
          ) : (
            <div className="car-card__image car-card__placeholder">
              <div className="car-card__placeholder-badge">VAGCLUB21</div>
              <div className="car-card__placeholder-info">
                <div className="car-card__placeholder-title">
                  {car?.brand} {car?.model}
                </div>
                {car?.number && (
                  <div className="car-card__placeholder-plate">
                    <span>{car.number}</span>
                  </div>
                )}
                <span className="car-card__placeholder-note">Владелец ещё не добавил фото</span>
              </div>
            </div>
          )}
        </div>
        <div className="car-card__info"></div>
      </div>
      <Link
        className="car-card__link"
        href={link}
        aria-label={`${car?.brand || ''} ${car?.model || ''}${car?.number ? ` ${car.number}` : ''}`.trim() || 'Автомобиль клуба'}
      />
    </div>
  )
};

export default CarCard;
