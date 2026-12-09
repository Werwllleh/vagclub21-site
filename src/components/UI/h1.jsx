import React from 'react';
import styled from 'styled-components';

export const H1Element = styled.h1`
    font-size: clamp(2.8rem, 4.4vw, 5.6rem);
    font-weight: 700;
    line-height: 1.12;
    letter-spacing: -0.025em;
`;

const H1 = ({ children, ...props }) => {
  return <H1Element {...props}>{children}</H1Element>;
};

export default H1;
