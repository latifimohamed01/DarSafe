import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    User,
    Lock,
    AlertCircle,
    Eye,
    EyeOff,
    CheckCircle2
} from 'lucide-react';
import api from '../utils/api';

function Register() {
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        first_name: '',
        last_name: '',
        role: 'resident'
    });

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess(false);
        setLoading(true);

        try {
            const response = await api.post('/auth/register', formData);

            if (response.data.success) {
                setSuccess(true);
            }
        } catch (err) {
            console.error('Registration error:', err);
            setError(
                err.response?.data?.message ||
                err.response?.data?.errors?.[0]?.msg ||
                'Registration failed.'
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
                        Create Account
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        Fill in your details to register.
                    </p>
                </div>

                {error && (
                    <div className="mb-6 flex items-center gap-3 rounded-2xl bg-red-50 dark:bg-red-500/10 px-4 py-3 text-red-600 dark:text-red-400">
                        <AlertCircle size={18} />
                        <span className="text-sm">{error}</span>
                    </div>
                )}

                {success ? (
                    <div className="rounded-2xl bg-green-50 dark:bg-green-500/10 px-4 py-6 text-center text-green-600 dark:text-green-400">
                        <div className="flex justify-center mb-3">
                            <CheckCircle2 size={32} />
                        </div>
                        <h2 className="text-lg font-semibold">Registration successful</h2>
                        <p className="mt-2 text-sm text-slate-500">
                            Your account has been created and is waiting for approval.
                        </p>

                        <Link
                            to="/login"
                            className="mt-5 inline-block rounded-2xl bg-soft-purple hover:bg-soft-purple/90 text-white px-5 py-3 text-sm font-medium transition-colors"
                        >
                            Go to Login
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="mb-1 block text-sm font-medium text-navy-dark dark:text-navy-gray">
                                    First Name
                                </label>
                                <input
                                    type="text"
                                    name="first_name"
                                    value={formData.first_name}
                                    onChange={handleChange}
                                    placeholder="John"
                                    className="w-full rounded-2xl bg-white dark:bg-navy-dark border border-slate-200 dark:border-white/10 py-3 px-4 text-sm outline-none focus:border-soft-purple focus:ring-2 focus:ring-soft-purple/20 transition-all dark:text-white"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-navy-dark dark:text-navy-gray">
                                    Last Name
                                </label>
                                <input
                                    type="text"
                                    name="last_name"
                                    value={formData.last_name}
                                    onChange={handleChange}
                                    placeholder="Doe"
                                    className="w-full rounded-2xl bg-white dark:bg-navy-dark border border-slate-200 dark:border-white/10 py-3 px-4 text-sm outline-none focus:border-soft-purple focus:ring-2 focus:ring-soft-purple/20 transition-all dark:text-white"
                                />
                            </div>
                        </div>

                        <input type="hidden" name="role" value="resident" />

                        <div>
                            <label className="mb-1 block text-sm font-medium text-navy-dark dark:text-navy-gray">
                                Username
                            </label>
                            <div className="relative">
                                <User
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    type="text"
                                    name="username"
                                    value={formData.username}
                                    onChange={handleChange}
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
                                <Lock
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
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
                                'Sign Up'
                            )}
                        </button>
                    </form>
                )}

                {!success && (
                    <div className="mt-8 text-center">
                        <p className="text-sm text-slate-500">
                            Already have an account?{' '}
                            <Link to="/login" className="text-soft-purple font-medium hover:underline">
                                Sign in
                            </Link>
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Register;