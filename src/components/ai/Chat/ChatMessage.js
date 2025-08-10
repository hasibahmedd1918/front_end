import React from 'react';
import './ChatMessage.css';

const ChatMessage = ({ message, onSuggestionClick, onProductClick }) => {
  const isAI = message.type === 'ai';
  const hasProducts = message.products && message.products.length > 0;

  return (
    <div className={`message ${message.type}`}>
      <div className="message-content">
        {message.content}
      </div>
      
      {/* Display product cards if available */}
      {isAI && hasProducts && (
        <div className="message-products">
          <div className="products-header">
            <h4 className="products-title">
              Found {message.products.length} product{message.products.length > 1 ? 's' : ''}:
            </h4>
          </div>
          <div className="products-grid">
            {message.products.map((product) => (
              <div 
                key={product._id} 
                className="product-card-compact"
                onClick={() => onProductClick(product)}
              >
                <div className="product-image-container">
                  <img 
                    src={product.images?.[0]?.url || '/placeholder-product.jpg'} 
                    alt={product.name}
                    className="product-image-compact"
                    onError={(e) => {
                      e.target.src = '/placeholder-product.jpg';
                    }}
                  />
                  {product.discount > 0 && (
                    <div className="discount-badge">
                      -{product.discount}%
                    </div>
                  )}
                </div>
                <div className="product-info-compact">
                  <h5 className="product-name-compact">{product.name}</h5>
                  <div className="product-brand-compact">{product.brand}</div>
                  <div className="product-price-compact">
                    ৳{product.price}
                    {product.originalPrice && product.originalPrice > product.price && (
                      <span className="original-price">৳{product.originalPrice}</span>
                    )}
                  </div>
                  <div className="product-rating-compact">
                    ⭐ {product.ratings?.average?.toFixed(1) || '4.0'} 
                    ({product.ratings?.count || 0} reviews)
                  </div>
                  <div className="product-sizes-compact">
                    {product.sizes?.filter(s => s.available && s.stock > 0).slice(0, 3).map(s => s.size).join(', ')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      <div className="message-time">
        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </div>
      
      {/* Show suggestions for AI messages */}
      {isAI && message.suggestions && (
        <div className="message-suggestions">
          {message.suggestions.map((suggestion, index) => (
            <button
              key={index}
              className="suggestion-btn"
              onClick={() => onSuggestionClick(suggestion)}
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChatMessage; 