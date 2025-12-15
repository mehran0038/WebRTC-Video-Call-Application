require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const TelegramBot = require('node-telegram-bot-api');

const chatbotHandler = require('./src/chatbot/handler');
const apiClient = require('./src/api/client');
const logger = require('./src/utils/logger');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Initialize Telegram Bot
const bot = new TelegramBot(process.env.BOT_TOKEN, { polling: true });

// Routes
app.get('/', (req, res) => {
  res.json({ 
    message: 'Chatbot API is running!', 
    status: 'active',
    timestamp: new Date().toISOString()
  });
});

// Webhook endpoint for Telegram
app.post('/webhook/telegram', (req, res) => {
  const update = req.body;
  
  if (update.message) {
    const chatId = update.message.chat.id;
    const messageText = update.message.text;
    const username = update.message.from.username || update.message.from.first_name;
    
    logger.info(`Received message from ${username}: ${messageText}`);
    
    // Process message through chatbot handler
    chatbotHandler.processMessage(messageText, username)
      .then(response => {
        bot.sendMessage(chatId, response);
      })
      .catch(error => {
        logger.error('Error processing message:', error);
        bot.sendMessage(chatId, 'Sorry, I encountered an error. Please try again.');
      });
  }
  
  res.status(200).send('OK');
});

// API endpoints for testing
app.post('/api/chat', async (req, res) => {
  try {
    const { message, user } = req.body;
    const response = await chatbotHandler.processMessage(message, user);
    res.json({ response });
  } catch (error) {
    logger.error('API chat error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// Start server
app.listen(PORT, () => {
  logger.info(`🚀 Chatbot server running on port ${PORT}`);
  logger.info(`📱 Telegram webhook: http://localhost:${PORT}/webhook/telegram`);
  logger.info(`🔗 API endpoint: http://localhost:${PORT}/api/chat`);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  logger.info('Shutting down chatbot server...');
  bot.stopPolling();
  process.exit(0);
});

module.exports = app;
