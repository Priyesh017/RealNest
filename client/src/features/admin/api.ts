import axiosClient from '../../lib/axiosClient';
import { User, PropertySummary, Property, PageResponse } from '../../lib/types';

export async function getUsers(page = 0): Promise<PageResponse<User>> {
  const response = await axiosClient.get<PageResponse<User>>('/api/admin/users', {
    params: { page, size: 20 },
  });
  return response.data;
}

export async function updateUser(id: string, data: Partial<User>): Promise<User> {
  const response = await axiosClient.put<User>(`/api/admin/users/${id}`, data);
  return response.data;
}

export async function deleteUser(id: string): Promise<void> {
  await axiosClient.delete(`/api/admin/users/${id}`);
}

export async function getAdminProperties(page = 0): Promise<PageResponse<PropertySummary>> {
  const response = await axiosClient.get<PageResponse<PropertySummary>>('/api/admin/properties', {
    params: { page, size: 20 },
  });
  return response.data;
}

export async function approveProperty(id: string): Promise<Property> {
  const response = await axiosClient.patch<Property>(`/api/admin/properties/${id}/approve`);
  return response.data;
}

export async function rejectProperty(id: string): Promise<Property> {
  const response = await axiosClient.patch<Property>(`/api/admin/properties/${id}/reject`);
  return response.data;
}

export async function adminDeleteProperty(id: string): Promise<void> {
  await axiosClient.delete(`/api/admin/properties/${id}`);
}
