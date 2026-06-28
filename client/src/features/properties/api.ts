import axiosClient from '../../lib/axiosClient';
import { Property, PropertyRequest, PropertySummary, PageResponse, SearchParams } from '../../lib/types';

export async function getProperties(params: SearchParams = {}): Promise<PageResponse<PropertySummary>> {
  const response = await axiosClient.get<PageResponse<PropertySummary>>('/api/properties', { params });
  return response.data;
}

export async function getPropertyById(id: string): Promise<Property> {
  const response = await axiosClient.get<Property>(`/api/properties/${id}`);
  return response.data;
}

export async function createProperty(data: PropertyRequest): Promise<Property> {
  const response = await axiosClient.post<Property>('/api/properties', data);
  return response.data;
}

export async function updateProperty(id: string, data: PropertyRequest): Promise<Property> {
  const response = await axiosClient.put<Property>(`/api/properties/${id}`, data);
  return response.data;
}

export async function deleteProperty(id: string): Promise<void> {
  await axiosClient.delete(`/api/properties/${id}`);
}

export async function getMyProperties(page = 0): Promise<PageResponse<PropertySummary>> {
  const response = await axiosClient.get<PageResponse<PropertySummary>>('/api/me/properties', {
    params: { page, size: 12 },
  });
  return response.data;
}

export async function uploadImage(
  propertyId: string,
  file: File
): Promise<{ imageId: string; url: string }> {
  const formData = new FormData();
  formData.append('file', file);
  const response = await axiosClient.post<{ imageId: string; url: string }>(
    `/api/properties/${propertyId}/images`,
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  );
  return response.data;
}

export async function deleteImage(propertyId: string, imageId: string): Promise<void> {
  await axiosClient.delete(`/api/properties/${propertyId}/images/${imageId}`);
}
