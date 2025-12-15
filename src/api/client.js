const axios = require('axios');
const logger = require('../utils/logger');

class ApiClient {
  constructor() {
    this.api1Url = process.env.API_1_URL;
    this.api1Key = process.env.API_1_KEY;
    this.api2Url = process.env.API_2_URL;
    this.api2Key = process.env.API_2_KEY;
  }

  // Generic API call method
  async makeApiCall(url, options = {}) {
    try {
      const config = {
        method: options.method || 'GET',
        url: url,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        },
        timeout: 10000,
        ...options
      };

      logger.info(`Making API call to: ${url}`);
      const response = await axios(config);
      return response.data;
    } catch (error) {
      logger.error(`API call failed: ${error.message}`);
      throw error;
    }
  }

  // Weather API integration
  async getWeatherData(message) {
    try {
      // Extract location from message
      const location = this.extractLocation(message) || 'London';
      
      // Mock weather data (replace with real API)
      const weatherData = {
        location: location,
        temperature: Math.floor(Math.random() * 30) + 5,
        condition: ['Sunny', 'Cloudy', 'Rainy', 'Partly Cloudy'][Math.floor(Math.random() * 4)],
        wind: Math.floor(Math.random() * 20) + 5,
        humidity: Math.floor(Math.random() * 40) + 40
      };

      return { weather: true, ...weatherData };
    } catch (error) {
      logger.error('Weather API error:', error);
      throw error;
    }
  }

  // News API integration
  async getNewsData(message) {
    try {
      // Extract topic from message
      const topic = this.extractTopic(message) || 'technology';
      
      // Mock news data (replace with real API)
      const newsData = {
        title: `Latest ${topic} news`,
        description: `Here's the most recent update about ${topic}. This is a sample news item that would be fetched from a real news API.`,
        source: 'News API',
        publishedAt: new Date().toISOString(),
        url: 'https://example.com/news'
      };

      return { news: true, ...newsData };
    } catch (error) {
      logger.error('News API error:', error);
      throw error;
    }
  }

  // Generic data fetch
  async getGenericData(message) {
    try {
      // This would integrate with your specific APIs
      const data = {
        query: message,
        timestamp: new Date().toISOString(),
        result: `Processed query: "${message}"`,
        status: 'success'
      };

      return data;
    } catch (error) {
      logger.error('Generic API error:', error);
      throw error;
    }
  }

  // Helper method to extract location from message
  extractLocation(message) {
    const locationKeywords = ['in', 'at', 'for'];
    const words = message.split(' ');
    
    for (let i = 0; i < words.length; i++) {
      if (locationKeywords.includes(words[i]) && words[i + 1]) {
        return words[i + 1].replace(/[^\w\s]/gi, '');
      }
    }
    
    return null;
  }

  // Helper method to extract topic from message
  extractTopic(message) {
    const topics = ['weather', 'news', 'sports', 'technology', 'business', 'entertainment'];
    const foundTopic = topics.find(topic => message.includes(topic));
    return foundTopic || 'general';
  }

  // API 1 specific method
  async callApi1(data) {
    try {
      return await this.makeApiCall(this.api1Url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.api1Key}`,
          'X-API-Key': this.api1Key
        },
        data: data
      });
    } catch (error) {
      logger.error('API 1 call failed:', error);
      throw error;
    }
  }

  // API 2 specific method
  async callApi2(data) {
    try {
      return await this.makeApiCall(this.api2Url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.api2Key}`,
          'X-API-Key': this.api2Key
        },
        params: data
      });
    } catch (error) {
      logger.error('API 2 call failed:', error);
      throw error;
    }
  }
}

module.exports = new ApiClient();
