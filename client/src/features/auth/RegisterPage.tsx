import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import { Home, Mail, Lock, User, AlertCircle, Loader2, Clock } from 'lucide-react';
import { useState } from 'react';
import { registerSchema } from '../../lib/validation/auth.schemas';
import { useAuth } from './AuthProvider';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../../components/ui/form';
import { z } from 'zod';

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as { redirect?: string };
  const [serverError, setServerError] = useState('');

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', role: 'CUSTOMER' },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError('');
    try {
      await register(values);
      const target = search.redirect ?? '/dashboard';
      navigate({ to: target });
    } catch (err: any) {
      if (err?.message === 'PENDING_APPROVAL' || err?.response?.data?.user?.status === 'PENDING') {
        setServerError('Registration submitted successfully! Your seller account is pending admin approval. You cannot access the dashboard until approved.');
      } else {
        const axErr = err as { response?: { data?: { message?: string } } };
        setServerError(axErr?.response?.data?.message ?? 'Registration failed. Please try again.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[var(--color-navy)] to-[#1B3FA0] flex items-center justify-center p-8">
      <div className="bg-white rounded-[1.25rem] w-full max-w-[440px] shadow-[0_24px_64px_rgba(0,0,0,0.3)] overflow-hidden animate-fadeIn">
        {/* Header */}
        <div className="bg-gradient-to-br from-[var(--color-navy)] to-[#1B3FA0] p-8 text-center text-white">
          <div className="inline-flex bg-[var(--color-gold)] rounded-xl p-3 mb-4">
            <Home size={28} className="text-[var(--color-navy)]" strokeWidth={2.5} />
          </div>
          <h1 className="font-heading text-2xl font-bold mb-1">Create Account</h1>
          <p className="text-white/70 text-sm">Join RealNest and find your perfect home</p>
        </div>

        {/* Form */}
        <div className="p-8">
          {(serverError.includes('pending admin approval') || serverError.includes('Registration submitted successfully')) ? (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center animate-fadeIn">
              <div className="w-16 h-16 bg-amber-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-amber-500/30">
                <Clock size={32} />
              </div>
              <h2 className="font-heading text-xl font-bold text-amber-950 mb-2">Registration Submitted!</h2>
              <p className="text-sm text-amber-800 leading-relaxed mb-6">
                {serverError}
              </p>
              <Link
                to="/login"
                className="w-full py-3.5 px-6 rounded-xl font-bold text-base bg-[#1B3FA0] hover:bg-blue-900 text-white shadow-md transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2"
              >
                Go to Sign In
              </Link>
            </div>
          ) : (
            <>
              {serverError && (
                <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-3 mb-5 flex items-center gap-2 text-sm">
                  <AlertCircle size={16} />
                  {serverError}
                </div>
              )}

              <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control as any}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-bold text-slate-700">Full Name</FormLabel>
                    <div className="relative">
                      <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      <FormControl>
                        <Input placeholder="Your full name" className="pl-9 h-11" {...field} />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control as any}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-bold text-slate-700">Email Address</FormLabel>
                    <div className="relative">
                      <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      <FormControl>
                        <Input type="email" placeholder="you@example.com" className="pl-9 h-11" {...field} />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control as any}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-bold text-slate-700">Password</FormLabel>
                    <div className="relative">
                      <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      <FormControl>
                        <Input type="password" placeholder="At least 8 characters" className="pl-9 h-11" {...field} />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control as any}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-bold text-slate-700">Account Type</FormLabel>
                    <FormControl>
                      <select
                        className="flex h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-rose-500 transition-all cursor-pointer"
                        {...field}
                      >
                        <option value="CUSTOMER">Customer (I want to reserve properties)</option>
                        <option value="SELLER">Seller (Requires Admin Approval)</option>
                      </select>
                    </FormControl>
                    {form.watch('role') === 'SELLER' && (
                      <p className="text-xs text-amber-700 bg-amber-50 p-2.5 rounded-lg border border-amber-200 font-medium mt-2 flex items-center gap-1.5">
                        <span>⏳</span> Seller accounts require Admin Approval before you can publish property listings.
                      </p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              <button
                type="submit"
                disabled={form.formState.isSubmitting}
                className="w-full py-3.5 px-6 rounded-xl font-bold text-base bg-[#FF385C] hover:bg-[#e0314f] text-white shadow-lg shadow-rose-500/25 transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                {form.formState.isSubmitting && <Loader2 className="h-5 w-5 animate-spin" />}
                Create Free Account
              </button>
            </form>
          </Form>

          <p className="text-center mt-6 text-sm text-slate-500">
            Already have an account?{' '}
            <Link to="/login" search={{ redirect: search.redirect }} className="text-[#1B3FA0] font-bold hover:underline">
              Sign in
            </Link>
          </p>
          </>
          )}
        </div>
      </div>
    </div>
  );
}
