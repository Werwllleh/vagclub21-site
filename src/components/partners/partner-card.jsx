'use client'
import React, {useEffect} from 'react';
import styled from "styled-components";
import Image from "next/image";
import Link from "next/link";
import {customTheme} from "@/styles/theme";
import SvgIcon from "@/components/svg-icon";
import { extractPlainDescription } from "@/lib/lexical-converter";

const PartnerCardLabel = styled.span`
    position: absolute;
    z-index: 2;
    top: -1.25rem;
    right: -.1rem;
    color: ${customTheme.color.white};
    background-color: ${customTheme.color.positive};
    font-weight: 500;
    font-size: 1.2rem;
    line-height: 1;
    text-transform: uppercase;
    padding-block: 1rem;
    padding-inline: 2.5rem;
    border-radius: ${customTheme.radius.r7} ${customTheme.radius.r7} 0 ${customTheme.radius.r7};
    user-select: none;
    overflow: hidden;

    &::before {
        content: '';
        position: absolute;
        inset: 0;
        transform: translate3d(-100%, 0, 0);
        background: linear-gradient(
                90deg,
                transparent,
                rgba(255, 255, 255, 0.75),
                transparent
        );
    }

    @keyframes partnerLabelShimmer {
        0% {
            transform: translate3d(-100%, 0, 0);
        }
        100% {
            transform: translate3d(100%, 0, 0);
        }
    }
`

const PartnerCardLogo = styled.div`
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    padding-block: 4rem;
    background-color: ${customTheme.color.greyLight};
    border-radius: ${customTheme.radius.r15} ${customTheme.radius.r15} 0 0;
    overflow: hidden;

    &::after {
        background: linear-gradient(
                90deg,
                transparent,
                rgba(255, 255, 255, 0.55),
                transparent
        );
        content: "";
        height: 180%;
        left: 0;
        opacity: 0;
        position: absolute;
        top: -40%;
        width: 45%;
        pointer-events: none;
        transform: translate3d(-160%, 0, 0) rotate(28deg);
        transition: transform 0.95s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.55s cubic-bezier(0.16, 1, 0.3, 1);
        z-index: 1;
    }

    img {
        object-fit: contain;
        width: 100%;
        height: 10rem;
        max-width: 20rem;
        transition: transform 0.65s cubic-bezier(0.16, 1, 0.3, 1);
        will-change: transform;
    }

    svg {
        width: 10rem;
        height: 10rem;
        color: ${customTheme.color.grey};
        transition: transform 0.65s cubic-bezier(0.16, 1, 0.3, 1);
    }
`

const PartnerCardButton = styled.span`
    margin-block: 1rem 0;
    margin-inline: auto;
    border-radius: ${customTheme.radius.r7};
    width: 90%;
    transition:
        background-color 0.55s cubic-bezier(0.16, 1, 0.3, 1),
        color 0.55s cubic-bezier(0.16, 1, 0.3, 1),
        border-color 0.55s cubic-bezier(0.16, 1, 0.3, 1);
`

const PartnerCardItem = styled(Link)`
    position: relative;
    display: flex;
    flex-direction: column;
    min-height: 35rem;
    border: 1px solid ${customTheme.color.primary};
    border-radius: ${customTheme.radius.r15};
    height: 100%;
    background-color: ${customTheme.color.white};
    transform: translate3d(0, 0, 0);
    transition:
        transform 0.6s cubic-bezier(0.16, 1, 0.3, 1),
        border-color 0.55s cubic-bezier(0.16, 1, 0.3, 1);

    &::before {
        content: "";
        position: absolute;
        inset: 0;
        border-radius: inherit;
        box-shadow: 0 14px 32px -6px rgba(10, 35, 75, 0.18), 0 4px 12px -2px rgba(10, 35, 75, 0.08);
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @media (min-width: ${customTheme.breakpoint.tablet}) {
        min-height: 40rem;
    }

    @media (hover: hover) and (min-width: ${customTheme.breakpoint.tablet}) {
        &:hover {
            transform: translate3d(0, -3px, 0);

            &::before {
                opacity: 1;
            }

            ${PartnerCardLogo} {
                &::after {
                    opacity: 1;
                    transform: translate3d(320%, 0, 0) rotate(28deg);
                }

                img,
                svg {
                    transform: scale(1.035);
                }
            }

            ${PartnerCardButton} {
                background-color: ${customTheme.color.primary};
                color: ${customTheme.color.white};
                border-color: ${customTheme.color.primary};
            }

            ${PartnerCardLabel} {
                &::before {
                    animation: partnerLabelShimmer 0.9s cubic-bezier(0.16, 1, 0.3, 1);
                }
            }
        }
    }

    @media (prefers-reduced-motion: reduce) {
        transition: none;

        &::before {
            transition: none;
        }

        &:hover {
            transform: none;
        }

        ${PartnerCardLogo} {
            &::after {
                display: none;
            }

            img,
            svg {
                transition: none;
                transform: none;
            }
        }

        ${PartnerCardButton} {
            transition: none;
        }

        ${PartnerCardLabel}::before {
            animation: none;
        }
    }
`

