'use client'
import styled from "styled-components";
import { customTheme } from "@/styles/theme";
import Image from "next/image";
import { useState } from "react";
import { Modal } from "antd";
import PartnerForm from "@/components/forms/partner-form";
import { TYPE } from "@/constants";
import { useLenis } from "lenis/react";
import SvgIcon from "@/components/svg-icon";

const CompanyCard = styled.div`
  position: relative;
  height: 100%;
  border-radius: 1.8rem;
  border: 1px solid #e4ebf4;
  background-color: ${customTheme.color.white};
  cursor: ${({ $disabled }) => ($disabled ? 'not-allowed' : 'pointer')};
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1),
    border-color 0.45s cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 0.6s cubic-bezier(0.16, 1, 0.3, 1);

  @media (hover: hover) {
    &:hover {
      transform: ${({ $disabled }) => ($disabled ? 'none' : 'translateY(-4px)')};
      border-color: ${({ $disabled }) => ($disabled ? '#e4ebf4' : 'rgba(0, 76, 157, 0.4)')};
      box-shadow: ${({ $disabled }) => ($disabled ? 'none' : '0 16px 32px rgba(24, 34, 50, 0.08)')};

      .company-edit-arrow {
        transform: translateX(4px);
      }
    }
  }
`;

const CompanyTop = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 18rem;
  padding: 2rem;
  background: linear-gradient(145deg, #f4f7fb 0%, #ebf1f8 100%);
  border-bottom: 1px solid #edf2f8;

  img {
    max-width: 11rem;
    max-height: 11rem;
    width: auto;
    height: auto;
    object-fit: contain;
    pointer-events: none;
    user-select: none;
  }

  svg {
    width: 6rem;
    height: 6rem;
    color: ${customTheme.color.primary};
    opacity: 0.7;
  }
`;

const StatusPill = styled.span`
  position: absolute;
  top: 1.2rem;
  right: 1.2rem;
  display: inline-flex;
  align-items: center;
  padding: 0.45rem 1.05rem;
  border-radius: 999px;
  font-size: 1.2rem;
  font-weight: 600;
  color: ${customTheme.color.white};
  background-color: ${({ $bg }) => $bg};
`;

const CompanyBody = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  padding: 1.8rem 2rem 2rem;
`;

const CompanyTitle = styled.h3`
  margin: 0;
  font-size: 1.85rem;
  font-weight: 700;
  line-height: 1.25;
  color: #182232;
`;

const TagsList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
`;

const TagItem = styled.span`
  display: inline-flex;
  padding: 0.3rem 0.85rem;
  border-radius: 0.55rem;
  background-color: #f4f7fb;
  color: #465366;
  font-size: 1.2rem;
  font-weight: 500;
`;

const CardCta = styled.div`
  margin-top: auto;
  padding-top: 1.2rem;
  border-top: 1px solid #edf2f8;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 1.35rem;
  font-weight: 600;
  color: ${customTheme.color.primary};

  .company-edit-arrow {
    display: inline-block;
    transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
  }
`;

const ProfileCompanyCard = ({ company }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  useLenis((lenis) => {
    lenis._isLocked = isModalOpen;
  });

  if (!company) return null;

  const isBlacklisted = Boolean(company.blacklist);

  const openModal = () => {
    if (!isBlacklisted) {
      setIsModalOpen(true);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  return (
    <>
      <CompanyCard onClick={openModal} $disabled={isBlacklisted}>
        <CompanyTop>
          {company.active && <StatusPill $bg={customTheme.color.positive}>Опубликована</StatusPill>}
          {company.blacklist && <StatusPill $bg={customTheme.color.red}>Заблокирована</StatusPill>}
          {company.on_check && <StatusPill $bg={customTheme.color.new}>На проверке</StatusPill>}

          {company.logo?.url ? (
            <Image src={company.logo.url} alt={company.title} width={110} height={110} quality={95} />
          ) : (
            <SvgIcon name="no_photo" />
          )}
        </CompanyTop>

        <CompanyBody>
          <CompanyTitle>{company.title}</CompanyTitle>

          {!!company?.categories?.length && (
            <TagsList>
              {company.categories.map((category) => (
                <TagItem key={category.id}>{category?.title}</TagItem>
              ))}
            </TagsList>
          )}

          <CardCta>
            <span>{isBlacklisted ? 'Редактирование ограничено' : 'Редактировать компанию'}</span>
            {!isBlacklisted && <span className="company-edit-arrow" aria-hidden="true">→</span>}
          </CardCta>
        </CompanyBody>
      </CompanyCard>

      <Modal
        className="custom-modal"
        centered
        open={isModalOpen}
        onCancel={closeModal}
        footer={false}
        width="auto"
      >
        <PartnerForm type={TYPE.UPDATE} onClose={closeModal} values={company} />
      </Modal>
    </>
  );
};

export default ProfileCompanyCard;
