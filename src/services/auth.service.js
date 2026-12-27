import {axiosClassic, instance} from "@/api/axios";
import AuthTokenService from "@/services/auth-token.service";


class AuthService {

  async login(data) {
    const response = await axiosClassic.post('/auth/login', { data });

    // Бэкенд ставит httpOnly-куки токенов; на клиенте помечаем наличие сессии
    if (response.status === 200) {
      AuthTokenService.setSession();
    }

    return response;
  }

  async loginCredentials({ email, password }) {
    const response = await axiosClassic.post('/auth/login-credentials', { email, password });

    if (response.status === 200) {
      AuthTokenService.setSession();
    }

    return response;
  }

  async getRegisterChallenge() {
    const response = await axiosClassic.get('/auth/register-challenge');
    return response.data;
  }

  async registerCredentials({ name, email, password, website, challengeToken, challengeSolution }) {
    const response = await axiosClassic.post('/auth/register-credentials', {
      name,
      email,
      password,
      website,
      challengeToken,
      challengeSolution,
    });

    if (response.status === 200) {
      AuthTokenService.setSession();
    }

    return response;
  }

  async setCredentials({ email, password, currentPassword }) {
    return await instance.post('/auth/set-credentials', { email, password, currentPassword });
  }

  async linkTelegram(data) {
    const response = await instance.post('/auth/link-telegram', { data });
    if (response.status === 200) {
      AuthTokenService.setSession();
    }
    return response;
  }

  async forgotPassword({ email }) {
    return await axiosClassic.post('/auth/forgot-password', { email });
  }

  async resetPassword({ token, password }) {
    return await axiosClassic.post('/auth/reset-password', { token, password });
  }

  async getNewTokens() {

    return await axiosClassic.post(
      '/auth/refresh-token',
    )

  }

  async logout() {
    try {
      return await axiosClassic.post('/auth/logout');
    } finally {
      AuthTokenService.clearSession();
    }
  }
}

export default new AuthService();
