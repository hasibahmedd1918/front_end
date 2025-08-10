import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useUser } from '../context/UserContext';
import './ProductDetails.css';

const ProductDetails = ({ isOpen, onClose, productId }) => {
  const { addItem } = useCart();
  const { isAuthenticated, user } = useUser();
  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({
    rating: 5,
    title: '',
    comment: ''
  });
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Mock product data based on productId
  const getMockProduct = (id) => {
    const products = {
      4: {
        id: 4,
        name: 'Casual Cotton Shirt',
        bengaliName: 'ক্যাজুয়াল কটন শার্ট',
        price: 1200,
        originalPrice: 1600,
        discount: 25,
        images: [
          'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500&h=600&fit=crop',
          'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500&h=600&fit=crop&flip=h',
          'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500&h=600&fit=crop&flip=v',
          'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500&h=600&fit=crop&flip=hv'
        ],
        colors: [
          { name: 'Blue', code: '#3B82F6', available: true },
          { name: 'White', code: '#FFFFFF', available: true },
          { name: 'Gray', code: '#6B7280', available: true },
          { name: 'Black', code: '#000000', available: true }
        ],
        sizes: [
          { name: 'S', available: true },
          { name: 'M', available: true },
          { name: 'L', available: true },
          { name: 'XL', available: true },
          { name: 'XXL', available: true }
        ],
        description: 'A comfortable and stylish casual cotton shirt perfect for everyday wear. Made from premium cotton fabric with a modern fit.',
        features: [
          '100% Cotton',
          'Comfortable Fit',
          'Modern Design',
          'Easy to Care',
          'Breathable Fabric',
          'Multiple Colors Available'
        ],
        specifications: {
          'Fabric': '100% Cotton',
          'Fit': 'Regular Fit',
          'Care': 'Machine Washable',
          'Origin': 'Bangladesh',
          'Weight': '180 grams'
        },
        rating: 4.1,
        totalReviews: 78,
        inStock: true,
        sku: 'CCS001-BLUE',
        tags: ['Casual', 'Cotton', 'Shirt', 'Everyday', 'Comfortable']
      },
      2: {
        id: 2,
        name: 'Traditional Saree',
        bengaliName: 'ঐতিহ্যবাহী শাড়ি',
        price: 3500,
        originalPrice: 4200,
        discount: 17,
        images: [
          'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&h=600&fit=crop',
          'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&h=600&fit=crop&flip=h',
          'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&h=600&fit=crop&flip=v',
          'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&h=600&fit=crop&flip=hv'
        ],
        colors: [
          { name: 'Red', code: '#DC2626', available: true },
          { name: 'Purple', code: '#8B5CF6', available: true },
          { name: 'Green', code: '#059669', available: true },
          { name: 'Blue', code: '#2563EB', available: true }
        ],
        sizes: [
          { name: 'Free Size', available: true }
        ],
        description: 'This beautiful traditional saree features intricate hand-embroidered designs and is perfect for special occasions. Made from premium fabric with traditional motifs.',
        features: [
          'Premium Fabric',
          'Hand Embroidered',
          'Traditional Design',
          'Perfect for Special Occasions',
          'Easy to Drape',
          'Comes with Matching Blouse'
        ],
        specifications: {
          'Fabric': 'Premium Blend',
          'Length': '5.5 meters',
          'Width': '1.1 meters',
          'Weight': '250 grams',
          'Care': 'Dry Clean Only',
          'Origin': 'Kolkata, India'
        },
        rating: 4.8,
        totalReviews: 89,
        inStock: true,
        sku: 'TS001-RED',
        tags: ['Traditional', 'Saree', 'Embroidered', 'Wedding', 'Festival']
      }
    };
    
    return products[id] || products[4]; // Default to Casual Cotton Shirt if ID not found
  };

  const mockProduct = getMockProduct(productId);

  // Mock reviews data
  const mockReviews = [
    {
      id: 1,
      user: 'Fatima Rahman',
      rating: 5,
      title: 'Beautiful Traditional Saree',
      comment: 'This saree is absolutely stunning! The embroidery work is exquisite and the silk quality is excellent. Perfect for my sister\'s wedding. Highly recommended!',
      date: '2024-01-15',
      verified: true
    },
    {
      id: 2,
      user: 'Aisha Khan',
      rating: 4,
      title: 'Good Quality, Fast Delivery',
      comment: 'The saree arrived on time and the quality is very good. The color is exactly as shown in the picture. The only minor issue is that it\'s a bit heavy, but that\'s expected for silk.',
      date: '2024-01-12',
      verified: true
    },
    {
      id: 3,
      user: 'Nadia Islam',
      rating: 5,
      title: 'Perfect for Special Occasions',
      comment: 'I wore this saree for my graduation ceremony and received so many compliments! The design is traditional yet elegant. The blouse piece matches perfectly.',
      date: '2024-01-10',
      verified: true
    },
    {
      id: 4,
      user: 'Zara Ahmed',
      rating: 4,
      title: 'Lovely Design, Good Value',
      comment: 'Great value for money. The embroidery is beautiful and the silk feels luxurious. Delivery was quick and packaging was excellent.',
      date: '2024-01-08',
      verified: false
    }
  ];

  useEffect(() => {
    // Simulate API call
    const loadProduct = async () => {
      setIsLoading(true);
      try {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));
        setProduct(mockProduct);
        setReviews(mockReviews);
        setIsLoading(false);
      } catch (error) {
        console.error('Error loading product:', error);
        setIsLoading(false);
      }
    };

    if (productId) {
      loadProduct();
    }
  }, [productId]);

  const handleAddToCart = async () => {
    if (!selectedSize) {
      alert('Please select a size');
      return;
    }
    if (!selectedColor) {
      alert('Please select a color');
      return;
    }
    
    try {
      const productToAdd = {
      ...product,
        selectedSize,
      selectedColor,
      quantity
      };
      await addItem(productToAdd);
      alert('Product added to cart successfully!');
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add product to cart');
    }
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert('Please login to submit a review');
      return;
    }

    const review = {
      id: Date.now(),
      user: `${user.firstName} ${user.lastName}`,
      rating: newReview.rating,
      title: newReview.title,
      comment: newReview.comment,
      date: new Date().toISOString().split('T')[0],
      verified: true
    };

    setReviews([review, ...reviews]);
    setNewReview({ rating: 5, title: '', comment: '' });
    setShowReviewForm(false);
  };

  const getRatingStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span key={i} className={`star ${i < rating ? 'filled' : ''}`}>
        ★
      </span>
    ));
  };

  const getRatingDistribution = () => {
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(review => {
      distribution[review.rating]++;
    });
    return distribution;
  };

  if (isLoading) {
    return (
      <div className="product-details-overlay" onClick={onClose}>
        <div className="product-details-modal" onClick={(e) => e.stopPropagation()}>
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Loading product details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return null;
  }

  const ratingDistribution = getRatingDistribution();

  return (
    <div className="product-details-overlay" onClick={onClose}>
      <div className="product-details-modal" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>

        <div className="product-details-content">
          <div className="product-main">
          {/* Product Images */}
          <div className="product-images">
            <div className="main-image">
                <img src={product.images[selectedImage]} alt={product.name} />
                <div className="image-badges">
                  {product.discount > 0 && (
                    <span className="discount-badge">-{product.discount}%</span>
                  )}
                  {!product.inStock && (
                    <span className="out-of-stock-badge">Out of Stock</span>
                  )}
                </div>
            </div>
            <div className="image-thumbnails">
                {product.images.map((image, index) => (
                  <div
                    key={index}
                    className={`thumbnail ${selectedImage === index ? 'active' : ''}`}
                    onClick={() => setSelectedImage(index)}
                  >
                    <img src={image} alt={`${product.name} ${index + 1}`} />
              </div>
                ))}
            </div>
          </div>

          {/* Product Info */}
            <div className="product-info">
            <div className="product-header">
                <h1>{product.name}</h1>
                <p className="bengali-name">{product.bengaliName}</p>
              <div className="product-rating">
                <div className="stars">
                    {getRatingStars(product.rating)}
                </div>
                  <span className="rating-text">
                    {product.rating} ({product.totalReviews} reviews)
                  </span>
              </div>
            </div>

              <div className="product-pricing">
                <div className="price-container">
                  <span className="current-price">৳{product.price.toLocaleString()}</span>
                  {product.originalPrice > product.price && (
                    <span className="original-price">৳{product.originalPrice.toLocaleString()}</span>
                  )}
            </div>
                {product.discount > 0 && (
                  <span className="discount-text">Save ৳{(product.originalPrice - product.price).toLocaleString()}</span>
                )}
            </div>

            {/* Color Selection */}
              <div className="product-options">
                <div className="option-group">
                  <label>Color:</label>
                <div className="color-options">
                  {product.colors.map((color, index) => (
                    <button
                      key={index}
                        className={`color-option ${selectedColor === color.name ? 'selected' : ''} ${!color.available ? 'unavailable' : ''}`}
                        style={{ backgroundColor: color.code }}
                        onClick={() => color.available && setSelectedColor(color.name)}
                        disabled={!color.available}
                        title={`${color.name}${!color.available ? ' - Out of Stock' : ''}`}
                    />
                  ))}
                </div>
              </div>

            {/* Size Selection */}
                <div className="option-group">
                  <label>Size:</label>
              <div className="size-options">
                    {product.sizes.map((size, index) => (
                  <button
                        key={index}
                        className={`size-option ${selectedSize === size.name ? 'selected' : ''} ${!size.available ? 'unavailable' : ''}`}
                        onClick={() => size.available && setSelectedSize(size.name)}
                        disabled={!size.available}
                      >
                        {size.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
                <div className="option-group">
                  <label>Quantity:</label>
                  <div className="quantity-selector">
                <button 
                      className="qty-btn"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                >
                      -
                </button>
                    <span className="quantity">{quantity}</span>
                <button 
                      className="qty-btn"
                  onClick={() => setQuantity(quantity + 1)}
                >
                      +
                </button>
              </div>
            </div>
            </div>

            {/* Action Buttons */}
            <div className="product-actions">
              <button 
                className="btn btn-primary add-to-cart-btn"
                onClick={handleAddToCart}
                  disabled={!product.inStock || !selectedSize || !selectedColor}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m6-5v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6m8 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v4.01"/>
                </svg>
                Add to Cart
              </button>
                <button className="btn btn-secondary wishlist-btn">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
                  Wishlist
                </button>
              </div>

              {/* Product Tags */}
              <div className="product-tags">
                {product.tags.map((tag, index) => (
                  <span key={index} className="tag">{tag}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Product Details Tabs */}
          <div className="product-tabs">
            <div className="tab-headers">
              <button
                className={`tab-header ${activeTab === 'description' ? 'active' : ''}`}
                onClick={() => setActiveTab('description')}
              >
                Description
              </button>
              <button
                className={`tab-header ${activeTab === 'specifications' ? 'active' : ''}`}
                onClick={() => setActiveTab('specifications')}
              >
                Specifications
              </button>
              <button
                className={`tab-header ${activeTab === 'reviews' ? 'active' : ''}`}
                onClick={() => setActiveTab('reviews')}
              >
                Reviews ({reviews.length})
              </button>
            </div>

            <div className="tab-content">
              {activeTab === 'description' && (
                <div className="description-tab">
                  <p>{product.description}</p>
                  <div className="features">
                    <h3>Key Features:</h3>
                    <ul>
                      {product.features.map((feature, index) => (
                        <li key={index}>{feature}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {activeTab === 'specifications' && (
                <div className="specifications-tab">
                  <div className="specs-grid">
                    {Object.entries(product.specifications).map(([key, value]) => (
                      <div key={key} className="spec-item">
                        <span className="spec-label">{key}:</span>
                        <span className="spec-value">{value}</span>
              </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="reviews-tab">
                  <div className="reviews-header">
                    <div className="reviews-summary">
                      <div className="overall-rating">
                        <div className="rating-number">{product.rating}</div>
                        <div className="rating-stars">
                          {getRatingStars(product.rating)}
                        </div>
                        <div className="total-reviews">
                          Based on {product.totalReviews} reviews
                        </div>
                      </div>
                      <div className="rating-distribution">
                        {[5, 4, 3, 2, 1].map(rating => (
                          <div key={rating} className="rating-bar">
                            <span className="rating-label">{rating}★</span>
                            <div className="bar-container">
                              <div 
                                className="bar-fill" 
                                style={{ width: `${(ratingDistribution[rating] / reviews.length) * 100}%` }}
                              ></div>
                            </div>
                            <span className="rating-count">{ratingDistribution[rating]}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <button
                      className="write-review-btn"
                      onClick={() => setShowReviewForm(true)}
                    >
                      Write a Review
                    </button>
                  </div>

                  {/* Review Form */}
                  {showReviewForm && (
                    <div className="review-form">
                      <h3>Write Your Review</h3>
                      <form onSubmit={handleReviewSubmit}>
                        <div className="form-group">
                          <label>Rating:</label>
                          <div className="rating-input">
                            {[1, 2, 3, 4, 5].map(star => (
                              <button
                                key={star}
                                type="button"
                                className={`star-btn ${star <= newReview.rating ? 'active' : ''}`}
                                onClick={() => setNewReview({ ...newReview, rating: star })}
                              >
                                ★
                              </button>
                            ))}
                </div>
              </div>
                        <div className="form-group">
                          <label>Title:</label>
                          <input
                            type="text"
                            value={newReview.title}
                            onChange={(e) => setNewReview({ ...newReview, title: e.target.value })}
                            placeholder="Summarize your experience"
                            required
                          />
            </div>
                        <div className="form-group">
                          <label>Comment:</label>
                          <textarea
                            value={newReview.comment}
                            onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                            placeholder="Share your experience with this product"
                            rows="4"
                            required
                          />
          </div>
                        <div className="form-actions">
                          <button type="submit" className="btn btn-primary">
                            Submit Review
                          </button>
                <button 
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => setShowReviewForm(false)}
                >
                            Cancel
                </button>
              </div>
                      </form>
                    </div>
                  )}

                  {/* Reviews List */}
                  <div className="reviews-list">
                    {reviews.map(review => (
                      <div key={review.id} className="review-item">
                        <div className="review-header">
                          <div className="reviewer-info">
                            <span className="reviewer-name">{review.user}</span>
                            {review.verified && (
                              <span className="verified-badge">✓ Verified Purchase</span>
                            )}
                          </div>
                          <div className="review-rating">
                            {getRatingStars(review.rating)}
                          </div>
                        </div>
                        <h4 className="review-title">{review.title}</h4>
                        <p className="review-comment">{review.comment}</p>
                        <div className="review-date">{review.date}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails; 