import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Lock, AlertCircle, Eye, EyeOff } from 'lucide-react';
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
                'Access Denied: Invalid credentials.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-neo-bg text-neo-white p-4">
            <div className="w-full max-w-md bg-neo-panel rounded-3xl shadow-md p-8 border border-navy-gray/20 dark:border-white/10 transition-all">
                
                <div className="mb-8 text-center">
                    <h1 className="text-2xl font-bold text-navy-dark dark:text-white">
                        Welcome Back
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        Please enter your details to sign in.
                    </p>
                </div>

                {error && (
                    <div className="mb-6 flex items-center gap-3 rounded-2xl bg-red-50 dark:bg-red-500/10 px-4 py-3 text-red-600 dark:text-red-400">
                        <AlertCircle size={18} />
                        <span className="text-sm">{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-navy-dark dark:text-navy-gray">
                            Username
                        </label>
                        <div className="relative">
                            <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                disabled={loading}
                                placeholder="Enter your username"
                                className="w-full rounded-2xl bg-white dark:bg-navy-dark border border-slate-200 dark:border-white/10 py-3 pl-11 pr-4 text-sm outline-none focus:border-soft-purple focus:ring-2 focus:ring-soft-purple/20 transition-all dark:text-white"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-navy-dark dark:text-navy-gray">
                            Password
                        </label>
                        <div className="relative">
                            <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                disabled={loading}
                                placeholder="••••••••"
                                className="w-full rounded-2xl bg-white dark:bg-navy-dark border border-slate-200 dark:border-white/10 py-3 pl-11 pr-12 text-sm outline-none focus:border-soft-purple focus:ring-2 focus:ring-soft-purple/20 transition-all dark:text-white"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-soft-purple transition-colors"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-2xl bg-soft-purple hover:bg-soft-purple/90 text-white py-3.5 text-sm font-medium transition-colors disabled:opacity-50 flex items-center justify-center"
                    >
                        {loading ? (
                            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        ) : (
                            'Sign In'
                        )}
                    </button>
                </form>

                <div className="mt-8 text-center">
                    <p className="text-sm text-slate-500">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-soft-purple font-medium hover:underline">
                            Sign up
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Login;