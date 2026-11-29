const crypto = require('crypto');
const QRCode = require('qrcode');
const nodemailer = require('nodemailer');
const Visitor = require('../models/Visitor');

// Email configuration
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

exports.addVisitor = async (req, res) => {
    try {
        const { name, email, expected_date } = req.body;
        
        if (!name || !expected_date) {
            return res.status(400).json({ success: false, message: 'Name and expected date are required' });
        }

        // Generate unique token for QR code
        const qr_token = crypto.randomBytes(32).toString('hex');
        
        // Add visitor to DB
        const visitor = await Visitor.create({
            resident_id: req.user.id,
            name,
            email,
            expected_date,
            qr_token
        });

        // Generate QR code Image as Data URL (base64)
        const qrDataURL = await QRCode.toDataURL(qr_token);

        // Send email if email is provided
        if (email) {
            const mailOptions = {
                from: `"BBL Residence" <${process.env.SMTP_USER}>`,
                to: email,
                subject: 'Your Access QR Code for BBL Residence',
                html: `
                    <div style="font-family: Arial, sans-serif; padding: 20px;">
                        <h2>Welcome to BBL Residence</h2>
                        <p>Hello ${name},</p>
                        <p>You have been invited by a resident to visit on ${new Date(expected_date).toLocaleDateString()}.</p>
                        <p>Please present this QR Code to the security at the entrance:</p>
                        <img src="cid:qrcode" alt="QR Code" style="width:200px;height:200px;" />
                        <p>Have a great visit!</p>
                    </div>
                `,
                attachments: [
                    {
                        filename: 'qrcode.png',
                        content: qrDataURL.split('base64,')[1],
                        encoding: 'base64',
                        cid: 'qrcode'
                    }
                ]
            };

            // Don't fail if email sending fails, just log it
            transporter.sendMail(mailOptions).catch(err => {
                console.error('Failed to send email:', err);
            });
        }

        res.status(201).json({
            success: true,
            data: visitor,
            qrCode: qrDataURL
        });
    } catch (error) {
        console.error('Add visitor error:', error);
        res.status(500).json({ success: false, message: 'Server error adding visitor' });
    }
};

exports.getVisitors = async (req, res) => {
    try {
        let visitors;
        if (req.user.role === 'admin' || req.user.role === 'security') {
            visitors = await Visitor.findAll();
        } else {
            visitors = await Visitor.findByResident(req.user.id);
        }
        
        res.status(200).json({
            success: true,
            data: visitors
        });
    } catch (error) {
        console.error('Get visitors error:', error);
        res.status(500).json({ success: false, message: 'Server error retrieving visitors' });
    }
};

exports.verifyVisitor = async (req, res) => {
    try {
        const { qr_token } = req.body;
        
        if (!qr_token) {
            return res.status(400).json({ success: false, message: 'QR token is required' });
        }

        const visitor = await Visitor.findByToken(qr_token);

        if (!visitor) {
            return res.status(404).json({ success: false, message: 'Invalid or unknown QR code' });
        }

        // 1-Day Expiration Check
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Start of today

        const expectedDate = new Date(visitor.expected_date);
        expectedDate.setHours(0, 0, 0, 0); // Start of expected_date
        
        // Calculate difference in days
        const diffTime = Math.abs(today - expectedDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 

        if (today > expectedDate && diffDays > 1) {
            // It has been more than 1 day since expected date
            return res.status(400).json({ success: false, message: 'QR code expired (visit limit is 1 day)' });
        }

        if (visitor.status === 'completed') {
            return res.status(400).json({ success: false, message: 'QR code has already been used and completed' });
        }

        const updatedVisitor = await Visitor.updateStatus(visitor.id, 'arrived');

        res.status(200).json({
            success: true,
            message: 'Visitor verified successfully',
            data: updatedVisitor
        });
    } catch (error) {
        console.error('Verify visitor error:', error);
        res.status(500).json({ success: false, message: 'Server error verifying visitor' });
    }
};

exports.deleteVisitor = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Visitor.delete(id);
        
        if (!deleted) {
            return res.status(404).json({ success: false, message: 'Visitor not found' });
        }

        res.status(200).json({ success: true, message: 'Visitor deleted successfully' });
    } catch (error) {
        console.error('Delete visitor error:', error);
        res.status(500).json({ success: false, message: 'Server error deleting visitor' });
    }
};
