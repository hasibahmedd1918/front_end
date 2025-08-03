import React from 'react';
import { useUser } from '../context/UserContext';
import { useCart } from '../context/CartContext';
import './Wishlist.css';

const Wishlist = ({ isOpen, onClose }) => {
  const { getWishlist, removeFromWishlist } = useUser();
  const { addItem } = useCart();

  const wishlist = getWishlist();

  const handleRemoveFromWishlist = (productId) => {
    removeFromWishlist(productId);
  };

  const handleAddToCart = (wishlistItem) => {
    const cartItem = {
      id: wishlistItem.id,
      name: wishlistItem.name,
      price: wishlistItem.price,
      imageUrl: wishlistItem.image,
      selectedSize: 'M', // Default size
      selectedColor: 'Default',
      quantity: 1
    };
    addItem(cartItem);
  };

  const handleMoveToCart = (wishlistItem) => {
    handleAddToCart(wishlistItem);
    handleRemoveFromWishlist(wishlistItem.id);
  };

  if (!isOpen) return null;

  return (
    <div className="wishlist-overlay" onClick={onClose}>
      <div className="wishlist-modal" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>

        <div className="wishlist-content">
          <div className="wishlist-header">
            <h2>My Wishlist</h2>
            <p>Save items you love for later</p>
          </div>

          {wishlist.length === 0 ? (
            <div className="empty-wishlist">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
              <h3>Your wishlist is empty</h3>
              <p>Start adding items to your wishlist to see them here</p>
            </div>
          ) : (
            <div className="wishlist-grid">
              {wishlist.map((item) => (
                <div key={item.id} className="wishlist-item">
                  <div className="item-image">
                    <img src={item.image} alt={item.name} />
                    <button 
                      className="remove-wishlist"
                      onClick={() => handleRemoveFromWishlist(item.id)}
                      title="Remove from wishlist"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M18 6L6 18M6 6l12 12"/>
                      </svg>
                    </button>
                  </div>
                  <div className="item-details">
                    <h4>{item.name}</h4>
                    <p className="item-price">${item.price}</p>
                    <div className="item-actions">
                      <button 
                        className="btn btn-primary"
                        onClick={() => handleAddToCart(item)}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m6-5v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6m8 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v4.01"/>
                        </svg>
                        Add to Cart
                      </button>
                      <button 
                        className="btn btn-secondary"
                        onClick={() => handleMoveToCart(item)}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m6-5v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6m8 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v4.01"/>
                        </svg>
                        Move to Cart
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Wishlist; 