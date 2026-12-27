"use client";
import React, {useEffect, useRef, useState} from 'react';
import {Button, Form, Image, Input, Modal, Select} from "antd";

const {TextArea} = Input;
import toast from "react-hot-toast";
import {useRegisterCars} from "@/hooks/useRegisterCar";
import {normalizeCarNumber, validateCarNumber} from "@/utils/patterns";
import dayjs from "dayjs";
import {AimOutlined, DeleteOutlined, PlusOutlined, StarFilled, StarOutlined} from "@ant-design/icons";
import CarService from "@/services/car.service";
import UploadService from "@/services/upload.service";
import {useQueryClient} from "@tanstack/react-query";
import {deepEqual} from "@/utils/utils";
import {compressImageFile, isImageFile} from "@/utils/compressImage";
import {getImageObjectPosition} from "@/utils/imageFocal";
import CarImageFocalModal from "@/components/car-image-focal-modal";

const PUBLIC_SERVER_API = `${process.env.NEXT_PUBLIC_URL_SERVER || ''}/api`;

const CarForm = ({carIndex, initialValues, type, step = 1, images = [], onClose, closeGuardRef}) => {
  const queryClient = useQueryClient();

  const {brands, models, isLoading} = useRegisterCars();

  const [form] = Form.useForm();
  const selectedBrand = Form.useWatch('brand', form);
  const selectedModel = Form.useWatch('model', form);

  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [carId, setCarId] = useState(carIndex || null);
  const [carRegisterStep, setCarRegisterStep] = useState(step);

  const fileInputRef = useRef(null);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState('');
  const [deletingImageSource, setDeletingImageSource] = useState(null);
  const [settingMainSource, setSettingMainSource] = useState(null);
  const [focalEditingTarget, setFocalEditingTarget] = useState(null);
  const [savingFocal, setSavingFocal] = useState(false);
  const [existingImages, setExistingImages] = useState(images || []);
  const [showSkipConfirm, setShowSkipConfirm] = useState(false);
  const [transferConflict, setTransferConflict] = useState(null);
  const [transferComment, setTransferComment] = useState('');
  const [submittingTransfer, setSubmittingTransfer] = useState(false);

  useEffect(() => {
    setExistingImages(Array.isArray(images) ? images : []);
  }, [images]);

  useEffect(() => {
    if (carIndex) {
      setCarId(carIndex);
    }
  }, [carIndex]);

  useEffect(() => {
    setCarRegisterStep(step);
  }, [step]);

  const closeFormModal = () => {
    setShowSkipConfirm(false);
    onClose?.();
    setUploadProgressText('');
    form.resetFields();
  };

  useEffect(() => {
    if (!closeGuardRef) return;
    closeGuardRef.current = () => {
      if (uploadingImages) return;
      if (carRegisterStep === 2 && existingImages.length === 0) {
        setShowSkipConfirm(true);
        return;
      }
      closeFormModal();
    };
    return () => {
      closeGuardRef.current = null;
    };
  });

  const handleConfirmSkipPhoto = () => {
    if (carId) {
      CarService.logCarPhotoEvent({
        event: 'skipped',
        carId,
        reason: 'modal_close',
      });
    }
    closeFormModal();
  };

  // Мгновенная загрузка выбранных фото сразу после выбора в галерее,
  // чтобы фото никогда не терялись при закрытии окна на мобильных устройствах.
  const handleFilesPicked = async (e) => {
    const picked = Array.from(e.target?.files || []);
    if (e.target) {
      e.target.value = '';
    }
    if (!picked.length) return;
    if (!carId) {
      toast.error('Не удалось определить ID автомобиля');
      return;
    }

    const remainingSlots = Math.max(0, 6 - existingImages.length);
    if (remainingSlots <= 0) {
      toast.error('Можно загрузить не более 6 фотографий');
      return;
    }

    const validFiles = picked.filter((file) => {
      if (!isImageFile(file)) {
        toast.error(`Файл «${file.name || ''}» не является изображением`);
        CarService.logCarPhotoEvent({
          event: 'upload_error',
          carId,
          stage: 'validate',
          fileName: file?.name || '',
          fileType: file?.type || '',
          fileSize: typeof file?.size === 'number' ? file.size : undefined,
          error: 'Не изображение (клиентская валидация)',
        });
        return false;
      }
      return true;
    });

    if (!validFiles.length) return;

    const uploadQueue = validFiles.slice(0, remainingSlots);
    if (validFiles.length > remainingSlots) {
      toast(`Будет загружено ${remainingSlots} из ${validFiles.length} фото (лимит 6)`);
    }

    setUploadingImages(true);
    let uploadedCount = 0;
    const failedNames = [];
    let firstErrorMsg = '';
    let isPayloadTooLarge = false;

    try {
      for (let i = 0; i < uploadQueue.length; i += 1) {
        const originalFile = uploadQueue[i];
        setUploadProgressText(`Загрузка ${i + 1} из ${uploadQueue.length}...`);

        let stage = 'compress';
        try {
          const prepared = await compressImageFile(originalFile, { maxSide: 1920, quality: 0.88 });
          stage = 'upload';
          const response = await UploadService.uploadFiles("car", [prepared], carId, null, { focalX: 50, focalY: 50 });

          if (response.status === 200) {
            uploadedCount += 1;
            const uploadedFiles = Array.isArray(response.data?.files) ? response.data.files : [];
            const addedSources = uploadedFiles.map((f) => f?.filename).filter(Boolean);
            if (addedSources.length) {
              setExistingImages((prev) => [
                ...prev,
                ...addedSources.map((source, idx) => ({
                  source,
                  isMain: prev.length === 0 && idx === 0,
                  focalX: 50,
                  focalY: 50,
                })),
              ]);
            }
          } else {
            failedNames.push(originalFile.name || `Фото #${i + 1}`);
            CarService.logCarPhotoEvent({
              event: 'upload_error',
              carId,
              stage: 'upload',
              fileName: originalFile?.name || '',
              fileType: originalFile?.type || '',
              fileSize: typeof originalFile?.size === 'number' ? originalFile.size : undefined,
              status: response.status,
              error: response.data?.message || `HTTP ${response.status}`,
            });
          }
        } catch (err) {
          console.error('Ошибка загрузки фото:', err);
          failedNames.push(originalFile.name || `Фото #${i + 1}`);
          const status = err?.response?.status;
          if (status === 413) {
            isPayloadTooLarge = true;
          }
          const msg = err?.response?.data?.message || err?.response?.data?.error || err?.message;
          if (msg && !firstErrorMsg) {
            firstErrorMsg = msg;
          }
          CarService.logCarPhotoEvent({
            event: 'upload_error',
            carId,
            stage,
            fileName: originalFile?.name || '',
            fileType: originalFile?.type || '',
            fileSize: typeof originalFile?.size === 'number' ? originalFile.size : undefined,
            status,
            error: msg || 'Неизвестная ошибка загрузки',
          });
        }
      }

      if (uploadedCount > 0) {
        await queryClient.refetchQueries({queryKey: ['user']});
        await queryClient.invalidateQueries({queryKey: ['user-cars']});
      }

      if (failedNames.length === 0) {
        toast.success(uploadedCount === 1 ? 'Фото загружено!' : `Загружено фото: ${uploadedCount}`);
      } else if (uploadedCount > 0) {
        toast.error(
          firstErrorMsg
            ? `Загружено ${uploadedCount}, ошибка для остальных: ${firstErrorMsg}`
            : `Загружено ${uploadedCount}, не удалось: ${failedNames.join(', ')}`
        );
      } else if (isPayloadTooLarge) {
        toast.error('Файл слишком большой. Попробуйте фото меньшего размера');
      } else {
        toast.error(firstErrorMsg || 'Не удалось загрузить фотографии. Попробуйте позже');
      }
    } finally {
      setUploadingImages(false);
      setUploadProgressText('');
    }
  };

  const deleteImage = async (source) => {
    if (!source || deletingImageSource) return;
    setDeletingImageSource(source);
    try {
      const res = await UploadService.deleteFile(source, "car");
      if (res.status === 200) {
        setExistingImages((prev) => prev.filter((img) => img.source !== source));
        await queryClient.refetchQueries({queryKey: ['user']});
        await queryClient.invalidateQueries({queryKey: ['user-cars']});
        toast.success(res.data?.message || 'Фото удалено');
      } else {
        toast.error(res.data?.message || 'Не удалось удалить фото');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Ошибка удаления фото');
    } finally {
      setDeletingImageSource(null);
    }
  };

  const handleSetMainImage = async (image) => {
    if (!carId || !image || settingMainSource) return;
    setSettingMainSource(image.source);
    try {
      const res = await UploadService.setMainCarImage(carId, {
        imageId: image.id,
        source: image.source,
      });
      if (res.status === 200) {
        setExistingImages((prev) => {
          const updated = prev.map((item) => ({
            ...item,
            isMain: item.source === image.source,
          }));
          return updated.sort((a, b) => (b.isMain ? 1 : 0) - (a.isMain ? 1 : 0));
        });
        await queryClient.refetchQueries({queryKey: ['user']});
        await queryClient.invalidateQueries({queryKey: ['user-cars']});
        toast.success('Главное фото обновлено');
      } else {
        toast.error(res.data?.message || 'Не удалось обновить главное фото');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Ошибка обновления главного фото');
    } finally {
      setSettingMainSource(null);
    }
  };

  const handleSaveFocal = async ({ focalX, focalY }) => {
    if (!focalEditingTarget || savingFocal) return;

    if (!carId) return;
    const targetImg = focalEditingTarget.image;
    setSavingFocal(true);
    try {
      const res = await UploadService.setCarImageFocal(carId, {
        imageId: targetImg.id,
        source: targetImg.source,
        focalX,
        focalY,
      });
      if (res.status === 200) {
        setExistingImages((prev) =>
          prev.map((item) =>
            item.source === targetImg.source
              ? { ...item, focalX, focalY }
              : item
          )
        );
        await queryClient.refetchQueries({queryKey: ['user']});
        await queryClient.invalidateQueries({queryKey: ['user-cars']});
        await queryClient.invalidateQueries({queryKey: ['other-cars']});
        toast.success('Кадр фото обновлён');
        setFocalEditingTarget(null);
      } else {
        toast.error(res.data?.message || 'Не удалось обновить кадр');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Ошибка обновления кадра');
    } finally {
      setSavingFocal(false);
    }
  };

  useEffect(() => {
    if (selectedBrand && brands && models) {
      const selectedBrandModels = models[selectedBrand?.toUpperCase()];
      if (!selectedBrandModels) return;

      if (selectedModel) {
        const findBrandModel = selectedBrandModels.find((model) => model.value === selectedModel);
        if (findBrandModel === undefined) {
          form.setFieldsValue({model: undefined});
        }
      }
    }
  }, [form, brands, models, selectedBrand, selectedModel]);

  const submitForm = async (values) => {
    if (carRegisterStep === 1) {
      const trimmedNumber = normalizeCarNumber(values.number);
      if (!validateCarNumber.test(trimmedNumber)) {
        return toast.error('Номер авто некорректный');
      }

      values.number = trimmedNumber;
      values.year = parseInt(values.year, 10);

      if (Number.isNaN(values.year) || values.year < 1800 || values.year > dayjs().year()) {
        return toast.error('Год некорректный');
      }

      if (values.drive2 && values.drive2.trim() !== '') {
        if (!values.drive2.includes('drive2.ru')) {
          return toast.error('Ссылка должна быть с Drive2');
        }
      }

      if (type === 'update' && carIndex && initialValues) {
        const compare = deepEqual(values, initialValues);
        if (compare) {
          return setCarRegisterStep(2);
        }

        try {
          setIsSubmittingForm(true);
          const res = await CarService.updateUserCar(carIndex, values);
          if (res.status === 200) {
            await queryClient.refetchQueries({queryKey: ['user']});
            toast.success('Данные обновлены');
            setCarRegisterStep(2);
          }
        } catch (error) {
          toast.error(error?.response?.data?.message || 'Ошибка на сервере');
        } finally {
          setIsSubmittingForm(false);
        }
      } else {
        try {
          setIsSubmittingForm(true);
          const res = await CarService.addCar(values);
          if (res.status === 200 && res.data?.carId) {
            setCarId(res.data.carId);
            setCarRegisterStep(2);
            await queryClient.refetchQueries({queryKey: ['user']});
            toast.success('Автомобиль добавлен — теперь можно загрузить фото');
          } else {
            toast.error(res.data?.message || 'Ошибка при добавлении автомобиля');
          }
        } catch (error) {
          const status = error?.response?.status || error?.status;
          const serverCarId = error?.response?.data?.carId;
          const isOwner = error?.response?.data?.isOwner;
          const serverMsg = error?.response?.data?.message;

          if (status === 409 && serverCarId && isOwner === true) {
            setCarId(serverCarId);
            toast.error(serverMsg || 'Этот автомобиль уже в вашем гараже — можно добавить фото');
            setCarRegisterStep(2);
            return;
          }

          if (status === 409 && isOwner === false && error?.response?.data?.canRequestTransfer) {
            setTransferComment('');
            setTransferConflict({
              number: values.number,
              ownerHasTelegram: Boolean(error?.response?.data?.ownerHasTelegram),
              message: serverMsg,
            });
            return;
          }

          toast.error(serverMsg || 'Ошибка сети. Попробуйте позже');
        } finally {
          setIsSubmittingForm(false);
        }
      }
      return;
    }

    if (carRegisterStep === 2) {
      if (existingImages.length === 0) {
        setShowSkipConfirm(true);
        return;
      }
      closeFormModal();
    }
  };

  const handleNumberChange = (e) => {
    const value = normalizeCarNumber(e.target.value).slice(0, 9);
    form.setFieldsValue({ number: value });
  };

  const handleSubmitTransferRequest = async () => {
    if (!transferConflict?.number) return;
    const trimmed = transferComment.trim();
    if (trimmed.length < 15) {
      toast.error('Опишите ситуацию подробнее (минимум 15 символов)');
      return;
    }
    setSubmittingTransfer(true);
    try {
      const res = await CarService.requestCarTransfer({
        number: transferConflict.number,
        comment: trimmed,
      });
      toast.success(res?.data?.message || 'Заявка на перенос отправлена администратору');
      setTransferConflict(null);
      setTransferComment('');
      closeFormModal();
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Не удалось отправить заявку');
    } finally {
      setSubmittingTransfer(false);
    }
  };

  const isBusy = isSubmittingForm || uploadingImages;

  return (
    <div className="car-form">
      <div className="car-form__header">
        <span className="car-form__step">Шаг {carRegisterStep} из 2</span>
        <h3 className="car-form__title">
          {carRegisterStep === 1
            ? (type === 'update' ? 'Редактировать авто' : 'Добавить авто')
            : 'Фотографии авто'}
        </h3>
      </div>

      <Form
        form={form}
        className="car-form__form"
        layout="vertical"
        variant="filled"
        disabled={isBusy}
        onFinish={submitForm}
        initialValues={initialValues}
        requiredMark={false}
      >
        <div className="car-form__form--fields" data-lenis-prevent>
          {carRegisterStep === 1 && !isLoading && (
            <>
              <Form.Item
                name="brand"
                label="Марка"
                rules={[{ required: true, message: 'Укажите бренд!' }]}
              >
                <Select
                  placeholder="Выберите марку"
                  options={brands}
                  showSearch
                  filterOption={(input, option) =>
                    String(option?.label ?? option?.value ?? '')
                      .toLowerCase()
                      .includes(input.toLowerCase())
                  }
                />
              </Form.Item>
              {selectedBrand && (
                <Form.Item
                  name="model"
                  label="Модель"
                  rules={[{ required: true, message: 'Укажите модель!' }]}
                >
                  <Select
                    placeholder="Выберите модель"
                    options={models[selectedBrand?.toUpperCase()]}
                    showSearch
                    filterOption={(input, option) =>
                      String(option?.label ?? option?.value ?? '')
                        .toLowerCase()
                        .includes(input.toLowerCase())
                    }
                  />
                </Form.Item>
              )}
              <div className="car-form__row-2">
                <Form.Item
                  name="number"
                  label="Гос. номер"
                  rules={[{ required: true, message: 'Укажите номер!' }]}
                >
                  <Input
                    placeholder="А123ВС21"
                    onChange={handleNumberChange}
                    maxLength={14}
                  />
                </Form.Item>
                <Form.Item
                  name="year"
                  label="Год выпуска"
                  rules={[{ required: true, message: 'Укажите год!' }]}
                >
                  <Input type="tel" placeholder="2018" maxLength={4} />
                </Form.Item>
              </div>
              <Form.Item name="drive2" label="Ссылка на DRIVE2">
                <Input placeholder="https://www.drive2.ru/..." />
              </Form.Item>
              <Form.Item name="note" label="Примечание">
                <TextArea placeholder="Пара слов про авто или доработки" autoSize={{minRows: 2, maxRows: 5}} />
              </Form.Item>
            </>
          )}

          {carRegisterStep === 2 && carId && (
            <>
              <div className="car-form__form--images">
                <p className="car-form__hint">
                  До 6 фото (JPG, PNG, WebP, HEIC). Каждое фото можно скадрировать кнопкой прицела.
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploadingImages || existingImages.length >= 6}
                  onChange={handleFilesPicked}
                  style={{ display: 'none' }}
                />
                {existingImages.length < 6 && (
                  <button
                    className={`car-form__upload-trigger${existingImages.length === 0 ? ' is-primary' : ''}`}
                    type="button"
                    disabled={uploadingImages}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <PlusOutlined />
                    <span>
                      {uploadingImages
                        ? (uploadProgressText || 'Загрузка фото...')
                        : existingImages.length === 0
                          ? 'Выбрать фото (0/6)'
                          : `Добавить фото (${existingImages.length}/6)`}
                    </span>
                  </button>
                )}
              </div>

              {existingImages.length > 0 && (
                <div className="car-form__available-list">
                  <p>Загруженные фото ({existingImages.length})</p>
                  <div className="car-form__existing-grid">
                    {existingImages.map((image, idx) => {
                      const hasExplicitMain = existingImages.some((i) => i.isMain);
                      const isMain = hasExplicitMain ? Boolean(image.isMain) : idx === 0;
                      return (
                        <div
                          key={image.id || image.source}
                          className={`car-form__existing-item${isMain ? ' is-main' : ''}`}
                        >
                          <Image
                            src={`${PUBLIC_SERVER_API}/image/${image.source}`}
                            style={{ objectPosition: getImageObjectPosition(image) }}
                            alt="Фото авто"
                          />
                          {isMain ? (
                            <span className="car-form__main-badge">
                              <StarFilled /> Главное
                            </span>
                          ) : (
                            <button
                              type="button"
                              className="car-form__main-btn"
                              onClick={() => handleSetMainImage(image)}
                              disabled={settingMainSource === image.source}
                              title="Сделать главным фото"
                              aria-label="Сделать главным фото"
                            >
                              <StarOutlined />
                            </button>
                          )}
                          <button
                            type="button"
                            className="car-form__focal-btn"
                            onClick={() =>
                              setFocalEditingTarget({
                                kind: 'existing',
                                image,
                                url: `${PUBLIC_SERVER_API}/image/${image.source}`,
                                focalX: image.focalX ?? 50,
                                focalY: image.focalY ?? 50,
                              })
                            }
                            title="Настроить кадр фото"
                            aria-label="Настроить кадр фото"
                          >
                            <AimOutlined />
                          </button>
                          <button
                            type="button"
                            className="car-form__existing-del"
                            onClick={() => deleteImage(image.source)}
                            disabled={deletingImageSource === image.source}
                            aria-label="Удалить фото"
                          >
                            <DeleteOutlined />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="car-form__form--footer">
          {carRegisterStep !== 1 && (
            <Button
              className="btn default m"
              type="default"
              disabled={isBusy}
              onClick={() => setCarRegisterStep(1)}
            >
              Назад
            </Button>
          )}
          {carRegisterStep === 2 && existingImages.length === 0 ? (
            <Button
              className="btn primary m"
              type="primary"
              htmlType="button"
              loading={isBusy}
              disabled={isBusy}
              onClick={() => fileInputRef.current?.click()}
            >
              {uploadingImages ? (uploadProgressText || 'Загрузка...') : 'Выбрать фото'}
            </Button>
          ) : (
            <Button
              className="btn primary m"
              type="primary"
              htmlType="submit"
              loading={isBusy}
              disabled={isBusy}
            >
              {carRegisterStep === 1 && 'Далее'}
              {carRegisterStep === 2 &&
                (uploadingImages ? (uploadProgressText || 'Загрузка...') : 'Готово')}
            </Button>
          )}
        </div>
      </Form>
      <Modal
        open={showSkipConfirm}
        onCancel={() => setShowSkipConfirm(false)}
        title="Автомобиль без фотографий"
        centered
        width={420}
        footer={
          <div className="car-form__skip-footer">
            <Button
              className="btn default m"
              type="default"
              onClick={handleConfirmSkipPhoto}
            >
              Закрыть без фото
            </Button>
            <Button
              className="btn primary m"
              type="primary"
              onClick={() => {
                setShowSkipConfirm(false);
                setTimeout(() => fileInputRef.current?.click(), 80);
              }}
            >
              Добавить фото
            </Button>
          </div>
        }
      >
        <p className="car-form__skip-text">
          Без фото ваш автомобиль не будет виден в клубном гараже. Вы всегда сможете добавить фотографии позже в личном кабинете.
        </p>
      </Modal>
      <Modal
        open={Boolean(transferConflict)}
        onCancel={() => {
          if (submittingTransfer) return;
          setTransferConflict(null);
        }}
        title="Автомобиль уже зарегистрирован"
        centered
        width={480}
        footer={
          <div className="car-form__skip-footer">
            <Button
              className="btn default m"
              type="default"
              disabled={submittingTransfer}
              onClick={() => setTransferConflict(null)}
            >
              Отмена
            </Button>
            <Button
              className="btn primary m"
              type="primary"
              loading={submittingTransfer}
              disabled={submittingTransfer || transferComment.trim().length < 15}
              onClick={handleSubmitTransferRequest}
            >
              Отправить заявку
            </Button>
          </div>
        }
      >
        <div className="car-form__transfer-body">
          <div className="car-form__transfer-callout">
            {transferConflict?.ownerHasTelegram ? (
              <>
                Автомобиль <strong>{transferConflict?.number}</strong> уже привязан к аккаунту с входом через <strong>Telegram</strong>. Возможно, это ваш прошлый профиль — вы можете выйти и войти через Telegram, либо отправить заявку на перенос.
              </>
            ) : (
              <>
                Автомобиль <strong>{transferConflict?.number}</strong> уже зарегистрирован в другом профиле. Если это ваша машина, отправьте заявку администратору на перенос.
              </>
            )}
          </div>
          <label className="car-form__transfer-label" htmlFor="car-transfer-comment">
            Комментарий для администратора <span className="car-form__transfer-req">*</span>
          </label>
          <TextArea
            id="car-transfer-comment"
            rows={4}
            maxLength={1000}
            value={transferComment}
            disabled={submittingTransfer}
            onChange={(e) => setTransferComment(e.target.value)}
            placeholder="Например: это мой старый аккаунт в Telegram (@username), потерял доступ / купил этот автомобиль у участника клуба..."
          />
          <div className="car-form__transfer-hint">
            Минимум 15 символов ({transferComment.trim().length}/15).{' '}
            {transferConflict?.ownerHasTelegram
              ? 'Текущий владелец и администратор получат уведомление в Telegram.'
              : 'Заявка будет передана на проверку администратору клуба.'}
          </div>
        </div>
      </Modal>
      <CarImageFocalModal
        open={Boolean(focalEditingTarget)}
        imageUrl={focalEditingTarget?.url || ''}
        initialFocalX={focalEditingTarget?.focalX ?? 50}
        initialFocalY={focalEditingTarget?.focalY ?? 50}
        saving={savingFocal}
        onCancel={() => setFocalEditingTarget(null)}
        onSave={handleSaveFocal}
      />
    </div>
  );
};

export default CarForm;
