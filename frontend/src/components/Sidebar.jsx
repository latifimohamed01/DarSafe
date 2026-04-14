import React, { useEffect, useMemo } from 'react';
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
    UserCheck
} from 'lucide-react';
import api from '../utils/api';

const Sidebar = ({ isOpen = false, onClose = () => {} }) => {
    const location = useLocation();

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

    const menuItems = useMemo(() => {
        const items = [
            {
                icon: LayoutDashboard,
                label: 'Tableau de Bord',
                path: '/dashboard'
            },
            {
                icon: MessageSquare,
                label: 'Messages',
                path: '/admin/message'
            }
        ];

        if (user.role === 'admin') {
            items.splice(1, 0, {
                icon: UserCheck,
                label: 'Approbations',
                path: '/admin/approvals'
            });
            items.splice(2, 0, {
                icon: Users,
                label: 'Utilisateurs',
                path: '/admin/admin-users'
            });
        }

        return items;
    }, [user.role]);

    return (
        <>
            {/* Mobile overlay */}
            {isOpen && (
                <button
                    type="button"
                    onClick={onClose}
                    className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden"
                    aria-label="Close sidebar overlay"
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-white/10 bg-[#0a1a2a] text-white shadow-2xl transition-transform duration-300 lg:translate-x-0 ${
                    isOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                {/* Mobile close */}
                <div className="flex items-center justify-end p-4 lg:hidden">
                    <button
                        onClick={onClose}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/10 hover:text-white"
                        aria-label="Close sidebar"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Brand */}
                <div className="px-6 pb-6 pt-2 lg:px-8 lg:pt-8">
                    <div className="flex items-center gap-3">
                        <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/15 p-3">
                            <Database className="text-indigo-400" size={24} />
                        </div>

                        <div>
                            <h1 className="text-xl font-black tracking-[0.25em] text-[#FFD700]">
                                BBL
                            </h1>
                            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400">
                                Immobilier
                            </p>
                        </div>
                    </div>
                </div>

                {/* User card */}
                <div className="px-5 pb-6 lg:px-6">
                    <div className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 text-sm font-black uppercase text-white shadow-lg">
                                {user.username?.charAt(0)?.toUpperCase() || 'U'}
                            </div>

                            <div className="min-w-0">
                                <p className="truncate text-sm font-bold text-white">
                                    {user.username || 'Utilisateur'}
                                </p>
                                <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-indigo-500/15 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-indigo-300">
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
                        Navigation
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
                                    className={`group flex items-center justify-between rounded-2xl px-4 py-3 transition-all duration-200 ${
                                        isActive
                                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/30'
                                            : 'text-slate-300 hover:bg-white/5 hover:text-white'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <Icon
                                            size={18}
                                            className={
                                                isActive
                                                    ? 'text-white'
                                                    : 'text-slate-500 transition group-hover:text-indigo-400'
                                            }
                                        />
                                        <span className="text-sm font-bold">
                                            {item.label}
                                        </span>
                                    </div>

                                    {isActive && (
                                        <ChevronRight size={14} className="text-white/60" />
                                    )}
                                </NavLink>
                            );
                        })}
                    </div>
                </nav>

                {/* Logout */}
                <div className="border-t border-white/10 bg-[#081521]/70 p-4">
                    <button
                        onClick={handleLogout}
                        className="group flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold text-slate-300 transition hover:bg-rose-500/10 hover:text-rose-400"
                    >
                        <LogOut
                            size={18}
                            className="transition-transform duration-200 group-hover:translate-x-1"
                        />
                        <span>Déconnexion</span>
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;