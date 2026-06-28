import axiosClient from '../../lib/axiosClient';
import { CartItem } from '../../lib/types';

export interface AddToCartData {
  propertyId: string;
  startDate: string;
  endDate: string;
}

export async function getCart(): Promise<CartItem[]> {
  const response = await axiosClient.get('/api/cart');
  return response.data;
}

export async function addToCart(data: AddToCartData): Promise<CartItem> {
  const response = await axiosClient.post('/api/cart', data);
  return response.data;
}

export async function updateCartItem(id: string, startDate: string, endDate: string): Promise<CartItem> {
  const response = await axiosClient.put(`/api/cart/${id}`, null, {
    params: { startDate, endDate },
  });
  return response.data;
}

export async function removeFromCart(id: string): Promise<void> {
  await axiosClient.delete(`/api/cart/${id}`);
}

export async function clearCart(): Promise<void> {
  await axiosClient.delete('/api/cart/clear');
}
