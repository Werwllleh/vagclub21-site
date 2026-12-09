'use client'

import {useState, useEffect, useCallback} from "react";
import styled from "styled-components";
import {useQuery, useMutation, useQueryClient} from "@tanstack/react-query";
import {MaskedInput} from "antd-mask-input";
import {ReloadOutlined, CheckCircleOutlined, ClockCircleOutlined} from "@ant-design/icons";
import toast from "react-hot-toast";
import PartnersService from "@/services/partners.service";
import {customTheme} from "@/styles/theme";

const Wrap = styled.div`
    display: flex;
    flex-direction: column;
    gap: 1.6rem;
    width: 100%;
    max-width: 50rem;
    color: ${customTheme.color.black};
`

const Title = styled.p`
    font-size: clamp(1.8rem, 3vw, 2.2rem);
    font-weight: 600;
    margin: 0;
`

const Text = styled.p`
    font-size: 1.35rem;
    line-height: 1.55;
    color: ${customTheme.color.grey};
    margin: 0;
`

const Form = styled.form`
    display: flex;
    flex-direction: column;
    gap: 1.4rem;
`

const Field = styled.div`
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
`

const Label = styled.label`
    font-size: 1.3rem;
    font-weight: 500;
    color: ${customTheme.color.primaryDark};
`

const RequiredMark = styled.span`
    color: #e31e23;
`

const PhoneInputWrap = styled.div`
    .ant-input {
        height: 4.4rem;
        padding: 0 1.2rem;
        border-radius: ${customTheme.radius.r10};
        border: 1px solid rgba(24, 34, 50, 0.14);
        font-size: 1.45rem;
        color: ${customTheme.color.black};
    }

    .ant-input:focus,
    .ant-input-focused {
        border-color: ${customTheme.color.primary};
        box-shadow: none;
    }
`

const TextArea = styled.textarea`
    width: 100%;
    min-height: 8.4rem;
    padding: 1.1rem 1.3rem;
    border-radius: ${customTheme.radius.r10};
    border: 1px solid rgba(24, 34, 50, 0.14);
    background-color: ${customTheme.color.white};
    color: ${customTheme.color.black};
    font-family: inherit;
    font-size: 1.35rem;
    line-height: 1.45;
    resize: vertical;
    transition: border-color ${customTheme.transition.small};

    &:focus {
        outline: none;
        border-color: ${customTheme.color.primary};
    }

    &::placeholder {
        color: ${customTheme.color.grey};
    }
`

const CaptchaRow = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1rem;
`

const CaptchaBox = styled.div`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22rem;
    height: 6.4rem;
    border-radius: ${customTheme.radius.r10};
    background-color: ${customTheme.color.greyLight};
    border: 1px solid rgba(24, 34, 50, 0.1);
    overflow: hidden;
    user-select: none;
`

const CaptchaImg = styled.img`
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
`

const RefreshButton = styled.button`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 4.4rem;
    height: 4.4rem;
    border-radius: ${customTheme.radius.r10};
    border: 1px solid rgba(24, 34, 50, 0.12);
    background-color: ${customTheme.color.white};
    color: ${customTheme.color.primaryDark};
    font-size: 1.6rem;
    cursor: pointer;
    transition: border-color ${customTheme.transition.small}, color ${customTheme.transition.small};

    &:hover:not(:disabled) {
        border-color: ${customTheme.color.primary};
        color: ${customTheme.color.primary};
    }

    &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }
`

const CaptchaInput = styled.input`
    flex: 1 1 13rem;
    min-width: 12rem;
    height: 4.4rem;
    padding: 0 1.2rem;
    border-radius: ${customTheme.radius.r10};
    border: 1px solid rgba(24, 34, 50, 0.14);
    background-color: ${customTheme.color.white};
    color: ${customTheme.color.black};
    font-family: inherit;
    font-size: 1.5rem;
    font-weight: 600;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    transition: border-color ${customTheme.transition.small};

    &:focus {
        outline: none;
        border-color: ${customTheme.color.primary};
    }
