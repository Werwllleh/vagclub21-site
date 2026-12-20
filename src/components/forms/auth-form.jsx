"use client"
import styled, {keyframes} from "styled-components";
import {useState, useEffect, useRef, useCallback} from "react";
import {Form, Input, Button} from "antd";
import {useQueryClient} from "@tanstack/react-query";
import toast from "react-hot-toast";
import AuthButton from "@/components/auth-button";
import {useUser} from "@/hooks/useUser";
import Loading from "@/components/loading";
import authService from "@/services/auth.service";
import {solvePowChallenge} from "@/lib/pow-solver";
import {PROTECTED_PAGES} from "@/config/pages/protected.config";
import {customTheme} from "@/styles/theme";

const AuthFormWrap = styled.div`
  width: 100%;
  max-width: 42rem;
  margin: 0 auto;
`;

const AuthFormBody = styled.div`
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 1.6rem;
`;

const AuthFormTitle = styled.h2`
  font-size: clamp(1.8rem, 3vw, 2.6rem);
  font-weight: 500;
  text-align: center;
  margin-bottom: 0.5rem;
`;

const TabSwitcher = styled.div`
  display: flex;
  background-color: ${customTheme.color.lightBlue};
  border-radius: ${customTheme.radius.r20};
  padding: 0.4rem;
  gap: 0.5rem;
`;

const TabButton = styled.button`
  flex: 1;
  border-radius: ${customTheme.radius.r15};
  font-family: ${customTheme.font.primary};
  font-size: 1.4rem;
  font-weight: 500;
  padding: 0.8rem 1.6rem;
  border: none;
  cursor: pointer;
  background-color: ${({$active}) => ($active ? customTheme.color.primary : 'transparent')};
  color: ${({$active}) => ($active ? customTheme.color.white : customTheme.color.primaryDark)};
  transition: all 0.2s ease;

  &:hover {
    color: ${({$active}) => ($active ? customTheme.color.white : customTheme.color.primary)};
  }
`;

const StyledForm = styled(Form)`
  .ant-form-item {
    margin-bottom: 1.4rem;
  }

  .ant-form-item-label > label {
    font-size: 1.3rem;
    font-weight: 500;
  }

  .ant-input,
  .ant-input-password {
    border-radius: 6px;
    font-size: 1.4rem;
  }

  .submit-btn {
    width: 100%;
    margin-top: 0.6rem;
    height: 4.4rem;
    font-size: 1.5rem;
  }
`;

const DividerWrap = styled.div`
  display: flex;
  align-items: center;
  text-align: center;
  color: ${customTheme.color.grey};
  font-size: 1.3rem;
  margin: 1.2rem 0;

  &::before,
  &::after {
    content: '';
    flex: 1;
    border-bottom: 1px solid #e2e8f0;
  }

  span {
    padding: 0 1rem;
  }
`;

const TgButtonWrap = styled.div`
  display: flex;
  justify-content: center;
  width: 100%;

  .btn {
    width: 100%;
    justify-content: center;
    height: 4.4rem;
  }
`;

const ForgotPasswordRow = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-top: -0.6rem;
  margin-bottom: 1.2rem;

  .forgot-btn {
    background: none;
    border: none;
    padding: 0;
    color: ${customTheme.color.primary};
    font-size: 1.25rem;
    cursor: pointer;
    text-decoration: underline;
    transition: opacity 0.2s;

    &:hover {
      opacity: 0.8;
    }
  }
`;

const ForgotDescription = styled.p`
  font-size: 1.35rem;
  color: ${customTheme.color.grey};
  line-height: 1.5;
  margin-bottom: 1.6rem;
  text-align: center;
`;

const SuccessMessageBox = styled.div`
  background-color: #f0fdf4;
  border: 1px solid #bbf7d0;
  color: #166534;
  padding: 1.4rem;
  border-radius: ${customTheme.radius.r10};
  font-size: 1.35rem;
  line-height: 1.5;
  text-align: center;
  margin-bottom: 1.6rem;
