import React, { useState, useContext } from 'react';
import { useCart } from '../../../context/CartContext';
import './ProductQuickView.css';

const ProductQuickView = ({ product, onClose, onAddToCart }) => {
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0]?.name || '');
  const [isLoading, setIsLoading] = useState(false);
  const { addItem } = useCart();

  const availableSizes = product.sizes?.filter(s => s.available && s.stock > 0) || [];
  const availableColors = product.colors?.filter(c => c.available) || [];

  const handleAddToCart = async () => {
    if (!selectedSize) {
      alert('Please select a size');
      return;
    }

    setIsLoading(true);
    try {
      // Use cart context instead of backend API
      const itemToAdd = {
        id: product._id || product.id,
        name: product.name,
        price: product.price,
        image: product.images?.[0]?.url || '/placeholder-product.jpg',
        size: selectedSize,
        color: selectedColor,
        quantity: quantity,
        brand: product.brand,
        category: product.category
      };

      await addItem(itemToAdd);

      // Show success message
      if (onAddToCart) {
        onAddToCart(product, selectedSize, quantity);
      }
      onClose();
    } catch (error) {
      console.error('Add to cart error:', error);
      alert('Failed to add to cart. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="quick-view-overlay" onClick={onClose}>
      <div className="quick-view-modal" onClick={(e) => e.stopPropagation()}>
        <div className="quick-view-header">
          <h3>Product Details</h3>
          <button className="close-btn" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <div className="quick-view-content">
          <div className="product-images">
            <img 
              src={product.images?.[0]?.url || '/placeholder-product.jpg'} 
              alt={product.name}
              className="main-image"
              onError={(e) => {
                e.target.src = '/placeholder-product.jpg';
              }}
            />
            {product.discount > 0 && (
              <div className="discount-badge-large">
                -{product.discount}%
              </div>
            )}
          </div>

          <div className="product-details">
            <h4 className="product-name">{product.name}</h4>
            <div className="product-brand">{product.brand}</div>
            
            <div className="product-price">
              <span className="current-price">৳{product.price}</span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="original-price">৳{product.originalPrice}</span>
              )}
            </div>

            <div className="product-rating">
              ⭐ {product.ratings?.average?.toFixed(1) || '4.0'} 
              ({product.ratings?.count || 0} reviews)
            </div>

            <div className="product-description">
              {product.description}
            </div>

            {/* Color Selection */}
            {availableColors.length > 1 && (
              <div className="color-selection">
                <label>Color:</label>
                <div className="color-options">
                  {availableColors.map((color) => (
                    <button
                      key={color.name}
                      className={`color-option ${selectedColor === color.name ? 'selected' : ''}`}
                      onClick={() => setSelectedColor(color.name)}
                      style={{ backgroundColor: color.hex }}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Size Selection */}
            <div className="size-selection">
              <label>Size:</label>
              <div className="size-options">
                {availableSizes.map((size) => (
                  <button
                    key={size.size}
                    className={`size-option ${selectedSize === size.size ? 'selected' : ''}`}
                    onClick={() => setSelectedSize(size.size)}
                    disabled={size.stock === 0}
                  >
                    {size.size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Selection */}
            <div className="quantity-selection">
              <label>Quantity:</label>
              <div className="quantity-controls">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                >
                  -
                </button>
                <span>{quantity}</span>
                <button 
                  onClick={() => setQuantity(quantity + 1)}
                  disabled={quantity >= 10}
                >
                  +
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="action-buttons">
              <button 
                className="add-to-cart-btn"
                onClick={handleAddToCart}
                disabled={!selectedSize || isLoading}
              >
                {isLoading ? 'Adding...' : 'Add to Cart'}
              </button>
              <button 
                className="view-details-btn"
                onClick={() => window.open(`/product/${product._id}`, '_blank')}
              >
                View Full Details
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductQuickView; 