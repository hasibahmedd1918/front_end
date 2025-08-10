import React, { useState, useEffect, useRef } from 'react';
import { FaComments, FaTimes, FaRedo, FaCog, FaPaperPlane, FaRobot, FaUser, FaSearch, FaShoppingCart, FaHeart } from 'react-icons/fa';
import { MdClose, MdRefresh, MdSettings, MdSend, MdSmartToy, MdPerson, MdSearch, MdShoppingCart, MdFavorite } from 'react-icons/md';
import { BsChatDots, BsX, BsArrowClockwise, BsGear, BsSend, BsRobot, BsPerson, BsSearch, BsCart3, BsHeart } from 'react-icons/bs';
import { HiOutlineChat, HiOutlineX, HiOutlineRefresh, HiOutlineCog, HiOutlinePaperAirplane, HiOutlineUser, HiOutlineSearch, HiOutlineShoppingCart, HiOutlineHeart } from 'react-icons/hi';
import { IoChatbubbleOutline, IoCloseOutline, IoRefreshOutline, IoSettingsOutline, IoPaperPlaneOutline, IoPersonOutline, IoSearchOutline, IoCartOutline, IoHeartOutline } from 'react-icons/io5';
import './AIChatbot.css';

const AIChatbot = ({ onClose }) => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [hasStartedChat, setHasStartedChat] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [selectedModel, setSelectedModel] = useState('deepseek-chat');
  const [showApiConfig, setShowApiConfig] = useState(false);
  const [usedSuggestions, setUsedSuggestions] = useState(new Set());
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Call AI Chat API
  const callAIChatAPI = async (userMessage, context) => {
    try {
      const token = localStorage.getItem('token');
      const headers = {
        'Content-Type': 'application/json'
      };

      // Add authorization header if token exists
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const requestBody = {
        message: userMessage,
        context: {
          previousMessages: messages.slice(-5).map(msg => ({
            role: msg.type === 'user' ? 'user' : 'assistant',
            content: msg.content
          })),
          userPreferences: {
            language: "en",
            size: "M",
            style: ["casual", "traditional"]
          },
          sessionId: `session_${Date.now()}`
        }
      };

      const response = await fetch(`${process.env.REACT_APP_API_URL}/ai/chat`, {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`AI Chat API error: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success) {
        return {
          response: data.data.response,
          suggestions: data.data.suggestions || [],
          products: data.data.products || [],
          searchQuery: data.data.searchQuery,
          timestamp: data.data.timestamp
        };
      } else {
        throw new Error(data.message || 'AI Chat API returned an error');
      }
    } catch (error) {
      console.error('AI Chat API error:', error);
      throw error;
    }
  };

  // Get fallback response when API is not available
  const getFallbackResponse = (userMessage) => {
    const responses = [
      "I'd be happy to help you find the perfect fashion items! What are you looking for today?",
      "Great question! I can help you discover trending styles, find specific products, or get personalized recommendations.",
      "I'm here to assist with your fashion needs. Are you looking for traditional wear, casual clothing, or something specific?",
      "Let me help you explore our collection. What type of clothing or accessories are you interested in?",
      "I can provide style recommendations, help you find products, or answer questions about our fashion items."
    ];
    
    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    
    return {
      response: randomResponse,
      suggestions: [
        "Show me traditional wear",
        "Find casual clothing",
        "What's trending now?",
        "Help me with styling"
      ],
      products: [],
      searchQuery: null,
      timestamp: new Date().toISOString()
    };
  };

  const handleSendMessage = async (message = null) => {
    const userMessage = message || inputMessage.trim();
    if (!userMessage) return;

    // Set hasStartedChat to true on first message
    if (!hasStartedChat) {
      setHasStartedChat(true);
    }

    // Add user message
    const userMsg = {
      id: Date.now(),
      type: 'user',
      content: userMessage,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');

    // Show typing indicator
    setIsTyping(true);

    try {
      // Try to call the AI API first
      const context = {
        preferences: { style: 'modern', budget: 'medium' },
        sessionId: 'session-' + Date.now(),
        recentSearches: ['saree', 'kurta', 'dress'],
        cartItems: [],
        browsingHistory: []
      };

      let aiResponse;
      try {
        aiResponse = await callAIChatAPI(userMessage, context);
      } catch (error) {
        console.log('Using fallback response due to API error:', error);
        aiResponse = getFallbackResponse(userMessage);
      }

      // Add AI response
      const aiMsg = {
        id: Date.now() + 1,
        type: 'ai',
        content: aiResponse.response,
        suggestions: aiResponse.suggestions,
        products: aiResponse.products,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMsg]);

      // Update used suggestions
      setUsedSuggestions(prev => new Set([...prev, ...aiResponse.suggestions]));

    } catch (error) {
      console.error('Error processing message:', error);
      const errorMsg = {
        id: Date.now() + 1,
        type: 'ai',
        content: "I'm sorry, I'm having trouble processing your request right now. Please try again in a moment.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    handleSendMessage(suggestion);
  };

  const getContextualSuggestions = () => {
    const allSuggestions = [
      "Show me traditional wear",
      "Find casual clothing", 
      "What's trending now?",
      "Help me with styling",
      "Show me sarees under 3000 tk",
      "Find wedding attire",
      "Show me men's clothing",
      "What are the latest arrivals?",
      "Help me choose colors",
      "Show me accessories"
    ];

    const availableSuggestions = allSuggestions.filter(suggestion => 
      !usedSuggestions.has(suggestion)
    );

    // If all suggestions are used, reset
    if (availableSuggestions.length === 0) {
      setUsedSuggestions(new Set());
      return allSuggestions.slice(0, 4);
    }

    return availableSuggestions.slice(0, 4);
  };

  const toggleApiConfig = () => {
    setShowApiConfig(!showApiConfig);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="chatbot-overlay" onClick={onClose}>
      <div className="chatbot-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="chatbot-header">
          <div className="chatbot-title">
            <div className="ai-avatar">
              <FaRobot />
            </div>
            <div>
              <h3>AI Fashion Assistant</h3>
              <span className="status">Online</span>
            </div>
          </div>
          <div className="header-actions">


            <button className="close-btn" onClick={onClose} title="Close">
              <FaTimes />
          </button>
          </div>
        </div>

        {/* API Configuration Panel */}
        {showApiConfig && (
          <div className="api-config-panel">
            <div className="api-input-group">
              <label htmlFor="api-key">API Key (Optional)</label>
              <input
                id="api-key"
                type="password"
                className="api-key-input"
                placeholder="Enter your API key..."
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
            </div>
            <div className="api-input-group">
              <label htmlFor="model-select">Model</label>
              <select
                id="model-select"
                className="model-select"
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
              >
                <option value="deepseek-chat">DeepSeek Chat</option>
                <option value="gemini-pro">Gemini Pro</option>
                <option value="gpt-4">GPT-4</option>
              </select>
            </div>
            <div className="api-info">
              <p><strong>API Configuration:</strong></p>
              <ul>
                <li>Leave API key empty to use demo mode</li>
                <li>Get your API key from <a href="https://platform.deepseek.com" target="_blank" rel="noopener noreferrer">DeepSeek Platform</a></li>
                <li>Your API key is stored locally and never shared</li>
              </ul>
            </div>
          </div>
        )}

        {/* Chat Content */}
        <div className="chatbot-content">
          {!hasStartedChat ? (
            /* Welcome Section */
            <div className="welcome-section">
              <div className="welcome-icon">
                <FaRobot />
              </div>
              <h2 className="welcome-title">Welcome to AI Fashion Assistant!</h2>
              <p className="welcome-subtitle">
                I'm here to help you discover the perfect fashion items, get style recommendations, 
                and find exactly what you're looking for.
              </p>
              
              <div className="quick-questions-section">
                <h3 className="quick-questions-title">Quick Questions</h3>
                <div className="quick-questions-grid">
                  <button 
                    className="quick-question-btn"
                    onClick={() => handleSendMessage("Show me traditional wear")}
                  >
                    Show me traditional wear
                  </button>
                  <button 
                    className="quick-question-btn"
                    onClick={() => handleSendMessage("What's trending now?")}
                  >
                    What's trending now?
                  </button>
                  <button 
                    className="quick-question-btn"
                    onClick={() => handleSendMessage("Help me with styling")}
                  >
                    Help me with styling
                  </button>
                  <button 
                    className="quick-question-btn"
                    onClick={() => handleSendMessage("Find casual clothing")}
                  >
                    Find casual clothing
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Chat Messages */
        <div className="chatbot-messages">
          {messages.map((message) => (
            <div key={message.id} className={`message ${message.type}`}>
              <div className="message-content">
                    {message.type === 'user' ? (
                      <div className="user-message">
                        <FaUser className="user-icon" />
                        <span>{message.content}</span>
                      </div>
                    ) : (
                      <div className="ai-message">
                        <FaRobot className="ai-icon" />
                        <div className="ai-response">
                          <span className="response-text">{message.content}</span>
                          
                          {/* Product Recommendations */}
                          {message.products && message.products.length > 0 && (
                            <div className="product-recommendations">
                              <h4>🎯 Recommended for you</h4>
                              <div className="product-list">
                                {message.products.map((product, index) => (
                                  <div key={index} className="product-item">
                                    <div className="product-image">
                                      <img 
                                        src={product.images?.[0]?.url || product.images?.[0] || '/placeholder-product.jpg'} 
                                        alt={product.name}
                                        className="product-thumbnail"
                                      />
                                      {product.discount && (
                                        <div className="product-badge">-{product.discount}%</div>
                                      )}
                                    </div>
                                    <div className="product-details">
                                      <div className="product-name">{product.name}</div>
                                      <div className="product-brand">{product.brand}</div>
                                      <div className="product-price">
                                        <span className="current-price">৳{product.price}</span>
                                        {product.originalPrice && product.originalPrice > product.price && (
                                          <span className="original-price">৳{product.originalPrice}</span>
                                        )}
                                      </div>
                                      {product.ratings && (
                                        <div className="product-rating">
                                          <span className="stars">
                                            {[...Array(5)].map((_, i) => (
                                              <span key={i} className={`star ${i < Math.floor(product.ratings.average) ? 'filled' : ''}`}>
                                                ★
                                              </span>
                                            ))}
                                          </span>
                                          <span className="rating-count">({product.ratings.count})</span>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
              </div>
              <div className="message-time">
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
                  
                  {/* Message Suggestions */}
                  {message.type === 'ai' && message.suggestions && message.suggestions.length > 0 && (
                    <div className="message-suggestions">
                      {message.suggestions.map((suggestion, index) => (
                        <button
                          key={index}
                          className="suggestion-btn"
                          onClick={() => handleSuggestionClick(suggestion)}
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
            </div>
          ))}
          
              {/* Typing Indicator */}
          {isTyping && (
            <div className="message ai typing">
              <div className="message-content">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                    <span className="typing-text">AI is typing...</span>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Section */}
        <div className="chatbot-input">
          <div className="input-container">
            <input
              type="text"
              className="message-input"
              placeholder="Type your message..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            <button 
              className="send-btn"
              onClick={() => handleSendMessage()}
              disabled={!inputMessage.trim() || isTyping}
            >
              <FaPaperPlane />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChatbot; 