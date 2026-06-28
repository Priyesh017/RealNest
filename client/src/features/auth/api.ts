import axiosClient from '../../lib/axiosClient';
import { AuthResponse, User } from '../../lib/types';

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export async function register(data: RegisterData): Promise<AuthResponse> {
  const response = await axiosClient.post<AuthResponse>('/api/auth/register', data);
  return response.data;
}

export async function login(data: LoginData): Promise<AuthResponse> {
  const response = await axiosClient.post<AuthResponse>('/api/auth/login', data);
  return response.data;
}

export async function refresh(refreshToken: string): Promise<AuthResponse> {
  const response = await axiosClient.post<AuthResponse>('/api/auth/refresh', { refreshToken });
  return response.data;
}

export async function logout(): Promise<void> {
  await axiosClient.post('/api/auth/logout');
}

export async function getMe(): Promise<User> {
  const response = await axiosClient.get<User>('/api/auth/me');
  return response.data;
}
