const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const User = require('../models/User');

class MessageController {
    static async openConversation(req, res) {
        try {
            const { userA, userB } = req.body;

            if (!userA || !userB) {
                return res.status(400).json({
                    success: false,
                    message: 'userA and userB are required'
                });
            }

            const firstUser = await User.findById(userA);
            const secondUser = await User.findById(userB);

            if (!firstUser || !secondUser) {
                return res.status(404).json({
                    success: false,
                    message: 'One or both users do not exist'
                });
            }

            const conversation = await Conversation.findOrCreate(userA, userB);

            return res.status(200).json({
                success: true,
                conversation
            });
        } catch (error) {
            console.error('openConversation error:', error.message);
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to open conversation'
            });
        }
    }

    static async sendMessage(req, res) {
        try {
            const { senderId, receiverId, message } = req.body;

            if (!senderId || !receiverId || !message) {
                return res.status(400).json({
                    success: false,
                    message: 'senderId, receiverId, and message are required'
                });
            }

            if (!String(message).trim()) {
                return res.status(400).json({
                    success: false,
                    message: 'Message cannot be empty'
                });
            }

            const sender = await User.findById(senderId);
            const receiver = await User.findById(receiverId);

            if (!sender || !receiver) {
                return res.status(404).json({
                    success: false,
                    message: 'Sender or receiver does not exist'
                });
            }

            const conversation = await Conversation.findOrCreate(senderId, receiverId);

            const newMessage = await Message.create({
                conversation_id: conversation.id,
                sender_id: Number(senderId),
                message: String(message).trim()
            });

            await Conversation.touch(conversation.id);

            return res.status(201).json({
                success: true,
                conversationId: conversation.id,
                message: newMessage
            });
        } catch (error) {
            console.error('sendMessage error:', error.message);
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to send message'
            });
        }
    }

    static async getUserConversations(req, res) {
        try {
            const { userId } = req.params;

            const user = await User.findById(userId);

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            const conversations = await Conversation.findAllForUser(Number(userId));

            return res.status(200).json({
                success: true,
                conversations
            });
        } catch (error) {
            console.error('getUserConversations error:', error.message);
            return res.status(500).json({
                success: false,
                message: 'Failed to fetch conversations'
            });
        }
    }

    static async getConversationMessages(req, res) {
        try {
            const { conversationId } = req.params;

            const conversation = await Conversation.findById(conversationId);

            if (!conversation) {
                return res.status(404).json({
                    success: false,
                    message: 'Conversation not found'
                });
            }

            const messages = await Message.findByConversationId(Number(conversationId));

            return res.status(200).json({
                success: true,
                messages
            });
        } catch (error) {
            console.error('getConversationMessages error:', error.message);
            return res.status(500).json({
                success: false,
                message: 'Failed to fetch messages'
            });
        }
    }

    static async markConversationAsRead(req, res) {
        try {
            const { conversationId } = req.params;
            const { currentUserId } = req.body;

            if (!currentUserId) {
                return res.status(400).json({
                    success: false,
                    message: 'currentUserId is required'
                });
            }

            const conversation = await Conversation.findById(conversationId);

            if (!conversation) {
                return res.status(404).json({
                    success: false,
                    message: 'Conversation not found'
                });
            }

            const updatedCount = await Message.markAsRead(
                Number(conversationId),
                Number(currentUserId)
            );

            return res.status(200).json({
                success: true,
                message: 'Messages marked as read',
                updatedCount
            });
        } catch (error) {
            console.error('markConversationAsRead error:', error.message);
            return res.status(500).json({
                success: false,
                message: 'Failed to mark messages as read'
            });
        }
    }
}

module.exports = MessageController;