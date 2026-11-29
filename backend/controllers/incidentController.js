const Incident = require('../models/Incident');

exports.createIncident = async (req, res) => {
    try {
        const { title, description, category, priority } = req.body;
        const userId = req.user.id;

        if (!title || !description || !category) {
            return res.status(400).json({ success: false, message: 'Please provide title, description, and category' });
        }

        const incident = await Incident.create(userId, title, description, category, priority);
        
        res.status(201).json({ success: true, incident });
    } catch (error) {
        console.error('Error creating incident:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getIncidents = async (req, res) => {
    try {
        const { role, id } = req.user;
        let incidents;

        if (role === 'admin') {
            incidents = await Incident.findAll();
        } else if (role === 'agent de maintenance' || role === 'maintenance') {
            const allIncidents = await Incident.findAll();
            incidents = allIncidents.filter(i => i.category === 'Maintenance' || i.user_id === id);
        } else if (role === 'agent de securité' || role === 'security') {
            const allIncidents = await Incident.findAll();
            incidents = allIncidents.filter(i => i.category === 'Security' || i.user_id === id);
        } else {
            // Residents can only see their own
            incidents = await Incident.findByUserId(id);
        }

        res.status(200).json({ success: true, incidents });
    } catch (error) {
        console.error('Error fetching incidents:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.updateIncidentStatus = async (req, res) => {
    try {
        const { id: incidentId } = req.params;
        const { status } = req.body;
        const { role, id: userId } = req.user;

        // Only staff/admin should update status
        const isStaff = ['admin', 'security', 'maintenance', 'agent de securité', 'agent de maintenance'].includes(role);
        if (!isStaff) {
            return res.status(403).json({ success: false, message: 'Not authorized to update status' });
        }

        const updatedIncident = await Incident.updateStatus(incidentId, status);
        if (!updatedIncident) {
            return res.status(404).json({ success: false, message: 'Incident not found' });
        }

        res.status(200).json({ success: true, incident: updatedIncident });
    } catch (error) {
        console.error('Error updating incident:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
