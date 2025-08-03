import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import VirtualTryOn from './VirtualTryOn';
import './ProductDetails.css';

const ProductDetails = ({ product, onClose }) => {
  const { addItem } = useCart();
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0] || '');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false);
  const [isTryOnOpen, setIsTryOnOpen] = useState(false);

  const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  
  const handleAddToCart = () => {
    if (!selectedSize) {
      alert('Please select a size');
      return;
    }
    
    const productWithOptions = {
      ...product,
      selectedColor,
      selectedSize,
      quantity
    };
    
    addItem(productWithOptions);
    onClose();
  };

  const handleAIAssistant = () => {
    setIsAIAssistantOpen(true);
  };

  const handleVirtualTryOn = () => {
    setIsTryOnOpen(true);
  };

  return (
    <div className="product-details-overlay" onClick={onClose}>
      <div className="product-details-modal" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>

        <div className="product-details-content">
          {/* Product Images */}
          <div className="product-images">
            <div className="main-image">
              <img src={product.imageUrl || product.image} alt={product.name} />
            </div>
            <div className="image-thumbnails">
              <div className="thumbnail active">
                <img src={product.imageUrl || product.image} alt={product.name} />
              </div>
              {/* Additional images would go here */}
            </div>
          </div>

          {/* Product Info */}
          <div className="product-info-details">
            <div className="product-header">
              <h1 className="product-title">{product.name}</h1>
              <div className="product-rating">
                <div className="stars">
                  {[...Array(5)].map((_, i) => (
                    <svg
                      key={i}
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill={i < Math.floor(product.rating) ? "#ffd700" : "#e5e5e5"}
                      stroke="currentColor"
                      strokeWidth="1"
                    >
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                  ))}
                </div>
                <span className="rating-text">{product.rating} ({product.reviews} reviews)</span>
              </div>
            </div>

            <div className="product-price-section">
              <span className="price">${product.price}</span>
              <span className="ai-badge">AI Recommended</span>
            </div>

            <p className="product-description">{product.description}</p>

            {/* Product Type */}
            <div className="product-type">
              <span className="type-label">Type:</span>
              <span className="type-value">{product.productType || 'Unisex'}</span>
            </div>

            {/* Color Selection */}
            {product.colors && product.colors.length > 0 && (
              <div className="color-selection">
                <span className="section-label">Color:</span>
                <div className="color-options">
                  {product.colors.map((color, index) => (
                    <button
                      key={index}
                      className={`color-option ${selectedColor === color ? 'active' : ''}`}
                      onClick={() => setSelectedColor(color)}
                      style={{ backgroundColor: color.toLowerCase() }}
                      title={color}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Size Selection */}
            <div className="size-selection">
              <span className="section-label">Size:</span>
              <div className="size-options">
                {sizes.map((size) => (
                  <button
                    key={size}
                    className={`size-option ${selectedSize === size ? 'active' : ''}`}
                    onClick={() => setSelectedSize(size)}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="quantity-selection">
              <span className="section-label">Quantity:</span>
              <div className="quantity-controls">
                <button 
                  className="quantity-btn"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14"/>
                  </svg>
                </button>
                <span className="quantity-value">{quantity}</span>
                <button 
                  className="quantity-btn"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 5v14M5 12h14"/>
                  </svg>
                </button>
              </div>
            </div>

            {/* Stock Status */}
            <div className="stock-status">
              <span className="stock-label">Availability:</span>
              <span className={`stock-value ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}`}>
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
              </span>
            </div>

            {/* Action Buttons */}
            <div className="product-actions">
              <button 
                className="btn btn-primary add-to-cart-btn"
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m6-5v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6m8 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v4.01"/>
                </svg>
                Add to Cart
              </button>
              
              <button className="btn btn-secondary virtual-tryon-btn" onClick={handleVirtualTryOn}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
                Virtual Try-On
              </button>
              
              <button className="btn btn-secondary ai-assistant-btn" onClick={handleAIAssistant}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
                AI Assistant
              </button>
            </div>

            {/* Reviews Section */}
            <div className="reviews-section">
              <h3>Customer Reviews</h3>
              <div className="reviews-summary">
                <div className="overall-rating">
                  <span className="rating-number">{product.rating}</span>
                  <div className="stars">
                    {[...Array(5)].map((_, i) => (
                      <svg
                        key={i}
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill={i < Math.floor(product.rating) ? "#ffd700" : "#e5e5e5"}
                        stroke="currentColor"
                        strokeWidth="1"
                      >
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                      </svg>
                    ))}
                  </div>
                  <span className="total-reviews">Based on {product.reviews} reviews</span>
                </div>
              </div>
              
              {/* Sample Reviews */}
              <div className="review-list">
                <div className="review-item">
                  <div className="review-header">
                    <div className="reviewer-name">Sarah M.</div>
                    <div className="review-rating">
                      {[...Array(5)].map((_, i) => (
                        <svg
                          key={i}
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill={i < 4 ? "#ffd700" : "#e5e5e5"}
                          stroke="currentColor"
                          strokeWidth="1"
                        >
                          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                        </svg>
                      ))}
                    </div>
                  </div>
                  <p className="review-text">"Perfect fit and amazing quality. The AI recommendation was spot on!"</p>
                </div>
                
                <div className="review-item">
                  <div className="review-header">
                    <div className="reviewer-name">Mike R.</div>
                    <div className="review-rating">
                      {[...Array(5)].map((_, i) => (
                        <svg
                          key={i}
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill={i < 5 ? "#ffd700" : "#e5e5e5"}
                          stroke="currentColor"
                          strokeWidth="1"
                        >
                          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                        </svg>
                      ))}
                    </div>
                  </div>
                  <p className="review-text">"Great product and fast delivery. Highly recommend!"</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AI Assistant Modal */}
        {isAIAssistantOpen && (
          <div className="ai-assistant-modal">
            <div className="ai-assistant-content">
              <div className="ai-header">
                <h3>AI Fashion Assistant</h3>
                <button 
                  className="close-ai-btn"
                  onClick={() => setIsAIAssistantOpen(false)}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 6L6 18M6 6l12 12"/>
                  </svg>
                </button>
              </div>
              
              <div className="ai-chat">
                <div className="ai-message">
                  <div className="ai-avatar">AI</div>
                  <div className="message-content">
                    Hi! I'm your AI fashion assistant. I can help you with styling advice, size recommendations, and answer questions about this product. What would you like to know?
                  </div>
                </div>
              </div>
              
              <div className="ai-input">
                <input 
                  type="text" 
                  placeholder="Ask me anything about this product..."
                  className="ai-input-field"
                />
                <button className="ai-send-btn">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Virtual Try-On Modal */}
        {isTryOnOpen && (
          <VirtualTryOn 
            isOpen={isTryOnOpen} 
            onClose={() => setIsTryOnOpen(false)}
            selectedProduct={product}
          />
        )}
      </div>
    </div>
  );
};

export default ProductDetails; 