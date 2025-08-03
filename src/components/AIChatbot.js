import React, { useState, useRef, useEffect } from 'react';
import './AIChatbot.css';

const AIChatbot = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'ai',
      content: "Hi! I'm your AI fashion assistant. I can help you find the perfect outfit, suggest styles, answer questions about our products, and provide personalized recommendations. What can I help you with today?",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Mock AI responses based on user input
  const getAIResponse = (userMessage) => {
    const lowerMessage = userMessage.toLowerCase();
    
    // Fashion recommendations
    if (lowerMessage.includes('outfit') || lowerMessage.includes('style') || lowerMessage.includes('wear')) {
      return "I'd love to help you find the perfect outfit! What's the occasion? Are you looking for something casual, formal, or for a special event? Also, what's your preferred style - classic, trendy, or minimalist?";
    }
    
    // Product questions
    if (lowerMessage.includes('product') || lowerMessage.includes('item') || lowerMessage.includes('available')) {
      return "We have a great selection of AI-curated fashion items! Our collection includes smart-fit clothing, AI-recommended styles, and trend-predicted pieces. Would you like me to show you our latest arrivals or help you find something specific?";
    }
    
    // Size and fit
    if (lowerMessage.includes('size') || lowerMessage.includes('fit') || lowerMessage.includes('measurement')) {
      return "Our AI-powered size prediction technology ensures the perfect fit! We use advanced algorithms to recommend your ideal size based on your preferences and similar customers' feedback. Would you like to try our virtual fit assistant?";
    }
    
    // Pricing
    if (lowerMessage.includes('price') || lowerMessage.includes('cost') || lowerMessage.includes('expensive')) {
      return "We offer competitive pricing with regular sales and discounts! Our AI-recommended items range from $29.99 to $149.99. Plus, we have a loyalty program that gives you exclusive deals. Would you like to see our current promotions?";
    }
    
    // Shipping
    if (lowerMessage.includes('shipping') || lowerMessage.includes('delivery') || lowerMessage.includes('arrive')) {
      return "We offer fast, reliable shipping! Standard delivery takes 3-5 business days, and express shipping (1-2 days) is available. Free shipping on orders over $50. All orders come with tracking and easy returns.";
    }
    
    // Returns
    if (lowerMessage.includes('return') || lowerMessage.includes('refund') || lowerMessage.includes('exchange')) {
      return "We have a hassle-free 30-day return policy! You can return items in original condition for a full refund or exchange. Our AI can also help you find the right size or style if something doesn't work out.";
    }
    
    // General help
    if (lowerMessage.includes('help') || lowerMessage.includes('support')) {
      return "I'm here to help! I can assist with product recommendations, size guidance, styling tips, order tracking, and more. Just let me know what you need, or you can also contact our customer support team for immediate assistance.";
    }
    
    // Default response
    return "That's interesting! I'm here to help you with fashion advice, product recommendations, sizing questions, and anything else related to your shopping experience. What would you like to know more about?";
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate AI thinking time
    setTimeout(() => {
      const aiResponse = {
        id: Date.now() + 1,
        type: 'ai',
        content: getAIResponse(inputValue),
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1000 + Math.random() * 2000); // Random delay between 1-3 seconds
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const quickReplies = [
    "Show me new arrivals",
    "Help me find an outfit",
    "What's my size?",
    "Track my order",
    "Return policy"
  ];

  const handleQuickReply = (reply) => {
    setInputValue(reply);
    setTimeout(() => handleSendMessage(), 100);
  };

  if (!isOpen) return null;

  return (
    <div className="chatbot-overlay" onClick={onClose}>
      <div className="chatbot-modal" onClick={(e) => e.stopPropagation()}>
        <div className="chatbot-header">
          <div className="chatbot-title">
            <div className="ai-avatar">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 12l2 2 4-4"/>
                <path d="M21 12c-1 0-2.4-.4-3.5-1.5S16 8 16 7s.4-2.4 1.5-3.5S20 2 21 2s2.4.4 3.5 1.5S26 6 26 7s-.4 2.4-1.5 3.5S22 12 21 12z"/>
              </svg>
            </div>
            <div>
              <h3>AI Fashion Assistant</h3>
              <span className="status">Online</span>
            </div>
          </div>
          <button className="close-btn" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <div className="chatbot-messages">
          {messages.map((message) => (
            <div key={message.id} className={`message ${message.type}`}>
              <div className="message-content">
                {message.content}
              </div>
              <div className="message-time">
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="message ai typing">
              <div className="message-content">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        <div className="chatbot-input">
          {messages.length === 1 && (
            <div className="quick-replies">
              {quickReplies.map((reply, index) => (
                <button
                  key={index}
                  className="quick-reply-btn"
                  onClick={() => handleQuickReply(reply)}
                >
                  {reply}
                </button>
              ))}
            </div>
          )}
          
          <div className="input-container">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              rows="1"
              className="message-input"
            />
            <button 
              className="send-btn"
              onClick={handleSendMessage}
              disabled={!inputValue.trim()}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChatbot; 