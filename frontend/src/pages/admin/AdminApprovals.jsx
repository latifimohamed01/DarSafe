import React, { useEffect, useState } from 'react';
import { 
    UserCheck, 
    UserX, 
    Clock, 
    Mail, 
    Phone, 
    Calendar, 
    AlertCircle, 
    CheckCircle2, 
    RefreshCw,
    Search,
    User,
    ArrowRight
} from 'lucide-react';
import api from '../../utils/api';

export default function AdminApprovals() {
    const [pendingUsers, setPendingUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    const fetchPendingUsers = async () => {
        try {
            setLoading(true);
            setError("");
            const response = await api.get("/adminUsers/pending");
            setPendingUsers(response.data || []);
        } catch (err) {
            setError(err.response?.data?.message || "Erreur lors du chargement des demandes d'approbation");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPendingUsers();
    }, []);

    const handleApprove = async (userId) => {
        try {
            setError("");
            await api.patch(`/adminUsers/${userId}/status`, { is_active: 1 });
            setSuccess("Utilisateur approuvé avec succès !");
            fetchPendingUsers();
            setTimeout(() => setSuccess(""), 4000);
        } catch (err) {
            setError(err.response?.data?.message || "Erreur lors de l'approbation");
        }
    };

    const handleReject = async (user) => {
        if (!window.confirm(`Êtes-vous sûr de vouloir refuser et supprimer l'inscription de "${user.username}" ?`)) return;
        
        try {
            setError("");
            await api.delete(`/adminUsers/${user.id}`);
            setSuccess("Inscription refusée et compte supprimé.");
            fetchPendingUsers();
            setTimeout(() => setSuccess(""), 4000);
        } catch (err) {
            setError(err.response?.data?.message || "Erreur lors du refus");
        }
    };

    const filteredUsers = pendingUsers.filter(user => 
        user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        `${user.first_name} ${user.last_name}`.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleDateString("fr-FR", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
            {/* Header */}
            <section className="rounded-3xl border border-white/5 bg-neo-panel p-6 shadow-2xl backdrop-blur-md">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <p className="mb-2 inline-flex items-center gap-2 rounded-2xl bg-amber-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-amber-400 border border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]">
                            <Clock size={14} />
                            Pending Grid Access
                        </p>
                        <h1 className="text-3xl font-black tracking-widest uppercase text-white text-shadow-[0_0_10px_#958CE8]">
                            Citizen <span className="text-soft-purple">Approvals</span>
                        </h1>
                        <p className="mt-2 text-slate-400 font-bold tracking-wide">
                            Manage new node registrations. Unapproved entities have strictly denied network access.
                        </p>
                    </div>

                    <button
                        onClick={fetchPendingUsers}
                        className="inline-flex items-center justify-center gap-2 rounded-3xl border border-soft-purple/30 bg-soft-purple/10 px-5 py-3 font-bold text-soft-purple transition hover:bg-soft-purple/20 shadow-[0_4px_15px_rgba(149,140,232,0.1)] uppercase tracking-widest text-[10px]"
                    >
                        <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                        Refresh Nodes
                    </button>
                </div>
            </section>

            {/* Alerts */}
            {error && (
                <div className="flex items-center gap-3 rounded-3xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-rose-400 shadow-sm">
                    <AlertCircle size={20} />
                    <p className="text-[10px] uppercase tracking-widest font-bold mt-0.5">{error}</p>
                </div>
            )}
            {success && (
                <div className="flex items-center gap-3 rounded-3xl border border-light-blue/30 bg-light-blue/10 px-4 py-3 text-light-blue shadow-[0_4px_15px_rgba(0,255,171,0.1)]">
                    <CheckCircle2 size={20} />
                    <p className="text-[10px] uppercase tracking-widest font-bold mt-0.5">{success}</p>
                </div>
            )}

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-soft-purple/60" size={20} />
                <input
                    type="text"
                    placeholder="Query entity identifier, alias, or comms address..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full rounded-3xl border border-soft-purple/20 bg-black/50 py-4 pl-12 pr-4 text-white placeholder-slate-500 outline-none transition focus:border-soft-purple focus:ring-2 focus:ring-soft-purple shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)] text-sm"
                />
            </div>

            {/* Content */}
            {loading ? (
                <div className="flex h-64 flex-col items-center justify-center rounded-3xl border border-dashed border-soft-purple/20 bg-black/20">
                    <div className="h-10 w-10 animate-spin rounded-2xl border-4 border-soft-purple border-t-transparent shadow-[0_4px_15px_#958CE8]" />
                    <p className="mt-4 font-black uppercase tracking-widest text-[#958CE8] text-[10px]">Scanning Grid Requests...</p>
                </div>
            ) : filteredUsers.length === 0 ? (
                <div className="flex h-64 flex-col items-center justify-center rounded-3xl border border-dashed border-soft-purple/20 bg-black/20 text-center px-4">
                    <div className="rounded-3xl bg-soft-purple/5 border border-soft-purple/10 p-4 mb-4 shadow-[0_4px_20px_rgba(149,140,232,0.1)]">
                        <CheckCircle2 size={40} className="text-soft-purple" />
                    </div>
                    <h3 className="text-xl font-black uppercase tracking-widest text-white text-shadow-[0_0_10px_#958CE8]">No Pending Access Requests</h3>
                    <p className="mt-2 text-slate-400 max-w-sm text-sm">
                        {searchTerm ? "No entities matched the query footprint." : "Grid perimeter established. All active user keys verified."}
                    </p>
                </div>
            ) : (
                <div className="grid gap-6 sm:grid-cols-1 lg:grid-cols-2">
                    {filteredUsers.map((user) => (
                        <div key={user.id} className="relative overflow-hidden rounded-3xl border border-white/5 bg-neo-panel p-6 shadow-lg backdrop-blur-sm transition-all hover:border-soft-purple/50 hover:shadow-[0_0_25px_rgba(149,140,232,0.1)] group">
                            <div className="absolute top-0 right-0 h-1 w-full bg-gradient-to-r from-amber-400 to-orange-500 opacity-50 group-hover:opacity-100 transition-opacity" />
                            
                            <div className="flex items-start gap-4">
                                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 text-2xl font-black text-amber-400 shadow-[inset_0_2px_10px_rgba(245,158,11,0.2)]">
                                    {(user.first_name?.[0] || user.username?.[0] || "U").toUpperCase()}
                                </div>
                                
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between mb-1">
                                        <h3 className="truncate text-xl font-black text-white uppercase tracking-wide">
                                            {user.first_name || user.last_name 
                                                ? `${user.first_name} ${user.last_name}`.trim() 
                                                : user.username}
                                        </h3>
                                        <span className="shrink-0 rounded-2xl bg-soft-purple/10 border border-soft-purple/20 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-soft-purple">
                                            @{user.username}
                                        </span>
                                    </div>
                                    
                                    <div className="mt-3 space-y-2">
                                        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                            <Mail size={14} className="text-soft-purple/60" />
                                            <span className="truncate">{user.email || "No Comm Link"}</span>
                                        </div>
                                        {user.phone_number && (
                                            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                                <Phone size={14} className="text-soft-purple/60" />
                                                <span>{user.phone_number}</span>
                                            </div>
                                        )}
                                        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                                            <Calendar size={14} />
                                            <span>Requested: {formatDate(user.created_at)}</span>
                                        </div>
                                    </div>

                                    <div className="mt-6 flex flex-wrap gap-3">
                                        <button
                                            onClick={() => handleApprove(user.id)}
                                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-3xl bg-light-blue/20 border border-light-blue/30 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-light-blue shadow-[0_4px_15px_rgba(0,255,171,0.1)] transition hover:bg-light-blue/30 hover:shadow-[0_4px_20px_rgba(0,255,171,0.3)]"
                                        >
                                            <UserCheck size={16} />
                                            Authorize
                                        </button>
                                        <button
                                            onClick={() => handleReject(user)}
                                            className="inline-flex items-center justify-center gap-2 rounded-3xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-rose-400 transition hover:bg-rose-500/20"
                                        >
                                            <UserX size={16} />
                                            Reject
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
