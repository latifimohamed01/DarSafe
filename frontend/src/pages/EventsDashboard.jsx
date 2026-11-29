import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { Calendar, Clock, MapPin, Search, User, Filter, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';

const EventsDashboard = () => {
    const navigate = useNavigate();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    
    // Parse user safely
    let user = {};
    try {
        user = JSON.parse(localStorage.getItem('user') || '{}');
    } catch (e) {
        user = {};
    }

    const isAdmin = user.role === 'admin';

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const response = await api.get('/events');
                if (response.data.success) {
                    setEvents(response.data.events);
                }
            } catch (err) {
                console.error("Failed to fetch events", err);
            } finally {
                setLoading(false);
            }
        };

        fetchEvents();
    }, []);

    const updateStatus = async (id, status) => {
        try {
            await api.put(`/events/${id}/status`, { status });
            setEvents(prev => prev.map(e => e.id === id ? { ...e, status } : e));
        } catch (err) {
            console.error("Failed to update status", err);
            alert("Failed to update event status.");
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'Approved':
                return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-2xl text-[10px] uppercase tracking-wider font-bold bg-light-blue/10 text-light-blue border border-light-blue/30"><CheckCircle2 size={12}/> Approved</span>;
            case 'Refused':
                return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-2xl text-[10px] uppercase tracking-wider font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30"><XCircle size={12}/> Refused</span>;
            default:
                return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-2xl text-[10px] uppercase tracking-wider font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30"><AlertCircle size={12}/> Pending</span>;
        }
    };

    const filteredEvents = events.filter(e => {
        const matchesStatus = filterStatus === 'All' || e.status === filterStatus;
        const searchString = `${e.title} ${e.location} ${e.username} ${e.first_name}`.toLowerCase();
        const matchesSearch = searchString.includes(searchTerm.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    return (
        <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-white uppercase tracking-widest text-shadow-[0_0_10px_#958CE8]">Logistics <span className="text-soft-purple">Network</span></h1>
                    <p className="text-sm text-soft-purple mt-1">Manage and audit transit schedules.</p>
                </div>

                {!isAdmin && (
                    <button 
                        onClick={() => navigate('/schedule-event')}
                        className="inline-flex items-center px-5 py-2.5 bg-soft-purple/10 hover:bg-soft-purple/20 text-soft-purple border border-soft-purple/30 text-sm font-bold uppercase tracking-widest rounded-2xl shadow-[0_4px_15px_rgba(149,140,232,0.1)] transition-colors"
                    >
                        + Schedule Transit
                    </button>
                )}
            </div>

            <div className="bg-neo-panel backdrop-blur-md rounded-3xl shadow-sm border border-white/5 overflow-hidden">
                <div className="p-5 border-b border-white/5 bg-black/20 flex flex-col sm:flex-row gap-4 items-center justify-between">
                    <div className="relative w-full sm:w-96">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-soft-purple/60" size={18} />
                        <input
                            type="text"
                            placeholder="Query network nodes..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-11 pr-4 py-2.5 rounded-2xl border border-soft-purple/20 bg-black/50 text-white placeholder-slate-500 focus:ring-2 focus:ring-soft-purple focus:border-soft-purple outline-none text-sm transition-all shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]"
                        />
                    </div>
                    
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        <Filter className="text-soft-purple/60" size={18} />
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="flex-1 sm:w-auto pl-3 pr-8 py-2.5 rounded-2xl border border-soft-purple/20 outline-none focus:ring-2 focus:ring-soft-purple bg-black/50 text-white text-sm font-semibold shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]"
                        >
                            <option value="All">All Statuses</option>
                            <option value="Pending">Pending</option>
                            <option value="Approved">Approved</option>
                            <option value="Refused">Refused</option>
                        </select>
                    </div>
                </div>

                <div className="divide-y divide-white/5">
                    {loading ? (
                        <div className="p-12 text-center text-slate-400 font-medium tracking-widest uppercase">Initializing Interface...</div>
                    ) : filteredEvents.length === 0 ? (
                        <div className="p-16 text-center">
                            <div className="w-16 h-16 bg-soft-purple/5 border border-soft-purple/20 text-soft-purple rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-[0_4px_15px_rgba(149,140,232,0.1)]">
                                <Calendar size={28} />
                            </div>
                            <h3 className="text-lg font-black text-white mb-1 uppercase tracking-widest">No Active Nodes</h3>
                            <p className="text-sm text-slate-400 max-w-sm mx-auto">No logistics data matches your query footprint.</p>
                        </div>
                    ) : (
                        filteredEvents.map(event => (
                            <div key={event.id} className="p-5 hover:bg-white/5 transition-colors flex flex-col xl:flex-row gap-6 xl:items-center justify-between">
                                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 xl:gap-8 min-w-0">
                                    <div className="flex flex-col justify-center">
                                        <div className="flex items-center gap-2 mb-1">
                                            {getStatusBadge(event.status)}
                                        </div>
                                        <h4 className="text-sm font-black text-white truncate" title={event.title}>{event.title}</h4>
                                        <p className="text-xs text-slate-400 truncate mt-0.5">{event.description || 'No network description provided.'}</p>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-2xl bg-orange-500/10 border border-orange-500/30 text-orange-400 flex items-center justify-center shrink-0">
                                            <Calendar size={18} />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-[10px] font-bold tracking-widest text-slate-500 uppercase">Vector Date</p>
                                            <p className="text-sm font-semibold text-white truncate">{new Date(event.event_date).toLocaleDateString('fr-FR')}</p>
                                            <div className="flex items-center gap-1 mt-0.5 text-[10px] font-semibold text-slate-400 tracking-wider">
                                                <Clock size={12} />
                                                <span>{event.start_time} - {event.end_time}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-2xl bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0">
                                            <MapPin size={18} />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-[10px] font-bold tracking-widest text-slate-500 uppercase">Sector Location</p>
                                            <p className="text-sm font-semibold text-white truncate mt-0.5">{event.location}</p>
                                        </div>
                                    </div>

                                    {isAdmin && (
                                        <div className="flex items-center gap-3 border-t md:border-t-0 md:pl-4 pt-4 md:pt-0 mt-2 md:mt-0 border-white/5">
                                            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-soft-purple to-blue-500 border border-soft-purple flex items-center justify-center text-white font-black shrink-0 shadow-[0_0_10px_rgba(149,140,232,0.4)]">
                                                {(event.first_name?.[0] || event.username?.[0] || 'U').toUpperCase()}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[10px] font-bold tracking-widest text-slate-500 uppercase">Citizen Alias</p>
                                                <p className="text-sm font-semibold text-white truncate">{event.first_name ? `${event.first_name} ${event.last_name}` : event.username}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {isAdmin && event.status === 'Pending' && (
                                    <div className="flex items-center gap-2 shrink-0 pt-4 xl:pt-0 border-t xl:border-t-0 border-white/5 mt-2 xl:mt-0">
                                        <button 
                                            onClick={() => updateStatus(event.id, 'Refused')}
                                            className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-[10px] uppercase tracking-widest font-bold rounded-2xl border border-rose-500/30 transition-colors"
                                        >
                                            Reject
                                        </button>
                                        <button 
                                            onClick={() => updateStatus(event.id, 'Approved')}
                                            className="px-4 py-2 bg-light-blue/10 hover:bg-light-blue/20 text-light-blue text-[10px] uppercase tracking-widest font-bold rounded-2xl border border-light-blue/30 transition-colors shadow-[0_0_10px_rgba(0,255,171,0.2)]"
                                        >
                                            Authorize
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default EventsDashboard;
