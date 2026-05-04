"use client";

import { useEffect, useMemo, useState } from "react";
import {
    Users,
    UserPlus,
    Edit2,
    Trash2,
    RefreshCw,
    Search,
    Shield,
    Lock,
    Mail,
    Phone,
    Calendar,
    CheckCircle,
    AlertCircle,
    X,
    Eye,
    EyeOff,
    Crown,
    GraduationCap,
    Activity,
    Database,
    UserCog
} from "lucide-react";
import api from "../../utils/api";

export default function AdminUsersPage() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showPasswordModal, setShowPasswordModal] = useState(false);

    const [selectedUser, setSelectedUser] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [newUser, setNewUser] = useState({
        first_name: "",
        last_name: "",
        email: "",
        username: "",
        password: "",
        confirm_password: "",
        role: "resident",
        phone_number: ""
    });

    const [editUser, setEditUser] = useState({
        first_name: "",
        last_name: "",
        email: "",
        username: "",
        role: "resident",
        phone_number: "",
        is_active: true
    });

    const [passwordData, setPasswordData] = useState({
        new_password: "",
        confirm_password: ""
    });

    const clearAlerts = () => {
        setError("");
        setSuccess("");
    };

    const showTimedSuccess = (message) => {
        setSuccess(message);
        setTimeout(() => setSuccess(""), 4000);
    };

    const fetchUsers = async () => {
        try {
            setLoading(true);
            clearAlerts();
            const response = await api.get("/adminUsers");
            setUsers(response.data.users || response.data || []);
        } catch (err) {
            setError(err.response?.data?.message || "Erreur lors du chargement des utilisateurs");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const filteredUsers = useMemo(() => {
        const term = searchTerm.toLowerCase();
        return users.filter((user) =>
            user.username?.toLowerCase().includes(term) ||
            user.email?.toLowerCase().includes(term) ||
            user.first_name?.toLowerCase().includes(term) ||
            user.last_name?.toLowerCase().includes(term)
        );
    }, [users, searchTerm]);

    const stats = useMemo(() => {
        return [
            {
                label: "Total utilisateurs",
                count: users.length,
                icon: Users,
                className: "bg-indigo-50 text-indigo-600"
            },
            {
                label: "Administrateurs",
                count: users.filter((u) => u.role === "admin").length,
                icon: Crown,
                className: "bg-purple-50 text-purple-600"
            },
            {
                label: "Résidents",
                count: users.filter((u) => u.role === "resident").length,
                icon: GraduationCap,
                className: "bg-sky-50 text-sky-600"
            },
            {
                label: "Comptes actifs",
                count: users.filter((u) => Boolean(u.is_active)).length,
                icon: Activity,
                className: "bg-emerald-50 text-emerald-600"
            }
        ];
    }, [users]);

    const resetCreateForm = () => {
        setNewUser({
            first_name: "",
            last_name: "",
            email: "",
            username: "",
            password: "",
            confirm_password: "",
            role: "resident",
            phone_number: ""
        });
        setShowPassword(false);
        setShowConfirmPassword(false);
    };

    const closeAllModals = () => {
        setShowCreateModal(false);
        setShowEditModal(false);
        setShowPasswordModal(false);
        setShowPassword(false);
        setShowConfirmPassword(false);
        setSelectedUser(null);
    };

    const openEditModal = (user) => {
        clearAlerts();
        setSelectedUser(user);
        setEditUser({
            first_name: user.first_name || "",
            last_name: user.last_name || "",
            email: user.email || "",
            username: user.username || "",
            role: user.role || "resident",
            phone_number: user.phone_number || "",
            is_active: Boolean(user.is_active)
        });
        setShowEditModal(true);
    };

    const openPasswordModal = (user) => {
        clearAlerts();
        setSelectedUser(user);
        setPasswordData({
            new_password: "",
            confirm_password: ""
        });
        setShowPassword(false);
        setShowConfirmPassword(false);
        setShowPasswordModal(true);
    };

    const handleCreateUser = async () => {
        clearAlerts();

        if (!newUser.username || !newUser.email || !newUser.password) {
            setError("Veuillez remplir les champs obligatoires");
            return;
        }

        if (newUser.password !== newUser.confirm_password) {
            setError("Les mots de passe ne correspondent pas");
            return;
        }

        if (newUser.password.length < 6) {
            setError("Le mot de passe doit contenir au moins 6 caractères");
            return;
        }

        try {
            await api.post("/adminUsers", {
                first_name: newUser.first_name,
                last_name: newUser.last_name,
                email: newUser.email,
                username: newUser.username,
                password: newUser.password,
                role: newUser.role,
                phone_number: newUser.phone_number
            });

            closeAllModals();
            resetCreateForm();
            await fetchUsers();
            showTimedSuccess("✅ Utilisateur créé avec succès");
        } catch (err) {
            setError(err.response?.data?.message || err.message || "Erreur lors de la création");
        }
    };

    const handleUpdateUser = async () => {
        if (!selectedUser) return;

        clearAlerts();

        try {
            await api.put(`/adminUsers/${selectedUser.id}`, {
                first_name: editUser.first_name,
                last_name: editUser.last_name,
                email: editUser.email,
                username: editUser.username,
                role: editUser.role,
                phone_number: editUser.phone_number,
                is_active: editUser.is_active
            });

            closeAllModals();
            await fetchUsers();
            showTimedSuccess("✅ Utilisateur mis à jour");
        } catch (err) {
            setError(err.response?.data?.message || err.message || "Erreur lors de la mise à jour");
        }
    };

    const handleChangePassword = async () => {
        if (!selectedUser) return;

        clearAlerts();

        if (passwordData.new_password !== passwordData.confirm_password) {
            setError("Les mots de passe ne correspondent pas");
            return;
        }

        if (passwordData.new_password.length < 6) {
            setError("Le mot de passe doit contenir au moins 6 caractères");
            return;
        }

        try {
            await api.put(`/adminUsers/${selectedUser.id}/password`, {
                password: passwordData.new_password
            });

            closeAllModals();
            setPasswordData({ new_password: "", confirm_password: "" });
            showTimedSuccess("✅ Mot de passe modifié");
        } catch (err) {
            setError(err.response?.data?.message || err.message || "Erreur lors du changement");
        }
    };

    const handleDeleteUser = async (user) => {
        clearAlerts();

        if (!window.confirm(`Êtes-vous sûr de vouloir supprimer "${user.username}" ?`)) return;

        try {
            await api.delete(`/adminUsers/${user.id}`);
            await fetchUsers();
            showTimedSuccess("✅ Utilisateur supprimé");
        } catch (err) {
            setError(err.response?.data?.message || err.message || "Erreur lors de la suppression");
        }
    };

    const handleToggleStatus = async (user) => {
        clearAlerts();

        try {
            await api.patch(`/adminUsers/${user.id}/status`, {
                is_active: !user.is_active
            });

            await fetchUsers();
            showTimedSuccess(user.is_active ? "⚠️ Utilisateur désactivé" : "✅ Utilisateur activé");
        } catch (err) {
            setError(err.response?.data?.message || err.message || "Erreur lors du changement de statut");
        }
    };

    const getRoleBadgeClass = (role) => {
        switch (role) {
            case "admin":
                return "bg-indigo-100 text-indigo-700 ring-1 ring-indigo-200";
            case "resident":
                return "bg-sky-100 text-sky-700 ring-1 ring-sky-200";
            case "agent de securité":
                return "bg-rose-100 text-rose-700 ring-1 ring-rose-200";
            case "agent de maintenance":
                return "bg-amber-100 text-amber-700 ring-1 ring-amber-200";
            default:
                return "bg-slate-100 text-slate-700 ring-1 ring-slate-200";
        }
    };

    const getRoleIcon = (role) => {
        switch (role) {
            case "admin":
                return <Crown size={12} />;
            case "agent de securité":
                return <Shield size={12} />;
            case "agent de maintenance":
                return <UserCog size={12} />;
            default:
                return <GraduationCap size={12} />;
        }
    };

    const getRoleLabel = (role) => {
        switch (role) {
            case "agent de securité":
                return "Sécurité";
            case "agent de maintenance":
                return "Maintenance";
            case "resident":
                return "Résident";
            case "admin":
                return "Admin";
            default:
                return role;
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";

        try {
            return new Date(dateString).toLocaleDateString("fr-FR", {
                year: "numeric",
                month: "short",
                day: "numeric"
            });
        } catch {
            return "N/A";
        }
    };

    return (
        <>
            <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
                {/* Header */}
                <section className="rounded-3xl border border-white/5 bg-neo-panel p-5 shadow-2xl backdrop-blur-md sm:p-6">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <p className="mb-2 inline-flex items-center gap-2 rounded-2xl bg-soft-purple/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-soft-purple border border-soft-purple/30 shadow-[0_0_10px_rgba(149,140,232,0.2)]">
                                <Users size={14} />
                                Root Access
                            </p>
                            <h1 className="text-2xl font-black tracking-widest uppercase text-white sm:text-3xl text-shadow-[0_0_10px_#958CE8]">
                                Grid <span className="text-soft-purple">Entities</span>
                            </h1>
                            <p className="mt-2 max-w-2xl text-sm text-slate-400 font-bold tracking-wide sm:text-base">
                                Manage network nodes, security clearance, and access protocols.
                            </p>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <button
                                onClick={fetchUsers}
                                className="inline-flex items-center justify-center gap-2 rounded-3xl border border-white/10 bg-white/5 px-4 py-3 font-black tracking-widest uppercase text-[10px] text-slate-300 transition hover:border-soft-purple/30 hover:text-soft-purple hover:bg-soft-purple/10 shadow-[0_4px_15px_rgba(255,255,255,0.05)]"
                            >
                                <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                                Sync Nodes
                            </button>

                            <button
                                onClick={() => {
                                    clearAlerts();
                                    setShowCreateModal(true);
                                }}
                                className="inline-flex items-center justify-center gap-2 rounded-3xl border border-soft-purple/50 bg-soft-purple/20 px-5 py-3 font-black tracking-widest uppercase text-[10px] text-soft-purple shadow-[0_4px_20px_rgba(149,140,232,0.2)] transition hover:bg-soft-purple/30"
                            >
                                <UserPlus size={18} />
                                Add Entity
                            </button>
                        </div>
                    </div>
                </section>

                {/* Stats */}
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map((stat, index) => {
                        const Icon = stat.icon;
                        // Map old styling classes to the new neon ones based on roles roughly
                        let iconBgClass = "bg-white/5 text-slate-300 border border-white/10";
                        if (index === 0) iconBgClass = "bg-soft-purple/10 text-soft-purple border border-soft-purple/30 shadow-[0_4px_15px_rgba(149,140,232,0.2)]";
                        if (index === 1) iconBgClass = "bg-purple-500/10 text-purple-400 border border-purple-500/30 shadow-[0_4px_15px_rgba(168,85,247,0.2)]";
                        if (index === 2) iconBgClass = "bg-blue-500/10 text-blue-400 border border-blue-500/30 shadow-[0_4px_15px_rgba(59,130,246,0.2)]";
                        if (index === 3) iconBgClass = "bg-light-blue/10 text-light-blue border border-light-blue/30 shadow-[0_4px_15px_rgba(0,255,171,0.2)]";

                        return (
                            <div
                                key={index}
                                className="rounded-3xl border border-white/5 bg-neo-panel p-5 shadow-lg backdrop-blur-sm transition hover:-translate-y-1 hover:border-soft-purple/30 group"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500 group-hover:text-soft-purple transition-colors">
                                            {stat.label}
                                        </p>
                                        <p className="mt-3 text-3xl font-black text-white text-shadow-[0_0_10px_rgba(255,255,255,0.2)]">
                                            {stat.count}
                                        </p>
                                    </div>
                                    <div className={`rounded-3xl p-3 ${iconBgClass}`}>
                                        <Icon size={24} />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </section>

                {/* Search + desktop table */}
                <section className="overflow-hidden rounded-3xl border border-white/5 bg-neo-panel shadow-2xl backdrop-blur-md">
                    <div className="border-b border-white/5 p-4 sm:p-5">
                        <div className="relative">
                            <Search
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-soft-purple/60"
                                size={18}
                            />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Query grid entities by designation..."
                                className="w-full rounded-3xl border border-soft-purple/20 bg-black/50 py-3 pl-11 pr-10 text-sm text-white placeholder-slate-500 outline-none transition focus:border-soft-purple focus:ring-2 focus:ring-soft-purple shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]"
                            />
                            {searchTerm && (
                                <button
                                    onClick={() => setSearchTerm("")}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-white"
                                >
                                    <X size={16} />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Desktop Table */}
                    <div className="hidden overflow-x-auto lg:block">
                        <table className="min-w-[980px] w-full">
                            <thead className="bg-black/20">
                                <tr className="border-b border-white/5">
                                    <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-[0.2em] text-soft-purple">
                                        Entity
                                    </th>
                                    <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-[0.2em] text-soft-purple">
                                        Comms
                                    </th>
                                    <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-[0.2em] text-soft-purple">
                                        Clearance
                                    </th>
                                    <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-[0.2em] text-soft-purple">
                                        Link Status
                                    </th>
                                    <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-[0.2em] text-soft-purple">
                                        Init Date
                                    </th>
                                    <th className="px-6 py-4 text-center text-[10px] font-black uppercase tracking-[0.2em] text-soft-purple">
                                        Operations
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-white/5 bg-transparent">
                                {loading ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-16 text-center">
                                            <div className="inline-flex items-center gap-3 text-soft-purple">
                                                <div className="h-5 w-5 animate-spin rounded-2xl border-2 border-soft-purple border-t-transparent shadow-[0_4px_15px_#958CE8]" />
                                                <span className="font-black uppercase tracking-widest text-[10px]">
                                                    Syncing...
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredUsers.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-16 text-center">
                                            <Database size={38} className="mx-auto mb-3 text-white/20" />
                                            <p className="font-black uppercase tracking-widest text-white text-shadow-[0_0_10px_#958CE8]">
                                                No Entities Detected
                                            </p>
                                            <p className="mt-1 text-sm text-slate-500">
                                                Modify your query parameters
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredUsers.map((user) => (
                                        <tr key={user.id} className="transition hover:bg-white/5">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="relative">
                                                        <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-black border border-white/10 font-black text-white shadow-[0_4px_15px_rgba(255,255,255,0.05)]">
                                                            {(user.first_name?.[0] || user.username?.[0] || "U").toUpperCase()}
                                                        </div>
                                                        <div
                                                            className={`absolute -bottom-1 -right-1 h-4 w-4 rounded-2xl border-2 border-black ${
                                                                user.is_active ? "bg-light-blue shadow-[0_0_10px_#FACC15]" : "bg-slate-500"
                                                            }`}
                                                        />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <div className="truncate font-black text-white uppercase tracking-wide">
                                                            {user.first_name || user.last_name
                                                                ? `${user.first_name || ""} ${user.last_name || ""}`.trim()
                                                                : user.username}
                                                        </div>
                                                        <div className="text-[10px] font-bold uppercase tracking-widest text-soft-purple">
                                                            @{user.username}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                                        <Mail size={14} className="text-soft-purple/60" />
                                                        <span className="truncate">{user.email || "N/A"}</span>
                                                    </div>
                                                    {user.phone_number && (
                                                        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                                            <Phone size={14} className="text-soft-purple/60" />
                                                            <span>{user.phone_number}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </td>

                                            <td className="px-6 py-4">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-2xl px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.14em] ${
                                                        user.role === 'admin' ? "bg-purple-500/10 text-purple-400 border border-purple-500/30 shadow-[0_0_10px_rgba(168,85,247,0.2)]" :
                                                        user.role === 'resident' ? "bg-blue-500/10 text-blue-400 border border-blue-500/30 shadow-[0_0_10px_rgba(59,130,246,0.2)]" :
                                                        user.role === 'agent de securité' ? "bg-rose-500/10 text-rose-400 border border-rose-500/30 shadow-[0_0_10px_rgba(244,63,94,0.2)]" :
                                                        user.role === 'agent de maintenance' ? "bg-amber-500/10 text-amber-400 border border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]" :
                                                        "bg-white/5 text-slate-300 border border-white/10"
                                                    }`}
                                                >
                                                    {getRoleIcon(user.role)}
                                                    {getRoleLabel(user.role)}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4">
                                                <button
                                                    onClick={() => handleToggleStatus(user)}
                                                    className={`rounded-2xl border px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.14em] transition ${
                                                        user.is_active
                                                            ? "border-light-blue/30 bg-light-blue/10 text-light-blue hover:bg-light-blue/20 shadow-[0_0_10px_rgba(0,255,171,0.1)]"
                                                            : "border-slate-500 bg-black text-slate-500 hover:bg-white/5"
                                                    }`}
                                                >
                                                    {user.is_active ? "Linked" : "Offline"}
                                                </button>
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                                                    <Calendar size={14} className="text-soft-purple/60" />
                                                    {formatDate(user.created_at)}
                                                </div>
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() => openEditModal(user)}
                                                        className="rounded-2xl p-2 text-slate-400 border border-transparent transition hover:border-soft-purple/30 hover:bg-soft-purple/10 hover:text-soft-purple"
                                                        title="Modify"
                                                    >
                                                        <Edit2 size={18} />
                                                    </button>

                                                    <button
                                                        onClick={() => openPasswordModal(user)}
                                                        className="rounded-2xl p-2 text-slate-400 border border-transparent transition hover:border-orange-500/30 hover:bg-orange-500/10 hover:text-orange-400"
                                                        title="Force Key Reset"
                                                    >
                                                        <Lock size={18} />
                                                    </button>

                                                    <button
                                                        onClick={() => handleDeleteUser(user)}
                                                        className="rounded-2xl p-2 text-slate-400 border border-transparent transition hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-400"
                                                        title="Purge"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile cards */}
                    <div className="space-y-4 p-4 lg:hidden">
                        {loading ? (
                            <div className="flex items-center justify-center gap-3 rounded-3xl border border-white/5 bg-black/20 p-10 text-soft-purple shadow-[0_4px_15px_rgba(149,140,232,0.05)]">
                                <div className="h-5 w-5 animate-spin rounded-2xl border-2 border-soft-purple border-t-transparent" />
                                <span className="font-black tracking-widest uppercase text-[10px]">Syncing...</span>
                            </div>
                        ) : filteredUsers.length === 0 ? (
                            <div className="rounded-3xl border border-white/5 bg-black/20 p-10 text-center shadow-[0_4px_15px_rgba(149,140,232,0.05)]">
                                <Database size={34} className="mx-auto mb-3 text-white/20" />
                                <p className="font-black tracking-widest uppercase text-white shadow-[0_0_10px_#958CE8]">
                                    No Entities Found
                                </p>
                            </div>
                        ) : (
                            filteredUsers.map((user) => (
                                <div
                                    key={user.id}
                                    className="rounded-3xl border border-white/5 bg-neo-panel p-5 shadow-lg backdrop-blur-md"
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="relative">
                                            <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-black border border-white/10 font-black text-white shadow-[0_4px_15px_rgba(255,255,255,0.05)]">
                                                {(user.first_name?.[0] || user.username?.[0] || "U").toUpperCase()}
                                            </div>
                                            <div
                                                className={`absolute -bottom-1 -right-1 h-4 w-4 rounded-2xl border-2 border-black ${
                                                    user.is_active ? "bg-light-blue shadow-[0_0_10px_#FACC15]" : "bg-slate-500"
                                                }`}
                                            />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="truncate font-black uppercase text-white tracking-wide">
                                                {user.first_name || user.last_name
                                                    ? `${user.first_name || ""} ${user.last_name || ""}`.trim()
                                                    : user.username}
                                            </p>
                                            <p className="text-[10px] font-bold tracking-widest text-soft-purple uppercase">@{user.username}</p>

                                            <div className="mt-3 space-y-2">
                                                <div className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest text-slate-400">
                                                    <Mail size={14} className="text-soft-purple/60" />
                                                    <span className="truncate">{user.email || "N/A"}</span>
                                                </div>

                                                {user.phone_number && (
                                                    <div className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest text-slate-400">
                                                        <Phone size={14} className="text-soft-purple/60" />
                                                        <span>{user.phone_number}</span>
                                                    </div>
                                                )}

                                                <div className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest text-slate-400">
                                                    <Calendar size={14} className="text-soft-purple/60" />
                                                    <span>{formatDate(user.created_at)}</span>
                                                </div>
                                            </div>

                                            <div className="mt-4 flex flex-wrap items-center gap-2">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-2xl px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.14em] ${
                                                        user.role === 'admin' ? "bg-purple-500/10 text-purple-400 border border-purple-500/30" :
                                                        user.role === 'resident' ? "bg-blue-500/10 text-blue-400 border border-blue-500/30" :
                                                        user.role === 'agent de securité' ? "bg-rose-500/10 text-rose-400 border border-rose-500/30" :
                                                        user.role === 'agent de maintenance' ? "bg-amber-500/10 text-amber-400 border border-amber-500/30" :
                                                        "bg-white/5 text-slate-300 border border-white/10"
                                                    }`}
                                                >
                                                    {getRoleIcon(user.role)}
                                                    {getRoleLabel(user.role)}
                                                </span>

                                                <button
                                                    onClick={() => handleToggleStatus(user)}
                                                    className={`rounded-2xl border px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.14em] ${
                                                        user.is_active
                                                            ? "border-light-blue/30 bg-light-blue/10 text-light-blue shadow-[0_0_10px_rgba(0,255,171,0.1)]"
                                                            : "border-slate-500 bg-black text-slate-500"
                                                    }`}
                                                >
                                                    {user.is_active ? "Linked" : "Offline"}
                                                </button>
                                            </div>

                                            <div className="mt-4 flex flex-wrap gap-2">
                                                <button
                                                    onClick={() => openEditModal(user)}
                                                    className="inline-flex items-center gap-2 rounded-3xl border border-soft-purple/20 px-3 py-2 text-[10px] uppercase tracking-widest font-black text-soft-purple transition hover:bg-soft-purple/10"
                                                >
                                                    <Edit2 size={16} />
                                                    Mod
                                                </button>

                                                <button
                                                    onClick={() => openPasswordModal(user)}
                                                    className="inline-flex items-center gap-2 rounded-3xl border border-orange-500/20 px-3 py-2 text-[10px] uppercase tracking-widest font-black text-orange-400 transition hover:bg-orange-500/10"
                                                >
                                                    <Lock size={16} />
                                                    Key
                                                </button>

                                                <button
                                                    onClick={() => handleDeleteUser(user)}
                                                    className="inline-flex items-center gap-2 rounded-3xl border border-rose-500/20 px-3 py-2 text-[10px] uppercase tracking-widest font-black text-rose-400 transition hover:bg-rose-500/10"
                                                >
                                                    <Trash2 size={16} />
                                                    Purge
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </section>
            </div>

            {/* Toast */}
            {(error || success) && (
                <div className="fixed bottom-5 right-5 z-50 max-w-sm">
                    <div
                        className={`flex items-start gap-3 rounded-3xl border bg-black/80 backdrop-blur-md px-4 py-3 shadow-[0_4px_20px_rgba(0,0,0,0.5)] ${
                            error
                                ? "border-rose-500/50 text-rose-400 shadow-[inset_0_0_10px_rgba(244,63,94,0.2)]"
                                : "border-light-blue/50 text-light-blue shadow-[inset_0_0_10px_rgba(0,255,171,0.2)]"
                        }`}
                    >
                        {error ? <AlertCircle size={18} /> : <CheckCircle size={18} />}
                        <p className="flex-1 text-[10px] uppercase font-black tracking-widest mt-0.5">{error || success}</p>
                        <button
                            onClick={() => {
                                setError("");
                                setSuccess("");
                            }}
                            className="text-slate-500 transition hover:text-white"
                        >
                            <X size={16} />
                        </button>
                    </div>
                </div>
            )}

            {/* Modal */}
            {(showCreateModal || showEditModal || showPasswordModal) && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-white/10 bg-black/90 shadow-[0_0_30px_rgba(149,140,232,0.1)]">
                        <div
                            className={`px-6 py-5 sm:px-8 border-b ${
                                showPasswordModal
                                    ? "bg-orange-500/10 border-orange-500/30 text-orange-400"
                                    : "bg-soft-purple/10 border-soft-purple/30 text-soft-purple"
                            }`}
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-[0.18em] opacity-80">
                                        Entity Sub-Routine
                                    </p>
                                    <h2 className="mt-1 text-2xl font-black uppercase tracking-widest text-shadow-[0_0_10px_currentColor]">
                                        {showCreateModal
                                            ? "Initialize Node"
                                            : showEditModal
                                            ? "Modify Parameters"
                                            : "Force Decryption Key"}
                                    </h2>
                                </div>

                                <button
                                    onClick={closeAllModals}
                                    className="rounded-2xl p-2 transition hover:bg-white/10"
                                >
                                    <X size={22} />
                                </button>
                            </div>
                        </div>

                        <div className="max-h-[70vh] space-y-6 overflow-y-auto p-6 sm:p-8 custom-scrollbar">
                            {(showCreateModal || showEditModal) && (
                                <div className="space-y-6 text-white">
                                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                        <div>
                                            <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.2em] text-soft-purple">
                                                First Alpha
                                            </label>
                                            <input
                                                type="text"
                                                value={showCreateModal ? newUser.first_name : editUser.first_name}
                                                onChange={(e) =>
                                                    showCreateModal
                                                        ? setNewUser({ ...newUser, first_name: e.target.value })
                                                        : setEditUser({ ...editUser, first_name: e.target.value })
                                                }
                                                className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
                                                placeholder="Jean"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1 block text-sm font-semibold text-slate-700">
                                                Nom
                                            </label>
                                            <input
                                                type="text"
                                                value={showCreateModal ? newUser.last_name : editUser.last_name}
                                                onChange={(e) =>
                                                    showCreateModal
                                                        ? setNewUser({ ...newUser, last_name: e.target.value })
                                                        : setEditUser({ ...editUser, last_name: e.target.value })
                                                }
                                                className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
                                                placeholder="Dupont"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-sm font-semibold text-slate-700">
                                            Identifiant <span className="text-indigo-600">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={showCreateModal ? newUser.username : editUser.username}
                                            onChange={(e) =>
                                                showCreateModal
                                                    ? setNewUser({ ...newUser, username: e.target.value })
                                                    : setEditUser({ ...editUser, username: e.target.value })
                                            }
                                            className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-sm font-semibold text-slate-700">
                                            Email <span className="text-indigo-600">*</span>
                                        </label>
                                        <input
                                            type="email"
                                            value={showCreateModal ? newUser.email : editUser.email}
                                            onChange={(e) =>
                                                showCreateModal
                                                    ? setNewUser({ ...newUser, email: e.target.value })
                                                    : setEditUser({ ...editUser, email: e.target.value })
                                            }
                                            className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                        <div>
                                            <label className="mb-1 block text-sm font-semibold text-slate-700">
                                                Rôle
                                            </label>
                                            <select
                                                value={showCreateModal ? newUser.role : editUser.role}
                                                onChange={(e) =>
                                                    showCreateModal
                                                        ? setNewUser({ ...newUser, role: e.target.value })
                                                        : setEditUser({ ...editUser, role: e.target.value })
                                                }
                                                className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
                                            >
                                                <option value="admin">Admin</option>
                                                <option value="resident">Résident</option>
                                                <option value="agent de securité">Agent de sécurité</option>
                                                <option value="agent de maintenance">Agent de maintenance</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="mb-1 block text-sm font-semibold text-slate-700">
                                                Téléphone
                                            </label>
                                            <input
                                                type="tel"
                                                value={showCreateModal ? newUser.phone_number : editUser.phone_number}
                                                onChange={(e) =>
                                                    showCreateModal
                                                        ? setNewUser({ ...newUser, phone_number: e.target.value })
                                                        : setEditUser({ ...editUser, phone_number: e.target.value })
                                                }
                                                className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
                                                placeholder="+33 6 12 34 56 78"
                                            />
                                        </div>
                                    </div>

                                    {showCreateModal && (
                                        <div className="grid grid-cols-1 gap-5 border-t border-slate-100 pt-6 md:grid-cols-2">
                                            <div>
                                                <label className="mb-1 block text-sm font-semibold text-slate-700">
                                                    Mot de passe
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        type={showPassword ? "text" : "password"}
                                                        value={newUser.password}
                                                        onChange={(e) =>
                                                            setNewUser({ ...newUser, password: e.target.value })
                                                        }
                                                        className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 pr-11 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
                                                        placeholder="••••••"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowPassword(!showPassword)}
                                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                                                    >
                                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                                    </button>
                                                </div>
                                            </div>

                                            <div>
                                                <label className="mb-1 block text-sm font-semibold text-slate-700">
                                                    Confirmation
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        type={showConfirmPassword ? "text" : "password"}
                                                        value={newUser.confirm_password}
                                                        onChange={(e) =>
                                                            setNewUser({
                                                                ...newUser,
                                                                confirm_password: e.target.value
                                                            })
                                                        }
                                                        className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 pr-11 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
                                                        placeholder="••••••"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setShowConfirmPassword(!showConfirmPassword)
                                                        }
                                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                                                    >
                                                        {showConfirmPassword ? (
                                                            <EyeOff size={18} />
                                                        ) : (
                                                            <Eye size={18} />
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {showEditModal && (
                                        <label className="flex items-center gap-3 rounded-3xl bg-slate-50 px-4 py-3">
                                            <input
                                                type="checkbox"
                                                checked={editUser.is_active}
                                                onChange={(e) =>
                                                    setEditUser({
                                                        ...editUser,
                                                        is_active: e.target.checked
                                                    })
                                                }
                                                className="h-5 w-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                            />
                                            <span className="font-medium text-slate-700">
                                                Compte actif
                                            </span>
                                        </label>
                                    )}
                                </div>
                            )}

                            {showPasswordModal && (
                                <div className="space-y-5">
                                    <div className="rounded-3xl border border-orange-100 bg-orange-50 p-4">
                                        <div className="flex gap-3">
                                            <AlertCircle
                                                className="mt-0.5 shrink-0 text-orange-600"
                                                size={20}
                                            />
                                            <p className="text-sm font-medium text-orange-700">
                                                Le changement de mot de passe est immédiat.
                                                L'utilisateur devra se reconnecter sur tous ses appareils.
                                            </p>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-sm font-semibold text-slate-700">
                                            Nouveau mot de passe
                                        </label>
                                        <div className="relative">
                                            <input
                                                type={showPassword ? "text" : "password"}
                                                value={passwordData.new_password}
                                                onChange={(e) =>
                                                    setPasswordData({
                                                        ...passwordData,
                                                        new_password: e.target.value
                                                    })
                                                }
                                                className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 pr-11 outline-none transition focus:border-orange-300 focus:ring-4 focus:ring-orange-100"
                                                placeholder="••••••"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                                            >
                                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-sm font-semibold text-slate-700">
                                            Confirmer le mot de passe
                                        </label>
                                        <div className="relative">
                                            <input
                                                type={showConfirmPassword ? "text" : "password"}
                                                value={passwordData.confirm_password}
                                                onChange={(e) =>
                                                    setPasswordData({
                                                        ...passwordData,
                                                        confirm_password: e.target.value
                                                    })
                                                }
                                                className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 pr-11 outline-none transition focus:border-orange-300 focus:ring-4 focus:ring-orange-100"
                                                placeholder="••••••"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                                            >
                                                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col-reverse gap-3 border-t border-white/10 bg-black/50 px-6 py-5 sm:flex-row sm:justify-end sm:px-8">
                            <button
                                onClick={closeAllModals}
                                className="rounded-3xl px-5 py-3 font-black tracking-widest uppercase text-[10px] text-slate-500 transition hover:bg-white/5 hover:text-white"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={
                                    showCreateModal
                                        ? handleCreateUser
                                        : showEditModal
                                        ? handleUpdateUser
                                        : handleChangePassword
                                }
                                className={`rounded-3xl border px-6 py-3 font-black tracking-widest uppercase text-[10px] shadow-lg transition ${
                                    showPasswordModal
                                        ? "bg-orange-500/20 border-orange-500/50 text-orange-400 hover:bg-orange-500/30 shadow-[0_4px_15px_rgba(249,115,22,0.2)]"
                                        : "bg-soft-purple/20 border-soft-purple/50 text-soft-purple hover:bg-soft-purple/30 shadow-[0_4px_15px_rgba(149,140,232,0.2)]"
                                }`}
                            >
                                {showCreateModal
                                    ? "Initialize"
                                    : showEditModal
                                    ? "Commit Edit"
                                    : "Execute Key Reset"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}