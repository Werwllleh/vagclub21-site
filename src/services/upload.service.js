import {instance} from "@/api/axios";

class UploadService {

  upload(type, carId, partnerId) {
    return async (options) => {
      const { file, onSuccess, onError, onProgress } = options;

      if (!type) {
        console.log("Не указан тип загрузки")
        return;
      }

      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("type", type);

        if (type === 'car' && carId) {
          formData.append("carId", carId);
        }

        if (type === 'partner' && partnerId) {
          formData.append("partnerId", partnerId);
        }

        const response = await instance.post(`/upload`, formData, {
          headers: {
            "Content-Type": undefined,
          },
          withCredentials: true,
          onUploadProgress: (event) => {
            if (event.total) {
              const percent = Math.round((event.loaded / event.total) * 100);
              onProgress?.({ percent });
            }
          },
        });

        onSuccess?.(response.data);
      } catch (err) {
        console.error("Ошибка загрузки файла:", err);
        onError?.(err);
      }
    };
  }

  async uploadFiles(type, files, carId, partnerId, focal = null) {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append("files[]", file);
    });
    formData.append("type", type);
    if (carId) formData.append("carId", carId);
    if (partnerId) formData.append("partnerId", partnerId);
    if (focal && typeof focal.focalX === 'number' && typeof focal.focalY === 'number') {
      formData.append("focalX", String(focal.focalX));
      formData.append("focalY", String(focal.focalY));
    }

    return instance.post(`/upload`, formData, {
      headers: { "Content-Type": undefined },
      withCredentials: true,
    });
  }

  async deleteFile(filename, type) {
    return instance.post(`/remove`, {
      filename: filename,
      type: type
    })
  }

  async setMainCarImage(carId, { imageId, source } = {}) {
    return instance.post(`/set-main-car-image`, {
      carId,
      imageId,
      source,
    });
  }

  async setCarImageFocal(carId, { imageId, source, focalX, focalY } = {}) {
    return instance.post(`/set-car-image-focal`, {
      carId,
      imageId,
      source,
      focalX,
      focalY,
    });
  }
}

export default new UploadService();
