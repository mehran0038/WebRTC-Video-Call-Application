const apiClient = require('../api/client');
const responses = require('./responses');
const logger = require('../utils/logger');

class ChatbotHandler {
  constructor() {
    this.conversationHistory = new Map();
  }

  async processMessage(message, username) {
    try {
      logger.info(`Processing message from ${username}: ${message}`);
      
      // Clean and normalize message
      const cleanMessage = message.toLowerCase().trim();
      
      // Check for greetings
      if (this.isGreeting(cleanMessage)) {
        return responses.getGreeting(username);
      }
      
      // Check for help requests
      if (this.isHelpRequest(cleanMessage)) {
        return responses.getHelp();
      }
      
      // Check for API-related queries
      if (this.isApiQuery(cleanMessage)) {
        return await this.handleApiQuery(cleanMessage, username);
      }
      
      // Default response
      return responses.getDefaultResponse(cleanMessage);
      
    } catch (error) {
      logger.error('Error in processMessage:', error);
      return responses.getErrorResponse();
    }
  }

  isGreeting(message) {
    const greetings = ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening'];
    return greetings.some(greeting => message.includes(greeting));
  }

  isHelpRequest(message) {
    const helpKeywords = ['help', 'support', 'assist', 'how', 'what', '?'];
    return helpKeywords.some(keyword => message.includes(keyword));
  }

  isApiQuery(message) {
    const apiKeywords = ['weather', 'news', 'data', 'info', 'search', 'find'];
    return apiKeywords.some(keyword => message.includes(keyword));
  }

  async handleApiQuery(message, username) {
    try {
      // Determine which API to call based on message content
      let apiResponse;
      
      if (message.includes('weather')) {
        apiResponse = await apiClient.getWeatherData(message);
      } else if (message.includes('news')) {
        apiResponse = await apiClient.getNewsData(message);
      } else {
        // Generic API call
        apiResponse = await apiClient.getGenericData(message);
      }
      
      return responses.formatApiResponse(apiResponse, message);
      
    } catch (error) {
      logger.error('API query error:', error);
      return responses.getApiErrorResponse();
    }
  }

  // Store conversation context
  updateConversationHistory(username, message, response) {
    if (!this.conversationHistory.has(username)) {
      this.conversationHistory.set(username, []);
    }
    
    const history = this.conversationHistory.get(username);
    history.push({ message, response, timestamp: new Date() });
    
    // Keep only last 10 messages
    if (history.length > 10) {
      history.shift();
    }
  }

  // Get conversation context
  getConversationContext(username) {
    return this.conversationHistory.get(username) || [];
  }
}

module.exports = new ChatbotHandler();
