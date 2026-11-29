const Event = require('../models/Event');

exports.createEvent = async (req, res) => {
    try {
        const { title, description, eventDate, startTime, endTime, location } = req.body;
        const userId = req.user.id;

        if (!title || !eventDate || !startTime || !endTime) {
            return res.status(400).json({ success: false, message: 'Please provide title, eventDate, startTime, and endTime' });
        }

        const event = await Event.create(userId, title, description, eventDate, startTime, endTime, location);
        res.status(201).json({ success: true, event });
    } catch (error) {
        console.error('Error creating event:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getEvents = async (req, res) => {
    try {
        const { role, id } = req.user;
        let events;

        if (role === 'admin') {
            events = await Event.findAll();
        } else {
            // Residents or specific agents can only see their own scheduled events
            // Adjust if security/maintenance agents need to see events (usually they don't, unless specified)
            events = await Event.findByUserId(id);
        }

        res.status(200).json({ success: true, events });
    } catch (error) {
        console.error('Error fetching events:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.updateEventStatus = async (req, res) => {
    try {
        const { id: eventId } = req.params;
        const { status } = req.body;
        const { role } = req.user;

        // Ensure only 'admin' can approve or refuse events
        if (role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Not authorized to update event status' });
        }

        const validStatuses = ['Pending', 'Approved', 'Refused'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status' });
        }

        const updatedEvent = await Event.updateStatus(eventId, status);
        if (!updatedEvent) {
            return res.status(404).json({ success: false, message: 'Event not found' });
        }

        res.status(200).json({ success: true, event: updatedEvent });
    } catch (error) {
        console.error('Error updating event:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
