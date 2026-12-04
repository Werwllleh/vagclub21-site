import React from 'react';
import styled from "styled-components";
import {customTheme} from "@/styles/theme";

export const ContainerWrap = styled.div`
    position: relative;
    width: 100%;
    height: 100%;
    margin: 0 auto;
    max-width: 172rem;
    padding-inline: 1.5rem;

    @media (min-width: ${customTheme.breakpoint.tablet}) {
        padding-inline: 3rem;
    }

    @media (min-width: ${customTheme.breakpoint.laptop}) {
        padding-inline: 4rem;
    }
`


const Container = ({children}) => {
  return (
    <ContainerWrap>
      {children}
    </ContainerWrap>
  );
};

export default Container;
