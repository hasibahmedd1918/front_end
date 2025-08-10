import React, { useState, useRef, useEffect } from 'react';
import AIChatService from '../../../services/ai/chat.service';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import ProductQuickView from './ProductQuickView';
import './Chat.css';

const Chat = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [hasStartedChat, setHasStartedChat] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showQuickView, setShowQuickView] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (message) => {
    if (!message.trim()) return;

    // Add user message
    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: message,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);
    setHasStartedChat(true);

    try {
      // Get AI response with products
      const response = await AIChatService.sendMessage(message);
      
      const aiMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: response.content,
        suggestions: response.suggestions,
        products: response.products || [],
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      
      // Fallback response
      const fallbackMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: "I'm having trouble connecting right now. Please try again in a moment.",
        suggestions: ['Show me new arrivals', 'Help me find an outfit', 'What\'s my size?'],
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, fallbackMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    handleSendMessage(suggestion);
  };

  const handleProductClick = (product) => {
    setSelectedProduct(product);
    setShowQuickView(true);
  };

  const handleQuickViewClose = () => {
    setShowQuickView(false);
    setSelectedProduct(null);
  };

  const handleAddToCart = (product, selectedSize, quantity) => {
    // Add success message to chat
    const successMessage = {
      id: Date.now(),
      type: 'ai',
      content: `✅ Added "${product.name}" (${selectedSize}) to your cart!`,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, successMessage]);
  };

  const quickQuestions = [
    "Show me red sarees under 3000 tk",
    "পুরুষদের পাঞ্জাবি দেখান",
    "Kids t-shirts for school",
    "Help me find a wedding outfit"
  ];

  const handleQuickQuestion = (question) => {
    handleSendMessage(question);
  };

  if (!isOpen) return null;

  return (
    <div className="chatbot-overlay" onClick={onClose}>
      <div className="chatbot-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="chatbot-header">
          <div className="chatbot-title">
            <div className="ai-avatar">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
            </div>
            <div>
              <h3>AI Fashion Assistant</h3>
              <span className="status">আমি আপনাকে সাহায্য করতে এখানে আছি</span>
            </div>
          </div>
          <div className="header-actions">
            <button className="refresh-btn" onClick={() => window.location.reload()} title="Refresh">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M23 4v6h-6"/>
                <path d="M1 20v-6h6"/>
                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
              </svg>
            </button>
            <button className="close-btn" onClick={onClose}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12"/>
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="chatbot-content">
          {!hasStartedChat ? (
            <div className="welcome-section">
              <div className="welcome-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
              </div>
              <h2 className="welcome-title">Welcome to AI Fashion Assistant!</h2>
              <p className="welcome-subtitle">আমি আপনাকে সেরা ফ্যাশন পণ্যগুলি খুঁজে পেতে সাহায্য করব</p>
              
              <div className="quick-questions-section">
                <h3 className="quick-questions-title">Quick Questions:</h3>
                <div className="quick-questions-grid">
                  {quickQuestions.map((question, index) => (
                    <button
                      key={index}
                      className="quick-question-btn"
                      onClick={() => handleQuickQuestion(question)}
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="chatbot-messages">
              {messages.map((message) => (
                <ChatMessage 
                  key={message.id} 
                  message={message}
                  onSuggestionClick={handleSuggestionClick}
                  onProductClick={handleProductClick}
                />
              ))}
              
              {isTyping && (
                <div className="message ai typing">
                  <div className="message-content">
                    <div className="typing-indicator">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                    <span className="typing-text">Gemini AI is thinking...</span>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input */}
        <ChatInput onSendMessage={handleSendMessage} />
      </div>

      {/* Product Quick View Modal */}
      {showQuickView && selectedProduct && (
        <ProductQuickView
          product={selectedProduct}
          onClose={handleQuickViewClose}
          onAddToCart={handleAddToCart}
        />
      )}
    </div>
  );
};

export default Chat; 