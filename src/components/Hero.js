import React, { useState } from 'react';
import './Hero.css';
import AIChatbot from './AIChatbot';
import VirtualTryOn from './VirtualTryOn';

const Hero = () => {
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);
  const [isVirtualTryOnOpen, setIsVirtualTryOnOpen] = useState(false);

  const handleChatWithAI = () => {
    setIsChatbotOpen(true);
  };

  const closeChatbot = () => {
    setIsChatbotOpen(false);
  };

  const handleVirtualTryOn = () => {
    setIsVirtualTryOnOpen(true);
  };

  const closeVirtualTryOn = () => {
    setIsVirtualTryOnOpen(false);
  };

  return (
    <section className="hero" id="home">
      <div className="container">
        <div className="hero-content">
          <div className="hero-text">
            <div className="hero-badge">
              <span className="sparkle">✨</span>
              AI-Powered Fashion
            </div>
            <h1 className="hero-title">
              GenAI Fashion
              <span className="bengali-text">বাংলাদেশের স্মার্ট ফ্যাশন সেন্টার</span>
            </h1>
            <p className="hero-description">
              Experience the future of fashion shopping with AI-powered 
              recommendations, virtual try-on technology, and authentic Bangladeshi 
              clothing collections.
            </p>
            
            <div className="hero-features-inline">
              <div className="feature-inline">
                <div className="feature-icon-inline">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                  </svg>
                </div>
                <div className="feature-content">
                  <h4>AI Assistant</h4>
                  <p>Smart product recommendations</p>
                </div>
              </div>
              
              <div className="feature-inline">
                <div className="feature-icon-inline">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/>
                  </svg>
                </div>
                <div className="feature-content">
                  <h4>Virtual Try-On</h4>
                  <p>See how clothes look on you</p>
                </div>
              </div>
              
              <div className="feature-inline">
                <div className="feature-icon-inline">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                  </svg>
                </div>
                <div className="feature-content">
                  <h4>Authentic Collection</h4>
                  <p>Traditional & modern styles</p>
                </div>
              </div>
              
              <div className="feature-inline">
                <div className="feature-icon-inline">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
                  </svg>
                </div>
                <div className="feature-content">
                  <h4>Free Delivery</h4>
                  <p>All over Bangladesh</p>
                </div>
              </div>
            </div>
            
            <div className="hero-actions">
              <button className="btn btn-primary" onClick={handleChatWithAI}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
                Chat with AI Assistant
              </button>
              <button className="btn btn-secondary" onClick={handleVirtualTryOn}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/>
                </svg>
                Virtual Try-On
              </button>
            </div>
          </div>
          
          <div className="hero-visual">
            <div className="hero-image">
              <div className="ai-demo">
                <div className="ai-sparkle">✨</div>
                <div className="ai-fashion-image">
                  <img 
                    src="https://img.freepik.com/premium-photo/robot-salesperson-clothing-store-serving-human-customers-robot-picks-out-clothes_145713-25307.jpg" 
                    alt="AI Robot Salesperson in Fashion Store"
                    className="hero-main-image"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* AI Chatbot Modal */}
      {isChatbotOpen && (
        <AIChatbot isOpen={isChatbotOpen} onClose={closeChatbot} />
      )}

      {/* Virtual Try-On Modal */}
      {isVirtualTryOnOpen && (
        <VirtualTryOn isOpen={isVirtualTryOnOpen} onClose={closeVirtualTryOn} />
      )}
    </section>
  );
};

export default Hero; 