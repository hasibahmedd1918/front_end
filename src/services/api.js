const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    console.log('API Base URL:', this.baseURL);
  }

  // Helper method to get auth token
  getAuthToken() {
    return localStorage.getItem('token');
  }

  // Helper method to set auth token
  setAuthToken(token) {
    localStorage.setItem('token', token);
  }

  // Helper method to remove auth token
  removeAuthToken() {
    localStorage.removeItem('token');
  }

  // Helper method to get headers
  getHeaders(includeAuth = true) {
    const headers = {
      'Content-Type': 'application/json',
    };

    if (includeAuth) {
      const token = this.getAuthToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    return headers;
  }

  // Generic request method
  async request(endpoint, options = {}) {
    let url = `${this.baseURL}${endpoint}`;
    
    // Convert HTTPS to HTTP for localhost URLs to prevent SSL errors
    if (url.includes('https://localhost')) {
      url = url.replace('https://localhost', 'http://localhost');
    }
    
    const config = {
      headers: this.getHeaders(options.includeAuth !== false),
      ...options,
    };

    try {
      console.log('=== 🌐 API REQUEST DEBUG ===');
      console.log('Timestamp:', new Date().toISOString());
      console.log('Request URL:', url);
      console.log('Request method:', options.method || 'GET');
      console.log('Request headers:', JSON.stringify(config.headers, null, 2));
      console.log('Request body:', options.body ? JSON.parse(options.body) : 'No body');
      console.log('Include auth:', options.includeAuth !== false);
      
      const response = await fetch(url, config);
      
      console.log('=== 📡 API RESPONSE DEBUG ===');
      console.log('Response status:', response.status);
      console.log('Response status text:', response.statusText);
      console.log('Response headers:', JSON.stringify(Object.fromEntries(response.headers.entries()), null, 2));
      console.log('Response URL:', response.url);
      console.log('Response type:', response.type);
      console.log('Response ok:', response.ok);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Error response body:', errorText);
        console.error('❌ Error response length:', errorText.length);
        
        try {
          const errorData = JSON.parse(errorText);
          console.error('❌ Parsed error data:', JSON.stringify(errorData, null, 2));
          throw new Error(errorData.message || errorData.error || `HTTP error! status: ${response.status}`);
        } catch (parseError) {
          console.error('❌ Failed to parse error response as JSON:', parseError);
          throw new Error(`HTTP error! status: ${response.status}. Response: ${errorText.substring(0, 200)}`);
        }
      }

      const responseText = await response.text();
      console.log('✅ Response body length:', responseText.length);
      console.log('✅ Response body:', responseText);
      
      if (!responseText) {
        console.log('⚠️ Empty response body, returning empty object');
        return {};
      }
      
      try {
        const parsedResponse = JSON.parse(responseText);
        console.log('✅ Parsed response:', JSON.stringify(parsedResponse, null, 2));
        return parsedResponse;
      } catch (parseError) {
        console.error('❌ Failed to parse response as JSON:', parseError);
        console.error('❌ Raw response text:', responseText);
        throw new Error('Invalid JSON response from server');
      }
    } catch (error) {
      console.error('=== ❌ API REQUEST FAILED ===');
      console.error('Error name:', error.name);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      console.error('Error type:', typeof error);
      
      // Enhanced error categorization
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        console.error('🔍 Network error - likely CORS or server not running');
      } else if (error.message.includes('Failed to fetch')) {
        console.error('🔍 Fetch failed - check server status and CORS');
      } else if (error.message.includes('JSON')) {
        console.error('🔍 JSON parsing error - invalid response format');
      } else if (error.message.includes('HTTP error')) {
        console.error('🔍 HTTP error - server returned error status');
      }
      
      throw error;
    }
  }

  // Authentication endpoints
  async register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
      includeAuth: false,
    });
  }

  async login(credentials) {
    const response = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
      includeAuth: false,
    });
    
    if (response.token) {
      this.setAuthToken(response.token);
    }
    
    return response;
  }

  async logout() {
    try {
      await this.request('/auth/logout', {
        method: 'POST',
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.removeAuthToken();
    }
  }

  async getCurrentUser() {
    return this.request('/auth/me');
  }

  async updateProfile(profileData) {
    return this.request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  async changePassword(passwordData) {
    return this.request('/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify(passwordData),
    });
  }

  async forgotPassword(email) {
    return this.request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
      includeAuth: false,
    });
  }

  async resetPassword(token, newPassword) {
    return this.request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
      includeAuth: false,
    });
  }

  // Product endpoints
  async getProducts(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = queryString ? `/products/?${queryString}` : `/products/`;
    
    try {
      const response = await this.request(endpoint, { includeAuth: false });
      console.log('Raw API response for products:', response);
      
      // Normalize the response structure
      let products = [];
      if (Array.isArray(response)) {
        products = response;
      } else if (response.success && response.data && Array.isArray(response.data.products)) {
        products = response.data.products;
      } else if (response.products && Array.isArray(response.products)) {
        products = response.products;
      } else if (response.data && Array.isArray(response.data)) {
        products = response.data;
      } else {
        console.warn('Unexpected product response structure, returning empty array:', response);
        return [];
      }
      
      // Only return real products with minimal processing
      return products.map((product, index) => ({
        ...product,
        // Ensure all products have proper IDs
        id: product.id || product._id || `product-${index}`,
        // Use real product data only
        name: product.name || product.title || 'Unnamed Product',
        price: product.price || 0,
        brand: product.brand || 'Unknown Brand',
        category: product.category || 'general',
        description: product.description || '',
        // Handle images - use placeholder if no images
        images: product.images && Array.isArray(product.images) && product.images.length > 0 
          ? product.images 
          : [{ url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500&h=600&fit=crop', alt: product.name || 'Product', isPrimary: true }],
        // Handle colors - use default if no colors
        colors: product.colors && Array.isArray(product.colors) && product.colors.length > 0 
          ? product.colors 
          : [{ name: 'Default', hex: '#8B5CF6', available: true }],
        // Handle sizes - use default if no sizes
        sizes: product.sizes && Array.isArray(product.sizes) && product.sizes.length > 0 
          ? product.sizes 
          : [{ size: 'M', available: true, stock: 1 }],
        // Use real ratings or default to 0
        rating: product.ratings?.average || product.rating || 0,
        reviews: product.ratings?.count || product.reviewCount || 0,
        // Use real discount or default to 0
        discount: product.discount || 0,
        // Use real original price or null
        originalPrice: product.originalPrice || null,
        // Use real active status
        isActive: product.isActive !== undefined ? product.isActive : true,
        // Use real featured status
        isFeatured: product.isFeatured || false,
        // Use real new status
        isNew: product.isNew || false,
        // Use real sale status
        isOnSale: product.isOnSale || false
      }));
      
    } catch (error) {
      console.error('Error fetching products:', error);
      // Return empty array instead of mock data
      return [];
    }
  }
  


  async getProduct(id) {
    return this.request(`/products/${id}`, { includeAuth: false });
  }

  async getProductCategories() {
    return this.request('/products/categories', { includeAuth: false });
  }

  async getFeaturedProducts() {
    return this.request('/products/featured', { includeAuth: false });
  }

  async getNewArrivals() {
    return this.request('/products/new-arrivals', { includeAuth: false });
  }

  async getSaleProducts() {
    return this.request('/products/sale', { includeAuth: false });
  }

  async addProductReview(productId, reviewData) {
    return this.request(`/products/${productId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(reviewData),
    });
  }

  // Cart endpoints
  async getCart() {
    try {
      console.log('=== 🛒 GET CART API ===');
      const response = await this.request('/cart');
      console.log('📦 Cart response:', JSON.stringify(response, null, 2));
      return response;
    } catch (error) {
      console.error('❌ Error getting cart:', error);
      throw error;
    }
  }

  async addToCart(itemData) {
    try {
      console.log('=== 🛒 ADD TO CART API ===');
      console.log('📦 Item data:', JSON.stringify(itemData, null, 2));
      const response = await this.request('/cart/items', {
        method: 'POST',
        body: JSON.stringify(itemData),
      });
      console.log('📡 Add to cart response:', JSON.stringify(response, null, 2));
      return response;
    } catch (error) {
      console.error('❌ Error adding to cart:', error);
      throw error;
    }
  }

  async updateCartItem(itemId, quantity) {
    try {
      console.log('=== 🛒 UPDATE CART ITEM API ===');
      console.log('🆔 Item ID:', itemId);
      console.log('📊 Quantity:', quantity);
      const response = await this.request(`/cart/update/${itemId}`, {
        method: 'PUT',
        body: JSON.stringify({ quantity }),
      });
      console.log('📡 Update cart item response:', JSON.stringify(response, null, 2));
      return response;
    } catch (error) {
      console.error('❌ Error updating cart item:', error);
      throw error;
    }
  }

  async removeFromCart(itemId) {
    try {
      console.log('=== 🛒 REMOVE FROM CART API ===');
      console.log('🆔 Item ID:', itemId);
      const response = await this.request(`/cart/remove/${itemId}`, {
        method: 'DELETE',
      });
      console.log('📡 Remove from cart response:', JSON.stringify(response, null, 2));
      return response;
    } catch (error) {
      console.error('❌ Error removing from cart:', error);
      throw error;
    }
  }

  async clearCart() {
    try {
      console.log('=== 🛒 CLEAR CART API ===');
      const response = await this.request('/cart/clear', {
        method: 'DELETE',
      });
      console.log('📡 Clear cart response:', JSON.stringify(response, null, 2));
      return response;
    } catch (error) {
      console.error('❌ Error clearing cart:', error);
      throw error;
    }
  }

  async applyCoupon(couponCode) {
    return this.request('/cart/coupon', {
      method: 'POST',
      body: JSON.stringify({ code: couponCode }),
    });
  }

  async removeCoupon() {
    return this.request('/cart/coupon', {
      method: 'DELETE',
    });
  }

  async getCartSummary() {
    return this.request('/cart/summary');
  }

  // Order endpoints
  async createOrder(orderData) {
    try {
      console.log('=== 📦 CREATE ORDER API ===');
      console.log('📋 Order data:', JSON.stringify(orderData, null, 2));
      
      // Now that we're using backend cart, we don't need the directOrder flag
      const orderPayload = {
        ...orderData,
        source: 'backend_cart'
      };
      
      console.log('📦 Order payload:', JSON.stringify(orderPayload, null, 2));
      const response = await this.request('/orders', {
        method: 'POST',
        body: JSON.stringify(orderPayload),
      });
      console.log('📡 Create order response:', JSON.stringify(response, null, 2));
      return response;
    } catch (error) {
      console.error('❌ Error creating order:', error);
      // Return error response instead of throwing
      return {
        success: false,
        error: error.message
      };
    }
  }

  async getOrders() {
    return this.request('/orders');
  }

  async getOrder(id) {
    return this.request(`/orders/${id}`);
  }

  async cancelOrder(id) {
    return this.request(`/orders/${id}/cancel`, {
      method: 'PUT',
    });
  }

  async getOrderTracking(id) {
    return this.request(`/orders/${id}/tracking`);
  }

  // Wishlist endpoints
  async getWishlist() {
    return this.request('/wishlist');
  }

  async addToWishlist(productId, note = '') {
    return this.request('/wishlist', {
      method: 'POST',
      body: JSON.stringify({ productId, note }),
    });
  }

  async removeFromWishlist(productId) {
    return this.request(`/wishlist/${productId}`, {
      method: 'DELETE',
    });
  }

  async updateWishlistItem(productId, note) {
    return this.request(`/wishlist/${productId}`, {
      method: 'PUT',
      body: JSON.stringify({ note }),
    });
  }

  async clearWishlist() {
    return this.request('/wishlist', {
      method: 'DELETE',
    });
  }

  async checkWishlistItem(productId) {
    return this.request(`/wishlist/check/${productId}`);
  }

  async moveToCart(productId) {
    return this.request(`/wishlist/${productId}/move-to-cart`, {
      method: 'POST',
    });
  }

  // User management endpoints
  async getUserProfile() {
    return this.request('/users/profile');
  }

  async updateUserProfile(profileData) {
    return this.request('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  async getUserAddresses() {
    return this.request('/users/addresses');
  }

  async addAddress(addressData) {
    return this.request('/users/addresses', {
      method: 'POST',
      body: JSON.stringify(addressData),
    });
  }

  async updateAddress(addressId, addressData) {
    return this.request(`/users/addresses/${addressId}`, {
      method: 'PUT',
      body: JSON.stringify(addressData),
    });
  }

  async deleteAddress(addressId) {
    return this.request(`/users/addresses/${addressId}`, {
      method: 'DELETE',
    });
  }

  // AI Features endpoints
  async getSizeRecommendation(userData) {
    return this.request('/ai/size-recommendation', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async getStyleRecommendations(userData) {
    return this.request('/ai/style-recommendations', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async virtualTryOn(tryOnData) {
    return this.request('/ai/virtual-tryon', {
      method: 'POST',
      body: JSON.stringify(tryOnData),
    });
  }

  async aiChat(chatData) {
    return this.request('/ai/chat', {
      method: 'POST',
      body: JSON.stringify(chatData),
    });
  }

  async getAIFeatures() {
    return this.request('/ai/features', { includeAuth: false });
  }

  async getAIProducts() {
    return this.request('/ai/products', { includeAuth: false });
  }

  // Health check
  async healthCheck() {
    return this.request('/health', { includeAuth: false });
  }
}

export default new ApiService(); 