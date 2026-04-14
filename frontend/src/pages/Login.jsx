import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Building2, Lock, User, Eye, EyeOff, AlertCircle, ArrowRight } from 'lucide-react';
import api from '../utils/api';

function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await api.post('/auth/login', {
                username,
                password
            });

            const { user } = response.data;

            localStorage.setItem('user', JSON.stringify(user));
            navigate('/dashboard');
        } catch (err) {
            console.error('Login error:', err);
            setError(
                err.response?.data?.message ||
                'Login failed. Please check your credentials.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen overflow-hidden bg-slate-950">
            {/* Background */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(99,102,241,0.18),_transparent_30%),radial-gradient(circle_at_bottom_left,_rgba(14,165,233,0.14),_transparent_30%)]" />
            <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-[#0a1a2a] to-slate-900" />

            {/* Decorative blobs */}
            <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" />
            <div className="absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-sky-400/10 blur-3xl" />
            <div className="absolute left-1/2 top-1/4 h-56 w-56 -translate-x-1/2 rounded-full bg-amber-300/10 blur-3xl" />

            <div className="relative z-10 flex min-h-screen items-center justify-center p-4 sm:p-6">
                <div className="grid w-full max-w-6xl overflow-hidden rounded-[32px] border border-white/10 bg-white/5 shadow-2xl backdrop-blur-xl lg:grid-cols-2">
                    {/* Left side branding */}
                    <div className="hidden lg:flex flex-col justify-between border-r border-white/10 bg-gradient-to-br from-white/10 to-white/5 p-10 xl:p-12">
                        <div>
                            <div className="inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 px-4 py-3">
                                <div className="rounded-2xl bg-amber-400/15 p-3 text-amber-300">
                                    <Building2 size={26} />
                                </div>
                                <div>
                                    <h1 className="text-2xl font-black tracking-[0.3em] text-white">
                                        BBL
                                    </h1>
                                    <p className="text-xs font-bold uppercase tracking-[0.25em] text-slate-300">
                                        Immobilier
                                    </p>
                                </div>
                            </div>

                            <div className="mt-12 max-w-md">
                                <p className="mb-3 inline-flex rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-indigo-200">
                                    Administration sécurisée
                                </p>
                                <h2 className="text-4xl font-black leading-tight text-white">
                                    Welcome back to your admin workspace.
                                </h2>
                                <p className="mt-5 text-base leading-7 text-slate-300">
                                    Manage users, conversations, and your platform from one
                                    secure dashboard with a cleaner and more modern experience.
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                                <p className="text-2xl font-black text-white">24/7</p>
                                <p className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-400">
                                    Access
                                </p>
                            </div>
                            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                                <p className="text-2xl font-black text-white">100%</p>
                                <p className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-400">
                                    Secure
                                </p>
                            </div>
                            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                                <p className="text-2xl font-black text-white">BBL</p>
                                <p className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-400">
                                    Platform
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Right side form */}
                    <div className="flex min-h-[100dvh] items-center justify-center p-5 sm:p-8 lg:min-h-0 lg:p-10 xl:p-12">
                        <div className="w-full max-w-md">
                            {/* Mobile logo */}
                            <div className="mb-8 text-center lg:hidden">
                                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl border border-white/10 bg-white/10 text-amber-300 shadow-lg backdrop-blur">
                                    <Building2 size={30} />
                                </div>
                                <h1 className="text-3xl font-black tracking-[0.25em] text-white">
                                    BBL
                                </h1>
                                <p className="mt-2 text-xs font-bold uppercase tracking-[0.3em] text-slate-400">
                                    Promotion immobilière
                                </p>
                            </div>

                            <div className="rounded-[28px] border border-white/10 bg-white/95 p-6 shadow-2xl sm:p-8">
                                <div className="mb-8">
                                    <p className="mb-2 text-xs font-black uppercase tracking-[0.2em] text-indigo-600">
                                        Connexion
                                    </p>
                                    <h2 className="text-3xl font-black tracking-tight text-slate-900">
                                        Sign in
                                    </h2>
                                    <p className="mt-2 text-sm text-slate-500">
                                        Enter your credentials to access the dashboard.
                                    </p>
                                </div>

                                {error && (
                                    <div className="mb-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700">
                                        <AlertCircle size={18} className="mt-0.5 shrink-0" />
                                        <p className="text-sm font-medium">{error}</p>
                                    </div>
                                )}

                                <form onSubmit={handleSubmit} className="space-y-5">
                                    <div>
                                        <label className="mb-2 block text-sm font-bold text-slate-700">
                                            Username
                                        </label>
                                        <div className="relative">
                                            <User
                                                size={18}
                                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                            />
                                            <input
                                                type="text"
                                                value={username}
                                                onChange={(e) => setUsername(e.target.value)}
                                                required
                                                disabled={loading}
                                                placeholder="Enter username"
                                                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm text-slate-800 outline-none transition focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-70"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-bold text-slate-700">
                                            Password
                                        </label>
                                        <div className="relative">
                                            <Lock
                                                size={18}
                                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                            />
                                            <input
                                                type={showPassword ? 'text' : 'password'}
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                required
                                                disabled={loading}
                                                placeholder="Enter password"
                                                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-12 text-sm text-slate-800 outline-none transition focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-70"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword((prev) => !prev)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                            >
                                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-slate-900/20 transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-70"
                                    >
                                        {loading ? (
                                            <>
                                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/70 border-t-transparent" />
                                                Signing in...
                                            </>
                                        ) : (
                                            <>
                                                Sign In
                                                <ArrowRight size={16} />
                                            </>
                                        )}
                                    </button>
                                </form>

                                <div className="mt-6 text-center">
                                    <p className="text-sm text-slate-600">
                                        Don't have an account?{' '}
                                        <Link to="/register" className="font-bold text-indigo-600 hover:text-indigo-700 underline-offset-2 hover:underline">
                                            Register here
                                        </Link>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;