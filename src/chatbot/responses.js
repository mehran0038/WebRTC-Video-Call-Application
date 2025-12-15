const responses = {
  getGreeting(username) {
    const greetings = [
      `Hey ${username}! 👋 Great to see you!`,
      `Hello ${username}! 😊 How can I help you today?`,
      `Hi there ${username}! 🎉 What's on your mind?`,
      `Hey ${username}! ✨ Ready to chat?`
    ];
    return greetings[Math.floor(Math.random() * greetings.length)];
  },

  getHelp() {
    return `🤖 **I'm here to help!** 

Here's what I can do for you:
• Answer questions about various topics
• Fetch weather information 🌤️
• Get latest news updates 📰
• Search for information online 🔍
• Have casual conversations 💬

Just type your question or say "hi" to get started! 😊`;
  },

  getDefaultResponse(message) {
    const responses = [
      `That's interesting! Tell me more about "${message}" 🤔`,
      `I'm not sure about that, but I'd love to learn more! Can you explain? 😊`,
      `Hmm, that's a good point! What else would you like to know? 🤓`,
      `I'm here to help! Could you rephrase that or ask something else? 😄`,
      `That sounds cool! Want to explore this topic further? 🚀`
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  },

  formatApiResponse(data, originalMessage) {
    if (!data) {
      return `Sorry, I couldn't find information about "${originalMessage}". Try asking something else! 😅`;
    }

    // Format based on data type
    if (data.weather) {
      return `🌤️ **Weather Update:**
📍 Location: ${data.location}
🌡️ Temperature: ${data.temperature}°C
☁️ Condition: ${data.condition}
💨 Wind: ${data.wind} km/h

Stay comfortable! 😊`;
    }

    if (data.news) {
      return `📰 **Latest News:**
${data.title}
${data.description}
🔗 Source: ${data.source}

Want more news? Just ask! 📖`;
    }

    return `✅ **Here's what I found:**
${JSON.stringify(data, null, 2)}

Need more details? Just ask! 😊`;
  },

  getApiErrorResponse() {
    return `😅 Oops! I'm having trouble connecting to my data sources right now. 

Try asking me something else, or check back in a few minutes! 🔄`;
  },

  getErrorResponse() {
    return `🤖 Sorry, I encountered an unexpected error! 

Don't worry, I'm still here and ready to help. Try asking me something else! 😊`;
  },

  getFarewell() {
    const farewells = [
      `See you later! 👋 Take care!`,
      `Bye! 😊 Have a great day!`,
      `Catch you later! 🚀 Stay awesome!`,
      `Goodbye! ✨ Thanks for chatting!`
    ];
    return farewells[Math.floor(Math.random() * farewells.length)];
  }
};

module.exports = responses;
