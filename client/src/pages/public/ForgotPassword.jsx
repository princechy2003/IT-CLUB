import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Mail, MailCheck } from 'lucide-react';
import Logo from '../../components/layout/Logo';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { useMeta } from '../../hooks/useMeta';
import { forgotPasswordSchema } from '../../utils/validators';
import authApi from '../../services/authApi';
import { apiError } from '../../services/api';

export default function ForgotPassword() {
  useMeta({
    title: 'Reset your password',
    description: 'Ask for a password reset link for your KITC account.',
  });
  const [sent, setSent] = useState('');
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(forgotPasswordSchema) });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await authApi.forgotPassword(values);
      setSent(values.email);
    } catch (error) {
      setServerError(apiError(error, 'Could not send the reset link'));
    }
  };

  return (
    <div className="container-page flex min-h-[80vh] items-center justify-center py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <div className="panel p-7">
          {sent ? (
            <>
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-500/12 text-brand-300">
                <MailCheck size={22} />
              </span>
              <h1 className="mt-4 font-display text-2xl font-bold text-white">Check your inbox</h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                If an account exists for <span className="font-medium text-slate-200">{sent}</span>, a reset link is
                on its way. The link works for one hour.
              </p>
              <p className="mt-3 text-xs leading-relaxed text-slate-500">
                No email? Check the spam folder, or ask a club organiser to reset it for you.
              </p>
              <Link
                to="/login"
                className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-brand-300 hover:text-brand-200"
              >
                <ArrowLeft size={15} /> Back to sign in
              </Link>
            </>
          ) : (
            <>
              <h1 className="font-display text-2xl font-bold text-white">Reset your password</h1>
              <p className="mt-1.5 text-sm text-slate-400">
                Enter the email on your KITC account. We will send you a link to choose a new password.
              </p>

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

                {serverError && (
                  <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                    {serverError}
                  </p>
                )}

                <Button type="submit" className="w-full" loading={isSubmitting}>
                  Send reset link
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
