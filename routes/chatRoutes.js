const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { chat, health } = require('../controllers/ChatController');

router.get('/health', authMiddleware, health);
router.post('/chat', authMiddleware, chat);

module.exports = router;
