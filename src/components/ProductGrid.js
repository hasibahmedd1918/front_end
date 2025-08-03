import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useUser } from '../context/UserContext';
import ProductDetails from './ProductDetails';
import apiService from '../services/api';
import './ProductGrid.css';

const ProductGrid = () => {
  const { addItem } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist, isAuthenticated } = useUser();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch products and categories on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        console.log('Fetching products and categories...');
        console.log('API URL:', process.env.REACT_APP_API_URL || 'http://localhost:5000/api');
        
        // Fetch products with optional parameters
        const productsResponse = await apiService.getProducts({
          // You can add filtering, sorting, pagination here
          // page: 1,
          // limit: 20,
          // category: selectedCategory !== 'all' ? selectedCategory : undefined,
          // sort: 'name'
        });
        console.log('Products response:', productsResponse);
        
        // Handle different possible response structures
        let productsArray = [];
        if (Array.isArray(productsResponse)) {
          productsArray = productsResponse;
        } else if (productsResponse.success && productsResponse.data && productsResponse.data.products && Array.isArray(productsResponse.data.products)) {
          // Handle the specific structure: {success: true, data: {products: [...]}}
          productsArray = productsResponse.data.products;
        } else if (productsResponse.products && Array.isArray(productsResponse.products)) {
          productsArray = productsResponse.products;
        } else if (productsResponse.data && Array.isArray(productsResponse.data)) {
          productsArray = productsResponse.data;
        } else {
          console.warn('Unexpected products response structure:', productsResponse);
        }
        
        setProducts(productsArray);
        console.log('Set products:', productsArray);
        console.log('Products array length:', productsArray.length);
        
        // Fetch categories (this might fail if endpoint doesn't exist, that's ok)
        try {
          const categoriesResponse = await apiService.getProductCategories();
          console.log('Categories response:', categoriesResponse);
          
          let categoriesArray = [];
          if (Array.isArray(categoriesResponse)) {
            categoriesArray = categoriesResponse;
          } else if (categoriesResponse.categories && Array.isArray(categoriesResponse.categories)) {
            categoriesArray = categoriesResponse.categories;
          } else if (categoriesResponse.data && Array.isArray(categoriesResponse.data)) {
            categoriesArray = categoriesResponse.data;
          }
          
          setCategories([
            { id: 'all', name: 'All Products' },
            ...categoriesArray.map(cat => ({
              id: cat.id || cat._id || cat.name?.toLowerCase(),
              name: cat.name || cat
            }))
          ]);
        } catch (categoryError) {
          console.warn('Categories endpoint failed, using products to generate categories:', categoryError);
          // Generate categories from products if categories endpoint fails
          const uniqueCategories = [...new Set(productsArray.map(p => p.category).filter(Boolean))];
          setCategories([
            { id: 'all', name: 'All Products' },
            ...uniqueCategories.map(cat => ({ id: cat, name: cat.charAt(0).toUpperCase() + cat.slice(1) }))
          ]);
        }
        
      } catch (error) {
        console.error('Error fetching data:', error);
        setError(`Failed to load products: ${error.message}`);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredProducts = selectedCategory === 'all' 
    ? products 
    : products.filter(product => product.category === selectedCategory);

  console.log('Current products state:', products);
  console.log('Selected category:', selectedCategory);
  console.log('Filtered products:', filteredProducts);
  console.log('Filtered products length:', filteredProducts.length);

  const handleProductClick = (product) => {
    setSelectedProduct(product);
  };

  const handleAddToCart = (product) => {
    addItem(product);
  };

  const handleWishlistToggle = (product) => {
    if (!isAuthenticated) {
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

  const closeProductDetails = () => {
    setSelectedProduct(null);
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
          <h1 className="main-title">Our Collection</h1>
          <p className="section-description">Discover AI-curated fashion pieces tailored to your style</p>
        </div>

        <div className="category-filters">
          {categories.map(category => (
            <button
              key={category.id}
              className={`category-btn ${selectedCategory === category.id ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category.id)}
            >
              {category.name}
            </button>
          ))}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="no-products">
            <div style={{ textAlign: 'center', padding: '3rem', color: '#666' }}>
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" style={{ marginBottom: '1rem' }}>
                <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/>
              </svg>
              <h3>No products found</h3>
              <p>Try selecting a different category or check back later.</p>
            </div>
          </div>
        ) : (
          <div className="products-grid">
            {filteredProducts.map(product => {
            // Handle different possible field names from database
            const productId = product.id || product._id;
            const productName = product.name || product.title;
            const productDescription = product.shortDescription || product.description || product.desc || '';
            const productPrice = product.price;
            // Handle images array structure: images[0].url or direct image URLs
            const productImage = product.images?.[0]?.url || product.imageUrl || product.image || product.thumbnail || 'https://via.placeholder.com/300x400/f8f9fa/666?text=No+Image';
            const productRating = product.ratings?.average || product.rating || product.averageRating || 0;
            const productReviews = product.ratings?.count || product.reviews?.length || product.reviewCount || 0;
            
            return (
              <div key={productId} className="product-card" onClick={() => handleProductClick(product)}>
                <div className="product-image">
                  <img 
                    src={productImage} 
                    alt={productName}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/300x400/f8f9fa/666?text=No+Image';
                    }}
                  />
                  <div className="product-overlay">
                    <div className="product-actions">
                      <button 
                        className="btn btn-primary"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToCart(product);
                        }}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m6-5v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6m8 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v4.01"/>
                        </svg>
                        Add to Cart
                      </button>
                      <button 
                        className={`wishlist-btn ${isInWishlist(productId) ? 'in-wishlist' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleWishlistToggle(product);
                        }}
                        title={isInWishlist(productId) ? 'Remove from wishlist' : 'Add to wishlist'}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill={isInWishlist(productId) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
                
                <div className="product-info">
                  <h3 className="product-name">{productName}</h3>
                  <p className="product-description">{productDescription}</p>
                  
                  {productRating > 0 && (
                    <div className="product-rating">
                      <div className="stars">
                        {[...Array(5)].map((_, i) => (
                          <svg
                            key={i}
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill={i < Math.floor(productRating) ? "#ffd700" : "#e5e5e5"}
                            stroke="currentColor"
                            strokeWidth="1"
                          >
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                          </svg>
                        ))}
                      </div>
                      <span className="rating-text">{productRating} ({productReviews} reviews)</span>
                    </div>
                  )}
                  
                  <div className="product-price">
                    <div className="price-container">
                      <span className="price">${typeof productPrice === 'number' ? productPrice.toFixed(2) : productPrice}</span>
                      {product.originalPrice && product.originalPrice > productPrice && (
                        <span className="original-price">${product.originalPrice.toFixed(2)}</span>
                      )}
                      {product.discount && (
                        <span className="discount-badge">{product.discount}% OFF</span>
                      )}
                    </div>
                    <span className="ai-badge">AI Recommended</span>
                  </div>
                </div>
              </div>
            );
          })}
          </div>
        )}

        <div className="load-more">
          <button className="btn btn-secondary">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
            Load More Products
          </button>
        </div>
      </div>

      {/* Product Details Modal */}
      {selectedProduct && (
        <ProductDetails 
          product={selectedProduct} 
          onClose={closeProductDetails}
        />
      )}
    </section>
  );
};

export default ProductGrid; 