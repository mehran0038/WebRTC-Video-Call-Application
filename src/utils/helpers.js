// Utility helper functions

const helpers = {
  // Format timestamp
  formatTimestamp(date = new Date()) {
    return date.toISOString().replace('T', ' ').substring(0, 19);
  },

  // Clean and sanitize user input
  sanitizeInput(input) {
    if (typeof input !== 'string') return '';
    
    return input
      .trim()
      .replace(/[<>]/g, '') // Remove potential HTML tags
      .substring(0, 1000); // Limit length
  },

  // Extract keywords from message
  extractKeywords(message) {
    const stopWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
    
    return message
      .toLowerCase()
      .split(/\s+/)
      .filter(word => word.length > 2 && !stopWords.includes(word))
      .slice(0, 10); // Limit to 10 keywords
  },

  // Generate random ID
  generateId() {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  },

  // Check if message contains profanity (basic implementation)
  containsProfanity(message) {
    const profanityWords = ['bad', 'word', 'list']; // Add actual profanity words
    const words = message.toLowerCase().split(/\s+/);
    return words.some(word => profanityWords.includes(word));
  },

  // Format response for different platforms
  formatResponseForPlatform(response, platform) {
    switch (platform) {
      case 'telegram':
        return response.replace(/\*\*(.*?)\*\*/g, '*$1*'); // Convert markdown bold to Telegram format
      case 'slack':
        return response.replace(/\*\*(.*?)\*\*/g, '*$1*'); // Convert markdown bold to Slack format
      case 'discord':
        return response; // Discord supports markdown
      default:
        return response.replace(/\*\*(.*?)\*\*/g, '$1'); // Remove markdown for plain text
    }
  },

  // Validate API response
  validateApiResponse(response) {
    if (!response) return false;
    if (typeof response === 'string' && response.length === 0) return false;
    if (typeof response === 'object' && Object.keys(response).length === 0) return false;
    return true;
  },

  // Rate limiting helper
  createRateLimiter(maxRequests = 10, windowMs = 60000) {
    const requests = new Map();
    
    return (identifier) => {
      const now = Date.now();
      const windowStart = now - windowMs;
      
      // Clean old requests
      for (const [key, timestamps] of requests.entries()) {
        const validTimestamps = timestamps.filter(timestamp => timestamp > windowStart);
        if (validTimestamps.length === 0) {
          requests.delete(key);
        } else {
          requests.set(key, validTimestamps);
        }
      }
      
      // Check current user's requests
      const userRequests = requests.get(identifier) || [];
      const validUserRequests = userRequests.filter(timestamp => timestamp > windowStart);
      
      if (validUserRequests.length >= maxRequests) {
        return false; // Rate limit exceeded
      }
      
      // Add current request
      validUserRequests.push(now);
      requests.set(identifier, validUserRequests);
      
      return true; // Request allowed
    };
  },

  // Error handling helper
  handleError(error, context = '') {
    const errorInfo = {
      message: error.message,
      stack: error.stack,
      context: context,
      timestamp: this.formatTimestamp()
    };
    
    console.error('Error:', errorInfo);
    return errorInfo;
  },

  // Success response helper
  createSuccessResponse(data, message = 'Success') {
    return {
      success: true,
      message: message,
      data: data,
      timestamp: this.formatTimestamp()
    };
  },

  // Error response helper
  createErrorResponse(message = 'An error occurred', code = 500) {
    return {
      success: false,
      message: message,
      code: code,
      timestamp: this.formatTimestamp()
    };
  }
};

module.exports = helpers;
