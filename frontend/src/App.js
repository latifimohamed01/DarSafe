import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminUsers from './pages/admin/AdminUsers';
import AdminApprovals from './pages/admin/AdminApprovals';
import AdminVisitorHistory from './pages/admin/AdminVisitorHistory';
import AdminLayout from './components/AdminLayout';
import ConversationsPage from './pages/Conversation';
import ReportIncident from './pages/ReportIncident';
import IncidentsList from './pages/IncidentsList';
import ScheduleEvent from './pages/ScheduleEvent';
import EventsDashboard from './pages/EventsDashboard';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';

import SharedAreas from './pages/SharedAreas';
import MyBookings from './pages/MyBookings';
import Dashboard from './pages/Dashboard';
import EmergencyButton from './components/EmergencyButton';
import MyQRCode from './pages/MyQRCode';
import VisitorManagement from './pages/VisitorManagement';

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
        <ThemeProvider>
            <LanguageProvider>
                <Router>
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />

                        <Route
                            path="/dashboard"
                            element={
                                <ProtectedRoute>
                                    <Dashboard />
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
                            path="/admin/visitor-history"
                            element={
                                <AdminRoute>
                                    <AdminVisitorHistory />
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

                        <Route
                            path="/incidents"
                            element={
                                <ProtectedRoute>
                                    <IncidentsList />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/report-incident"
                            element={
                                <ProtectedRoute>
                                    <ReportIncident />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/events"
                            element={
                                <ProtectedRoute>
                                    <EventsDashboard />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/schedule-event"
                            element={
                                <ProtectedRoute>
                                    <ScheduleEvent />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/shared-areas"
                            element={
                                <ProtectedRoute>
                                    <SharedAreas />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/my-bookings"
                            element={
                                <ProtectedRoute>
                                    <MyBookings />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/my-qrcode"
                            element={
                                <ProtectedRoute>
                                    <MyQRCode />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/visitors"
                            element={
                                <ProtectedRoute>
                                    <VisitorManagement />
                                </ProtectedRoute>
                            }
                        />

                        <Route path="/" element={<Navigate to="/login" replace />} />
                    </Routes>
                    <EmergencyButton />
                </Router>
            </LanguageProvider>
        </ThemeProvider>
    );
}

export default App;