import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { Calendar, MapPin, AlignLeft, Clock, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';

const ScheduleEvent = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        eventDate: '',
        startTime: '',
        endTime: '',
        location: ''
    });
    const [status, setStatus] = useState({ type: '', message: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setStatus({ type: '', message: '' });

        try {
            await api.post('/events', formData);
            setStatus({ type: 'success', message: 'Event requested successfully! Waiting for admin approval.' });
            setTimeout(() => {
                navigate('/events');
            }, 2500);
        } catch (err) {
            console.error(err);
            setStatus({ type: 'error', message: err.response?.data?.message || 'Failed to request event.' });
            setIsSubmitting(false);
        }
    };

    return (
        <div className="animate-in fade-in zoom-in-95 duration-500 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
                <button 
                    onClick={() => navigate(-1)}
                    className="flex items-center text-sm text-soft-purple hover:text-white mb-6 transition-colors font-bold uppercase tracking-widest"
                >
                    <ArrowLeft className="w-4 h-4 mr-1" />
                    Back
                </button>

                <div className="bg-neo-panel backdrop-blur-md rounded-3xl shadow-2xl border border-white/5 overflow-hidden">
                    <div className="p-8 border-b border-white/5 bg-gradient-to-r from-soft-purple/10 to-transparent">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-soft-purple/20 border border-soft-purple/30 rounded-2xl text-soft-purple shadow-[0_4px_15px_rgba(149,140,232,0.2)]">
                                <Calendar size={24} />
                            </div>
                            <h1 className="text-2xl font-black text-white uppercase tracking-widest text-shadow-[0_0_10px_rgba(149,140,232,0.5)]">Schedule Transit</h1>
                        </div>
                        <p className="text-slate-400 text-sm ml-14 font-bold tracking-wide">Submit a request to authorize a new logistical event.</p>
                    </div>

                    <div className="p-8">
                        {status.message && (
                            <div className={`mb-8 p-4 rounded-2xl flex items-start ${
                                status.type === 'success' ? 'bg-light-blue/10 text-light-blue border border-light-blue/30 shadow-[0_4px_15px_rgba(0,255,171,0.2)]' : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                            }`}>
                                {status.type === 'success' ? (
                                    <CheckCircle2 className="w-5 h-5 mr-3 mt-0.5 text-light-blue flex-shrink-0" />
                                ) : (
                                    <AlertCircle className="w-5 h-5 mr-3 mt-0.5 text-rose-400 flex-shrink-0" />
                                )}
                                <span className="text-[10px] uppercase font-bold tracking-widest mt-1">{status.message}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-soft-purple mb-2">Event Designation</label>
                                <input
                                    type="text"
                                    name="title"
                                    required
                                    value={formData.title}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-2xl border border-soft-purple/20 bg-black/50 text-white placeholder-slate-500 focus:ring-2 focus:ring-soft-purple focus:border-soft-purple transition-all text-sm shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]"
                                    placeholder="Enter authorization code/title"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-soft-purple mb-2 flex items-center gap-1.5"><Calendar size={14} className="text-soft-purple/60" /> Date</label>
                                    <input
                                        type="date"
                                        name="eventDate"
                                        required
                                        value={formData.eventDate}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-2xl border border-soft-purple/20 bg-black/50 text-white focus:ring-2 focus:ring-soft-purple focus:border-soft-purple transition-all text-sm shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-soft-purple mb-2 flex items-center gap-1.5"><MapPin size={14} className="text-soft-purple/60"/> Location</label>
                                    <input
                                        type="text"
                                        name="location"
                                        required
                                        value={formData.location}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-2xl border border-soft-purple/20 bg-black/50 text-white placeholder-slate-500 focus:ring-2 focus:ring-soft-purple focus:border-soft-purple transition-all text-sm shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]"
                                        placeholder="Target Sector"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-soft-purple mb-2 flex items-center gap-1.5"><Clock size={14} className="text-soft-purple/60"/> Start Phase</label>
                                    <input
                                        type="time"
                                        name="startTime"
                                        required
                                        value={formData.startTime}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-2xl border border-soft-purple/20 bg-black/50 text-white focus:ring-2 focus:ring-soft-purple focus:border-soft-purple transition-all text-sm shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]"
                                    />
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-soft-purple mb-2 flex items-center gap-1.5"><Clock size={14} className="text-soft-purple/60"/> End Phase</label>
                                    <input
                                        type="time"
                                        name="endTime"
                                        required
                                        value={formData.endTime}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-2xl border border-soft-purple/20 bg-black/50 text-white focus:ring-2 focus:ring-soft-purple focus:border-soft-purple transition-all text-sm shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-soft-purple mb-2 flex items-center gap-1.5"><AlignLeft size={14} className="text-soft-purple/60"/> Specifications</label>
                                <textarea
                                    name="description"
                                    rows="4"
                                    value={formData.description}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-2xl border border-soft-purple/20 bg-black/50 text-white placeholder-slate-500 focus:ring-2 focus:ring-soft-purple focus:border-soft-purple transition-all text-sm resize-none shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]"
                                    placeholder="Detail operational requirements..."
                                ></textarea>
                            </div>

                            <div className="pt-4 border-t border-white/10 flex justify-end">
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full sm:w-auto px-8 py-3.5 bg-soft-purple/20 hover:bg-soft-purple/30 text-soft-purple border border-soft-purple/50 font-black tracking-widest uppercase text-xs rounded-2xl shadow-[0_4px_15px_rgba(149,140,232,0.2)] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5 text-soft-purple" />
                                            Authorizing...
                                        </>
                                    ) : (
                                        'Submit Authorization'
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Simple Loader component definition if needed at top but here using svg manually if missed import
const Loader2 = ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
);

export default ScheduleEvent;
