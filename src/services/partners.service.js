import {axiosClassic, instance} from "@/api/axios";

class PartnersService {

  async fetchPartners(filter) {

    if (!filter) {
      return axiosClassic.post(`/partners`)
    } else {
      return axiosClassic.post(`/partners`, {
        label: filter.label,
        categories: filter.categories,
      })
    }

  }

  async fetchPartnerInfo(slug) {
    return axiosClassic.post(`/partner`, {
      slug: slug
    })
  }

  // занята ли компания (прикреплена ли к какому-либо пользователю)
  async fetchCompanyAttached(id) {
    return axiosClassic.get(`/company/${id}/attached`)
  }

  // капча для заявки на прикрепление компании
  async fetchAttachCaptcha() {
    return instance.get('/company/attach-captcha')
  }

  // статус собственной заявки текущего пользователя на компанию
  async fetchMyAttachRequest(id) {
    return instance.get(`/company/${id}/my-attach-request`)
  }

  // отправить заявку на прикрепление компании
  async submitAttachRequest(id, payload) {
    return instance.post(`/company/${id}/attach-request`, payload)
  }

}

export default new PartnersService();