`

const ErrorBox = styled.p`
    margin: 0;
    padding: 1rem 1.2rem;
    border-radius: ${customTheme.radius.r10};
    background-color: rgba(227, 30, 35, 0.08);
    color: #c81e1e;
    font-size: 1.3rem;
    line-height: 1.4;
`

const InfoBox = styled.div`
    display: flex;
    align-items: flex-start;
    gap: 1rem;
    padding: 1.4rem;
    border-radius: ${customTheme.radius.r10};
    background-color: ${({$tone}) =>
      $tone === 'success'
        ? 'rgba(0, 160, 106, 0.1)'
        : $tone === 'warn'
        ? 'rgba(234, 176, 0, 0.12)'
        : customTheme.color.lightBlue};
    color: ${customTheme.color.primaryDark};
    font-size: 1.35rem;
    line-height: 1.5;

    .anticon {
        font-size: 1.8rem;
        margin-top: 0.2rem;
        color: ${({$tone}) =>
          $tone === 'success'
            ? '#00a06a'
            : $tone === 'warn'
            ? '#c48f00'
            : customTheme.color.primary};
    }
`

const SubmitButton = styled.button`
    align-self: flex-start;
    padding: 1.2rem 2.4rem;
    border-radius: ${customTheme.radius.r10};
    border: none;
    background-color: ${customTheme.color.primary};
    color: ${customTheme.color.white};
    font-size: 1.4rem;
    font-weight: 500;
    cursor: pointer;
    transition: opacity ${customTheme.transition.small};

    &:disabled {
        opacity: 0.55;
        cursor: not-allowed;
    }
