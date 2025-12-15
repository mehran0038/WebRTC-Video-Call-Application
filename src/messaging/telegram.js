const TelegramBot = require('node-telegram-bot-api');
const logger = require('../utils/logger');

class TelegramIntegration {
  constructor() {
    this.bot = null;
    this.isInitialized = false;
  }

  initialize() {
    try {
      const token = process.env.BOT_TOKEN;
      if (!token) {
        throw new Error('BOT_TOKEN not found in environment variables');
      }

      this.bot = new TelegramBot(token, { polling: true });
      this.setupEventHandlers();
      this.isInitialized = true;
      
      logger.info('✅ Telegram bot initialized successfully');
    } catch (error) {
      logger.error('❌ Failed to initialize Telegram bot:', error);
      throw error;
    }
  }

  setupEventHandlers() {
    // Handle incoming messages
    this.bot.on('message', async (msg) => {
      try {
        const chatId = msg.chat.id;
        const messageText = msg.text;
        const username = msg.from.username || msg.from.first_name;

        logger.info(`📨 Received message from ${username}: ${messageText}`);

        // Process message through chatbot handler
        const chatbotHandler = require('../chatbot/handler');
        const response = await chatbotHandler.processMessage(messageText, username);
        
        // Send response back
        await this.bot.sendMessage(chatId, response);
        
        logger.info(`📤 Sent response to ${username}`);
      } catch (error) {
        logger.error('Error handling message:', error);
        try {
          await this.bot.sendMessage(msg.chat.id, 'Sorry, I encountered an error. Please try again.');
        } catch (sendError) {
          logger.error('Failed to send error message:', sendError);
        }
      }
    });

    // Handle callback queries (inline keyboard)
    this.bot.on('callback_query', async (callbackQuery) => {
      try {
        const chatId = callbackQuery.message.chat.id;
        const data = callbackQuery.data;
        const username = callbackQuery.from.username || callbackQuery.from.first_name;

        logger.info(`🔘 Callback query from ${username}: ${data}`);

        // Answer callback query
        await this.bot.answerCallbackQuery(callbackQuery.id);

        // Handle different callback data
        let response = 'Thanks for your selection!';
        
        switch (data) {
          case 'help':
            response = '🤖 I can help you with weather, news, and general questions!';
            break;
          case 'weather':
            response = '🌤️ Ask me about weather in any city!';
            break;
          case 'news':
            response = '📰 I can fetch the latest news for you!';
            break;
        }

        await this.bot.sendMessage(chatId, response);
      } catch (error) {
        logger.error('Error handling callback query:', error);
      }
    });

    // Handle errors
    this.bot.on('error', (error) => {
      logger.error('Telegram bot error:', error);
    });

    this.bot.on('polling_error', (error) => {
      logger.error('Telegram polling error:', error);
    });
  }

  // Send message to specific chat
  async sendMessage(chatId, message, options = {}) {
    try {
      if (!this.isInitialized) {
        throw new Error('Telegram bot not initialized');
      }

      const result = await this.bot.sendMessage(chatId, message, options);
      logger.info(`📤 Message sent to chat ${chatId}`);
      return result;
    } catch (error) {
      logger.error(`Failed to send message to chat ${chatId}:`, error);
      throw error;
    }
  }

  // Send message with inline keyboard
  async sendMessageWithKeyboard(chatId, message, keyboard) {
    try {
      const options = {
        reply_markup: {
          inline_keyboard: keyboard
        }
      };

      return await this.sendMessage(chatId, message, options);
    } catch (error) {
      logger.error('Failed to send message with keyboard:', error);
      throw error;
    }
  }

  // Get bot info
  async getBotInfo() {
    try {
      if (!this.isInitialized) {
        throw new Error('Telegram bot not initialized');
      }

      const info = await this.bot.getMe();
      logger.info('Bot info:', info);
      return info;
    } catch (error) {
      logger.error('Failed to get bot info:', error);
      throw error;
    }
  }

  // Stop bot
  stop() {
    if (this.bot) {
      this.bot.stopPolling();
      logger.info('🛑 Telegram bot stopped');
    }
  }
}

module.exports = new TelegramIntegration();
