import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, KeyRound, Lock } from 'lucide-react';
import Logo from '../../components/layout/Logo';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { useMeta } from '../../hooks/useMeta';
import { resetPasswordSchema } from '../../utils/validators';
import authApi from '../../services/authApi';
import { apiError, fieldErrors } from '../../services/api';

export default function ResetPassword() {
  useMeta({
    title: 'Choose a new password',
    description: 'Set a new password for your KITC account.',
  });
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get('token') || '';
  const [serverError, setServerError] = useState('');
  const [done, setDone] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(resetPasswordSchema) });

  const onSubmit = async ({ newPassword }) => {
    setServerError('');
    try {
      await authApi.resetPassword({ token, newPassword });
      setDone(true);
      setTimeout(() => navigate('/login', { replace: true }), 2200);
    } catch (error) {
      const fields = fieldErrors(error);
      Object.entries(fields).forEach(([field, message]) => setError(field, { message }));
      if (!Object.keys(fields).length) setServerError(apiError(error, 'Could not reset your password'));
    }
  };

  if (!token) {
    return (
      <div className="container-page flex min-h-[70vh] items-center justify-center py-12">
        <div className="panel max-w-md p-7 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-amber-400/12 text-amber-300">
            <KeyRound size={22} />
          </span>
          <h1 className="mt-4 font-display text-xl font-bold text-white">This link is incomplete</h1>
          <p className="mt-2 text-sm text-slate-400">
            The reset link has no token. Open the link from your email again, or request a new one.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Button to="/forgot-password">Request a new link</Button>
            <Button to="/login" variant="secondary">
              Back to sign in
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page flex min-h-[80vh] items-center justify-center py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <div className="panel p-7">
          {done ? (
            <>
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-500/12 text-brand-300">
                <KeyRound size={22} />
              </span>
              <h1 className="mt-4 font-display text-2xl font-bold text-white">Password updated</h1>
              <p className="mt-2 text-sm text-slate-400">
                Your password is changed. Taking you to the sign-in page…
              </p>
              <Link
                to="/login"
                className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-brand-300 hover:text-brand-200"
              >
                Sign in now <ArrowRight size={15} />
              </Link>
            </>
          ) : (
            <>
              <h1 className="font-display text-2xl font-bold text-white">Choose a new password</h1>
              <p className="mt-1.5 text-sm text-slate-400">
                Use at least 8 characters, with a letter and a number.
              </p>

              <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
                <Input
                  label="New password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="8+ characters"
                  icon={Lock}
                  {...register('newPassword')}
                  error={errors.newPassword?.message}
                />
                <Input
                  label="Confirm new password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Repeat password"
                  icon={Lock}
                  {...register('confirmPassword')}
                  error={errors.confirmPassword?.message}
                />

                {serverError && (
                  <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                    {serverError}
                  </p>
                )}

                <Button type="submit" className="w-full" loading={isSubmitting}>
                  Save new password
                </Button>
              </form>

              <p className="mt-5 text-center text-[13px] text-slate-500">
                <Link to="/login" className="font-medium text-brand-300 hover:text-brand-200">
                  Back to sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
