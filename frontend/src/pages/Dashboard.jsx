import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { 
    Users, 
    AlertCircle, 
    Calendar, 
    MessageSquare, 
    ArrowRight,
    Activity,
    ClipboardList,
    Clock,
    CheckCircle2,
    XCircle,
    UserPlus
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const Dashboard = () => {
    const { t } = useLanguage();
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        usersPending: 0,
        incidentsPending: 0,
        eventsPending: 0,
        unreadMessages: 0
    });
    const [recentActivity, setRecentActivity] = useState([]);
    const [loading, setLoading] = useState(true);

    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const isAdmin = user.role === 'admin';

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                const res = await api.get('/dashboard/stats');
                if (res.data.success) {
                    setStats(res.data.stats);
                    setRecentActivity(res.data.recentActivity);
                }
            } catch (err) {
                console.error("Dashboard fetch error:", err);
            } finally {
                setLoading(false);
            }
        };

        if (user.id) {
            fetchDashboardData();
        }
    }, [user.id]);

    const getStatusTheme = (status) => {
        switch (status) {
            case 'Approved':
            case 'Resolved':
            case 'Closed':
                return { bg: 'bg-emerald-900/40', text: 'text-emerald-400', border: 'border-emerald-500/50', icon: <CheckCircle2 size={14} className="text-emerald-400" /> };
            case 'Refused':
                return { bg: 'bg-rose-900/40', text: 'text-rose-400', border: 'border-rose-500/50', icon: <XCircle size={14} className="text-rose-400" /> };
            case 'In Progress':
                return { bg: 'bg-sky-900/40', text: 'text-sky-400', border: 'border-sky-500/50', icon: <Activity size={14} className="text-sky-400" /> };
            default:
                return { bg: 'bg-amber-900/40', text: 'text-amber-400', border: 'border-amber-500/50', icon: <Clock size={14} className="text-amber-400" /> };
        }
    };

    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        const today = new Date();
        const diffMs = today - date;
        const diffMins = Math.floor(diffMs / 60000);
        
        if (diffMins < 60) return `Il y a ${diffMins} min`;
        if (diffMins < 1440) return `Il y a ${Math.floor(diffMins / 60)}h`;
        return date.toLocaleDateString('fr-FR');
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[500px]">
                <div className="flex flex-col items-center gap-4">
                    <div className="animate-spin rounded-2xl h-12 w-12 border-b-2 border-soft-purple"></div>
                    <p className="text-soft-purple uppercase tracking-widest text-xs font-bold">{t('common.loading')}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
            {/* Header section with gradient and greeting */}
            <div className="relative overflow-hidden rounded-[2.5rem] bg-neo-panel border border-white/5 px-8 py-12 md:p-14 shadow-2xl backdrop-blur-md">
                <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-soft-purple via-blue-900 to-transparent"></div>
                
                <div className="relative z-10">
                    <h1 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-widest uppercase">
                        {t('dashboard.title')} <br/><span className="text-soft-purple text-shadow-[0_4px_15px_#958CE8]">{user.username || 'Citizen'}</span>
                    </h1>
                    <p className="text-light-blue text-lg md:text-xl font-medium max-w-2xl">
                        {t('dashboard.subtitle')}
                    </p>
                </div>
            </div>

            {/* Metrics grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* Pending Approvals Card (Admin Only) */}
                {isAdmin && (
                    <div className="group relative overflow-hidden rounded-3xl bg-neo-panel p-6 border border-white/10 hover:border-soft-purple/50 backdrop-blur-md transition-all duration-300">
                        <div className="absolute -right-4 -top-4 h-24 w-24 rounded-2xl bg-rose-500/10 transition-transform duration-500 group-hover:scale-150"></div>
                        <div className="relative flex items-center justify-between">
                            <div>
                                <p className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-1">{t('nav.approvals')}</p>
                                <p className="text-3xl font-black text-white text-shadow">{stats.usersPending}</p>
                            </div>
                            <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
                                <UserPlus size={24} />
                            </div>
                        </div>
                    </div>
                )}

                {/* Unread Messages Card */}
                <div className="group relative overflow-hidden rounded-3xl bg-neo-panel p-6 border border-white/10 hover:border-soft-purple/50 backdrop-blur-md transition-all duration-300">
                    <div className="absolute -right-4 -top-4 h-24 w-24 rounded-2xl bg-blue-500/10 transition-transform duration-500 group-hover:scale-150"></div>
                    <div className="relative flex items-center justify-between">
                        <div>
                            <p className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-1">{t('dashboard.unreadMsgs')}</p>
                            <p className="text-3xl font-black text-white text-shadow">{stats.unreadMessages}</p>
                        </div>
                        <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
                            <MessageSquare size={24} />
                        </div>
                    </div>
                </div>

                {/* Incidents Card */}
                <div className="group relative overflow-hidden rounded-3xl bg-neo-panel p-6 border border-white/10 hover:border-soft-purple/50 backdrop-blur-md transition-all duration-300">
                    <div className="absolute -right-4 -top-4 h-24 w-24 rounded-2xl bg-amber-500/10 transition-transform duration-500 group-hover:scale-150"></div>
                    <div className="relative flex items-center justify-between">
                        <div>
                            <p className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-1">{t('dashboard.pendingIncidents')}</p>
                            <p className="text-3xl font-black text-white text-shadow">{stats.incidentsPending}</p>
                        </div>
                        <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                            <AlertCircle size={24} />
                        </div>
                    </div>
                </div>

                {/* Events Card */}
                <div className="group relative overflow-hidden rounded-3xl bg-neo-panel p-6 border border-white/10 hover:border-soft-purple/50 backdrop-blur-md transition-all duration-300">
                    <div className="absolute -right-4 -top-4 h-24 w-24 rounded-2xl bg-light-blue/10 transition-transform duration-500 group-hover:scale-150"></div>
                    <div className="relative flex items-center justify-between">
                        <div>
                            <p className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-1">{t('dashboard.pendingEvents')}</p>
                            <p className="text-3xl font-black text-white text-shadow">{stats.eventsPending}</p>
                        </div>
                        <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-light-blue/20 text-light-blue border border-light-blue/30">
                            <Calendar size={24} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Actions & Recent Activity Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Left Column: Quick Actions */}
                <div className="lg:col-span-1 space-y-4">
                    <h2 className="text-xl font-black text-white uppercase tracking-widest ml-2 mb-6 shadow-soft-purple text-shadow-[0_0_10px_#958CE8]">{t('dashboard.quickActions')}</h2>
                    
                    <button 
                        onClick={() => navigate('/report-incident')}
                        className="w-full group flex items-center justify-between bg-neo-panel p-5 rounded-3xl border border-white/5 shadow-sm hover:border-soft-purple transition-all backdrop-blur-md"
                    >
                        <div className="flex items-center gap-4">
                            <div className="h-10 w-10 flex items-center justify-center rounded-2xl bg-orange-500/20 text-orange-400">
                                <AlertCircle size={20} />
                            </div>
                            <span className="font-bold text-white uppercase tracking-wider text-sm">{t('dashboard.signalAnomaly')}</span>
                        </div>
                        <ArrowRight size={18} className="text-slate-500 group-hover:text-soft-purple group-hover:translate-x-1 transition-all" />
                    </button>

                    <button 
                        onClick={() => navigate('/schedule-event')}
                        className="w-full group flex items-center justify-between bg-neo-panel p-5 rounded-3xl border border-white/5 shadow-sm hover:border-light-blue transition-all backdrop-blur-md"
                    >
                        <div className="flex items-center gap-4">
                            <div className="h-10 w-10 flex items-center justify-center rounded-2xl bg-light-blue/20 text-light-blue">
                                <Calendar size={20} />
                            </div>
                            <span className="font-bold text-white uppercase tracking-wider text-sm">{t('dashboard.reqEvent')}</span>
                        </div>
                        <ArrowRight size={18} className="text-slate-500 group-hover:text-light-blue group-hover:translate-x-1 transition-all" />
                    </button>

                    <button 
                        onClick={() => navigate('/admin/message')}
                        className="w-full group flex items-center justify-between bg-neo-panel p-5 rounded-3xl border border-white/5 shadow-sm hover:border-blue-400 transition-all backdrop-blur-md"
                    >
                        <div className="flex items-center gap-4">
                            <div className="h-10 w-10 flex items-center justify-center rounded-2xl bg-blue-500/20 text-blue-400">
                                <MessageSquare size={20} />
                            </div>
                            <span className="font-bold text-white uppercase tracking-wider text-sm">{t('dashboard.newMsg')}</span>
                        </div>
                        <ArrowRight size={18} className="text-slate-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                    </button>

                    {isAdmin && (
                        <button 
                            onClick={() => navigate('/admin/approvals')}
                            className="w-full group flex items-center justify-between bg-soft-purple/10 p-5 rounded-3xl border border-soft-purple/30 shadow-[0_4px_15px_rgba(149,140,232,0.1)] hover:shadow-[0_0_25px_rgba(149,140,232,0.3)] transition-all backdrop-blur-md"
                        >
                            <div className="flex items-center gap-4 text-white">
                                <div className="h-10 w-10 flex items-center justify-center rounded-2xl bg-soft-purple/20 text-soft-purple">
                                    <Users size={20} />
                                </div>
                                <span className="font-bold uppercase tracking-wider text-sm">{t('dashboard.manageUsers')} ({stats.usersPending})</span>
                            </div>
                            <ArrowRight size={18} className="text-soft-purple/50 group-hover:text-soft-purple group-hover:translate-x-1 transition-all" />
                        </button>
                    )}
                </div>

                {/* Right Column: Recent Activity Feed */}
                <div className="lg:col-span-2">
                    <div className="bg-neo-panel rounded-3xl border border-white/5 shadow-sm p-6 h-full backdrop-blur-md">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
                            <h2 className="text-xl font-black text-white uppercase tracking-widest text-shadow-[0_0_10px_#958CE8]">{t('dashboard.recentActivity')}</h2>
                        </div>

                        {recentActivity.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <Activity className="h-12 w-12 text-slate-700 mb-3" />
                                <p className="text-slate-400 font-bold uppercase tracking-wider">{t('dashboard.noActivity')}</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {recentActivity.map((item) => {
                                    const theme = getStatusTheme(item.status);
                                    const isEvent = item.type === 'event';

                                    return (
                                        <div key={item.id} className="group flex items-center p-4 rounded-3xl hover:bg-white/5 border border-transparent hover:border-white/10 transition-colors cursor-pointer" onClick={() => navigate(isEvent ? '/events' : '/incidents')}>
                                            <div className={`h-12 w-12 shrink-0 flex items-center justify-center rounded-2xl mr-4 ${isEvent ? 'bg-light-blue/10 text-light-blue border border-light-blue/30' : 'bg-orange-500/10 text-orange-400 border border-orange-500/30'}`}>
                                                {isEvent ? <Calendar size={20} /> : <AlertCircle size={20} />}
                                            </div>
                                            
                                            <div className="flex-1 min-w-0">
                                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-0.5">
                                                    {isEvent ? 'Logistics' : 'Anomaly'} • {formatDate(item.date)}
                                                </p>
                                                <p className="text-sm font-bold text-white truncate">
                                                    {item.title}
                                                </p>
                                            </div>

                                            <div className={`ml-4 shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-2xl border text-[10px] uppercase tracking-wider font-bold ${theme.bg} ${theme.text} ${theme.border}`}>
                                                {theme.icon}
                                                <span className="hidden sm:inline">{item.status}</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Dashboard;
