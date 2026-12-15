"use client"

import CarCard from "@/components/cars/car-card";

// Import Swiper React components
import {Swiper, SwiperSlide} from 'swiper/react';
// Import Swiper styles
import 'swiper/css';
import {useOtherCars} from "@/hooks/useOtherCars";
import {useEffect, useRef} from "react";
import SvgIcon from "@/components/svg-icon";
import {usePathname} from "next/navigation";
import {useQueryClient} from "@tanstack/react-query";
import styled from "styled-components";
import {customTheme} from "@/styles/theme";

const Wrapper = styled.div`
`

const Head = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0 4rem;
`

const Title = styled.h2`
`

const Main = styled.div`
    margin-top: 3rem;

    @media (min-width: ${customTheme.breakpoint.tablet}) {
        margin-top: 5rem;
    }
`

const Navigation = styled.div`
    display: none;

    @media (min-width: ${customTheme.breakpoint.tablet}) {
        display: flex;
        align-items: center;
        gap: 0 1rem;

        button {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 4rem;
            height: 4rem;

            @media (min-width: ${customTheme.breakpoint.tablet}) {
                width: 5rem;
                height: 5rem;
            }

            svg {
                width: 3rem;
                height: 3rem;
                color: ${customTheme.color.black};

                @media (min-width: ${customTheme.breakpoint.tablet}) {
                    width: 4rem;
                    height: 4rem;
                }
            }

            &:hover {
                svg {
                    color: ${customTheme.color.primary};
                }
            }

            &:first-child {
                transform: rotate(180deg);

                @include breakpoints.tablet {
                    &:hover {
                        transform: rotate(180deg) translateX(.5rem);
                    }
                }
            }

            &:nth-child(2) {

                @include breakpoints.tablet {
                    &:hover {
                        transform: translateX(.5rem);
                    }
                }
            }
        }
    }
`

const Gallery = styled.div`
    user-select: none;

    a,
    img {
        -webkit-user-drag: none;
        user-select: none;
    }

    .swiper {
        overflow: unset;

        .swiper-wrapper {
            align-items: stretch;
        }

        .swiper-slide {
            width: auto;
            height: auto;

            .car-card {
                width: 24rem;
                height: 18rem;
                aspect-ratio: 4 / 3;

                @media (min-width: ${customTheme.breakpoint.tablet}) {
                    width: 36rem;
                    height: 27rem;
                }

                .car-card__image--main {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }
            }
        }
    }
`

const CarsOthers = ({title}) => {

  const pathname = usePathname();
  const queryClient = useQueryClient();

  const {otherCarsData} = useOtherCars(15);

  const refetchData = async () => {
    await queryClient.invalidateQueries({queryKey: ['other-cars']})
  }

  useEffect(() => {
    refetchData()
  }, [pathname])

  const swiperRef = useRef(null);
  const pointerStartRef = useRef({x: 0, y: 0});
  const isDraggingRef = useRef(false);

  const handlePointerDownCapture = (e) => {
    pointerStartRef.current = {x: e.clientX, y: e.clientY};
    isDraggingRef.current = false;
  };

  const handlePointerMoveCapture = (e) => {
    if (isDraggingRef.current) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    if (Math.hypot(dx, dy) > 6) {
      isDraggingRef.current = true;
    }
  };

  const handleClickCapture = (e) => {
    if (isDraggingRef.current) {
      e.preventDefault();
      e.stopPropagation();
      isDraggingRef.current = false;
    }
  };

  return (
    <>
      {!!otherCarsData.length && (
        <Wrapper>
          <Head>
            <Title className="h3">{title ? title : 'Другие авто'}</Title>
            <Navigation>
              <button
                type="button"
                onClick={() => swiperRef.current?.slidePrev()}
                aria-label="Предыдущий"
              >
                <SvgIcon name={"arrow"}/>
              </button>
              <button
                type="button"
                onClick={() => swiperRef.current?.slideNext()}
                aria-label="Следующий"
              >
                <SvgIcon name={"arrow"}/>
              </button>
            </Navigation>
          </Head>
          <Main>
            <Gallery
              onPointerDownCapture={handlePointerDownCapture}
              onPointerMoveCapture={handlePointerMoveCapture}
              onClickCapture={handleClickCapture}
            >
              <Swiper
                onSwiper={(swiper) => {
                  swiperRef.current = swiper;
                }}
                spaceBetween={20}
                slidesPerView={"auto"}
                threshold={6}
                preventClicks={true}
                preventClicksPropagation={true}
              >
                {otherCarsData.map((car) => {
                  return (
                    <SwiperSlide key={car.id}>
                      <CarCard car={car} non_gallery={true}/>
                    </SwiperSlide>
                  )
                })}
              </Swiper>
            </Gallery>
          </Main>
        </Wrapper>
      )}
    </>
  );
};

export default CarsOthers;
