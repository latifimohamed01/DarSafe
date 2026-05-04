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

                setConversations((prev) => {
                    const updated = prev.map((c) =>
                        c.id === selectedId
                            ? {
                                  ...c,
                                  last_message: messageText,
                                  updated_at: new Date().toISOString()
                              }
                            : c
                    );
                    return updated.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
                });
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
        const filtered = conversations.filter((c) => {
            const otherUsername =
                c.user1_id === currentUser.id ? c.user2_username : c.user1_username;
            return otherUsername?.toLowerCase().includes(searchTerm.toLowerCase());
        });

        // Ensure unread messages and most recent messages sort to the top
        return filtered.sort((a, b) => {
            const getTime = (str) => {
                if (!str) return 0;
                const safeStr = str.includes('T') ? str : str.replace(' ', 'T') + 'Z';
                return new Date(safeStr).getTime() || 0;
            };

            const dateA = getTime(a.last_message_time || a.updated_at);
            const dateB = getTime(b.last_message_time || b.updated_at);
            return dateB - dateA;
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
            <div className="overflow-hidden rounded-3xl border border-white/5 bg-neo-panel shadow-[0_0_30px_rgba(0,0,0,0.5)] backdrop-blur-md animate-in fade-in zoom-in-95 duration-500">
                <div className="flex h-[calc(100vh-10rem)] min-h-[620px] overflow-hidden">
                    {/* Left panel */}
                    <div
                        className={`${
                            selectedId && !showMobileContacts ? "hidden md:flex" : "flex"
                        } w-full flex-col border-r border-white/10 bg-black/50 md:w-80 xl:w-96`}
                    >
                        <div className="border-b border-white/10 p-4 sm:p-5">
                            <div className="mb-4 flex items-center justify-between">
                                <div>
                                    <h1 className="text-xl font-black uppercase tracking-widest text-shadow-[0_0_10px_#958CE8] text-white">
                                        Comms Link
                                    </h1>
                                    <p className="text-[10px] uppercase font-bold tracking-widest text-soft-purple/70">
                                        Recent Uplinks
                                    </p>
                                </div>

                                <button
                                    onClick={() => setShowMobileContacts(true)}
                                    className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-soft-purple/10 text-soft-purple transition hover:bg-soft-purple/20 border border-soft-purple/30 md:hidden"
                                >
                                    <UserPlus size={18} />
                                </button>
                            </div>

                            <div className="relative">
                                <Search
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-soft-purple/50"
                                    size={17}
                                />
                                <input
                                    type="text"
                                    placeholder="Trace signal..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full rounded-3xl border border-white/10 bg-black/50 py-2.5 pl-10 pr-4 text-sm font-bold tracking-wide text-white placeholder-slate-500 outline-none transition focus:border-soft-purple focus:bg-black/80 focus:ring-2 focus:ring-soft-purple/50 shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]"
                                />
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto custom-scrollbar">
                            {loading ? (
                                <div className="flex h-full flex-col items-center justify-center gap-3 p-8">
                                    <Loader2 className="animate-spin text-soft-purple" size={30} />
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-soft-purple animate-pulse">
                                        Establishing Link...
                                    </p>
                                </div>
                            ) : filteredConversations.length === 0 ? (
                                <div className="p-10 text-center">
                                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-white/5 border border-white/10 shadow-[0_4px_15px_rgba(255,255,255,0.05)]">
                                        <MessageSquare size={30} className="text-white/20" />
                                    </div>
                                    <p className="font-black uppercase tracking-widest text-shadow-[0_0_10px_rgba(255,255,255,0.2)] text-white">
                                        No Comms Detected
                                    </p>
                                    <p className="mt-1 text-[10px] uppercase font-bold tracking-widest text-slate-500">
                                        Select node to initiate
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
                                                isActive ? "bg-soft-purple/10" : "hover:bg-white/5"
                                            }`}
                                        >
                                            {isActive && (
                                                <div className="absolute left-0 top-0 h-full w-1 rounded-r-full bg-soft-purple shadow-[0_0_10px_#958CE8]" />
                                            )}

                                            <div className="relative shrink-0">
                                                <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-black border border-white/10 font-black text-white shadow-[0_4px_15px_rgba(255,255,255,0.05)]">
                                                    {(otherUserInfo.first_name?.[0] || otherUserInfo.username?.[0] || "U").toUpperCase()}
                                                </div>
                                                <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-2xl border-2 border-black bg-light-blue shadow-[0_0_5px_#FACC15]" />
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <div className="mb-0.5 flex items-center justify-between gap-3">
                                                    <span className="truncate text-sm font-black uppercase text-white tracking-wide">
                                                        {otherDisplayName}
                                                    </span>
                                                    <div className="flex items-center gap-1.5">
                                                        <span className={
                                                            otherUserInfo.role === 'admin' ? "text-purple-400" :
                                                            otherUserInfo.role === 'resident' ? "text-blue-400" :
                                                            otherUserInfo.role === 'agent de securité' ? "text-rose-400" :
                                                            otherUserInfo.role === 'agent de maintenance' ? "text-amber-400" :
                                                            "text-slate-400"
                                                        }>
                                                            {getRoleIcon(otherUserInfo.role)}
                                                        </span>
                                                        <span className="text-[8px] font-black tracking-widest text-soft-purple uppercase">
                                                            {formatTime(conv.updated_at)}
                                                        </span>
                                                    </div>
                                                </div>

                                                <p
                                                    className={`truncate text-[10px] font-bold tracking-wide uppercase ${
                                                        conv.unread_count > 0
                                                            ? "text-soft-purple"
                                                            : "text-slate-500"
                                                    }`}
                                                >
                                                    {conv.last_message || "New Entry"}
                                                </p>
                                            </div>

                                            {conv.unread_count > 0 && (
                                                <div className="flex h-5 min-w-[20px] items-center justify-center rounded-2xl bg-soft-purple px-1.5 text-[10px] font-black text-black shadow-[0_0_10px_#958CE8]">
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
                        } flex-1 flex-col bg-black`}
                    >
                        {selectedId ? (
                            <>
                                {/* Chat header */}
                                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-black/60 backdrop-blur-md px-4 py-4 sm:px-5">
                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() => setSelectedId(null)}
                                            className="inline-flex h-10 w-10 items-center justify-center rounded-2xl text-slate-500 transition hover:bg-white/5 hover:text-white md:hidden"
                                        >
                                            <ChevronLeft size={20} />
                                        </button>

                                        <div className="relative">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-3xl bg-black border border-white/10 font-black text-white shadow-[0_4px_15px_rgba(255,255,255,0.05)]">
                                                {otherUser?.username?.[0]?.toUpperCase() || "U"}
                                            </div>
                                            <div className="absolute bottom-0 right-0 h-3 w-3 rounded-2xl border-2 border-black bg-light-blue shadow-[0_0_5px_#FACC15]" />
                                        </div>

                                        <div className="min-w-0">
                                            <h2 className="truncate text-base font-black uppercase tracking-wide text-white sm:text-lg">
                                                {getDisplayName(otherUser)}
                                            </h2>
                                            <div className="mt-0.5 flex items-center gap-1.5">
                                                <Circle
                                                    size={8}
                                                    className="fill-light-blue text-light-blue shadow-[0_0_5px_#FACC15]"
                                                />
                                                <span className="truncate text-[10px] uppercase font-bold tracking-widest text-slate-400">
                                                    Linked • {getRoleLabel(otherUser?.role)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-1">
                                        <button
                                            className="inline-flex h-10 w-10 items-center justify-center rounded-2xl text-slate-500 transition hover:bg-white/5 hover:text-white lg:hidden"
                                            onClick={() => setShowMobileContacts(true)}
                                        >
                                            <Users size={18} />
                                        </button>

                                        <button className="inline-flex h-10 w-10 items-center justify-center rounded-2xl text-slate-500 transition hover:bg-white/5 hover:text-white">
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
                                                                <span className="rounded-2xl border border-white/10 bg-black/50 px-4 py-1.5 text-[8px] font-black uppercase tracking-[0.2em] text-slate-500 shadow-sm backdrop-blur-sm">
                                                                    {new Date(msg.created_at).toLocaleDateString(
                                                                        "en-US",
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
                                                                className={`max-w-[86%] rounded-3xl px-5 py-4 shadow-sm sm:max-w-[75%] ${
                                                                    isMine
                                                                        ? "rounded-br-sm bg-soft-purple/20 border border-soft-purple/30 text-soft-purple shadow-[0_4px_15px_rgba(149,140,232,0.1)]"
                                                                        : "rounded-bl-sm border border-white/10 bg-black/60 text-white backdrop-blur-sm shadow-[0_4px_15px_rgba(255,255,255,0.05)]"
                                                                }`}
                                                            >
                                                                <p className={`text-[8px] uppercase font-black tracking-widest mb-1.5 opacity-70`}>
                                                                    {isMine ? 'You' : getDisplayName(otherUser)}
                                                                </p>
                                                                <p className="text-sm font-bold tracking-wide leading-relaxed">
                                                                    {msg.message}
                                                                </p>

                                                                <div
                                                                    className={`mt-2 flex items-center gap-2 text-[8px] font-black uppercase tracking-widest ${
                                                                        isMine
                                                                            ? "justify-end text-soft-purple/70"
                                                                            : "text-slate-500"
                                                                    }`}
                                                                >
                                                                    <span>{formatTime(msg.created_at)}</span>
                                                                    {isMine &&
                                                                        (msg.is_read ? (
                                                                            <div className="flex items-center gap-1 text-soft-purple">
                                                                                <CheckCircle2 size={11} className="drop-shadow-[0_0_5px_currentColor]" />
                                                                                <span>Read</span>
                                                                            </div>
                                                                        ) : (
                                                                            <div className="flex items-center gap-1 text-soft-purple/50">
                                                                                <Check size={11} />
                                                                                <span>Sent</span>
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
                                <div className="border-t border-white/10 bg-black/60 p-3 sm:p-4 backdrop-blur-md">
                                    <form
                                        onSubmit={handleSendMessage}
                                        className="flex items-center gap-2 rounded-3xl border border-white/10 bg-black/50 p-2 focus-within:border-soft-purple focus-within:ring-2 focus-within:ring-soft-purple/50 transition-all shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]"
                                    >
                                        <input
                                            type="text"
                                            placeholder="Transmit datagram..."
                                            value={newMessage}
                                            onChange={(e) => setNewMessage(e.target.value)}
                                            className="flex-1 bg-transparent px-4 py-2.5 text-sm font-bold tracking-wide text-white placeholder-slate-500 outline-none"
                                        />
                                        <button
                                            type="submit"
                                            disabled={!newMessage.trim()}
                                            className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-soft-purple/20 border border-soft-purple/50 text-soft-purple shadow-[0_4px_15px_rgba(149,140,232,0.2)] transition hover:bg-soft-purple hover:text-black disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-soft-purple/20 disabled:hover:text-soft-purple"
                                        >
                                            <Send size={18} />
                                        </button>
                                    </form>
                                </div>
                            </>
                        ) : (
                            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                                <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl border border-white/10 bg-white/5 shadow-[0_4px_15px_rgba(255,255,255,0.05)]">
                                    <MessageSquare size={44} className="text-white/20" />
                                </div>
                                <h2 className="text-2xl font-black uppercase tracking-widest text-white text-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
                                    Identity Verified: {currentUser.username || "Entity"}
                                </h2>
                                <p className="mt-4 max-w-sm text-[10px] font-bold uppercase tracking-widest text-slate-500 leading-relaxed">
                                    Comms terminal active. Select an entity from the network to begin secure transmission.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Right panel contacts */}
                    <div
                        className={`${
                            showMobileContacts ? "fixed inset-0 z-40 flex bg-black/90 backdrop-blur-md" : "hidden xl:flex"
                        } w-full flex-col border-l border-white/10 bg-black/50 xl:w-96`}
                    >
                        <div className="border-b border-white/10 p-4 sm:p-5">
                            <div className="mb-4 flex items-center justify-between">
                                <div>
                                    <h2 className="text-lg font-black uppercase text-white tracking-widest text-shadow-[0_0_10px_#958CE8]">Network Nodes</h2>
                                    <p className="text-[10px] uppercase font-bold text-soft-purple/70 tracking-widest">Available Entities</p>
                                </div>

                                {showMobileContacts && (
                                    <button
                                        onClick={() => setShowMobileContacts(false)}
                                        className="inline-flex h-10 w-10 items-center justify-center rounded-2xl text-slate-500 transition hover:bg-white/5 hover:text-white"
                                    >
                                        <X size={20} />
                                    </button>
                                )}
                            </div>

                            <div className="relative">
                                <Search
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-soft-purple/50"
                                    size={16}
                                />
                                <input
                                    type="text"
                                    placeholder="Search parameters..."
                                    value={userSearchTerm}
                                    onChange={(e) => setUserSearchTerm(e.target.value)}
                                    className="w-full rounded-3xl border border-white/10 bg-black/50 py-2.5 pl-9 pr-3 text-sm font-bold tracking-wide text-white placeholder-slate-500 outline-none transition focus:border-soft-purple focus:bg-black/80 focus:ring-2 focus:ring-soft-purple/50 shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]"
                                />
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
                            {usersLoading ? (
                                <div className="flex justify-center py-10">
                                    <Loader2 className="animate-spin text-soft-purple" size={24} />
                                </div>
                            ) : filteredUsers.length === 0 ? (
                                <div className="py-10 text-center text-[10px] font-black uppercase tracking-widest text-slate-500">
                                    No entries found
                                </div>
                            ) : (
                                <div className="space-y-1 text-white">
                                    {filteredUsers.map((u) => {
                                        const unread = unreadCountByUserId[u.id] || 0;

                                        return (
                                            <button
                                                key={u.id}
                                                onClick={() => handleOpenConversation(u.id)}
                                                className="relative flex w-full items-center gap-3 rounded-3xl p-3 text-left transition hover:bg-white/5 active:bg-white/10 group"
                                            >
                                                <div className="relative shrink-0">
                                                    <div className="flex h-11 w-11 items-center justify-center rounded-3xl bg-black border border-white/10 font-bold text-white transition shadow-[0_4px_15px_rgba(255,255,255,0.02)] group-hover:border-soft-purple/30 group-hover:text-soft-purple group-hover:shadow-[0_0_10px_#958CE8]">
                                                        {(u.first_name?.[0] || u.username?.[0] || "U").toUpperCase()}
                                                    </div>
                                                    <div className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-2xl border-2 border-black bg-light-blue shadow-[0_0_5px_#FACC15]" />
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-black uppercase tracking-wide text-slate-200 group-hover:text-white transition">
                                                        {getDisplayName(u)}
                                                    </p>
                                                    <div className="mt-0.5 flex items-center gap-1.5">
                                                        <span className={
                                                            u.role === 'admin' ? "text-purple-400" :
                                                            u.role === 'resident' ? "text-blue-400" :
                                                            u.role === 'agent de securité' ? "text-rose-400" :
                                                            u.role === 'agent de maintenance' ? "text-amber-400" :
                                                            "text-slate-400"
                                                        }>
                                                            {getRoleIcon(u.role)}
                                                        </span>
                                                        <span className="text-[8px] uppercase tracking-[0.2em] font-bold text-slate-500">
                                                            {getRoleLabel(u.role)}
                                                        </span>
                                                    </div>
                                                </div>

                                                {unread > 0 && (
                                                    <div className="flex h-5 w-5 items-center justify-center rounded-2xl bg-soft-purple text-[10px] font-black text-black shadow-[0_0_10px_#958CE8]">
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
                    <div className="flex items-start gap-3 rounded-3xl border border-rose-500/50 bg-black/80 backdrop-blur-sm px-4 py-3 shadow-[inset_0_0_10px_rgba(244,63,94,0.2)]">
                        <AlertCircle size={18} className="text-rose-400 mt-0.5" />
                        <p className="flex-1 text-[10px] font-black uppercase tracking-widest text-white">{error}</p>
                        <button
                            onClick={() => setError("")}
                            className="text-slate-500 transition hover:text-white"
                        >
                            <X size={16} />
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}