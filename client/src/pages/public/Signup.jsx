import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Building2, Lock, Mail, Phone, User } from 'lucide-react';
import Logo from '../../components/layout/Logo';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import useAuth from '../../hooks/useAuth';
import { signupSchema } from '../../utils/validators';
import { apiError, fieldErrors } from '../../services/api';

export default function Signup() {
  const { register: createAccount } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(signupSchema) });

  const onSubmit = async ({ confirmPassword, ...values }) => {
    setServerError('');
    try {
      await createAccount(values);
      navigate('/register', { replace: true });
    } catch (error) {
      const fields = fieldErrors(error);
      Object.entries(fields).forEach(([field, message]) => setError(field, { message }));
      if (!Object.keys(fields).length) setServerError(apiError(error, 'Could not create your account'));
    }
  };

  return (
    <div className="container-page grid min-h-[80vh] items-center gap-12 py-12 lg:grid-cols-[1fr_0.95fr]">
      <div className="hidden lg:block">
        <span className="eyebrow">Join KITC</span>
        <h1 className="mt-5 font-display text-4xl font-bold leading-tight text-white">
          One account. Every
          <span className="text-gradient"> KITC opportunity.</span>
        </h1>
        <ul className="mt-7 space-y-4 text-sm text-slate-400">
          {[
            'Register a team for the flagship hackathon',
            'Submit and update your project before the deadline',
            'Get first access to workshops and bootcamps',
            'Track your scores on the public leaderboard',
          ].map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-lime-400" />
              {item}
            </li>
          ))}
        </ul>
        <div className="mt-9 rounded-2xl border border-white/[0.07] bg-ink-800/60 p-5">
          <p className="text-sm text-slate-300">
            “I joined KITC in my first semester knowing nothing. Eight months later I shipped my first app at
            Hackfest.”
          </p>
          <p className="mt-2 text-xs text-slate-500">— A KITC member, class of 2026</p>
        </div>
      </div>

      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex justify-center lg:justify-start">
          <Logo />
        </div>
        <div className="panel p-7">
          <h1 className="font-display text-2xl font-bold text-white">Create your account</h1>
          <p className="mt-1.5 text-sm text-slate-400">Free for all students aged 15–22.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <Input label="Full name" placeholder="Aayush Tamang" icon={User} {...register('name')} error={errors.name?.message} />
            <Input label="Email" type="email" placeholder="you@example.com" icon={Mail} {...register('email')} error={errors.email?.message} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Phone (optional)" placeholder="98XXXXXXXX" icon={Phone} {...register('phone')} error={errors.phone?.message} />
              <Input label="College (optional)" placeholder="Kasturi College" icon={Building2} {...register('college')} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Password"
                type="password"
                autoComplete="new-password"
                placeholder="8+ characters"
                icon={Lock}
                {...register('password')}
                error={errors.password?.message}
              />
              <Input
                label="Confirm password"
                type="password"
                autoComplete="new-password"
                placeholder="Repeat password"
                icon={Lock}
                {...register('confirmPassword')}
                error={errors.confirmPassword?.message}
              />
            </div>

            {serverError && (
              <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{serverError}</p>
            )}

            <Button type="submit" className="w-full" loading={isSubmitting}>
              Create account <ArrowRight size={16} />
            </Button>
          </form>

          <p className="mt-5 text-center text-[13px] text-slate-500">
            Already a member?{' '}
            <Link to="/login" className="font-medium text-brand-300 hover:text-brand-200">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