const PartnerCardInner = styled.div`
    flex: 1;
    display: flex;
    flex-direction: column;
`

const PartnerCardInfo = styled.div`
    flex: 1;
    padding-block: 2rem;
    padding-inline: 1rem;
    display: flex;
    flex-direction: column;
    gap: 2rem;
`

const PartnerCardTitle = styled.h2`
    font-size: clamp(1.25rem, 5vw, 2.2rem);
    color: ${customTheme.color.primaryDark};
    font-weight: 500;
`

const PartnerCardText = styled.div`
    height: 5.5rem;
    
    p {
        font-size: clamp(1.1rem, 5vw, 1.4rem);
        color: ${customTheme.color.primaryDark};
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        white-space: pre-wrap;
        text-overflow: ellipsis;
        overflow: hidden;
    }
`

const PartnerCardCategory = styled.span`
    position: relative;
    display: block;
    color: ${customTheme.color.grey};
    font-weight: 400;
    line-height: 1;
    font-size: 1.1rem;
`

const PartnerCardCategories = styled.ul`
    margin-top: auto;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 1rem 0;
    
    li:not(:last-child) {
        ${PartnerCardCategory} {
            padding-right: 2rem;
            
            &::before {
                content: "";
                position: absolute;
                right: 0.85rem;
                bottom: 0.25rem;
                border-radius: 100%;
                width: .5rem;
                height: .5rem;
                background-color: ${customTheme.color.primary};
            }
        }
    }
`

const PartnerCard = ({partner}) => {

  if (!partner) return null;

  return (
    <PartnerCardItem href={`/partner/${partner?.slug}` || '#'}>
      {partner?.verified && (
        <PartnerCardLabel title="Компания заслужила доверие среди клуба">
          Проверенный
        </PartnerCardLabel>
      )}
      <PartnerCardInner>
        <PartnerCardLogo>
          {partner?.logo?.url ? (
            <Image
              loading="lazy"
              src={partner?.logo.url}
              alt={partner?.logo?.alt || partner?.title || 'Логотип партнёра'}
              width={partner?.logo?.width || 200}
              height={partner?.logo?.height || 200}
              sizes="(max-width: 768px) 120px, 200px"
            />
          ) : (
            <SvgIcon name="no_photo" />
          )}
        </PartnerCardLogo>
        <PartnerCardInfo>
          {partner?.title && <PartnerCardTitle>{partner.title}</PartnerCardTitle>}
          {partner?.description && (
            <PartnerCardText>
              <p>{extractPlainDescription(partner.description)}</p>
            </PartnerCardText>
          )}
          <PartnerCardButton className="btn default m">
            Подробнее
          </PartnerCardButton>
          {partner?.categories?.length && (
            <PartnerCardCategories>
              {partner?.categories.map((category) => (
                <li key={category.id}>
                  <PartnerCardCategory>
                    {category.title}
                  </PartnerCardCategory>
                </li>
              ))}
            </PartnerCardCategories>
          )}
        </PartnerCardInfo>
      </PartnerCardInner>
    </PartnerCardItem>
  );
};

export default PartnerCard;
