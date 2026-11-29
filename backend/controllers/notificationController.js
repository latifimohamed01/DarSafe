const Incident = require('../models/Incident');
const Event = require('../models/Event');
const Conversation = require('../models/Conversation');
const User = require('../models/User');

// @desc    Get aggregated notifications for the current user
// @route   GET /api/notifications
// @access  Private
exports.getNotifications = async (req, res) => {
    try {
        const { role, id } = req.user;
        const notifications = [];

        // ── 1. Unread messages ─────────────────────────────────────────────
        const conversations = await Conversation.findAllForUser(id);
        for (const conv of conversations) {
            const unread = conv.unread_count || 0;
        if (unread > 0) {
            const otherName = conv.other_username || 'Unknown';
            notifications.push({
                id: `msg-${conv.id}`,
                type: 'message',
                title: `New message from ${otherName}`,
                body: conv.last_message || '',
                count: unread,
                timestamp: conv.updated_at,
                ref: conv.id,
            });
        }
        }

        // ── 2. Incidents ───────────────────────────────────────────────────
        let incidents = [];
        const isAdmin = role === 'admin';
        const isMaint = role === 'agent de maintenance' || role === 'maintenance';
        const isSec   = role === 'agent de securité'   || role === 'security';

        if (isAdmin) {
            incidents = await Incident.findAll();
        } else if (isMaint) {
            const all = await Incident.findAll();
            incidents = all.filter(i => i.category === 'Maintenance' || i.user_id === id);
        } else if (isSec) {
            const all = await Incident.findAll();
            incidents = all.filter(i => i.category === 'Security' || i.user_id === id);
        } else {
            incidents = await Incident.findByUserId(id);
        }

        // Staff: pending incidents need attention
        if (isAdmin || isMaint || isSec) {
            const pending = incidents.filter(i => i.status === 'Pending');
            if (pending.length > 0) {
                notifications.push({
                    id: 'inc-pending',
                    type: 'incident',
                    title: `${pending.length} incident${pending.length > 1 ? 's' : ''} pending`,
                    body: 'Require your attention',
                    count: pending.length,
                    timestamp: pending[0]?.created_at,
                    ref: null,
                });
            }
        } else {
            // Resident: their own incidents with status updates
            const recent = incidents.filter(i => i.status !== 'Pending').slice(0, 3);
            for (const inc of recent) {
                notifications.push({
                    id: `inc-${inc.id}`,
                    type: 'incident',
                    title: `Incident "${inc.title}"`,
                    body: `Status updated to ${inc.status}`,
                    count: 1,
                    timestamp: inc.created_at,
                    ref: inc.id,
                });
            }
        }

        // ── 3. Events ──────────────────────────────────────────────────────
        let events = [];
        if (isAdmin) {
            events = await Event.findAll();
            const pending = events.filter(e => e.status === 'Pending');
            if (pending.length > 0) {
                notifications.push({
                    id: 'ev-pending',
                    type: 'event',
                    title: `${pending.length} event${pending.length > 1 ? 's' : ''} awaiting approval`,
                    body: 'Review and approve or refuse',
                    count: pending.length,
                    timestamp: pending[0]?.created_at,
                    ref: null,
                });
            }
        } else {
            events = await Event.findByUserId(id);
            const approved = events.filter(e => e.status === 'Approved').slice(0, 2);
            for (const ev of approved) {
                notifications.push({
                    id: `ev-${ev.id}`,
                    type: 'event',
                    title: `Event "${ev.title}" approved!`,
                    body: `Scheduled for ${ev.event_date}`,
                    count: 1,
                    timestamp: ev.created_at,
                    ref: ev.id,
                });
            }
        }

        // ── 4. Pending users (admin only) ──────────────────────────────────
        if (isAdmin) {
            const allUsers = await User.findAll();
            const pendingUsers = allUsers.filter(u => u.is_active === 0);
            if (pendingUsers.length > 0) {
                notifications.push({
                    id: 'users-pending',
                    type: 'user',
                    title: `${pendingUsers.length} user${pendingUsers.length > 1 ? 's' : ''} awaiting approval`,
                    body: 'Review new registrations',
                    count: pendingUsers.length,
                    timestamp: pendingUsers[0]?.created_at,
                    ref: null,
                });
            }
        }

        // Sort by timestamp desc
        notifications.sort((a, b) =>
            new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime()
        );

        const totalCount = notifications.reduce((sum, n) => sum + (n.count || 1), 0);

        res.status(200).json({
            success: true,
            totalCount,
            notifications,
        });

    } catch (error) {
        console.error('Notifications error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
