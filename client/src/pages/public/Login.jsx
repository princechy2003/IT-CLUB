import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import Logo from '../../components/layout/Logo';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import useAuth from '../../hooks/useAuth';
import { loginSchema } from '../../utils/validators';
import { apiError } from '../../services/api';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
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
      const fallback =
        location.state?.from ||
        (user.role === 'admin' ? '/admin' : user.role === 'judge' ? '/judge' : '/dashboard');
      navigate(fallback, { replace: true });
    } catch (error) {
      setServerError(apiError(error, 'Could not sign you in'));
    }
  };

  return (
    <div className="container-page flex min-h-[80vh] items-center justify-center py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <div className="panel p-7">
          <h1 className="font-display text-2xl font-bold text-white">Welcome back</h1>
          <p className="mt-1.5 text-sm text-slate-400">Sign in to manage your team, submissions and events.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              icon={Mail}
              {...register('email')}
              error={errors.email?.message}
            />
            <div>
              <Input
                label="Password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                icon={Lock}
                {...register('password')}
                error={errors.password?.message}
              />
              <div className="mt-2 text-right">
                <Link
                  to="/forgot-password"
                  className="text-[12px] font-medium text-slate-500 transition hover:text-brand-200"
                >
                  Forgot password?
                </Link>
              </div>
            </div>

            {serverError && (
              <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{serverError}</p>
            )}

            <Button type="submit" className="w-full" loading={isSubmitting}>
              Sign in <ArrowRight size={16} />
            </Button>
          </form>

          <div className="mt-5 space-y-2 text-center text-[13px] text-slate-500">
            <p>
              No account yet?{' '}
              <Link to="/signup" className="font-medium text-brand-300 hover:text-brand-200">
                Create one free
              </Link>
            </p>
            <p>
              Club staff?{' '}
              <Link to="/admin/login" className="text-slate-400 underline underline-offset-4 hover:text-slate-200">
                Admin login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
