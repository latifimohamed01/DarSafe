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
            <div className="space-y-6">
                {/* Header */}
                <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-black uppercase tracking-[0.18em] text-indigo-700">
                                <Users size={14} />
                                Administration
                            </p>
                            <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                                Utilisateurs BBL
                            </h1>
                            <p className="mt-2 max-w-2xl text-sm text-slate-500 sm:text-base">
                                Gérez les accès, les rôles et la sécurité de votre plateforme.
                            </p>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <button
                                onClick={fetchUsers}
                                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 font-bold text-slate-700 transition hover:border-indigo-200 hover:text-indigo-600"
                            >
                                <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                                Rafraîchir
                            </button>

                            <button
                                onClick={() => {
                                    clearAlerts();
                                    setShowCreateModal(true);
                                }}
                                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
                            >
                                <UserPlus size={18} />
                                Nouvel Utilisateur
                            </button>
                        </div>
                    </div>
                </section>

                {/* Stats */}
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map((stat, index) => {
                        const Icon = stat.icon;

                        return (
                            <div
                                key={index}
                                className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">
                                            {stat.label}
                                        </p>
                                        <p className="mt-3 text-3xl font-black text-slate-900">
                                            {stat.count}
                                        </p>
                                    </div>
                                    <div className={`rounded-2xl p-3 ${stat.className}`}>
                                        <Icon size={24} />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </section>

                {/* Search + desktop table */}
                <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-100 p-4 sm:p-5">
                        <div className="relative">
                            <Search
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                size={18}
                            />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Rechercher par nom, email ou identifiant..."
                                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-10 text-sm text-slate-700 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
                            />
                            {searchTerm && (
                                <button
                                    onClick={() => setSearchTerm("")}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600"
                                >
                                    <X size={16} />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Desktop Table */}
                    <div className="hidden overflow-x-auto lg:block">
                        <table className="min-w-[980px] w-full">
                            <thead className="bg-slate-50">
                                <tr className="border-b border-slate-200">
                                    <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                                        Utilisateur
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                                        Contact
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                                        Rôle
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                                        Statut
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                                        Création
                                    </th>
                                    <th className="px-6 py-4 text-center text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {loading ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-16 text-center">
                                            <div className="inline-flex items-center gap-3 text-slate-500">
                                                <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
                                                <span className="font-medium">
                                                    Chargement des utilisateurs...
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredUsers.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-16 text-center">
                                            <Database size={38} className="mx-auto mb-3 text-slate-300" />
                                            <p className="font-semibold text-slate-500">
                                                Aucun utilisateur trouvé
                                            </p>
                                            <p className="mt-1 text-sm text-slate-400">
                                                Essayez de modifier votre recherche
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredUsers.map((user) => (
                                        <tr key={user.id} className="transition hover:bg-slate-50">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="relative">
                                                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-sky-500 font-black text-white shadow-md">
                                                            {(user.first_name?.[0] || user.username?.[0] || "U").toUpperCase()}
                                                        </div>
                                                        <div
                                                            className={`absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-white ${
                                                                user.is_active ? "bg-emerald-500" : "bg-slate-300"
                                                            }`}
                                                        />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <div className="truncate font-bold text-slate-800">
                                                            {user.first_name || user.last_name
                                                                ? `${user.first_name || ""} ${user.last_name || ""}`.trim()
                                                                : user.username}
                                                        </div>
                                                        <div className="text-sm text-slate-400">
                                                            @{user.username}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2 text-sm text-slate-600">
                                                        <Mail size={14} className="text-slate-400" />
                                                        <span className="truncate">{user.email || "N/A"}</span>
                                                    </div>
                                                    {user.phone_number && (
                                                        <div className="flex items-center gap-2 text-sm text-slate-400">
                                                            <Phone size={14} />
                                                            <span>{user.phone_number}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </td>

                                            <td className="px-6 py-4">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black uppercase tracking-[0.14em] ${getRoleBadgeClass(
                                                        user.role
                                                    )}`}
                                                >
                                                    {getRoleIcon(user.role)}
                                                    {getRoleLabel(user.role)}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4">
                                                <button
                                                    onClick={() => handleToggleStatus(user)}
                                                    className={`rounded-full border px-3 py-1.5 text-xs font-black uppercase tracking-[0.14em] transition ${
                                                        user.is_active
                                                            ? "border-emerald-200 bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                                                            : "border-slate-200 bg-slate-100 text-slate-500 hover:bg-slate-200"
                                                    }`}
                                                >
                                                    {user.is_active ? "Actif" : "En attente / Inactif"}
                                                </button>
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2 text-sm text-slate-500">
                                                    <Calendar size={14} className="text-slate-300" />
                                                    {formatDate(user.created_at)}
                                                </div>
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() => openEditModal(user)}
                                                        className="rounded-xl p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                                                        title="Modifier"
                                                    >
                                                        <Edit2 size={18} />
                                                    </button>

                                                    <button
                                                        onClick={() => openPasswordModal(user)}
                                                        className="rounded-xl p-2 text-slate-400 transition hover:bg-orange-50 hover:text-orange-600"
                                                        title="Changer mot de passe"
                                                    >
                                                        <Lock size={18} />
                                                    </button>

                                                    <button
                                                        onClick={() => handleDeleteUser(user)}
                                                        className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                                                        title="Supprimer"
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
                            <div className="flex items-center justify-center gap-3 rounded-3xl border border-slate-200 bg-slate-50 px-4 py-10 text-slate-500">
                                <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
                                <span className="font-medium">Chargement des utilisateurs...</span>
                            </div>
                        ) : filteredUsers.length === 0 ? (
                            <div className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-10 text-center">
                                <Database size={34} className="mx-auto mb-3 text-slate-300" />
                                <p className="font-semibold text-slate-500">
                                    Aucun utilisateur trouvé
                                </p>
                            </div>
                        ) : (
                            filteredUsers.map((user) => (
                                <div
                                    key={user.id}
                                    className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm"
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="relative">
                                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-sky-500 font-black text-white">
                                                {(user.first_name?.[0] || user.username?.[0] || "U").toUpperCase()}
                                            </div>
                                            <div
                                                className={`absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-white ${
                                                    user.is_active ? "bg-emerald-500" : "bg-slate-300"
                                                }`}
                                            />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="truncate font-bold text-slate-900">
                                                {user.first_name || user.last_name
                                                    ? `${user.first_name || ""} ${user.last_name || ""}`.trim()
                                                    : user.username}
                                            </p>
                                            <p className="text-sm text-slate-400">@{user.username}</p>

                                            <div className="mt-3 space-y-2">
                                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                                    <Mail size={14} className="text-slate-400" />
                                                    <span className="truncate">{user.email || "N/A"}</span>
                                                </div>

                                                {user.phone_number && (
                                                    <div className="flex items-center gap-2 text-sm text-slate-500">
                                                        <Phone size={14} className="text-slate-400" />
                                                        <span>{user.phone_number}</span>
                                                    </div>
                                                )}

                                                <div className="flex items-center gap-2 text-sm text-slate-500">
                                                    <Calendar size={14} className="text-slate-400" />
                                                    <span>{formatDate(user.created_at)}</span>
                                                </div>
                                            </div>

                                            <div className="mt-4 flex flex-wrap items-center gap-2">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black uppercase tracking-[0.14em] ${getRoleBadgeClass(
                                                        user.role
                                                    )}`}
                                                >
                                                    {getRoleIcon(user.role)}
                                                    {getRoleLabel(user.role)}
                                                </span>

                                                <button
                                                    onClick={() => handleToggleStatus(user)}
                                                    className={`rounded-full border px-3 py-1.5 text-xs font-black uppercase tracking-[0.14em] ${
                                                        user.is_active
                                                            ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                                                            : "border-slate-200 bg-slate-100 text-slate-500"
                                                    }`}
                                                >
                                                    {user.is_active ? "Actif" : "En attente / Inactif"}
                                                </button>
                                            </div>

                                            <div className="mt-4 flex flex-wrap gap-2">
                                                <button
                                                    onClick={() => openEditModal(user)}
                                                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                                                >
                                                    <Edit2 size={16} />
                                                    Modifier
                                                </button>

                                                <button
                                                    onClick={() => openPasswordModal(user)}
                                                    className="inline-flex items-center gap-2 rounded-2xl border border-orange-200 px-3 py-2 text-sm font-semibold text-orange-600 transition hover:bg-orange-50"
                                                >
                                                    <Lock size={16} />
                                                    Mot de passe
                                                </button>

                                                <button
                                                    onClick={() => handleDeleteUser(user)}
                                                    className="inline-flex items-center gap-2 rounded-2xl border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                                                >
                                                    <Trash2 size={16} />
                                                    Supprimer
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
                        className={`flex items-start gap-3 rounded-2xl border bg-white px-4 py-3 shadow-2xl ${
                            error
                                ? "border-rose-200 text-rose-600"
                                : "border-emerald-200 text-emerald-600"
                        }`}
                    >
                        {error ? <AlertCircle size={18} /> : <CheckCircle size={18} />}
                        <p className="flex-1 text-sm font-medium">{error || success}</p>
                        <button
                            onClick={() => {
                                setError("");
                                setSuccess("");
                            }}
                            className="text-slate-400 transition hover:text-slate-600"
                        >
                            <X size={16} />
                        </button>
                    </div>
                </div>
            )}

            {/* Modal */}
            {(showCreateModal || showEditModal || showPasswordModal) && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl">
                        <div
                            className={`px-6 py-5 text-white sm:px-8 ${
                                showPasswordModal
                                    ? "bg-gradient-to-r from-orange-500 to-rose-500"
                                    : "bg-gradient-to-r from-indigo-600 to-sky-500"
                            }`}
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-xs font-black uppercase tracking-[0.18em] text-white/70">
                                        Gestion utilisateur
                                    </p>
                                    <h2 className="mt-1 text-2xl font-black">
                                        {showCreateModal
                                            ? "Nouvel utilisateur"
                                            : showEditModal
                                            ? "Modifier le profil"
                                            : "Changer le mot de passe"}
                                    </h2>
                                </div>

                                <button
                                    onClick={closeAllModals}
                                    className="rounded-xl p-2 transition hover:bg-white/15"
                                >
                                    <X size={22} />
                                </button>
                            </div>
                        </div>

                        <div className="max-h-[70vh] space-y-6 overflow-y-auto p-6 sm:p-8">
                            {(showCreateModal || showEditModal) && (
                                <div className="space-y-6">
                                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                        <div>
                                            <label className="mb-1 block text-sm font-semibold text-slate-700">
                                                Prénom
                                            </label>
                                            <input
                                                type="text"
                                                value={showCreateModal ? newUser.first_name : editUser.first_name}
                                                onChange={(e) =>
                                                    showCreateModal
                                                        ? setNewUser({ ...newUser, first_name: e.target.value })
                                                        : setEditUser({ ...editUser, first_name: e.target.value })
                                                }
                                                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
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
                                                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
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
                                            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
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
                                            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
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
                                                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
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
                                                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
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
                                                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 pr-11 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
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
                                                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 pr-11 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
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
                                        <label className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3">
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
                                    <div className="rounded-2xl border border-orange-100 bg-orange-50 p-4">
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
                                                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 pr-11 outline-none transition focus:border-orange-300 focus:ring-4 focus:ring-orange-100"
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
                                                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 pr-11 outline-none transition focus:border-orange-300 focus:ring-4 focus:ring-orange-100"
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

                        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 px-6 py-5 sm:flex-row sm:justify-end sm:px-8">
                            <button
                                onClick={closeAllModals}
                                className="rounded-2xl px-5 py-3 font-bold text-slate-600 transition hover:bg-slate-100 hover:text-slate-800"
                            >
                                Annuler
                            </button>

                            <button
                                onClick={
                                    showCreateModal
                                        ? handleCreateUser
                                        : showEditModal
                                        ? handleUpdateUser
                                        : handleChangePassword
                                }
                                className={`rounded-2xl px-6 py-3 font-bold text-white shadow-lg transition ${
                                    showPasswordModal
                                        ? "bg-orange-600 hover:bg-orange-700"
                                        : "bg-indigo-600 hover:bg-indigo-700"
                                }`}
                            >
                                {showCreateModal
                                    ? "Créer l'utilisateur"
                                    : showEditModal
                                    ? "Mettre à jour"
                                    : "Appliquer le changement"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}