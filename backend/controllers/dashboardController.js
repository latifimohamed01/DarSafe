const User = require('../models/User');
const Incident = require('../models/Incident');
const Event = require('../models/Event');
const Conversation = require('../models/Conversation');

exports.getDashboardStats = async (req, res) => {
    try {
        const { role, id } = req.user;

        let stats = {
            usersPending: 0,
            incidentsPending: 0,
            eventsPending: 0,
            unreadMessages: 0,
        };

        // 1. Unread Messages (Available to everyone)
        const conversations = await Conversation.findAllForUser(id);
        stats.unreadMessages = conversations.reduce((acc, curr) => acc + (curr.unread_count || 0), 0);

        // 2. Incidents
        let incidentsList = [];
        if (role === 'admin') {
            incidentsList = await Incident.findAll();
        } else if (role === 'agent de maintenance' || role === 'maintenance') {
            const all = await Incident.findAll();
            incidentsList = all.filter(i => i.category === 'Maintenance' || i.user_id === id);
        } else if (role === 'agent de securité' || role === 'security') {
            const all = await Incident.findAll();
            incidentsList = all.filter(i => i.category === 'Security' || i.user_id === id);
        } else {
            incidentsList = await Incident.findByUserId(id);
        }
        stats.incidentsPending = incidentsList.filter(i => i.status === 'Pending').length;

        // 3. Events
        let eventsList = [];
        if (role === 'admin') {
            eventsList = await Event.findAll();
        } else {
            eventsList = await Event.findByUserId(id);
        }
        stats.eventsPending = eventsList.filter(e => e.status === 'Pending').length;

        // 4. Pending Users (Admin only)
        if (role === 'admin') {
            const allUsers = await User.findAll();
            stats.usersPending = allUsers.filter(u => u.status === 'pending').length;
        }

        // Return recent activity (we take the top 3 latest items across messages, incidents and events)
        const allActivity = [];

        incidentsList.slice(0, 5).forEach(inc => {
            allActivity.push({
                id: `inc-${inc.id}`,
                type: 'incident',
                title: inc.title,
                status: inc.status,
                date: inc.created_at
            });
        });

        eventsList.slice(0, 5).forEach(ev => {
            allActivity.push({
                id: `ev-${ev.id}`,
                type: 'event',
                title: ev.title,
                status: ev.status,
                date: ev.created_at
            });
        });

        // Sort recent activity strictly by date descending
        allActivity.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        res.status(200).json({ 
            success: true, 
            stats,
            recentActivity: allActivity.slice(0, 6)
        });

    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
