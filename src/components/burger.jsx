'use client';

import { forwardRef } from 'react';
import { useUiStore } from '../store/ui.store';

const Burger = forwardRef(({ onClick, ...props }, ref) => {
  const mobileMenuActive = useUiStore((state) => state.mobileMenuActive);

  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      className={`burger ${mobileMenuActive ? 'active' : ''}`}
      aria-label={mobileMenuActive ? 'Закрыть меню' : 'Открыть меню'}
      aria-expanded={mobileMenuActive}
      aria-controls="mobile-nav-drawer"
      {...props}
    >
      <span className="burger__lines" aria-hidden="true">
        <i className="burger__line burger__line--top" />
        <i className="burger__line burger__line--mid" />
        <i className="burger__line burger__line--bot" />
      </span>
    </button>
  );
});

Burger.displayName = 'Burger';

export default Burger;
