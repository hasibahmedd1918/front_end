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
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: this.getHeaders(options.includeAuth !== false),
      ...options,
    };

    try {
      console.log('Making API request to:', url);
      const response = await fetch(url, config);
      
      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response body:', errorText);
        
        try {
          const errorData = JSON.parse(errorText);
          throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
        } catch (parseError) {
          throw new Error(`HTTP error! status: ${response.status}. Response: ${errorText.substring(0, 200)}`);
        }
      }

      const responseText = await response.text();
      console.log('Response body:', responseText);
      
      if (!responseText) {
        return {};
      }
      
      return JSON.parse(responseText);
    } catch (error) {
      console.error('API request failed:', error);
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
    const endpoint = queryString ? `/products/?${queryString}` : '/products/';
    return this.request(endpoint, { includeAuth: false });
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
    return this.request('/cart');
  }

  async addToCart(itemData) {
    return this.request('/cart/items', {
      method: 'POST',
      body: JSON.stringify(itemData),
    });
  }

  async updateCartItem(itemId, quantity) {
    return this.request(`/cart/items/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    });
  }

  async removeFromCart(itemId) {
    return this.request(`/cart/items/${itemId}`, {
      method: 'DELETE',
    });
  }

  async clearCart() {
    return this.request('/cart', {
      method: 'DELETE',
    });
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
    return this.request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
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
    return this.request('/wishlist/items', {
      method: 'POST',
      body: JSON.stringify({ productId, note }),
    });
  }

  async removeFromWishlist(productId) {
    return this.request(`/wishlist/items/${productId}`, {
      method: 'DELETE',
    });
  }

  async updateWishlistItem(productId, note) {
    return this.request(`/wishlist/items/${productId}`, {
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
    return this.request(`/wishlist/items/${productId}/move-to-cart`, {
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