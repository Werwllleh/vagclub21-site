import React from 'react';
import styled from "styled-components";
import {customTheme} from "@/styles/theme";

export const ContainerWrap = styled.div`
    position: relative;
    width: 100%;
    height: 100%;
    margin: 0 auto;
    max-width: 176rem;
    padding-inline: clamp(1.5rem, 3vw, 4.8rem);
`


const Container = ({children}) => {
  return (
    <ContainerWrap>
      {children}
    </ContainerWrap>
  );
};

export default Container;
