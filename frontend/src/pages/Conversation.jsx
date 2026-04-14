"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
    Search,
    Send,
    MoreVertical,
    Check,
    CheckCircle2,
    ChevronLeft,
    MessageSquare,
    Database,
    AlertCircle,
    Loader2,
    Users,
    UserPlus,
    X,
    Shield,
    Crown,
    GraduationCap,
    Circle
} from "lucide-react";
import api from "../utils/api";

export default function ConversationsPage() {
    const [conversations, setConversations] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [usersLoading, setUsersLoading] = useState(false);
    const [messagesLoading, setMessagesLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [userSearchTerm, setUserSearchTerm] = useState("");
    const [error, setError] = useState("");
    const [showMobileContacts, setShowMobileContacts] = useState(false);

    const messagesEndRef = useRef(null);

    let currentUser = {};
    try {
        currentUser = JSON.parse(localStorage.getItem("user") || "{}");
    } catch (error) {
        console.error("Invalid user data in localStorage:", error);
        currentUser = {};
    }

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const fetchConversations = useCallback(async () => {
        if (!currentUser.id) return;

        try {
            setLoading(true);
            const response = await api.get(`/messages/conversations/${currentUser.id}`);
            if (response.data.success) {
                setConversations(response.data.conversations || []);
            }
        } catch (err) {
            console.error("Fetch conversations error:", err);
            setError("Erreur lors du chargement des conversations");
        } finally {
            setLoading(false);
        }
    }, [currentUser.id]);

    const fetchAllUsers = useCallback(async () => {
        if (!currentUser.id) return;

        try {
            setUsersLoading(true);
            const response = await api.get("/adminUsers");
            const users = (response.data.users || response.data || []).filter(
                (u) => u.id !== currentUser.id
            );
            setAllUsers(users);
        } catch (err) {
            console.error("Fetch users error:", err);
        } finally {
            setUsersLoading(false);
        }
    }, [currentUser.id]);

    const fetchMessages = useCallback(async (id) => {
        try {
            setMessagesLoading(true);
            const response = await api.get(`/messages/${id}`);
            if (response.data.success) {
                setMessages(response.data.messages || []);
            }
        } catch (err) {
            console.error("Fetch messages error:", err);
            setError("Erreur lors du chargement des messages");
        } finally {
            setMessagesLoading(false);
        }
    }, []);

    const markAsRead = useCallback(async (id) => {
        if (!currentUser.id) return;

        try {
            await api.patch(`/messages/read/${id}`, { currentUserId: currentUser.id });

            setConversations((prev) =>
                prev.map((conv) =>
                    conv.id === id ? { ...conv, unread_count: 0 } : conv
                )
            );
        } catch (err) {
            console.error("Mark as read error:", err);
        }
    }, [currentUser.id]);

    useEffect(() => {
        fetchConversations();
        fetchAllUsers();
    }, [fetchConversations, fetchAllUsers]);

    useEffect(() => {
        if (selectedId) {
            fetchMessages(selectedId);
            markAsRead(selectedId);
        }
    }, [selectedId, fetchMessages, markAsRead]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleOpenConversation = async (otherUserId) => {
        try {
            const response = await api.post("/messages/conversation", {
                userA: currentUser.id,
                userB: otherUserId
            });

            if (response.data.success) {
                const conv = response.data.conversation;

                setConversations((prev) => {
                    const exists = prev.find((c) => c.id === conv.id);
                    return exists ? prev : [conv, ...prev];
                });

                setSelectedId(conv.id);
                setShowMobileContacts(false);
            }
        } catch (err) {
            console.error("Open conversation error:", err);
            setError("Impossible d'ouvrir la conversation");
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();

        if (!newMessage.trim() || !selectedId) return;

        const activeConv = conversations.find((c) => c.id === selectedId);
        if (!activeConv) return;

        const otherUserId =
            activeConv.user1_id === currentUser.id
                ? activeConv.user2_id
                : activeConv.user1_id;

        const messageText = newMessage.trim();

        try {
            const response = await api.post("/messages/send", {
                senderId: currentUser.id,
                receiverId: otherUserId,
                message: messageText
            });

            if (response.data.success) {
                setMessages((prev) => [...prev, response.data.message]);
                setNewMessage("");

                setConversations((prev) =>
                    prev.map((c) =>
                        c.id === selectedId
                            ? {
                                  ...c,
                                  last_message: messageText,
                                  updated_at: new Date().toISOString()
                              }
                            : c
                    )
                );
            }
        } catch (err) {
            console.error("Send message error:", err);
            setError("Erreur lors de l'envoi du message");
        }
    };

    const unreadCountByUserId = useMemo(() => {
        const counts = {};
        conversations.forEach((conv) => {
            const otherId =
                conv.user1_id === currentUser.id ? conv.user2_id : conv.user1_id;

            if (conv.unread_count > 0) {
                counts[otherId] = (counts[otherId] || 0) + conv.unread_count;
            }
        });
        return counts;
    }, [conversations, currentUser.id]);

    const filteredConversations = useMemo(() => {
        return conversations.filter((c) => {
            const otherUsername =
                c.user1_id === currentUser.id ? c.user2_username : c.user1_username;
            return otherUsername?.toLowerCase().includes(searchTerm.toLowerCase());
        });
    }, [conversations, currentUser.id, searchTerm]);

    const filteredUsers = useMemo(() => {
        return allUsers.filter(
            (u) =>
                u.username?.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
                u.first_name?.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
                u.last_name?.toLowerCase().includes(userSearchTerm.toLowerCase())
        );
    }, [allUsers, userSearchTerm]);

    const activeConversation = conversations.find((c) => c.id === selectedId);

    const otherUser = useMemo(() => {
        if (!activeConversation) return null;

        const isUser1 = activeConversation.user1_id === currentUser.id;

        return {
            id: activeConversation.other_user_id || (isUser1 ? activeConversation.user2_id : activeConversation.user1_id),
            username: activeConversation.other_username || (isUser1 ? activeConversation.user2_username : activeConversation.user1_username),
            role: activeConversation.other_role || (isUser1 ? activeConversation.user2_role : activeConversation.user1_role),
            first_name: activeConversation.other_first_name || (isUser1 ? activeConversation.user2_first_name : activeConversation.user1_first_name),
            last_name: activeConversation.other_last_name || (isUser1 ? activeConversation.user2_last_name : activeConversation.user1_last_name)
        };
    }, [activeConversation, currentUser.id]);

    const formatTime = (dateStr) => {
        if (!dateStr) return "";
        const date = new Date(dateStr);
        return date.toLocaleTimeString("fr-FR", {
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const getDisplayName = (user) => {
        if (!user) return "Utilisateur";
        if (user.first_name && user.last_name) return `${user.first_name} ${user.last_name}`;
        if (user.first_name) return user.first_name;
        return user.username || "Utilisateur";
    };

    const getRoleIcon = (role) => {
        switch (role) {
            case "admin":
                return <Crown size={12} />;
            case "agent de securité":
                return <Shield size={12} />;
            case "resident":
                return <GraduationCap size={12} />;
            default:
                return <Database size={12} />;
        }
    };

    const getRoleLabel = (role) => {
        switch (role) {
            case "resident":
                return "Résident";
            case "agent de securité":
                return "Sécurité";
            case "agent de maintenance":
                return "Maintenance";
            case "admin":
                return "Admin";
            default:
                return role || "Utilisateur";
        }
    };

    return (
        <>
            <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
                <div className="flex h-[calc(100vh-10rem)] min-h-[620px] overflow-hidden">
                    {/* Left panel */}
                    <div
                        className={`${
                            selectedId && !showMobileContacts ? "hidden md:flex" : "flex"
                        } w-full flex-col border-r border-slate-200 bg-white md:w-80 xl:w-96`}
                    >
                        <div className="border-b border-slate-100 p-4 sm:p-5">
                            <div className="mb-4 flex items-center justify-between">
                                <div>
                                    <h1 className="text-xl font-black tracking-tight text-slate-900">
                                        Messages
                                    </h1>
                                    <p className="text-xs text-slate-400">
                                        Conversations récentes
                                    </p>
                                </div>

                                <button
                                    onClick={() => setShowMobileContacts(true)}
                                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition hover:bg-indigo-100 md:hidden"
                                >
                                    <UserPlus size={18} />
                                </button>
                            </div>

                            <div className="relative">
                                <Search
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    size={17}
                                />
                                <input
                                    type="text"
                                    placeholder="Rechercher une conversation..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
                                />
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto">
                            {loading ? (
                                <div className="flex h-full flex-col items-center justify-center gap-3 p-8">
                                    <Loader2 className="animate-spin text-indigo-600" size={30} />
                                    <p className="text-sm font-medium text-slate-500">
                                        Chargement...
                                    </p>
                                </div>
                            ) : filteredConversations.length === 0 ? (
                                <div className="p-10 text-center">
                                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-slate-50">
                                        <MessageSquare size={30} className="text-slate-300" />
                                    </div>
                                    <p className="font-bold text-slate-500">
                                        Aucune discussion
                                    </p>
                                    <p className="mt-1 text-xs text-slate-400">
                                        Cliquez sur un contact pour démarrer
                                    </p>
                                </div>
                            ) : (
                                filteredConversations.map((conv) => {
                                    const isActive = selectedId === conv.id;
                                    const isUser1 = conv.user1_id === currentUser.id;
                                    const otherUserInfo = {
                                        username: conv.other_username || (isUser1 ? conv.user2_username : conv.user1_username),
                                        first_name: conv.other_first_name || (isUser1 ? conv.user2_first_name : conv.user1_first_name),
                                        last_name: conv.other_last_name || (isUser1 ? conv.user2_last_name : conv.user1_last_name),
                                        role: conv.other_role || (isUser1 ? conv.user2_role : conv.user1_role)
                                    };
                                    const otherDisplayName = getDisplayName(otherUserInfo);

                                    return (
                                        <button
                                            key={conv.id}
                                            onClick={() => {
                                                setSelectedId(conv.id);
                                                setShowMobileContacts(false);
                                            }}
                                            className={`relative flex w-full items-center gap-3 px-4 py-4 text-left transition ${
                                                isActive ? "bg-indigo-50" : "hover:bg-slate-50"
                                            }`}
                                        >
                                            {isActive && (
                                                <div className="absolute left-0 top-0 h-full w-1 rounded-r-full bg-indigo-600" />
                                            )}

                                            <div className="relative shrink-0">
                                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-100 to-sky-50 font-black text-indigo-700">
                                                    {(otherUserInfo.first_name?.[0] || otherUserInfo.username?.[0] || "U").toUpperCase()}
                                                </div>
                                                <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <div className="mb-0.5 flex items-center justify-between gap-3">
                                                    <span className="truncate text-sm font-bold text-slate-800">
                                                        {otherDisplayName}
                                                    </span>
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="text-indigo-400">
                                                            {getRoleIcon(otherUserInfo.role)}
                                                        </span>
                                                        <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                                                            {getRoleLabel(otherUserInfo.role)}
                                                        </span>
                                                        <span className="text-[10px] text-slate-300 mx-1">•</span>
                                                        <span className="text-[10px] font-medium text-slate-400">
                                                            {formatTime(conv.updated_at)}
                                                        </span>
                                                    </div>
                                                </div>

                                                <p
                                                    className={`truncate text-xs ${
                                                        conv.unread_count > 0
                                                            ? "font-semibold text-indigo-600"
                                                            : "text-slate-500"
                                                    }`}
                                                >
                                                    {conv.last_message || "Nouvelle conversation"}
                                                </p>
                                            </div>

                                            {conv.unread_count > 0 && (
                                                <div className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-indigo-600 px-1.5 text-[10px] font-bold text-white">
                                                    {conv.unread_count}
                                                </div>
                                            )}
                                        </button>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* Center panel */}
                    <div
                        className={`${
                            !selectedId || showMobileContacts ? "hidden md:flex" : "flex"
                        } flex-1 flex-col bg-slate-50`}
                    >
                        {selectedId ? (
                            <>
                                {/* Chat header */}
                                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 sm:px-5">
                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() => setSelectedId(null)}
                                            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 md:hidden"
                                        >
                                            <ChevronLeft size={20} />
                                        </button>

                                        <div className="relative">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-600 font-black text-white shadow-md">
                                                {otherUser?.username?.[0]?.toUpperCase() || "U"}
                                            </div>
                                            <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
                                        </div>

                                        <div className="min-w-0">
                                            <h2 className="truncate text-base font-black text-slate-900 sm:text-lg">
                                                {getDisplayName(otherUser)}
                                            </h2>
                                            <div className="mt-0.5 flex items-center gap-1.5">
                                                <Circle
                                                    size={8}
                                                    className="fill-emerald-500 text-emerald-500"
                                                />
                                                <span className="truncate text-[11px] font-medium text-slate-400">
                                                    En ligne • {getDisplayName(otherUser)} • {getRoleLabel(otherUser?.role)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-1">
                                        <button
                                            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 lg:hidden"
                                            onClick={() => setShowMobileContacts(true)}
                                        >
                                            <Users size={18} />
                                        </button>

                                        <button className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-600">
                                            <MoreVertical size={18} />
                                        </button>
                                    </div>
                                </div>

                                {/* Messages */}
                                <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-5">
                                    {messagesLoading && messages.length === 0 ? (
                                        <div className="flex h-full items-center justify-center">
                                            <Loader2 className="animate-spin text-indigo-600" size={30} />
                                        </div>
                                    ) : messages.length === 0 ? (
                                        <div className="flex h-full flex-col items-center justify-center text-center">
                                            <MessageSquare size={44} className="mb-3 text-slate-300" />
                                            <p className="text-sm font-medium text-slate-400">
                                                Aucun message pour l'instant
                                            </p>
                                            <p className="text-xs text-slate-300">
                                                Soyez le premier à écrire
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            {messages.map((msg, idx) => {
                                                const isMine = msg.sender_id === currentUser.id;
                                                const showDate =
                                                    idx === 0 ||
                                                    new Date(messages[idx - 1].created_at).toLocaleDateString() !==
                                                        new Date(msg.created_at).toLocaleDateString();

                                                return (
                                                    <div key={msg.id}>
                                                        {showDate && (
                                                            <div className="mb-4 flex justify-center">
                                                                <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[10px] font-medium text-slate-400 shadow-sm">
                                                                    {new Date(msg.created_at).toLocaleDateString(
                                                                        "fr-FR",
                                                                        {
                                                                            weekday: "long",
                                                                            day: "numeric",
                                                                            month: "long"
                                                                        }
                                                                    )}
                                                                </span>
                                                            </div>
                                                        )}

                                                        <div
                                                            className={`flex ${
                                                                isMine ? "justify-end" : "justify-start"
                                                            }`}
                                                        >
                                                            <div
                                                                className={`max-w-[86%] rounded-3xl px-4 py-3 shadow-sm sm:max-w-[75%] ${
                                                                    isMine
                                                                        ? "rounded-br-md bg-indigo-600 text-white"
                                                                        : "rounded-bl-md border border-slate-200 bg-white text-slate-700"
                                                                }`}
                                                            >
                                                                <p className={`text-[10px] font-bold mb-1 ${isMine ? 'text-indigo-200' : 'text-slate-400'}`}>
                                                                    {isMine ? 'Vous' : getDisplayName(otherUser)}
                                                                </p>
                                                                <p className="text-sm leading-relaxed">
                                                                    {msg.message}
                                                                </p>

                                                                <div
                                                                    className={`mt-1.5 flex items-center gap-1 text-[10px] ${
                                                                        isMine
                                                                            ? "justify-end text-indigo-100"
                                                                            : "text-slate-400"
                                                                    }`}
                                                                >
                                                                    <span>{formatTime(msg.created_at)}</span>
                                                                    {isMine &&
                                                                        (msg.is_read ? (
                                                                            <div className="flex items-center gap-0.5 text-indigo-200">
                                                                                <CheckCircle2 size={11} />
                                                                                <span className="text-[9px] font-bold uppercase tracking-tighter">Lu</span>
                                                                            </div>
                                                                        ) : (
                                                                            <div className="flex items-center gap-0.5 text-indigo-300">
                                                                                <Check size={11} />
                                                                                <span className="text-[9px] font-bold uppercase tracking-tighter">Envoyé</span>
                                                                            </div>
                                                                        ))}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                            <div ref={messagesEndRef} />
                                        </div>
                                    )}
                                </div>

                                {/* Input */}
                                <div className="border-t border-slate-200 bg-white p-3 sm:p-4">
                                    <form
                                        onSubmit={handleSendMessage}
                                        className="flex items-center gap-2 rounded-3xl border border-slate-200 bg-slate-100 p-2 focus-within:ring-4 focus-within:ring-indigo-100"
                                    >
                                        <input
                                            type="text"
                                            placeholder="Écrivez votre message..."
                                            value={newMessage}
                                            onChange={(e) => setNewMessage(e.target.value)}
                                            className="flex-1 bg-transparent px-3 py-2 text-sm text-slate-700 outline-none"
                                        />
                                        <button
                                            type="submit"
                                            disabled={!newMessage.trim()}
                                            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            <Send size={18} />
                                        </button>
                                    </form>
                                </div>
                            </>
                        ) : (
                            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                                <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-[28px] bg-indigo-50">
                                    <MessageSquare size={44} className="text-indigo-400" />
                                </div>
                                <h2 className="text-2xl font-black text-slate-800">
                                    Bienvenue, {currentUser.username || "Utilisateur"} 👋
                                </h2>
                                <p className="mt-2 max-w-sm text-sm text-slate-400">
                                    Sélectionnez une conversation ou commencez à discuter avec un contact.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Right panel contacts */}
                    <div
                        className={`${
                            showMobileContacts ? "fixed inset-0 z-40 flex bg-white" : "hidden xl:flex"
                        } w-full flex-col border-l border-slate-200 bg-white xl:w-96`}
                    >
                        <div className="border-b border-slate-100 p-4 sm:p-5">
                            <div className="mb-4 flex items-center justify-between">
                                <div>
                                    <h2 className="text-lg font-black text-slate-900">Contacts</h2>
                                    <p className="text-xs text-slate-400">Démarrer une discussion</p>
                                </div>

                                {showMobileContacts && (
                                    <button
                                        onClick={() => setShowMobileContacts(false)}
                                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                                    >
                                        <X size={20} />
                                    </button>
                                )}
                            </div>

                            <div className="relative">
                                <Search
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    size={16}
                                />
                                <input
                                    type="text"
                                    placeholder="Chercher un contact..."
                                    value={userSearchTerm}
                                    onChange={(e) => setUserSearchTerm(e.target.value)}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
                                />
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-2">
                            {usersLoading ? (
                                <div className="flex justify-center py-10">
                                    <Loader2 className="animate-spin text-slate-400" size={24} />
                                </div>
                            ) : filteredUsers.length === 0 ? (
                                <div className="py-10 text-center text-sm text-slate-400">
                                    Aucun contact trouvé
                                </div>
                            ) : (
                                <div className="space-y-1">
                                    {filteredUsers.map((u) => {
                                        const unread = unreadCountByUserId[u.id] || 0;

                                        return (
                                            <button
                                                key={u.id}
                                                onClick={() => handleOpenConversation(u.id)}
                                                className="relative flex w-full items-center gap-3 rounded-2xl p-3 text-left transition hover:bg-slate-50"
                                            >
                                                <div className="relative shrink-0">
                                                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 font-bold text-slate-600 transition group-hover:bg-indigo-100 group-hover:text-indigo-600">
                                                        {(u.first_name?.[0] || u.username?.[0] || "U").toUpperCase()}
                                                    </div>
                                                    <div className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-semibold text-slate-700">
                                                        {getDisplayName(u)}
                                                    </p>
                                                    <div className="mt-0.5 flex items-center gap-1">
                                                        <span className="text-indigo-400">
                                                            {getRoleIcon(u.role)}
                                                        </span>
                                                        <span className="text-[10px] uppercase tracking-[0.15em] text-slate-400">
                                                            {getRoleLabel(u.role)}
                                                        </span>
                                                    </div>
                                                </div>

                                                {unread > 0 && (
                                                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                                                        {unread}
                                                    </div>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {error && (
                <div className="fixed bottom-5 right-5 z-50 max-w-sm">
                    <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-white px-4 py-3 shadow-2xl">
                        <AlertCircle size={18} className="text-rose-500" />
                        <p className="flex-1 text-sm font-medium text-slate-700">{error}</p>
                        <button
                            onClick={() => setError("")}
                            className="text-slate-400 transition hover:text-slate-600"
                        >
                            <X size={16} />
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}