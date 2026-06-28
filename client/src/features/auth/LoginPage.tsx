import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import { Home, Mail, Lock, AlertCircle, Loader2, Clock } from 'lucide-react';
import { useState } from 'react';
import { loginSchema } from '../../lib/validation/auth.schemas';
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

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as { redirect?: string; pending?: string };
  const [serverError, setServerError] = useState('');

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError('');
    try {
      const loggedInUser = await login(values);
      // Use role from the API response directly — avoids stale state race condition
      const target = search.redirect ?? (loggedInUser.role === 'ADMIN' ? '/admin' : '/dashboard');
      navigate({ to: target });
    } catch (err: unknown) {
      const axErr = err as { response?: { data?: { message?: string } } };
      setServerError(axErr?.response?.data?.message ?? 'Invalid email or password.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[var(--color-navy)] to-[#1B3FA0] flex items-center justify-center p-8">
      <div className="bg-white rounded-[1.25rem] w-full max-w-[420px] shadow-[0_24px_64px_rgba(0,0,0,0.3)] overflow-hidden animate-fadeIn">
        {/* Header */}
        <div className="bg-gradient-to-br from-[var(--color-navy)] to-[#1B3FA0] p-8 text-center text-white">
          <div className="inline-flex bg-[var(--color-gold)] rounded-xl p-3 mb-4">
            <Home size={28} className="text-[var(--color-navy)]" strokeWidth={2.5} />
          </div>
          <h1 className="font-heading text-2xl font-bold mb-1">Welcome Back</h1>
          <p className="text-white/70 text-sm">Sign in to your RealNest account</p>
        </div>

        {/* Form Body */}
        <div className="p-8">
          {(serverError || search.pending === 'true') && (
            (serverError.includes('pending admin approval') || search.pending === 'true') ? (
              <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-4 mb-5 flex items-start gap-3 text-sm shadow-sm">
                <Clock size={20} className="text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-amber-950 mb-1">Account Pending Approval</h4>
                  <p className="text-amber-800 leading-relaxed text-xs">
                    {serverError || 'Your seller account is currently pending admin approval. You cannot access the seller dashboard until approved.'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-3 mb-5 flex items-center gap-2 text-sm">
                <AlertCircle size={16} />
                {serverError}
              </div>
            )
          )}

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control as any}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-bold text-slate-700">Email Address</FormLabel>
                    <div className="relative">
                      <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      <FormControl>
                        <Input placeholder="you@example.com" className="pl-9 h-11" {...field} />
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
                        <Input type="password" placeholder="Enter your password" className="pl-9 h-11" {...field} />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <button
                type="submit"
                disabled={form.formState.isSubmitting}
                className="w-full py-3.5 px-6 rounded-xl font-bold text-base bg-[var(--color-navy)] hover:bg-[#1B3FA0] text-white shadow-lg shadow-slate-900/20 transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 cursor-pointer"
              >
                {form.formState.isSubmitting && <Loader2 className="h-5 w-5 animate-spin" />}
                Sign In
              </button>
            </form>
          </Form>

          <p className="text-center mt-6 text-sm text-slate-500">
            Don't have an account?{' '}
            <Link to="/register" search={{ redirect: search.redirect }} className="text-[#1B3FA0] font-bold hover:underline">
              Create one free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
