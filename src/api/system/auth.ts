import axios from 'axios';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
}

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

// Create a custom axios instance for auth
const authClient = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 10000,
});

export function login(loginData: LoginRequest) {
  return authClient.post<LoginResponse>('/auth/login', loginData, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    transformRequest: [
      (formRequestData) => {
        const formData = new URLSearchParams();
        formData.append('username', formRequestData.username);
        formData.append('password', formRequestData.password);
        return formData;
      },
    ],
  });
}
