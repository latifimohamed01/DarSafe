import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { UserPlus, Calendar, Mail, User, CheckCircle, Clock } from 'lucide-react';

const VisitorManagement = () => {
    const [visitors, setVisitors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        expected_date: ''
    });

    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchVisitors = async () => {
        try {
            const res = await api.get('/visitors');
            if (res.data.success) {
                setVisitors(res.data.data);
            }
        } catch (err) {
            console.error('Error fetching visitors:', err);
            setError('Failed to load visitors.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVisitors();
    }, []);

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');
        setIsSubmitting(true);

        try {
            const res = await api.post('/visitors', formData);
            if (res.data.success) {
                setSuccessMsg('Visitor added and QR code sent successfully!');
                setFormData({ name: '', email: '', expected_date: '' });
                fetchVisitors(); // Refresh the list
            }
        } catch (err) {
            console.error('Error adding visitor:', err);
            setError(err.response?.data?.message || 'Failed to add visitor. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="mx-auto max-w-5xl space-y-6">
            <header className="rounded-3xl border border-white/5 bg-neo-panel p-6 shadow-lg sm:p-8">
                <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-soft-purple/20 text-soft-purple shadow-inner">
                        <UserPlus size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
                            Visitor Management
                        </h1>
                        <p className="mt-1 text-sm text-slate-400">
                            Invite visitors and send them access QR codes.
                        </p>
                    </div>
                </div>
            </header>

            <div className="grid gap-6 md:grid-cols-3">
                {/* Add Visitor Form */}
                <div className="rounded-3xl border border-white/5 bg-neo-panel p-6 shadow-lg md:col-span-1 h-fit">
                    <h2 className="mb-4 text-lg font-bold text-white">Add New Visitor</h2>
                    
                    {error && (
                        <div className="mb-4 rounded-xl bg-rose-500/10 p-3 text-sm text-rose-400">
                            {error}
                        </div>
                    )}
                    {successMsg && (
                        <div className="mb-4 rounded-xl bg-emerald-500/10 p-3 text-sm text-emerald-400">
                            {successMsg}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-300">
                                Full Name
                            </label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    required
                                    className="w-full rounded-2xl border border-white/10 bg-neo-bg py-2.5 pl-10 pr-4 text-white placeholder-slate-500 focus:border-soft-purple focus:outline-none focus:ring-1 focus:ring-soft-purple"
                                    placeholder="John Doe"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-300">
                                Email Address <span className="text-slate-500">(Optional)</span>
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    className="w-full rounded-2xl border border-white/10 bg-neo-bg py-2.5 pl-10 pr-4 text-white placeholder-slate-500 focus:border-soft-purple focus:outline-none focus:ring-1 focus:ring-soft-purple"
                                    placeholder="john@example.com"
                                />
                            </div>
                            <p className="mt-1 text-[11px] text-slate-500">QR Code will be emailed here.</p>
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-300">
                                Expected Date
                            </label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                <input
                                    type="date"
                                    name="expected_date"
                                    value={formData.expected_date}
                                    onChange={handleInputChange}
                                    required
                                    className="w-full rounded-2xl border border-white/10 bg-neo-bg py-2.5 pl-10 pr-4 text-white placeholder-slate-500 focus:border-soft-purple focus:outline-none focus:ring-1 focus:ring-soft-purple"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full rounded-2xl bg-soft-purple py-3 font-bold text-black transition-all hover:bg-opacity-90 disabled:opacity-50"
                        >
                            {isSubmitting ? 'Adding...' : 'Invite Visitor'}
                        </button>
                    </form>
                </div>

                {/* Visitors List */}
                <div className="rounded-3xl border border-white/5 bg-neo-panel p-6 shadow-lg md:col-span-2">
                    <h2 className="mb-6 text-lg font-bold text-white">Your Visitors</h2>
                    
                    {loading ? (
                        <div className="flex h-32 items-center justify-center">
                            <div className="h-6 w-6 animate-spin rounded-full border-2 border-soft-purple border-t-transparent"></div>
                        </div>
                    ) : visitors.length === 0 ? (
                        <div className="flex h-32 flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/5 text-slate-400">
                            <UserPlus size={32} className="mb-2 opacity-50" />
                            <p>No visitors invited yet.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {visitors.map((visitor) => (
                                <div key={visitor.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-white/5 bg-white/5 p-4 transition-all hover:bg-white/10">
                                    <div className="flex flex-col">
                                        <span className="font-bold text-white">{visitor.name}</span>
                                        {visitor.email && (
                                            <span className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                                                <Mail size={12} /> {visitor.email}
                                            </span>
                                        )}
                                        {visitor.resident_name && (
                                            <span className="text-xs text-soft-purple flex items-center gap-1 mt-1">
                                                <User size={12} /> Invited by: {visitor.resident_name}
                                            </span>
                                        )}
                                        <span className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                                            <Calendar size={12} /> {new Date(visitor.expected_date).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                                            visitor.status === 'arrived' 
                                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                            : visitor.status === 'completed'
                                            ? 'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                        }`}>
                                            {visitor.status === 'arrived' ? <CheckCircle size={12} /> : <Clock size={12} />}
                                            {visitor.status.charAt(0).toUpperCase() + visitor.status.slice(1)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default VisitorManagement;