`;

const BackToLoginButton = styled.button`
  background: none;
  border: none;
  color: ${customTheme.color.primary};
  font-size: 1.35rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  margin-top: 1.2rem;
  width: 100%;
  justify-content: center;
  font-family: inherit;

  &:hover {
    text-decoration: underline;
  }
`;

const HoneypotField = styled.div`
  position: absolute;
  left: -9999px;
  top: -9999px;
  width: 1px;
  height: 1px;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
`;

const stepFadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const StepPanel = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  animation: ${stepFadeIn} 0.55s cubic-bezier(0.16, 1, 0.3, 1) both;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const TgNoticeCallout = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 0.9rem;
  padding: ${({$compact}) => ($compact ? '0.85rem 1.1rem' : '1rem 1.2rem')};
  border-radius: ${customTheme.radius.r10};
  background-color: #f0f6ff;
  border: 1px solid #cce0ff;
  color: ${customTheme.color.primaryDark};
  font-size: 1.25rem;
  line-height: 1.4;

  @media (max-width: ${customTheme.breakpoint.mobile}) {
    padding: 0.8rem 1rem;
    gap: 0.75rem;
    font-size: 1.2rem;
    line-height: 1.35;
  }
`;

const CalloutIcon = styled.span`
  flex-shrink: 0;
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  background-color: rgba(0, 76, 157, 0.12);
  color: ${customTheme.color.primary};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-top: 0.1rem;

  svg {
    width: 1.2rem;
    height: 1.2rem;
  }
`;

const CalloutContent = styled.div`
  flex: 1;
  min-width: 0;

  strong {
    font-weight: 600;
    color: ${customTheme.color.primaryDark};
  }
`;

const CalloutInlineAction = styled.button`
  background: none;
  border: none;
  padding: 0;
  margin-left: 0.5rem;
  color: ${customTheme.color.primary};
  font-family: inherit;
  font-size: inherit;
  font-weight: 600;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 2px;
  transition: opacity 0.3s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    opacity: 0.78;
  }
`;

const ScenarioList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const ScenarioCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.4rem;
  border-radius: ${customTheme.radius.r15};
  background-color: ${customTheme.color.lightBlue};
  border: 1px solid #d5e4f7;

  @media (max-width: ${customTheme.breakpoint.mobile}) {
    padding: 1.2rem;
    gap: 0.9rem;
  }
`;

const ScenarioHeader = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
`;

const ScenarioTitle = styled.div`
  font-size: 1.45rem;
  font-weight: 600;
  color: ${customTheme.color.primaryDark};
  line-height: 1.3;

  @media (max-width: ${customTheme.breakpoint.mobile}) {
    font-size: 1.38rem;
  }
`;

const ScenarioDesc = styled.div`
  font-size: 1.25rem;
  color: ${customTheme.color.grey};
  line-height: 1.4;

  @media (max-width: ${customTheme.breakpoint.mobile}) {
    font-size: 1.2rem;
  }
`;

const ScenarioButtonCard = styled.button`
  width: 100%;
  text-align: left;
  font-family: ${customTheme.font.primary};
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.2rem;
  padding: 1.3rem 1.4rem;
  border-radius: ${customTheme.radius.r15};
  background-color: ${customTheme.color.white};
  border: 1px solid #dce3ec;
  cursor: pointer;
  transition:
    border-color 0.45s cubic-bezier(0.16, 1, 0.3, 1),
    background-color 0.45s cubic-bezier(0.16, 1, 0.3, 1),
    transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    border-color: ${customTheme.color.primary};
    background-color: #fafcff;
    transform: translateY(-1px);
  }

  &:active {
    transform: translateY(0);
  }

  @media (max-width: ${customTheme.breakpoint.mobile}) {
    padding: 1.15rem 1.2rem;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
    &:hover {
      transform: none;
    }
  }
`;

