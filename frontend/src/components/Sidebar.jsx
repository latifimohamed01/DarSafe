import React, { useState, useEffect, useMemo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    LogOut,
    ChevronRight,
    Database,
    MessageSquare,
    X,
    ShieldCheck,
    UserCheck,
    AlertCircle,
    ClipboardList,
    Calendar,
    Sun,
    Moon,
    Globe,
    MapPin,
    Bookmark,
    QrCode,
    UserPlus,
    History
} from 'lucide-react';
import api from '../utils/api';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';

const Sidebar = ({ isOpen = false, onClose = () => {} }) => {
    const location = useLocation();
    const { t, language, changeLanguage } = useLanguage();
    const { theme, toggleTheme } = useTheme();

    let user = { username: 'Utilisateur', role: 'user' };

    try {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            user = JSON.parse(storedUser);
        }
    } catch (error) {
        console.error('Invalid user in localStorage:', error);
        localStorage.removeItem('user');
    }

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }

        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);

    const handleLogout = async () => {
        try {
            await api.post('/auth/logout');
        } catch (err) {
            console.error('Logout failed:', err);
        } finally {
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
    };

    const [pendingIncidents, setPendingIncidents] = useState(0);
    const [unreadMessages, setUnreadMessages] = useState(0);
    const [pendingEvents, setPendingEvents] = useState(0);

    const isStaff = user.role === 'admin' || user.role === 'agent de securité' || user.role === 'agent de maintenance';

    useEffect(() => {
        if (!user.id) return;

        const fetchCounts = async () => {
            try {
                // Fetch Messages
                const msgRes = await api.get(`/messages/conversations/${user.id}`);
                if (msgRes.data.success && msgRes.data.conversations) {
                    const unread = msgRes.data.conversations.reduce((sum, conv) => sum + (conv.unread_count || 0), 0);
                    setUnreadMessages(unread);
                }

                // Fetch Incidents
                const incRes = await api.get('/incidents');
                if (incRes.data.success && incRes.data.incidents) {
                    const pending = incRes.data.incidents.filter(inc => inc.status === 'Pending').length;
                    setPendingIncidents(pending);
                }

                // Fetch Events (Admins get all events and can count pending)
                const eventsRes = await api.get('/events');
                if (eventsRes.data.success && eventsRes.data.events) {
                    const pendingEv = eventsRes.data.events.filter(e => e.status === 'Pending').length;
                    setPendingEvents(pendingEv);
                }
            } catch (err) {
                console.error('Failed to fetch sidebar notification counts:', err);
            }
        };

        fetchCounts();
        
        // Refresh every 30 seconds
        const intervalId = setInterval(fetchCounts, 30000);
        return () => clearInterval(intervalId);
    }, [user.id, location.pathname]);

    const menuItems = useMemo(() => {
        const items = [
            {
                icon: LayoutDashboard,
                label: t('nav.dashboard'),
                path: '/dashboard'
            },
            {
                icon: AlertCircle,
                label: t('nav.reportIncident'),
                path: '/report-incident'
            },
            {
                icon: ClipboardList,
                label: t('nav.incidents'),
                path: '/incidents',
                badge: pendingIncidents
            },
            {
                icon: Calendar,
                label: t('nav.events'),
                path: '/events',
                badge: user.role === 'admin' ? pendingEvents : 0
            },
            {
                icon: MessageSquare,
                label: t('nav.messages'),
                path: '/admin/message',
                badge: unreadMessages
            },
            {
                icon: MapPin,
                label: 'Shared Areas',
                path: '/shared-areas'
            },
            {
                icon: Bookmark,
                label: 'My Bookings',
                path: '/my-bookings'
            },
            {
                icon: QrCode,
                label: 'My QR Code',
                path: '/my-qrcode'
            },
            {
                icon: UserPlus,
                label: 'Visitors',
                path: '/visitors'
            }
        ];

        if (user.role === 'admin') {
            items.splice(1, 0, {
                icon: UserCheck,
                label: t('nav.approvals'),
                path: '/admin/approvals'
            });
            items.splice(2, 0, {
                icon: Users,
                label: t('nav.users'),
                path: '/admin/admin-users'
            });
            items.splice(3, 0, {
                icon: History,
                label: 'Visitor History',
                path: '/admin/visitor-history'
            });
        }

        return items;
    }, [user.role, pendingIncidents, unreadMessages, pendingEvents, t]);

    return (
        <>
            {/* Mobile overlay */}
            {isOpen && (
                <button
                    type="button"
                    onClick={onClose}
                    className="fixed inset-0 z-40 bg-neo-bg/80 backdrop-blur-sm lg:hidden"
                    aria-label="Close sidebar overlay"
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-white/5 bg-neo-panel/60 backdrop-blur-2xl text-white shadow-[4px_0_24px_rgba(0,0,0,0.5)] transition-transform duration-300 lg:translate-x-0 ${
                    isOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div className="absolute inset-0 -z-10 bg-gradient-to-b from-soft-purple/5 to-transparent pointer-events-none" />

                {/* Mobile close */}
                <div className="flex items-center justify-end p-4 lg:hidden">
                    <button
                        onClick={onClose}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-2xl text-slate-400 transition hover:bg-white/10 hover:text-white"
                        aria-label="Close sidebar"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Brand */}
                <div className="px-6 pb-6 pt-2 lg:px-8 lg:pt-8 w-full">
                    <div className="flex items-center gap-3">
                        <div className="rounded-3xl border border-soft-purple/30 bg-soft-purple/10 p-3 shadow-[0_4px_15px_rgba(149,140,232,0.2)] dark:shadow-[0_4px_15px_rgba(149,140,232,0.2)]">
                            <Database className="text-soft-purple" size={24} />
                        </div>

                        <div>
                            <h1 className="text-xl font-black tracking-[0.25em] text-white transition-colors duration-300">
                                DAR<span className="text-soft-purple">SAFE</span>
                            </h1>
                            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-light-blue">
                                {t('دارك في امان')}
                            </p>
                        </div>
                    </div>
                </div>

                {/* User card */}
                <div className="px-5 pb-6 lg:px-6">
                    <div className="rounded-3xl border border-white/10 bg-neo-panel p-4 backdrop-blur-md shadow-inner">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-gradient-to-br from-soft-purple to-blue-600 text-sm font-black uppercase text-white shadow-[0_4px_20px_rgba(149,140,232,0.3)]">
                                {user.username?.charAt(0)?.toUpperCase() || 'U'}
                            </div>

                            <div className="min-w-0">
                                <p className="truncate text-sm font-bold text-white">
                                    {user.username || 'Utilisateur'}
                                </p>
                                <div className="mt-1 inline-flex items-center gap-1 rounded-2xl bg-soft-purple/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-soft-purple border border-soft-purple/20">
                                    <ShieldCheck size={11} />
                                    {user.role || 'user'}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto px-4 pb-4">
                    <p className="mb-3 px-3 text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">
                        {t('sidebar.systemModules')}
                    </p>

                    <div className="space-y-1.5">
                        {menuItems.map((item) => {
                            const isActive = location.pathname === item.path;
                            const Icon = item.icon;

                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => {
                                        if (window.innerWidth < 1024) onClose();
                                    }}
                                    className={`group flex items-center justify-between rounded-3xl px-4 py-3 transition-all duration-300 border ${
                                        isActive
                                            ? 'bg-gradient-to-r from-soft-purple/20 to-transparent border-soft-purple/30 text-soft-purple shadow-[inset_4px_0_0_#958CE8]'
                                            : 'border-transparent text-slate-400 hover:bg-white/5 hover:text-white'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <Icon
                                            size={18}
                                            className={
                                                isActive
                                                    ? 'text-soft-purple'
                                                    : 'text-slate-500 transition group-hover:text-soft-purple/70'
                                            }
                                        />
                                        <span className="text-sm font-bold tracking-wide">
                                            {item.label}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        {item.badge > 0 && (
                                            <div className={`flex h-5 min-w-[20px] items-center justify-center rounded-2xl px-1.5 text-[10px] font-bold ${
                                                isActive ? 'bg-soft-purple text-black shadow-[0_0_10px_#00f2ff]' : 'bg-neo-bg border border-soft-purple/30 text-soft-purple'
                                            }`}>
                                                {item.badge}
                                            </div>
                                        )}
                                        {isActive && (
                                            <ChevronRight size={14} className="text-soft-purple/60" />
                                        )}
                                    </div>
                                </NavLink>
                            );
                        })}
                    </div>
                </nav>

                {/* Toggles & Logout */}
                <div className="border-t border-white/5 bg-black/20 p-4 space-y-4">
                    
                    {/* Theme & Language Controls */}
                    <div className="flex items-center justify-between px-2 gap-2">
                        <button
                            onClick={toggleTheme}
                            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/5 text-slate-400 hover:text-soft-purple transition"
                        >
                            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                        </button>
                        
                        <div className="relative group flex items-center bg-white/5 rounded-2xl px-3 py-2 text-xs font-bold text-slate-400 hover:text-white transition">
                            <Globe size={16} className="mr-2" />
                            <select 
                                value={language} 
                                onChange={(e) => changeLanguage(e.target.value)}
                                className="bg-transparent appearance-none outline-none cursor-pointer uppercase pr-2 text-white"
                            >
                                <option value="fr" className="bg-neo-panel text-white">FR</option>
                                <option value="en" className="bg-neo-panel text-white">EN</option>
                                <option value="ar" className="bg-neo-panel text-white">AR</option>
                            </select>
                        </div>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="group flex w-full items-center gap-3 rounded-3xl px-4 py-3 text-sm font-bold text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-400"
                    >
                        <LogOut
                            size={18}
                            className="transition-transform duration-200 group-hover:translate-x-1"
                        />
                        <span className="tracking-wide">{t('sidebar.disconnect')}</span>
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;