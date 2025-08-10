import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { UserContext } from '../context/UserContext';
import apiService from '../services/api';
import './ProductGrid.css';

const ProductGrid = ({ searchQuery = '' }) => {
  const navigate = useNavigate();
  const { addItem } = useContext(CartContext);
  const { addToWishlist, removeFromWishlist, isInWishlist, user } = useContext(UserContext);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch products on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        console.log('Fetching products...');
        console.log('API URL:', process.env.REACT_APP_API_URL );
        
        // Fetch all products without category filtering
        const productsArray = await apiService.getProducts({
          page: 1,
          limit: 50, // Increased limit to get more products
          sort: 'name'
        });
        
        console.log('Normalized products:', productsArray);
        console.log('Real products from API:', productsArray.map(p => ({
          id: p.id || p._id,
          name: p.name,
          brand: p.brand,
          price: p.price,
          category: p.category,
          images: p.images,
          colors: p.colors,
          sizes: p.sizes
        })));
        setProducts(productsArray);
        console.log('Products array length:', productsArray.length);
        
      } catch (error) {
        console.error('Error fetching data:', error);
        setError(`Failed to load products: ${error.message}`);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filter products based on search query only
  const getFilteredProducts = () => {
    let filtered = products;

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(product => {
        const productName = (product.name || product.title || '').toLowerCase();
        const productDescription = (product.description || '').toLowerCase();
        const productCategory = (product.category || '').toLowerCase();
        const productBrand = (product.brand || '').toLowerCase();
        const productTags = (product.tags || []).join(' ').toLowerCase();
        
        return productName.includes(query) ||
               productDescription.includes(query) ||
               productCategory.includes(query) ||
               productBrand.includes(query) ||
               productTags.includes(query);
      });
    }

    return filtered;
  };

  const filteredProducts = getFilteredProducts();

  const handleProductClick = (product) => {
    navigate(`/product/${product.id || product._id}`);
  };

  const handleAddToCart = async (product) => {
    try {
      // Get available sizes for the product
      const availableSizes = getAvailableSizes(product);
      const defaultSize = availableSizes.length > 0 ? availableSizes[0] : 'Free Size';
      
      // Add product with default size
      const productWithSize = {
        ...product,
        size: defaultSize
      };
      
      await addItem(productWithSize);
    } catch (error) {
      console.error('Failed to add item to cart:', error);
      alert('Failed to add item to cart. Please try again.');
    }
  };

  const handleWishlistToggle = (product) => {
    if (!user) {
      // Show login prompt or redirect to login
      alert('Please log in to add items to your wishlist');
      return;
    }

    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };



  // Helper function to get primary image from product
  const getPrimaryImage = (product) => {
    if (product.images && Array.isArray(product.images) && product.images.length > 0) {
      // Find primary image or use first image
      const primaryImage = product.images.find(img => img.isPrimary) || product.images[0];
      return primaryImage.url || primaryImage;
    }
    return product.image || product.img || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500&h=600&fit=crop';
  };

  // Helper function to get primary color from product
  const getPrimaryColor = (product) => {
    if (product.colors && Array.isArray(product.colors) && product.colors.length > 0) {
      // Find available color or use first color
      const availableColor = product.colors.find(color => color.available) || product.colors[0];
      return {
        name: availableColor.name,
        hex: availableColor.hex || '#FFFFFF'
      };
    }
    return null;
  };

  // Helper function to get available sizes from product
  const getAvailableSizes = (product) => {
    if (product.sizes && Array.isArray(product.sizes)) {
      return product.sizes.filter(size => size.available).map(size => size.size);
    }
    return [];
  };

  // Helper function to calculate total stock
  const getTotalStock = (product) => {
    if (product.sizes && Array.isArray(product.sizes)) {
      return product.sizes.reduce((total, size) => total + (parseInt(size.stock) || 0), 0);
    }
    return 0;
  };

  if (loading) {
    return (
      <section className="product-grid" id="products">
        <div className="container">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading products...</p>
          </div>
        </div>
      </section>
    );
  }

  if (error && products.length === 0) {
    return (
      <section className="product-grid" id="products">
        <div className="container">
          <div className="error-state">
            <h2>API Connection Issue</h2>
            <p>{error}</p>
            <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '5px', textAlign: 'left' }}>
              <h4>Quick Checklist:</h4>
              <ul>
                <li>✅ Make sure your backend server is running</li>
                <li>✅ Check your .env file has the correct REACT_APP_API_URL</li>
                <li>✅ Verify the API endpoint exists: /api/products/</li>
                <li>✅ Check browser console for detailed error logs</li>
                <li>✅ Test the API directly in browser or Postman</li>
              </ul>
            </div>
            <button onClick={() => window.location.reload()} className="btn btn-primary">
              Try Again
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="product-grid" id="products">
      <div className="container">
        <div className="section-header">
          <h1 className="main-title">
            {searchQuery ? `Search Results for "${searchQuery}"` : 'All Products'}
          </h1>
          <p className="section-description">
            {searchQuery 
              ? `Found ${filteredProducts.length} product${filteredProducts.length !== 1 ? 's' : ''} matching your search`
              : `Showing all ${filteredProducts.length} available products`
            }
          </p>
          {searchQuery && (
            <button 
              className="clear-search-btn"
              onClick={() => window.location.reload()}
              style={{
                background: 'linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%)',
                color: 'white',
                border: 'none',
                padding: '0.5rem 1rem',
                borderRadius: '20px',
                cursor: 'pointer',
                fontSize: '0.875rem',
                marginTop: '1rem'
              }}
            >
              Clear Search
            </button>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="no-products">
            <div style={{ textAlign: 'center', padding: '3rem', color: '#666' }}>
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" style={{ marginBottom: '1rem' }}>
                <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/>
              </svg>
              <h3>
                {searchQuery 
                  ? `No products found for "${searchQuery}"`
                  : 'No products available'
                }
              </h3>
              <p>
                {searchQuery 
                  ? 'Try searching for different keywords or browse all products.'
                  : 'Check back later for new products.'
                }
              </p>
              {searchQuery && (
                <button 
                  onClick={() => window.location.reload()}
                  style={{
                    background: 'linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%)',
                    color: 'white',
                    border: 'none',
                    padding: '0.75rem 1.5rem',
                    borderRadius: '25px',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    marginTop: '1rem'
                  }}
                >
                  Browse All Products
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="modern-products-grid">
            {filteredProducts.map(product => {
            // Handle different possible field names from database
            const productId = product.id || product._id;
            const productName = product.name || product.title;
            const productPrice = product.price || product.cost;
            const productOriginalPrice = product.originalPrice || product.oldPrice;
            const productDiscount = product.discount || product.discountPercentage;
            const productRating = product.rating || product.ratings?.average || 0;
            const productReviews = product.reviews || product.ratings?.count || 0;
            const productImage = getPrimaryImage(product);
            const productCategory = product.category || product.type;
            const productColors = product.colors || product.colorOptions || [];
            const productSizes = getAvailableSizes(product);
            const productInStock = getTotalStock(product) > 0;
            const primaryColor = getPrimaryColor(product);

            // Normalize product data
            const normalizedProduct = {
              id: productId,
              name: productName,
              price: productPrice,
              originalPrice: productOriginalPrice,
              discount: productDiscount,
              rating: productRating,
              reviews: productReviews,
              image: productImage,
              category: productCategory,
              colors: productColors,
              sizes: productSizes,
              inStock: productInStock,
              description: product.description,
              tags: product.tags || [],
              brand: product.brand,
              totalStock: getTotalStock(product),
              primaryColor: primaryColor,
              bengaliName: product.bengaliName || product.banglaName || product.nameBn
            };
            
            return (
              <div key={normalizedProduct.id} className="modern-product-card" onClick={() => handleProductClick(normalizedProduct)}>
                <div className="product-image-container">
                  <img 
                    src={normalizedProduct.image} 
                    alt={normalizedProduct.name}
                    className="product-image"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500&h=600&fit=crop';
                    }}
                  />
                  
                  {/* Discount Badge */}
                  {normalizedProduct.discount && normalizedProduct.discount > 0 && (
                    <div className="discount-badge">-{normalizedProduct.discount}%</div>
                  )}

                  {/* Category Badge */}
                  {normalizedProduct.category && (
                    <div className="category-badge">{normalizedProduct.category}</div>
                  )}

                  {/* Stock Badge */}
                  {normalizedProduct.totalStock <= 5 && normalizedProduct.totalStock > 0 && (
                    <div className="stock-badge low-stock">
                      Only {normalizedProduct.totalStock} left
                    </div>
                  )}

                  {/* Out of Stock Badge */}
                  {normalizedProduct.totalStock === 0 && (
                    <div className="stock-badge out-of-stock">
                      Out of Stock
                    </div>
                  )}

                  {/* Wishlist Button */}
                      <button 
                    className={`wishlist-btn-floating ${isInWishlist(normalizedProduct.id) ? 'in-wishlist' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                      handleWishlistToggle(normalizedProduct);
                        }}
                    title={isInWishlist(normalizedProduct.id) ? 'Remove from wishlist' : 'Add to wishlist'}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                        </svg>
                      </button>
                </div>
                
                <div className="product-details">
                <div className="product-info">
                    <h3 className="product-name">{normalizedProduct.name}</h3>
                    {normalizedProduct.bengaliName && (
                      <p className="product-name-bn">{normalizedProduct.bengaliName}</p>
                    )}
                    {normalizedProduct.brand && (
                      <p className="product-brand">{normalizedProduct.brand}</p>
                    )}
                  
                    {/* Rating */}
                    {normalizedProduct.rating > 0 && (
                    <div className="product-rating">
                      <div className="stars">
                        {[...Array(5)].map((_, i) => (
                            <span key={i} className={`star ${i < Math.floor(normalizedProduct.rating) ? 'filled' : ''}`}>
                              ★
                            </span>
                          ))}
                        </div>
                        <span className="rating-text">({normalizedProduct.reviews || 0})</span>
                    </div>
                  )}
                  
                    {/* Price */}
                  <div className="product-price">
                      <span className="current-price">৳{normalizedProduct.price}</span>
                      {normalizedProduct.originalPrice && normalizedProduct.originalPrice > normalizedProduct.price && (
                        <span className="original-price">৳{normalizedProduct.originalPrice}</span>
                      )}
                    </div>

                    {/* Color Options */}
                    {normalizedProduct.colors && normalizedProduct.colors.length > 0 && (
                      <div className="option-row">
                        <span className="option-label">Colors:</span>
                        <div className="color-options">
                          {normalizedProduct.colors.slice(0, 4).map((color, index) => (
                            <div
                              key={index}
                              className="color-swatch"
                              style={{ backgroundColor: color.hex || color.code || color }}
                              title={color.name || color}
                            />
                          ))}
                          {normalizedProduct.colors.length > 4 && (
                            <span className="more-colors">+{normalizedProduct.colors.length - 4}</span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Size Options */}
                    {normalizedProduct.sizes && normalizedProduct.sizes.length > 0 && (
                      <div className="option-row">
                        <span className="option-label">Size:</span>
                        <div className="size-options">
                          {normalizedProduct.sizes.slice(0, 4).map((size, index) => (
                            <span key={index} className="size-option">
                              {size}
                            </span>
                          ))}
                          {normalizedProduct.sizes.length > 4 && (
                            <span className="more-sizes">+{normalizedProduct.sizes.length - 4}</span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Add to Cart Button */}
                  <button
                    className={`add-to-cart-btn ${!normalizedProduct.inStock ? 'disabled' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (normalizedProduct.inStock) {
                        handleAddToCart(normalizedProduct);
                      }
                    }}
                    disabled={!normalizedProduct.inStock}
                  >
                    {normalizedProduct.inStock ? (
                      <>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5"/>
                        </svg>
                        Add to Cart
                      </>
                    ) : (
                      'Out of Stock'
                    )}
                  </button>
                </div>
              </div>
            )})}
          </div>
        )}


      </div>
    </section>
  );
};

export default ProductGrid; 