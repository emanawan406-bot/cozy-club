import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { useAuth } from '../../store/authStore';

const shell = (children) => <div className="flex min-h-screen items-center justify-center bg-beige p-4"><div className="card w-full max-w-md p-8"><p className="font-serif text-3xl">Cozy Club</p>{children}</div></div>;

export default function Login() {
  const { login, user } = useAuth();
  const nav = useNavigate();
  const [show, setShow] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(z.object({ email: z.string().email('Enter a valid email'), password: z.string().min(1, 'Enter your password'), remember: z.boolean().optional() })) });
  if (user) return <Navigate to="/admin" replace />;
  return shell(<form className="mt-6 space-y-4" noValidate onSubmit={handleSubmit(async (v) => { try { await login(v); nav('/admin'); } catch (e) { toast.error(errMsg(e)); } })}>
    <div><label className="label" htmlFor="e">Email</label><input id="e" className="input" type="email" autoComplete="username" {...register('email')} />{errors.email && <p className="err">{errors.email.message}</p>}</div>
    <div><label className="label" htmlFor="pw">Password</label><div className="relative"><input id="pw" className="input pr-10" type={show ? 'text' : 'password'} autoComplete="current-password" {...register('password')} /><button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-2.5 text-espresso/50">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>{errors.password && <p className="err">{errors.password.message}</p>}</div>
    <div className="flex items-center justify-between text-sm"><label className="flex items-center gap-2"><input type="checkbox" {...register('remember')} /> Keep me signed in (7 days)</label><Link to="/admin/forgot-password" className="underline underline-offset-4">Forgot password?</Link></div>
    <button className="btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? 'Signing in…' : 'Sign in'}</button>
  </form>);
}

export function ForgotReset() {
  const [sp] = useSearchParams();
  const token = sp.get('token');
  const nav = useNavigate();
  const { register, handleSubmit } = useForm();
  const submit = async (v) => {
    try {
      if (token) { await api.post('/admin/reset-password', { token, password: v.password }); toast.success('Password updated'); nav('/admin/login'); }
      else { const { data } = await api.post('/admin/forgot-password', { email: v.email }); toast.success(data.data.message); }
    } catch (e) { toast.error(errMsg(e)); }
  };
  return shell(<form className="mt-6 space-y-4" onSubmit={handleSubmit(submit)}>
    <h1 className="text-xl">{token ? 'Choose a new password' : 'Reset your password'}</h1>
    {token ? <div><label className="label">New password (10+ characters)</label><input type="password" minLength={10} required className="input" {...register('password')} /></div> : <div><label className="label">Email</label><input type="email" required className="input" {...register('email')} /></div>}
    <button className="btn-primary w-full">{token ? 'Update password' : 'Send reset link'}</button><Link to="/admin/login" className="block text-center text-sm underline underline-offset-4">Back to sign in</Link></form>);
}
