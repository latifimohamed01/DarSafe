import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminUsers from './pages/admin/AdminUsers';
import AdminApprovals from './pages/admin/AdminApprovals';
import AdminLayout from './components/AdminLayout';
import ConversationsPage from './pages/Conversation';

// General protected route: only checks if user is logged in
const ProtectedRoute = ({ children }) => {
    const user = localStorage.getItem('user');

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return <AdminLayout>{children}</AdminLayout>;
};

// Admin-only protected route
const AdminRoute = ({ children }) => {
    const userData = localStorage.getItem('user');

    if (!userData) {
        return <Navigate to="/login" replace />;
    }

    let user;
    try {
        user = JSON.parse(userData);
    } catch (error) {
        localStorage.removeItem('user');
        return <Navigate to="/login" replace />;
    }

    if (user.role !== 'admin') {
        return <Navigate to="/dashboard" replace />;
    }

    return <AdminLayout>{children}</AdminLayout>;
};

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <div className="p-8 bg-white/40 backdrop-blur-md rounded-3xl border border-white/20 shadow-xl">
                                <h1 className="text-3xl font-black text-[#0a1a2a] mb-2 tracking-tight">
                                    Bonjour! 👋
                                </h1>
                                <p className="text-slate-500 font-bold">
                                    Bienvenue sur votre console d'administration immobilière.
                                </p>
                            </div>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/admin-users"
                    element={
                        <AdminRoute>
                            <AdminUsers />
                        </AdminRoute>
                    }
                />
                <Route
                    path="/admin/approvals"
                    element={
                        <AdminRoute>
                            <AdminApprovals />
                        </AdminRoute>
                    }
                />

                <Route
                    path="/messages"
                    element={
                        <ProtectedRoute>
                            <ConversationsPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/messages"
                    element={
                        <ProtectedRoute>
                            <ConversationsPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/message"
                    element={
                        <ProtectedRoute>
                            <ConversationsPage />
                        </ProtectedRoute>
                    }
                />

                <Route path="/" element={<Navigate to="/login" replace />} />
            </Routes>
        </Router>
    );
}

export default App;