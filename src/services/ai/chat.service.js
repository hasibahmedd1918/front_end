import apiService from '../api';

class AIChatService {
  constructor() {
    this.conversationHistory = [];
    this.userContext = {
      preferences: {},
      recentSearches: [],
      cartItems: [],
      browsingHistory: []
    };
  }

  async sendMessage(message) {
    try {
      // Add to conversation history
      this.conversationHistory.push({
        role: 'user',
        content: message,
        timestamp: new Date()
      });

      // Update user context
      this.updateUserContext(message);

      // Call backend API
      const response = await apiService.request('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({
          message,
          context: this.userContext
        })
      });

      if (response.success) {
        // Add AI response to history
        this.conversationHistory.push({
          role: 'assistant',
          content: response.data.response,
          suggestions: response.data.suggestions,
          products: response.data.products || [],
          timestamp: new Date()
        });

        return {
          success: true,
          content: response.data.response,
          suggestions: response.data.suggestions,
          products: response.data.products || []
        };
      } else {
        throw new Error(response.error || 'Failed to get response');
      }

    } catch (error) {
      console.error('Chat service error:', error);
      return this.getFallbackResponse(message);
    }
  }

  updateUserContext(message) {
    // Extract preferences from message
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('traditional') || lowerMessage.includes('ঐতিহ্যবাহী')) {
      this.userContext.preferences.style = 'traditional';
    }
    if (lowerMessage.includes('modern') || lowerMessage.includes('আধুনিক')) {
      this.userContext.preferences.style = 'modern';
    }
    if (lowerMessage.includes('casual') || lowerMessage.includes('নৈমিত্তিক')) {
      this.userContext.preferences.occasion = 'casual';
    }
    if (lowerMessage.includes('formal') || lowerMessage.includes('আনুষ্ঠানিক')) {
      this.userContext.preferences.occasion = 'formal';
    }

    // Add to recent searches
    this.userContext.recentSearches.push(message);
    if (this.userContext.recentSearches.length > 5) {
      this.userContext.recentSearches.shift();
    }
  }

  getFallbackResponse(message) {
    const responses = {
      greeting: [
        "Hello! I'm your AI fashion assistant. How can I help you find the perfect outfit today?",
        "Welcome to GenAI Fashion! I'm here to help you discover amazing fashion pieces."
      ],
      general: [
        "I'd love to help you with that! Could you tell me more about what you're looking for?",
        "That's interesting! Let me help you find the perfect fashion solution."
      ]
    };

    const isGreeting = /hello|hi|hey|good morning|good afternoon/i.test(message);
    const category = isGreeting ? 'greeting' : 'general';
    const response = responses[category][Math.floor(Math.random() * responses[category].length)];

    return {
      success: true,
      content: response,
      suggestions: ['Show me new arrivals', 'Help me find an outfit', 'What\'s my size?', 'Track my order']
    };
  }

  getConversationHistory() {
    return this.conversationHistory;
  }

  clearConversation() {
    this.conversationHistory = [];
  }
}

export default new AIChatService(); 