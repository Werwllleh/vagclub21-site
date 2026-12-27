"use client";
import React, { useEffect, useState } from 'react';
import { Button } from 'antd';
import UserForm from "@/components/user-form";
import H1 from "@/components/UI/h1";
import { PROTECTED_PAGES } from "@/config/pages/protected.config";
import { PUBLIC_PAGES } from "@/config/pages/public.config";
import authService from "@/services/auth.service";

const Register = () => {
  const [step, setStep] = useState(1);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (step === 2 && typeof window !== 'undefined') {
      window.location.assign(PROTECTED_PAGES.PROFILE);
    }
  }, [step]);

  const handleSwitchAccount = async () => {
    setLoggingOut(true);
    try {
      await authService.logout();
    } catch {}
    if (typeof window !== 'undefined') {
      window.location.assign(PUBLIC_PAGES.LOGIN);
    }
  };

  return (
    <div className="page register ppt ppb">
      <div className="container">
        <div className="register__body">
          <H1 className="register__title">Завершение регистрации</H1>
          <div className="register__content">
            <div className="register__form">
              {step === 1 && (
                <>
                  <UserForm setStep={setStep} type={'create'} />
                  <div style={{ marginTop: '1.6rem', textAlign: 'center' }}>
                    <Button
                      type="link"
                      loading={loggingOut}
                      onClick={handleSwitchAccount}
                    >
                      Выйти или сменить аккаунт
                    </Button>
                  </div>
                </>
              )}
              {step === 2 && <p>Профиль создан! Перенаправляем в личный кабинет...</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
