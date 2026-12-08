import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ShieldCheck } from 'lucide-react';
import Logo from '../../components/layout/Logo';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import useAuth from '../../hooks/useAuth';
import { loginSchema } from '../../utils/validators';
import { apiError } from '../../services/api';

export default function AdminLogin() {
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const user = await login(values);
      if (user.role !== 'admin') {
        await logout();
        setServerError('That account does not have admin access.');
        return;
      }
      navigate('/admin', { replace: true });
    } catch (error) {
      setServerError(apiError(error, 'Could not sign you in'));
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-12">
      <div className="absolute inset-0 grid-backdrop opacity-40" aria-hidden="true" />
      <div className="relative w-full max-w-sm">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <div className="panel p-7">
          <div className="mb-6 flex flex-col items-center text-center">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-500/15 text-brand-200">
              <ShieldCheck size={20} />
            </span>
            <h1 className="mt-3 font-display text-xl font-bold text-white">Admin console</h1>
            <p className="mt-1 text-[13px] text-slate-400">KITC staff access only.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Email" type="email" placeholder="admin@kitc.local" {...register('email')} error={errors.email?.message} />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              {...register('password')}
              error={errors.password?.message}
            />
            {serverError && (
              <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{serverError}</p>
            )}
            <Button type="submit" className="w-full" loading={isSubmitting}>
              Sign in to console
            </Button>
          </form>

          <p className="mt-5 text-center text-[11px] text-slate-600">
            Judges sign in through the{' '}
            <a href="/login" className="text-slate-400 underline underline-offset-4">
              normal login
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
