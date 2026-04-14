const express = require('express');
const router = express.Router();
const MessageController = require('../controllers/messageController');

router.post('/conversation', MessageController.openConversation);
router.post('/send', MessageController.sendMessage);
router.get('/conversations/:userId', MessageController.getUserConversations);
router.get('/:conversationId', MessageController.getConversationMessages);
router.patch('/read/:conversationId', MessageController.markConversationAsRead);

module.exports = router;