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
        <div className="space-y-6">
            {/* Header */}
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-xs font-black uppercase tracking-[0.18em] text-amber-700">
                            <Clock size={14} />
                            En attente
                        </p>
                        <h1 className="text-3xl font-black tracking-tight text-slate-900">
                            Approbations Résidents
                        </h1>
                        <p className="mt-2 text-slate-500">
                            Gérez les nouvelles inscriptions. Les utilisateurs ne peuvent pas se connecter tant qu'ils n'ont pas été approuvés.
                        </p>
                    </div>

                    <button
                        onClick={fetchPendingUsers}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 font-bold text-slate-700 transition hover:border-indigo-200 hover:text-indigo-600"
                    >
                        <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                        Rafraîchir
                    </button>
                </div>
            </section>

            {/* Alerts */}
            {error && (
                <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700 shadow-sm">
                    <AlertCircle size={20} />
                    <p className="text-sm font-bold">{error}</p>
                </div>
            )}
            {success && (
                <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-700 shadow-sm">
                    <CheckCircle2 size={20} />
                    <p className="text-sm font-bold">{success}</p>
                </div>
            )}

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                    type="text"
                    placeholder="Rechercher par nom, email ou identifiant..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-white py-4 pl-12 pr-4 text-slate-700 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100 shadow-sm"
                />
            </div>

            {/* Content */}
            {loading ? (
                <div className="flex h-64 flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50/50">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
                    <p className="mt-4 font-bold text-slate-500 text-lg">Chargement des demandes...</p>
                </div>
            ) : filteredUsers.length === 0 ? (
                <div className="flex h-64 flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50/50 text-center px-4">
                    <div className="rounded-2xl bg-slate-100 p-4 mb-4">
                        <CheckCircle2 size={40} className="text-slate-400" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-700">Aucune demande en attente</h3>
                    <p className="mt-2 text-slate-500 max-w-sm">
                        {searchTerm ? "Aucun utilisateur ne correspond à votre recherche." : "Tous les résidents inscrits ont été traités."}
                    </p>
                </div>
            ) : (
                <div className="grid gap-6 sm:grid-cols-1 lg:grid-cols-2">
                    {filteredUsers.map((user) => (
                        <div key={user.id} className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md">
                            <div className="absolute top-0 right-0 h-1 w-full bg-gradient-to-r from-amber-400 to-amber-600" />
                            
                            <div className="flex items-start gap-4">
                                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-2xl font-black text-slate-600 shadow-inner">
                                    {(user.first_name?.[0] || user.username?.[0] || "U").toUpperCase()}
                                </div>
                                
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between mb-1">
                                        <h3 className="truncate text-xl font-black text-slate-900">
                                            {user.first_name || user.last_name 
                                                ? `${user.first_name} ${user.last_name}`.trim() 
                                                : user.username}
                                        </h3>
                                        <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-slate-500">
                                            @{user.username}
                                        </span>
                                    </div>
                                    
                                    <div className="mt-3 space-y-2">
                                        <div className="flex items-center gap-2 text-sm text-slate-600">
                                            <Mail size={16} className="text-slate-400" />
                                            <span>{user.email || "Email non renseigné"}</span>
                                        </div>
                                        {user.phone_number && (
                                            <div className="flex items-center gap-2 text-sm text-slate-600">
                                                <Phone size={16} className="text-slate-400" />
                                                <span>{user.phone_number}</span>
                                            </div>
                                        )}
                                        <div className="flex items-center gap-2 text-sm text-slate-400">
                                            <Calendar size={16} />
                                            <span>Inscrit le {formatDate(user.created_at)}</span>
                                        </div>
                                    </div>

                                    <div className="mt-6 flex flex-wrap gap-3">
                                        <button
                                            onClick={() => handleApprove(user.id)}
                                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 font-bold text-white shadow-lg shadow-emerald-200 transition hover:bg-emerald-700"
                                        >
                                            <UserCheck size={18} />
                                            Approuver
                                        </button>
                                        <button
                                            onClick={() => handleReject(user)}
                                            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-white px-4 py-3 font-bold text-rose-600 transition hover:bg-rose-50"
                                        >
                                            <UserX size={18} />
                                            Refuser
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
