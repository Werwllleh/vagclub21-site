import { instance } from '@/api/axios';

const AdminCmsService = {
  list(collection, params = {}) {
    return instance.get(`/admin/cms/collections/${collection}`, { params }).then((r) => r.data);
  },

  getById(collection, id, params = {}) {
    return instance.get(`/admin/cms/collections/${collection}/${encodeURIComponent(id)}`, { params }).then((r) => r.data);
  },

  getBySlug(collection, slug) {
    return instance
      .get(`/admin/cms/collections/${collection}/${encodeURIComponent(slug)}`, {
        params: { by: 'slug', depth: 2 },
      })
      .then((r) => r.data);
  },

  create(collection, data) {
    return instance.post(`/admin/cms/collections/${collection}`, data).then((r) => r.data);
  },

  update(collection, id, data) {
    return instance.patch(`/admin/cms/collections/${collection}/${encodeURIComponent(id)}`, data).then((r) => r.data);
  },

  remove(collection, id) {
    return instance.delete(`/admin/cms/collections/${collection}/${encodeURIComponent(id)}`).then((r) => r.data);
  },

  uploadMedia(collection, file, alt) {
    const formData = new FormData();
    formData.append('file', file);
    if (alt) formData.append('alt', alt);
    return instance
      .post(`/admin/cms/collections/${collection}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },

  getGlobal(slug) {
    return instance.get(`/admin/cms/globals/${slug}`).then((r) => r.data);
  },

  updateGlobal(slug, data) {
    return instance.patch(`/admin/cms/globals/${slug}`, data).then((r) => r.data);
  },

  generateBlogDraft(payload) {
    return instance
      .post('/admin/blog/generate', payload, { timeout: 120000 })
      .then((r) => r.data);
  },

  generateRichText(payload) {
    return instance
      .post('/admin/ai/text', payload, { timeout: 120000 })
      .then((r) => r.data);
  },
};

export default AdminCmsService;
