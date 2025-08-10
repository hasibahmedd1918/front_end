import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useUser } from '../context/UserContext';
import apiService from '../services/api';
import './SingleProductView.css';

const SingleProductView = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { isAuthenticated, user } = useUser();
  
  // State management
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
  const [error, setError] = useState(null);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  // Load product data
  useEffect(() => {
    loadProduct();
  }, [productId]);

  const loadProduct = async () => {
    try {
      console.log('=== 🛍️ LOADING PRODUCT ===');
      console.log('Product ID:', productId);
      setIsLoading(true);
      setError(null);

      // Fetch product details
      const productData = await apiService.getProduct(productId);
      console.log('📦 Product data:', JSON.stringify(productData, null, 2));

      if (productData.success && productData.data) {
        setProduct(productData.data);
        
        // Set default selections
        if (productData.data.colors && productData.data.colors.length > 0) {
          setSelectedColor(productData.data.colors[0].name);
        }
        if (productData.data.sizes && productData.data.sizes.length > 0) {
          setSelectedSize(productData.data.sizes[0].name);
        }

        // Load reviews
        if (productData.data.reviews) {
          setReviews(productData.data.reviews);
        }

        // Check if product is in wishlist
        if (isAuthenticated) {
          try {
            const wishlistCheck = await apiService.checkWishlistItem(productId);
            setIsWishlisted(wishlistCheck.success && wishlistCheck.data);
          } catch (error) {
            console.warn('Could not check wishlist status:', error);
          }
        }

        // Load related products
        loadRelatedProducts(productData.data.category);
      } else {
        throw new Error(productData.message || 'Failed to load product');
      }
    } catch (error) {
      console.error('❌ Error loading product:', error);
      setError(error.message || 'Failed to load product details');
    } finally {
      setIsLoading(false);
    }
  };

  const loadRelatedProducts = async (category) => {
    try {
      console.log('🔄 Loading related products for category:', category);
      const params = { category, limit: 4 };
      const response = await apiService.getProducts(params);
      
      if (response.success && response.data) {
        const filteredProducts = response.data.products.filter(p => p.id !== parseInt(productId));
        setRelatedProducts(filteredProducts.slice(0, 4));
      }
    } catch (error) {
      console.warn('Could not load related products:', error);
    }
  };

  const handleAddToCart = async () => {
    if (!product) return;

    // Validate selections
    if (!selectedSize) {
      alert('Please select a size');
      return;
    }
    if (!selectedColor) {
      alert('Please select a color');
      return;
    }

    try {
      setIsAddingToCart(true);
      console.log('=== 🛒 ADDING TO CART ===');
      console.log('Product:', product.name);
      console.log('Size:', selectedSize);
      console.log('Color:', selectedColor);
      console.log('Quantity:', quantity);

      const cartItem = {
        productId: product.id,
        quantity: quantity,
        price: product.price,
        size: selectedSize,
        color: selectedColor,
        name: product.name,
        image: product.images[0]
      };

      await addItem(cartItem);
      console.log('✅ Product added to cart successfully');
    } catch (error) {
      console.error('❌ Error adding to cart:', error);
      alert('Failed to add product to cart. Please try again.');
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleWishlistToggle = async () => {
    if (!isAuthenticated) {
      alert('Please login to add items to wishlist');
      return;
    }

    try {
      if (isWishlisted) {
        await apiService.removeFromWishlist(product.id);
        setIsWishlisted(false);
        console.log('✅ Removed from wishlist');
      } else {
        await apiService.addToWishlist(product.id, 'Added from product page');
        setIsWishlisted(true);
        console.log('✅ Added to wishlist');
      }
    } catch (error) {
      console.error('❌ Error toggling wishlist:', error);
      alert('Failed to update wishlist. Please try again.');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert('Please login to submit a review');
      return;
    }

    try {
      const reviewData = {
        rating: newReview.rating,
        title: newReview.title,
        comment: newReview.comment
      };

      const response = await apiService.addProductReview(product.id, reviewData);
      
      if (response.success) {
        // Reload product to get updated reviews
        await loadProduct();
        setNewReview({ rating: 5, title: '', comment: '' });
        setShowReviewForm(false);
        console.log('✅ Review submitted successfully');
      }
    } catch (error) {
      console.error('❌ Error submitting review:', error);
      alert('Failed to submit review. Please try again.');
    }
  };

  const getRatingStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<span key={i} className="star filled">★</span>);
    }
    
    if (hasHalfStar) {
      stars.push(<span key="half" className="star half">★</span>);
    }
    
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<span key={`empty-${i}`} className="star empty">☆</span>);
    }

    return stars;
  };

  const getRatingDistribution = () => {
    if (!reviews.length) return [];
    
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(review => {
      distribution[review.rating]++;
    });

    return Object.entries(distribution).reverse().map(([rating, count]) => ({
      rating: parseInt(rating),
      count,
      percentage: (count / reviews.length) * 100
    }));
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-BD', {
      style: 'currency',
      currency: 'BDT',
      minimumFractionDigits: 0
    }).format(price);
  };

  if (isLoading) {
    return (
      <div className="single-product-loading">
        <div className="loading-spinner"></div>
        <p>Loading product details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="single-product-error">
        <div className="error-icon">❌</div>
        <h2>Product Not Found</h2>
        <p>{error}</p>
        <button onClick={() => navigate('/')} className="back-button">
          ← Back to Home
        </button>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="single-product-error">
        <div className="error-icon">❌</div>
        <h2>Product Not Found</h2>
        <p>The product you're looking for doesn't exist.</p>
        <button onClick={() => navigate('/')} className="back-button">
          ← Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="single-product-container">
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <button onClick={() => navigate('/')} className="breadcrumb-link">Home</button>
        <span className="breadcrumb-separator">/</span>
        <button onClick={() => navigate('/products')} className="breadcrumb-link">Products</button>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-current">{product.name}</span>
      </div>

      <div className="product-main-content">
        {/* Product Images */}
        <div className="product-images-section">
          <div className="main-image-container">
            <img 
              src={product.images[selectedImage]} 
              alt={product.name}
              className="main-product-image"
            />
            {product.discount && product.discount > 0 && (
              <div className="discount-badge">-{product.discount}%</div>
            )}
            {product.category && (
              <div className="category-badge">{product.category}</div>
            )}
          </div>
          
          <div className="thumbnail-images">
            {product.images.map((image, index) => (
              <img
                key={index}
                src={image}
                alt={`${product.name} - View ${index + 1}`}
                className={`thumbnail-image ${selectedImage === index ? 'active' : ''}`}
                onClick={() => setSelectedImage(index)}
              />
            ))}
          </div>
        </div>

        {/* Product Details */}
        <div className="product-details-section">
          <div className="product-header">
            <h1 className="product-title">{product.name}</h1>
            {product.bengaliName && (
              <p className="product-title-bn">{product.bengaliName}</p>
            )}
            
            <div className="product-rating">
              <div className="stars">
                {getRatingStars(product.rating || 0)}
              </div>
              <span className="rating-text">
                {product.rating?.toFixed(1) || '0.0'} ({product.totalReviews || 0} reviews)
              </span>
            </div>

            <div className="product-price">
              <span className="current-price">{formatPrice(product.price)}</span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="original-price">{formatPrice(product.originalPrice)}</span>
              )}
              {product.discount && product.discount > 0 && (
                <span className="discount-text">Save {formatPrice(product.originalPrice - product.price)}</span>
              )}
            </div>
          </div>

          {/* Product Options */}
          <div className="product-options">
            {/* Color Selection */}
            {product.colors && product.colors.length > 0 && (
              <div className="option-group">
                <label className="option-label">Color:</label>
                <div className="color-options">
                  {product.colors.map((color, index) => (
                    <button
                      key={index}
                      className={`color-option ${selectedColor === color.name ? 'selected' : ''} ${!color.available ? 'unavailable' : ''}`}
                      style={{ backgroundColor: color.code }}
                      onClick={() => color.available && setSelectedColor(color.name)}
                      disabled={!color.available}
                      title={color.name}
                    >
                      {selectedColor === color.name && <span className="checkmark">✓</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Selection */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="option-group">
                <label className="option-label">Size:</label>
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
            )}

            {/* Quantity Selection */}
            <div className="option-group">
              <label className="option-label">Quantity:</label>
              <div className="quantity-selector">
                <button 
                  className="quantity-btn"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                >
                  -
                </button>
                <span className="quantity-display">{quantity}</span>
                <button 
                  className="quantity-btn"
                  onClick={() => setQuantity(quantity + 1)}
                  disabled={!product.inStock}
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Stock Status */}
          <div className="stock-status">
            {product.inStock ? (
              <span className="in-stock">✓ In Stock</span>
            ) : (
              <span className="out-of-stock">✗ Out of Stock</span>
            )}
            {product.sku && (
              <span className="sku">SKU: {product.sku}</span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="product-actions">
            <button
              className={`add-to-cart-btn ${!product.inStock || isAddingToCart ? 'disabled' : ''}`}
              onClick={handleAddToCart}
              disabled={!product.inStock || isAddingToCart}
            >
              {isAddingToCart ? (
                <>
                  <div className="spinner"></div>
                  Adding...
                </>
              ) : (
                <>
                  <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"/>
                  </svg>
                  Add to Cart
                </>
              )}
            </button>

            <button
              className={`wishlist-btn ${isWishlisted ? 'wishlisted' : ''}`}
              onClick={handleWishlistToggle}
            >
              {isWishlisted ? '❤️' : '🤍'} Wishlist
            </button>
          </div>

          {/* Product Features */}
          {product.features && product.features.length > 0 && (
            <div className="product-features">
              <h3>Key Features</h3>
              <ul>
                {product.features.map((feature, index) => (
                  <li key={index}>{feature}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Product Tabs */}
      <div className="product-tabs">
        <div className="tab-buttons">
          <button
            className={`tab-btn ${activeTab === 'description' ? 'active' : ''}`}
            onClick={() => setActiveTab('description')}
          >
            Description
          </button>
          <button
            className={`tab-btn ${activeTab === 'specifications' ? 'active' : ''}`}
            onClick={() => setActiveTab('specifications')}
          >
            Specifications
          </button>
          <button
            className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
            onClick={() => setActiveTab('reviews')}
          >
            Reviews ({reviews.length})
          </button>
        </div>

        <div className="tab-content">
          {activeTab === 'description' && (
            <div className="description-tab">
              <p>{product.description}</p>
            </div>
          )}

          {activeTab === 'specifications' && (
            <div className="specifications-tab">
              {product.specifications ? (
                <div className="specs-grid">
                  {Object.entries(product.specifications).map(([key, value]) => (
                    <div key={key} className="spec-item">
                      <span className="spec-label">{key}:</span>
                      <span className="spec-value">{value}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No specifications available for this product.</p>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="reviews-tab">
              <div className="reviews-header">
                <div className="reviews-summary">
                  <div className="average-rating">
                    <span className="rating-number">{product.rating?.toFixed(1) || '0.0'}</span>
                    <div className="stars">{getRatingStars(product.rating || 0)}</div>
                    <span className="total-reviews">{product.totalReviews || 0} reviews</span>
                  </div>
                  
                  <div className="rating-distribution">
                    {getRatingDistribution().map(({ rating, count, percentage }) => (
                      <div key={rating} className="rating-bar">
                        <span className="rating-label">{rating}★</span>
                        <div className="rating-progress">
                          <div 
                            className="rating-fill" 
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                        <span className="rating-count">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {isAuthenticated && (
                  <button
                    className="write-review-btn"
                    onClick={() => setShowReviewForm(!showReviewForm)}
                  >
                    Write a Review
                  </button>
                )}
              </div>

              {showReviewForm && (
                <form className="review-form" onSubmit={handleReviewSubmit}>
                  <div className="rating-input">
                    <label>Rating:</label>
                    <div className="star-rating">
                      {[5, 4, 3, 2, 1].map(star => (
                        <button
                          key={star}
                          type="button"
                          className={`star-btn ${newReview.rating >= star ? 'filled' : ''}`}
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
                      placeholder="Brief summary of your experience"
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Comment:</label>
                    <textarea
                      value={newReview.comment}
                      onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                      placeholder="Share your detailed experience with this product"
                      rows="4"
                      required
                    />
                  </div>
                  
                  <div className="form-actions">
                    <button type="submit" className="submit-review-btn">
                      Submit Review
                    </button>
                    <button 
                      type="button" 
                      className="cancel-btn"
                      onClick={() => setShowReviewForm(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="reviews-list">
                {reviews.length > 0 ? (
                  reviews.map((review, index) => (
                    <div key={index} className="review-item">
                      <div className="review-header">
                        <div className="reviewer-info">
                          <span className="reviewer-name">{review.userName || 'Anonymous'}</span>
                          <div className="review-rating">
                            {getRatingStars(review.rating)}
                          </div>
                        </div>
                        <span className="review-date">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      
                      {review.title && (
                        <h4 className="review-title">{review.title}</h4>
                      )}
                      
                      <p className="review-comment">{review.comment}</p>
                    </div>
                  ))
                ) : (
                  <p className="no-reviews">No reviews yet. Be the first to review this product!</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="related-products">
          <h2>Related Products</h2>
          <div className="related-products-grid">
            {relatedProducts.map((relatedProduct) => (
              <div 
                key={relatedProduct.id} 
                className="related-product-card"
                onClick={() => navigate(`/product/${relatedProduct.id}`)}
              >
                <img 
                  src={relatedProduct.images[0]} 
                  alt={relatedProduct.name}
                  className="related-product-image"
                />
                <div className="related-product-info">
                  <h3>{relatedProduct.name}</h3>
                  <p className="related-product-price">{formatPrice(relatedProduct.price)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SingleProductView; 