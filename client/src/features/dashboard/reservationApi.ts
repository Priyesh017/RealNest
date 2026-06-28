import axiosClient from '../../lib/axiosClient';
import { BookingOrder, Reservation } from '../../lib/types';
import { AddToCartData } from './cartApi';

export async function checkoutCart(): Promise<BookingOrder> {
  const response = await axiosClient.post('/api/reservations/checkout');
  return response.data;
}

export async function directReserve(data: AddToCartData): Promise<BookingOrder> {
  const response = await axiosClient.post('/api/reservations/direct', data);
  return response.data;
}

export async function getCustomerReservations(): Promise<Reservation[]> {
  const response = await axiosClient.get('/api/reservations/customer');
  return response.data;
}

export async function getSellerReservations(): Promise<Reservation[]> {
  const response = await axiosClient.get('/api/reservations/seller');
  return response.data;
}

export async function approveReservation(id: string): Promise<Reservation> {
  const response = await axiosClient.put(`/api/reservations/${id}/approve`);
  return response.data;
}

export async function rejectReservation(id: string): Promise<Reservation> {
  const response = await axiosClient.put(`/api/reservations/${id}/reject`);
  return response.data;
}
