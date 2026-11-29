import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, CheckCircle, Trash2, X, AlertCircle } from 'lucide-react';
import api from '../utils/api';
import { useLanguage } from '../contexts/LanguageContext';

const MyBookings = () => {
    const { t } = useLanguage();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                // Determine user role to fetch either their bookings or all
                let userRole = 'user';
                try {
                    const u = JSON.parse(localStorage.getItem('user'));
                    if (u) userRole = u.role;
                } catch(e) {}

                // If admin, they could fetch all from GET /bookings, but let's just stick to "My Bookings"
                const res = await api.get('/bookings/my');
                setBookings(res.data);
            } catch (err) {
                console.error('Failed to fetch bookings', err);
            } finally {
                setLoading(false);
            }
        };

        fetchBookings();
    }, []);

    const formatDateTime = (isoString) => {
        const d = new Date(isoString);
        return {
            date: d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
            time: d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
        };
    };

    return (
        <div className="min-h-screen px-4 py-8 lg:px-8 bg-transparent">
            {/* Header */}
            <div className="mb-10">
                <h1 className="text-3xl lg:text-4xl font-black text-white tracking-widest drop-shadow-[0_4px_15px_rgba(149,140,232,0.3)]">
                    MY <span className="text-soft-purple">BOOKINGS</span>
                </h1>
                <p className="text-slate-400 mt-2 tracking-wide text-sm flex items-center gap-2">
                    <Calendar size={16} className="text-soft-purple"/>
                    Manage your upcoming facility reservations.
                </p>
            </div>

            {/* List */}
            {loading ? (
                <div className="flex h-64 items-center justify-center">
                    <div className="h-10 w-10 animate-spin rounded-2xl border-4 border-soft-purple/20 border-t-soft-purple"></div>
                </div>
            ) : bookings.length === 0 ? (
                <div className="rounded-3xl border border-white/5 bg-neo-panel p-12 text-center backdrop-blur-md max-w-2xl mx-auto">
                    <Calendar className="mx-auto h-16 w-16 text-slate-500 mb-4 opacity-50" />
                    <h3 className="text-xl font-bold text-white mb-2">No Bookings Found</h3>
                    <p className="text-slate-400">You haven't reserved any shared areas yet.</p>
                </div>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {bookings.map(booking => {
                        const start = formatDateTime(booking.start_time);
                        const end = formatDateTime(booking.end_time);

                        return (
                            <div key={booking.id} className="relative overflow-hidden rounded-3xl border border-white/10 bg-neo-panel p-6 backdrop-blur-md transition-all hover:-translate-y-1 hover:border-soft-purple/30 hover:shadow-[0_10px_30px_rgba(149,140,232,0.1)]">
                                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-soft-purple/20 to-transparent rounded-bl-full pointer-events-none"></div>
                                
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-soft-purple/10 text-soft-purple border border-soft-purple/20">
                                        <MapPin size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-white truncate max-w-[200px]">
                                            {booking.shared_area_name}
                                        </h3>
                                        <div className="inline-flex items-center gap-1.5 rounded-2xl bg-green-500/10 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-green-400">
                                            <CheckCircle size={10} /> Confirmed
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-3 rounded-3xl bg-white/5 p-4 border border-white/5">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Date</span>
                                        <span className="text-sm font-bold text-white">{start.date}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Duration</span>
                                        <div className="flex items-center gap-2 text-sm font-bold text-soft-purple">
                                            <Clock size={14} />
                                            {start.time} <span className="text-slate-500">to</span> {end.time}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default MyBookings;
