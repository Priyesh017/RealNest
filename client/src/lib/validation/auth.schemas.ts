import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2, 'At least 2 characters').nonempty('Name is required'),
  email: z.string().email('Invalid email').nonempty('Email is required'),
  password: z.string().min(8, 'At least 8 characters').nonempty('Password is required'),
  role: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email').nonempty('Email is required'),
  password: z.string().nonempty('Password is required'),
});
