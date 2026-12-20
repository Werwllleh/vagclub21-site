import {instance} from "@/api/axios";

class AdminService {

  ADMIN = '/admin';

  // Статистика дашборда: {users, cars, partners}
  async getStats() {
    return instance.get(`${this.ADMIN}/stats`);
  }

  // Журнал событий (keyset-пагинация): {events, nextCursor, hasMore}
  async getEvents({cursor, limit = 15, types} = {}) {
    return instance.get(`${this.ADMIN}/events`, {
      params: {
        limit,
        ...(cursor ? {cursor} : {}),
        ...(types ? {types} : {}),
      },
    });
  }

  // Список пользователей с ролями, авто и компаниями; поиск по chatId/имени/email/instagram
  async getUsers(search) {
    return instance.get(`${this.ADMIN}/users`, {
      params: search ? {search} : {},
    });
  }

  // Обновить данные пользователя / статус бана
  async updateUser(chatId, payload) {
    return instance.patch(`${this.ADMIN}/users/${encodeURIComponent(chatId)}`, payload);
  }

  // Обновить данные авто пользователя
  async updateUserCar(chatId, carId, payload) {
    return instance.patch(
      `${this.ADMIN}/users/${encodeURIComponent(chatId)}/cars/${encodeURIComponent(carId)}`,
      payload,
    );
  }

  // Загрузить фото авто пользователя
  async uploadUserCarImages(chatId, carId, files) {
    const formData = new FormData();
    const list = Array.isArray(files) ? files : [files];
    list.forEach((file) => formData.append('files', file));
    return instance.post(
      `${this.ADMIN}/users/${encodeURIComponent(chatId)}/cars/${encodeURIComponent(carId)}/images`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
  }

  // Удалить фото авто пользователя
  async deleteUserCarImage(chatId, carId, imageId) {
    return instance.delete(
      `${this.ADMIN}/users/${encodeURIComponent(chatId)}/cars/${encodeURIComponent(carId)}/images/${encodeURIComponent(imageId)}`,
    );
  }

  // Повернуть фото авто пользователя на 90/180/270 градусов
  async rotateCarImage(carId, imageId, angle = 90) {
    return instance.post(
      `${this.ADMIN}/cars/${encodeURIComponent(carId)}/images/${encodeURIComponent(imageId)}/rotate`,
      { angle },
    );
  }

  // Список всех автомобилей с фото и владельцем
  async getCars({search, brand, hasPhotos, page = 1, limit = 40} = {}) {
    return instance.get(`${this.ADMIN}/cars`, {
      params: {
        page,
        limit,
        ...(search ? {search} : {}),
        ...(brand ? {brand} : {}),
        ...(hasPhotos ? {hasPhotos} : {}),
      },
    });
  }

  // Счётчики просмотров статей блога
  async getBlogViews() {
    const res = await instance.get(`${this.ADMIN}/blog/views`);
    return res.data?.views || {};
  }

  // Перепривязать автомобиль к другому пользователю
  async changeCarOwner(carId, newChatId) {
    return instance.patch(`${this.ADMIN}/cars/${encodeURIComponent(carId)}/owner`, {
      newChatId,
    });
  }

  // Удалить авто пользователя
  async deleteUserCar(chatId, carId) {
    return instance.delete(`${this.ADMIN}/users/${encodeURIComponent(chatId)}/cars/${encodeURIComponent(carId)}`);
  }

  // Назначить роль пользователю (только superadmin)
  async setRole(chatId, role) {
    return instance.post(`${this.ADMIN}/roles`, {chatId, role});
  }

  // Прикрепить компанию (companyId из CMS) к пользователю по chatId
  async attachCompany(chatId, companyId) {
    return instance.post(`${this.ADMIN}/companies/attach`, {chatId, companyId});
  }

  // Открепить компанию
  async detachCompany(chatId, companyId) {
    return instance.post(`${this.ADMIN}/companies/detach`, {chatId, companyId});
  }

  // Заявки на прикрепление компаний
  async getCompanyAttachRequests(status = 'pending') {
    return instance.get(`${this.ADMIN}/company-attach-requests`, {params: {status}});
  }

  async approveCompanyAttachRequest(id) {
    return instance.post(`${this.ADMIN}/company-attach-requests/${encodeURIComponent(id)}/approve`);
  }

  async rejectCompanyAttachRequest(id, rejectReason = '') {
    return instance.post(`${this.ADMIN}/company-attach-requests/${encodeURIComponent(id)}/reject`, {
      rejectReason: rejectReason || undefined,
    });
  }

  // Заявки на перенос автомобилей
  async getCarTransferRequests(status = 'pending') {
    return instance.get(`${this.ADMIN}/car-transfer-requests`, {params: {status}});
  }

  async approveCarTransferRequest(id) {
    return instance.post(`${this.ADMIN}/car-transfer-requests/${encodeURIComponent(id)}/approve`);
  }

  async rejectCarTransferRequest(id, rejectReason = '') {
    return instance.post(`${this.ADMIN}/car-transfer-requests/${encodeURIComponent(id)}/reject`, {
      rejectReason: rejectReason || undefined,
    });
  }

  // Ручной сброс кеша сайта (Next.js On-Demand Revalidation)
  async revalidateSite() {
    return instance.post(`${this.ADMIN}/revalidate`);
  }

}

export default new AdminService();
