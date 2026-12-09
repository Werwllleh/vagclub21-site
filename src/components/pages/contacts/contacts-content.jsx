'use client';
import React from 'react';
import Breadcrumbs from '@/components/UI/breadcrumbs';
import Link from 'next/link';
import styled from 'styled-components';
import Container from '@/components/container';
import H1 from '@/components/UI/h1';
import SvgIcon from '@/components/svg-icon';
import { SOCIAL } from '@/constants';
import { customTheme } from '@/styles/theme';

const ContactsPage = styled.section``;

const ContactsLead = styled.p`
  margin-top: 2rem;
  max-width: 72rem;
  font-family: ${customTheme.font.secondary};
  font-size: clamp(1.5rem, 2.2vw, 1.9rem);
  line-height: 1.6;
  color: #465366;
`;

const ContactsGrid = styled.div`
  margin-top: clamp(3rem, 5vw, 5rem);
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
`;

const ContactCard = styled(Link)`
  display: flex;
  flex-direction: column;
  gap: 1.4rem;
  padding: clamp(2rem, 3vw, 2.8rem);
  background-color: ${customTheme.color.white};
  border: 1px solid #dfe7f2;
  border-radius: ${customTheme.radius.r20};
  box-shadow: 0 0.8rem 2.4rem rgba(24, 34, 50, 0.05);
  transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;

  &:hover {
    transform: translateY(-0.3rem);
    border-color: ${customTheme.color.primary};
    box-shadow: 0 1.4rem 3.2rem rgba(24, 34, 50, 0.1);
  }
`;

const CardIcon = styled.span`
  width: 4.8rem;
  height: 4.8rem;
  border-radius: 1.2rem;
  background-color: ${customTheme.color.lightBlue};
  color: ${customTheme.color.primary};
  display: inline-flex;
  align-items: center;
  justify-content: center;

  svg {
    width: 2.6rem;
    height: 2.6rem;
  }
`;

const CardTitle = styled.h2`
  font-family: ${customTheme.font.secondary};
  font-size: 2rem;
  font-weight: 700;
  color: ${customTheme.color.primaryDark};
`;

const CardDesc = styled.p`
  font-family: ${customTheme.font.secondary};
  font-size: 1.45rem;
  line-height: 1.55;
  color: #465366;
  margin: 0;
`;

const CardAction = styled.span`
  margin-top: auto;
  font-family: ${customTheme.font.primary};
  font-size: 1.3rem;
  font-weight: 500;
  color: ${customTheme.color.primary};
`;

const InfoStrip = styled.div`
  margin-top: 3rem;
  padding: clamp(2rem, 3vw, 2.8rem);
  border-radius: ${customTheme.radius.r20};
  background-color: ${customTheme.color.lightBlue};
  border: 1px solid #dfe7f2;
  display: flex;
  flex-direction: column;
  gap: 1.2rem;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
`;

const InfoText = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  h2 {
    font-family: ${customTheme.font.secondary};
    font-size: 1.8rem;
    font-weight: 700;
    color: ${customTheme.color.primaryDark};
  }

  p {
    font-family: ${customTheme.font.secondary};
    font-size: 1.45rem;
    color: #465366;
    margin: 0;
  }
`;

const ContactsContent = ({ breadcrumbs = [] }) => {
  return (
    <ContactsPage className="ppt ppb">
      <Container>
        <Breadcrumbs items={breadcrumbs} />
        <H1 className="pageTitle">Контакты</H1>
        <ContactsLead>
          Свяжитесь с&nbsp;автоклубом VAGClub21 в&nbsp;Чебоксарах и&nbsp;Чувашии по&nbsp;вопросам вступления,
          клубных встреч, атрибутики и&nbsp;партнёрства.
        </ContactsLead>

        <ContactsGrid>
          <ContactCard href={SOCIAL.TELEGRAM} target="_blank" rel="noopener noreferrer">
            <CardIcon>
              <SvgIcon name="telegram" />
            </CardIcon>
            <CardTitle>Telegram-чат</CardTitle>
            <CardDesc>
              Основная площадка общения участников: анонсы встреч, советы по&nbsp;обслуживанию VAG и&nbsp;быстрая помощь на&nbsp;дороге.
            </CardDesc>
            <CardAction>Перейти в чат →</CardAction>
          </ContactCard>

          <ContactCard href={SOCIAL.INSTAGRAM} target="_blank" rel="noopener noreferrer">
            <CardIcon>
              <SvgIcon name="instagram" />
            </CardIcon>
            <CardTitle>Instagram</CardTitle>
            <CardDesc>
              Фотоотчёты с&nbsp;клубных встреч, квестов и&nbsp;проектов участников сообщества VAGClub21.
            </CardDesc>
            <CardAction>@vag_club21 →</CardAction>
          </ContactCard>

          <ContactCard href={`mailto:${SOCIAL.EMAIL}`}>
            <CardIcon>
              <SvgIcon name="email" />
            </CardIcon>
            <CardTitle>Электронная почта</CardTitle>
            <CardDesc>
              По&nbsp;вопросам сотрудничества, партнёрской программы для&nbsp;автосервисов и&nbsp;магазинов запчастей.
            </CardDesc>
            <CardAction>{SOCIAL.EMAIL} →</CardAction>
          </ContactCard>
        </ContactsGrid>

        <InfoStrip>
          <InfoText>
            <h2>География клуба: Чебоксары и&nbsp;Чувашская Республика</h2>
            <p>
              Хотите добавить свой автосервис или магазин в&nbsp;каталог проверенных партнёров клуба?
            </p>
          </InfoText>
          <Link href="/partners" className="btn primary m">
            Партнёры клуба
          </Link>
        </InfoStrip>
      </Container>
    </ContactsPage>
  );
};

export default ContactsContent;