`

const formatDate = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
};

const isPhoneComplete = (val) => {
  const digits = String(val || '').replace(/\D/g, '');
  return digits.length === 11 && /^[78]/.test(digits);
};

const PartnerAttachInstruction = ({companyId, companyName, onClose}) => {
  const queryClient = useQueryClient();
  const [phone, setPhone] = useState('');
  const [comment, setComment] = useState('');
  const [captcha, setCaptcha] = useState(null);
  const [captchaLoading, setCaptchaLoading] = useState(false);
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const {data: myReqResp, isLoading: reqLoading} = useQuery({
    queryKey: ['my-attach-request', companyId],
    queryFn: () => PartnersService.fetchMyAttachRequest(companyId),
    enabled: Boolean(companyId),
    staleTime: 15_000,
  });

  const existingRequest = myReqResp?.data?.request || null;

  const loadCaptcha = useCallback(async () => {
    setCaptchaLoading(true);
    try {
      const res = await PartnersService.fetchAttachCaptcha();
      setCaptcha(res?.data || null);
      setCaptchaAnswer('');
    } catch {
      setErrorMsg('Не удалось загрузить капчу, попробуйте ещё раз');
    } finally {
      setCaptchaLoading(false);
    }
  }, []);

  useEffect(() => {
    if (existingRequest?.status !== 'pending' && !submitted) {
      loadCaptcha();
    }
  }, [existingRequest?.status, submitted, loadCaptcha]);

  const submitMutation = useMutation({
    mutationFn: (payload) => PartnersService.submitAttachRequest(companyId, payload),
    onSuccess: () => {
      setSubmitted(true);
      setErrorMsg('');
      setPhone('');
      setComment('');
      setCaptchaAnswer('');
      toast.success('Заявка отправлена администратору');
      queryClient.invalidateQueries({queryKey: ['my-attach-request', companyId]});
    },
    onError: (err) => {
      const data = err?.response?.data;
      const msg = data?.error || 'Не удалось отправить заявку';
      setErrorMsg(msg);
      if (data?.code === 'CAPTCHA_EXPIRED' || data?.code === 'CAPTCHA_INVALID') {
        loadCaptcha();
      }
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!isPhoneComplete(phone)) {
      setErrorMsg('Укажите корректный номер телефона полностью');
      return;
    }
    if (!captcha?.captchaToken) {
      setErrorMsg('Капча ещё не загружена');
      return;
    }
    if (!captchaAnswer.trim()) {
      setErrorMsg('Введите символы с картинки');
      return;
    }
    submitMutation.mutate({
      phone,
      comment: comment.trim() || undefined,
      captchaToken: captcha.captchaToken,
      captchaAnswer: captchaAnswer.trim(),
    });
  };

  if (reqLoading) {
    return (
      <Wrap>
        <Title>Заявка на прикрепление компании</Title>
        <Text>Проверяем статус заявки…</Text>
      </Wrap>
    );
  }

  if (submitted || existingRequest?.status === 'pending') {
    const createdAt = existingRequest?.createdAt ? formatDate(existingRequest.createdAt) : null;
    return (
      <Wrap>
        <Title>Заявка на прикрепление</Title>
        <InfoBox $tone="success">
          {submitted ? <CheckCircleOutlined /> : <ClockCircleOutlined />}
          <div>
            <strong>
              {submitted
                ? 'Заявка отправлена!'
                : 'Заявка уже отправлена и ожидает проверки'}
            </strong>
            <div>
              Запрос на прикрепление компании «{companyName || '—'}» передан администратору.
              {createdAt ? ` Дата подачи: ${createdAt}.` : ''} После подтверждения компания появится в вашем профиле.
            </div>
          </div>
        </InfoBox>
        {onClose && (
          <SubmitButton type="button" onClick={onClose}>
            Понятно
          </SubmitButton>
        )}
      </Wrap>
    );
  }

  return (
    <Wrap>
      <Title>Заявка на прикрепление компании</Title>
      <Text>
        Отправьте запрос на управление компанией «{companyName || '—'}». Заявка сразу поступит
        администратору — отправлять письмо на почту больше не нужно.
      </Text>

      {existingRequest?.status === 'rejected' && (
        <InfoBox $tone="warn">
          <ClockCircleOutlined />
          <div>
            <strong>Предыдущая заявка была отклонена.</strong>
            {existingRequest.rejectReason ? ` Причина: ${existingRequest.rejectReason}` : ''}
            <div>Вы можете отправить заявку повторно с уточнением данных.</div>
          </div>
        </InfoBox>
      )}

      <Form onSubmit={handleSubmit}>
        <Field>
          <Label htmlFor="attach-phone">
            Контактный телефон <RequiredMark>*</RequiredMark>
          </Label>
          <PhoneInputWrap>
            <MaskedInput
              id="attach-phone"
              mask="+7 (000)-000-00-00"
              placeholder="+7 (999)-999-99-99"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </PhoneInputWrap>
        </Field>

        <Field>
          <Label htmlFor="attach-comment">Комментарий (необязательно)</Label>
          <TextArea
            id="attach-comment"
            maxLength={1000}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Например: ваша должность или ссылка для быстрой проверки"
          />
        </Field>

        <Field>
          <Label htmlFor="attach-captcha-answer">
            Проверка от ботов <RequiredMark>*</RequiredMark>
          </Label>
          <CaptchaRow>
            <CaptchaBox aria-label="Изображение капчи">
              {captcha?.imageDataUrl && (
                <CaptchaImg src={captcha.imageDataUrl} alt="Введите символы с картинки" />
              )}
            </CaptchaBox>
            <RefreshButton
              type="button"
              onClick={loadCaptcha}
              disabled={captchaLoading}
              aria-label="Обновить капчу"
              title="Обновить капчу"
            >
              <ReloadOutlined spin={captchaLoading} />
            </RefreshButton>
            <CaptchaInput
              id="attach-captcha-answer"
              type="text"
              maxLength={8}
              autoComplete="off"
              placeholder="Код с картинки"
              value={captchaAnswer}
              onChange={(e) => setCaptchaAnswer(e.target.value.toUpperCase())}
            />
          </CaptchaRow>
        </Field>

        {errorMsg && <ErrorBox role="alert">{errorMsg}</ErrorBox>}

        <SubmitButton
          type="submit"
          disabled={
            submitMutation.isPending ||
            captchaLoading ||
            !isPhoneComplete(phone) ||
            !captchaAnswer.trim()
          }
        >
          {submitMutation.isPending ? 'Отправка…' : 'Отправить заявку'}
        </SubmitButton>
      </Form>
    </Wrap>
  );
};

export default PartnerAttachInstruction;
