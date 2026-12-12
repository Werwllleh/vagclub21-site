"use client";
import React, {useEffect, useState} from 'react';
import {Button, Form, Image, Input, Select, Upload} from "antd";

const {TextArea} = Input;
import toast from "react-hot-toast";
import {useRegisterCars} from "@/hooks/useRegisterCar";
import {validateCarNumber} from "@/utils/patterns";
import dayjs from "dayjs";
import {AimOutlined, DeleteOutlined, PlusOutlined, StarFilled, StarOutlined} from "@ant-design/icons";
import CarService from "@/services/car.service";
import UploadService from "@/services/upload.service";
import {useQueryClient} from "@tanstack/react-query";
import {deepEqual, getBase64} from "@/utils/utils";
import {compressImageFile, isImageFile} from "@/utils/compressImage";
import {getImageObjectPosition} from "@/utils/imageFocal";
import CarImageFocalModal from "@/components/car-image-focal-modal";

const PUBLIC_SERVER_API = `${process.env.NEXT_PUBLIC_URL_SERVER || ''}/api`;

const CarForm = ({carIndex, initialValues, type, step = 1, images = [], onClose}) => {
  const queryClient = useQueryClient();

  const {brands, models, isLoading} = useRegisterCars();

  const [form] = Form.useForm();
  const selectedBrand = Form.useWatch('brand', form);
  const selectedModel = Form.useWatch('model', form);

  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [carId, setCarId] = useState(carIndex || null);
  const [carRegisterStep, setCarRegisterStep] = useState(step);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState('');
  const [fileList, setFileList] = useState([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState('');
  const [deletingImageSource, setDeletingImageSource] = useState(null);
  const [settingMainSource, setSettingMainSource] = useState(null);
  const [focalEditingTarget, setFocalEditingTarget] = useState(null);
  const [savingFocal, setSavingFocal] = useState(false);
  const [existingImages, setExistingImages] = useState(images || []);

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
    onClose?.();
    setFileList([]);
    setUploadProgressText('');
    form.resetFields();
  };

  const handlePreview = async (file) => {
    if (!file.url && !file.preview && file.originFileObj) {
      file.preview = await getBase64(file.originFileObj);
    }
    setPreviewImage(file.url || file.preview);
    setPreviewOpen(true);
  };

  const handleChangeUpload = ({ fileList: newFileList }) => {
    setFileList((prevList) => {
      const prevMap = new Map(prevList.map((item) => [item.uid, item]));
      const validFiles = [];
      for (const file of newFileList) {
        const raw = file.originFileObj || file;
        if (raw && !isImageFile(raw)) {
          toast.error(`Файл «${file.name || ''}» не является изображением`);
          continue;
        }
        const prev = prevMap.get(file.uid);
        const nextFile = {
          ...file,
          focalX: prev?.focalX ?? file.focalX ?? 50,
          focalY: prev?.focalY ?? file.focalY ?? 50,
          preview: prev?.preview || file.preview,
        };
        if (!nextFile.url && !nextFile.preview && nextFile.originFileObj) {
          try {
            nextFile.preview = URL.createObjectURL(nextFile.originFileObj);
          } catch {
            // ignore preview error (e.g. HEIC)
          }
        }
        validFiles.push(nextFile);
      }
      return validFiles;
    });
  };

  const beforeUpload = (file) => {
    if (!isImageFile(file)) {
      toast.error('Можно загружать только изображения');
      return Upload.LIST_IGNORE;
    }
    return false;
  };

  const handleRemoveUploadImage = (file) => {
    if (file.preview && file.preview.startsWith('blob:')) {
      URL.revokeObjectURL(file.preview);
    }
    setFileList((prev) => prev.filter((item) => item.uid !== file.uid));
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

    // Для новых ещё не загруженных фото сохраняем координаты локально в очереди
    if (focalEditingTarget.kind === 'pending') {
      setFileList((prev) =>
        prev.map((item) =>
          item.uid === focalEditingTarget.uid
            ? { ...item, focalX, focalY }
            : item
        )
      );
      toast.success('Кадр фото выбран');
      setFocalEditingTarget(null);
      return;
    }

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

  const handleSaveImages = async () => {
    if (!fileList.length) return;
    if (!carId) {
      toast.error('Не удалось определить ID автомобиля');
      return;
    }

    setUploadingImages(true);
    let uploadedCount = 0;
    const failedNames = [];

    try {
      const uploadQueue = fileList
        .map((item) => ({
          rawFile: item.originFileObj || item,
          focalX: item.focalX ?? 50,
          focalY: item.focalY ?? 50,
        }))
        .filter((entry) => Boolean(entry.rawFile));

      if (!uploadQueue.length) {
        toast.error("Файлы не выбраны");
        return;
      }

      let firstErrorMsg = '';
      let isPayloadTooLarge = false;

      for (let i = 0; i < uploadQueue.length; i += 1) {
        const { rawFile: originalFile, focalX, focalY } = uploadQueue[i];
        setUploadProgressText(`Загрузка ${i + 1} из ${uploadQueue.length}...`);

        try {
          const prepared = await compressImageFile(originalFile, { maxSide: 1920, quality: 0.88 });
          const response = await UploadService.uploadFiles("car", [prepared], carId, null, { focalX, focalY });

          if (response.status === 200) {
            uploadedCount += 1;
          } else {
            failedNames.push(originalFile.name || `Фото #${i + 1}`);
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
        }
      }

      if (uploadedCount > 0) {
        await queryClient.refetchQueries({queryKey: ['user']});
        await queryClient.invalidateQueries({queryKey: ['user-cars']});
      }

      if (failedNames.length === 0) {
        toast.success(uploadedCount === 1 ? "Фото успешно загружено!" : `Загружено фото: ${uploadedCount}`);
        closeFormModal();
      } else if (uploadedCount > 0) {
        toast.error(
          firstErrorMsg
            ? `Загружено ${uploadedCount}, ошибка для остальных: ${firstErrorMsg}`
            : `Загружено ${uploadedCount}, не удалось: ${failedNames.join(', ')}`
        );
        setFileList([]);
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

  const submitForm = async (values) => {
    if (carRegisterStep === 1) {
      const trimmedNumber = String(values.number || '').trim();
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

          toast.error(serverMsg || 'Ошибка сети. Попробуйте позже');
        } finally {
          setIsSubmittingForm(false);
        }
      }
      return;
    }

    if (carRegisterStep === 2) {
      if (!fileList.length) {
        closeFormModal();
      } else {
        await handleSaveImages();
      }
    }
  };

  const handleNumberChange = (e) => {
    const value = e.target.value.toUpperCase();
    form.setFieldsValue({ number: value });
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
                    maxLength={9}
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
                <Upload
                  accept="image/*,.heic,.heif"
                  fileList={fileList}
                  showUploadList={false}
                  beforeUpload={beforeUpload}
                  onChange={handleChangeUpload}
                  multiple={true}
                  maxCount={6}
                  disabled={uploadingImages}
                >
                  {fileList.length < 6 && (
                    <button
                      className="car-form__upload-trigger"
                      type="button"
                      disabled={uploadingImages}
                    >
                      <PlusOutlined />
                      <span>Выбрать фото ({fileList.length}/6)</span>
                    </button>
                  )}
                </Upload>

                {fileList.length > 0 && (
                  <div className="car-form__existing-grid car-form__pending-grid">
                    {fileList.map((file) => {
                      const previewUrl = file.url || file.preview;
                      return (
                        <div key={file.uid} className="car-form__existing-item">
                          {previewUrl ? (
                            <img
                              className="car-form__pending-img"
                              src={previewUrl}
                              style={{ objectPosition: getImageObjectPosition(file) }}
                              alt={file.name || 'Новое фото'}
                              onClick={() => handlePreview(file)}
                            />
                          ) : (
                            <span className="car-form__pending-fallback">{file.name || 'Фото'}</span>
                          )}
                          {previewUrl && (
                            <button
                              type="button"
                              className="car-form__focal-btn"
                              onClick={() =>
                                setFocalEditingTarget({
                                  kind: 'pending',
                                  uid: file.uid,
                                  url: previewUrl,
                                  focalX: file.focalX ?? 50,
                                  focalY: file.focalY ?? 50,
                                })
                              }
                              title="Настроить кадр фото"
                              aria-label="Настроить кадр фото"
                            >
                              <AimOutlined />
                            </button>
                          )}
                          <button
                            type="button"
                            className="car-form__existing-del"
                            onClick={() => handleRemoveUploadImage(file)}
                            disabled={uploadingImages}
                            aria-label="Убрать фото"
                          >
                            <DeleteOutlined />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
                {previewImage && (
                  <Image
                    wrapperStyle={{display: 'none'}}
                    preview={{
                      visible: previewOpen,
                      onVisibleChange: (visible) => setPreviewOpen(visible),
                      afterOpenChange: (visible) => !visible && setPreviewImage(''),
                    }}
                    src={previewImage}
                  />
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
          <Button
            className="btn primary m"
            type="primary"
            htmlType="submit"
            loading={isBusy}
            disabled={isBusy}
          >
            {carRegisterStep === 1 && 'Далее'}
            {carRegisterStep === 2 && (
              uploadingImages
                ? (uploadProgressText || 'Загрузка...')
                : (fileList.length ? `Загрузить (${fileList.length})` : 'Готово')
            )}
          </Button>
        </div>
      </Form>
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