const ScenarioArrow = styled.span`
  flex-shrink: 0;
  width: 2.8rem;
  height: 2.8rem;
  border-radius: 50%;
  background-color: ${customTheme.color.lightBlue};
  color: ${customTheme.color.primary};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  line-height: 1;
`;

const InfoCircleIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="16" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12.01" y2="8" />
  </svg>
);

const AuthForm = ({
  onClose,
  redirectTo = PROTECTED_PAGES.PROFILE,
  redirectOnSuccess,
  asPageTitle = false,
}) => {
  const shouldRedirect = redirectOnSuccess !== undefined ? redirectOnSuccess : !onClose;
  const [activeTab, setActiveTab] = useState("login"); // "login" | "register"
  const [registerStep, setRegisterStep] = useState("choice"); // "choice" | "email"
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const challengeRef = useRef(null);
  const [loginForm] = Form.useForm();
  const [registerForm] = Form.useForm();
  const [forgotForm] = Form.useForm();
  const queryClient = useQueryClient();

  const {user, isLoading} = useUser();

  const refreshRegisterChallenge = useCallback(async () => {
    try {
      const data = await authService.getRegisterChallenge();
      challengeRef.current = data;
      return data;
    } catch {
      challengeRef.current = null;
      return null;
    }
  }, []);

  useEffect(() => {
    if (activeTab === "register" && !challengeRef.current) {
      refreshRegisterChallenge();
    }
  }, [activeTab, refreshRegisterChallenge]);

  useEffect(() => {
    if (user && user?.data && onClose) {
      onClose();
    }
  }, [user, onClose]);

  const handleLogin = async (values) => {
    setIsSubmitting(true);
    try {
      const res = await authService.loginCredentials({
        email: values.email,
        password: values.password,
      });

      if (res.status === 200) {
        queryClient.invalidateQueries({queryKey: ['user']});
        toast.success('Успешная авторизация!');
        if (onClose) onClose();
        if (shouldRedirect) {
          window.location.assign(redirectTo);
        }
      }
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Ошибка авторизации';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgot = async (values) => {
    setIsSubmitting(true);
    try {
      const res = await authService.forgotPassword({
        email: values.email,
      });

      if (res.status === 200) {
        setForgotSent(true);
        toast.success('Инструкция отправлена!');
      }
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Ошибка при отправке запроса';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (values) => {
    setIsSubmitting(true);
    try {
      const challenge = challengeRef.current || (await refreshRegisterChallenge());
      if (!challenge?.token) {
        throw new Error('Не удалось пройти проверку безопасности, обновите страницу');
      }

      const challengeSolution = await solvePowChallenge(challenge.token, challenge.difficulty);

      const res = await authService.registerCredentials({
        name: values.name,
        email: values.email,
        password: values.password,
        website: honeypot,
        challengeToken: challenge.token,
        challengeSolution,
      });

      if (res.status === 200) {
        challengeRef.current = null;
        queryClient.invalidateQueries({queryKey: ['user']});
        toast.success('Регистрация успешна!');
        if (onClose) onClose();
        if (shouldRedirect) {
          window.location.assign(redirectTo);
        }
      }
    } catch (err) {
      // Обновляем одноразовый challenge для следующей попытки
      challengeRef.current = null;
      refreshRegisterChallenge();
      const msg = err.response?.data?.error || err.message || 'Ошибка при регистрации';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTelegramSuccess = () => {
    if (onClose) onClose();
    if (shouldRedirect) {
      window.location.assign(redirectTo);
    }
  };

  if (isLoading && !user) {
    return (
      <AuthFormWrap>
        <AuthFormBody>
          <AuthFormTitle as={asPageTitle ? "h1" : "h2"}>
            Вход в аккаунт
          </AuthFormTitle>
          <Loading />
        </AuthFormBody>
      </AuthFormWrap>
    );
  }

  return (
    <AuthFormWrap>
      <AuthFormBody>
        <AuthFormTitle as={asPageTitle ? "h1" : "h2"}>
          {showForgot
            ? "Восстановление пароля"
            : activeTab === "login"
            ? "Вход в аккаунт"
            : "Регистрация"}
        </AuthFormTitle>

        {!showForgot && (
          <TabSwitcher>
            <TabButton
              type="button"
              $active={activeTab === "login"}
              onClick={() => {
                setActiveTab("login");
                setShowForgot(false);
                setRegisterStep("choice");
              }}
            >
              Вход
            </TabButton>
            <TabButton
              type="button"
              $active={activeTab === "register"}
              onClick={() => {
                setActiveTab("register");
                setShowForgot(false);
                setRegisterStep("choice");
              }}
            >
              Регистрация
            </TabButton>
          </TabSwitcher>
        )}

        {showForgot ? (
          <div>
            {forgotSent ? (
              <>
                <SuccessMessageBox>
                  Ссылка для сброса пароля отправлена! Проверьте Telegram-бот <b>VW21AuthBot</b> или вашу электронную почту. Ссылка действует 1 час.
                </SuccessMessageBox>
                <BackToLoginButton
                  type="button"
                  onClick={() => {
                    setShowForgot(false);
                    setForgotSent(false);
                    forgotForm.resetFields();
                  }}
                >
                  ← Вернуться ко входу
                </BackToLoginButton>
              </>
            ) : (
              <>
                <ForgotDescription>
                  Введите ваш email, и мы отправим ссылку для установки нового пароля в Telegram или на почту.
                </ForgotDescription>
                <StyledForm
                  form={forgotForm}
                  layout="vertical"
                  variant="filled"
                  onFinish={handleForgot}
                  disabled={isSubmitting}
                  requiredMark={false}
                >
                  <Form.Item
                    label="Email"
                    name="email"
                    rules={[
                      { required: true, message: 'Введите адрес email' },
                      { type: 'email', message: 'Некорректный формат email' },
                    ]}
                  >
                    <Input placeholder="example@mail.ru" autoComplete="email" />
                  </Form.Item>

                  <Button
                    className="btn default l submit-btn"
                    type="primary"
                    htmlType="submit"
                    loading={isSubmitting}
                  >
                    Отправить ссылку
                  </Button>
                </StyledForm>
                <BackToLoginButton
                  type="button"
                  onClick={() => {
                    setShowForgot(false);
                    setForgotSent(false);
                  }}
                >
                  ← Назад ко входу
                </BackToLoginButton>
              </>
            )}
          </div>
        ) : activeTab === "login" ? (
          <StyledForm
            form={loginForm}
            layout="vertical"
            variant="filled"
            onFinish={handleLogin}
            disabled={isSubmitting}
            requiredMark={false}
          >
            <Form.Item
              label="Email"
              name="email"
              rules={[
                {required: true, message: 'Введите адрес email'},
                {type: 'email', message: 'Некорректный формат email'},
              ]}
            >
              <Input placeholder="example@mail.ru" autoComplete="email" />
            </Form.Item>

            <Form.Item
              label="Пароль"
              name="password"
              rules={[{required: true, message: 'Введите пароль'}]}
            >
              <Input.Password placeholder="Ваш пароль" autoComplete="current-password" />
            </Form.Item>

            <ForgotPasswordRow>
              <button
                type="button"
                className="forgot-btn"
                onClick={() => {
                  setShowForgot(true);
                  setForgotSent(false);
                }}
              >
                Забыли пароль?
              </button>
            </ForgotPasswordRow>

            <Button
              className="btn default l submit-btn"
              type="primary"
              htmlType="submit"
              loading={isSubmitting}
            >
              Войти
            </Button>
          </StyledForm>
        ) : registerStep === "choice" ? (
          <StepPanel key="register-choice">
            <TgNoticeCallout role="note">
              <CalloutIcon>
                <InfoCircleIcon />
              </CalloutIcon>
              <CalloutContent>
                <strong>Уже входили через Telegram?</strong> Не создавайте новый аккаунт — email и пароль можно привязать позже в настройках профиля.
              </CalloutContent>
            </TgNoticeCallout>

            <ScenarioList>
              <ScenarioCard>
                <ScenarioHeader>
                  <ScenarioTitle>Уже был в клубе или добавлял авто</ScenarioTitle>
                  <ScenarioDesc>
                    Войдите через Telegram, чтобы сохранить свой профиль и гараж.
                  </ScenarioDesc>
                </ScenarioHeader>
                <TgButtonWrap>
                  <AuthButton onSuccess={handleTelegramSuccess} redirectTo={redirectTo} />
                </TgButtonWrap>
              </ScenarioCard>

              <ScenarioButtonCard
                type="button"
                onClick={() => setRegisterStep("email")}
                data-testid="register-new-email-btn"
              >
                <ScenarioHeader>
                  <ScenarioTitle>Я здесь впервые</ScenarioTitle>
                  <ScenarioDesc>
                    Создать новый аккаунт по email и паролю
                  </ScenarioDesc>
                </ScenarioHeader>
                <ScenarioArrow aria-hidden="true">→</ScenarioArrow>
              </ScenarioButtonCard>
            </ScenarioList>
          </StepPanel>
        ) : (
          <StepPanel key="register-email">
            <TgNoticeCallout $compact role="note">
              <CalloutIcon>
                <InfoCircleIcon />
              </CalloutIcon>
              <CalloutContent>
                Если раньше входили через Telegram, не создавайте дубль.
                <CalloutInlineAction
                  type="button"
                  onClick={() => setRegisterStep("choice")}
                >
                  ← Вернуться к выбору
                </CalloutInlineAction>
              </CalloutContent>
            </TgNoticeCallout>

            <StyledForm
              form={registerForm}
              layout="vertical"
              variant="filled"
              onFinish={handleRegister}
              disabled={isSubmitting}
              requiredMark={false}
            >
              <HoneypotField aria-hidden="true">
                <label htmlFor="vag-reg-website">Website</label>
                <input
                  id="vag-reg-website"
                  type="text"
                  name="website"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </HoneypotField>

              <Form.Item
                label="Имя"
                name="name"
                rules={[
                  {required: true, message: 'Введите ваше имя'},
                  {min: 2, message: 'Минимум 2 символа'},
                ]}
              >
                <Input placeholder="Как к вам обращаться" autoComplete="name" />
              </Form.Item>

              <Form.Item
                label="Email"
                name="email"
                rules={[
                  {required: true, message: 'Введите адрес email'},
                  {type: 'email', message: 'Некорректный формат email'},
                ]}
              >
                <Input placeholder="example@mail.ru" autoComplete="email" />
              </Form.Item>

              <Form.Item
                label="Пароль"
                name="password"
                rules={[
                  {required: true, message: 'Придумайте пароль'},
                  {min: 8, message: 'Пароль должен быть не менее 8 символов'},
                ]}
              >
                <Input.Password
                  placeholder="Минимум 8 символов"
                  autoComplete="new-password"
                />
              </Form.Item>

              <Form.Item
                label="Подтвердите пароль"
                name="confirmPassword"
                dependencies={['password']}
                rules={[
                  {required: true, message: 'Повторите пароль'},
                  ({getFieldValue}) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('password') === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error('Пароли не совпадают'));
                    },
                  }),
                ]}
              >
                <Input.Password
                  placeholder="Повторите пароль"
                  autoComplete="new-password"
                />
              </Form.Item>

              <Button
                className="btn default l submit-btn"
                type="primary"
                htmlType="submit"
                loading={isSubmitting}
              >
                Зарегистрироваться
              </Button>
            </StyledForm>
          </StepPanel>
        )}

        {!showForgot && !(activeTab === "register" && registerStep === "choice") && (
          <>
            <DividerWrap>
              <span>или через Telegram</span>
            </DividerWrap>

            <TgButtonWrap>
              <AuthButton onSuccess={handleTelegramSuccess} redirectTo={redirectTo} />
            </TgButtonWrap>
          </>
        )}
      </AuthFormBody>
    </AuthFormWrap>
  );
};

export default AuthForm;
