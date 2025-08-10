import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const UserContext = createContext();

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [wishlist, setWishlist] = useState([]);

  // Check authentication status on app load - memoized to prevent infinite loops
  const checkAuthStatus = useCallback(() => {
    try {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');
      
      console.log('UserContext - Token:', token);
      console.log('UserContext - User data from localStorage:', userData);
      
      if (token && userData) {
        const user = JSON.parse(userData);
        console.log('UserContext - Parsed user data:', user);
        console.log('UserContext - User role:', user.role);
        setUser(user);
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      // Clear invalid data
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Login function
  const login = async (credentials) => {
    try {
      // Force HTTP for localhost to avoid SSL issues
      let baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      if (baseUrl.includes('localhost') && baseUrl.startsWith('https://')) {
        baseUrl = baseUrl.replace('https://', 'http://');
      }
      const loginUrl = `${baseUrl}/auth/login`;
      
      console.log('UserContext - Login API URL:', loginUrl);
      
      const response = await fetch(loginUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(credentials)
      });

      const data = await response.json();
      console.log('UserContext - Login response:', data);

      if (data.success) {
        const userData = {
          id: data.data.id,
          firstName: data.data.firstName,
          lastName: data.data.lastName,
          email: data.data.email,
          role: data.data.role,
          avatar: data.data.avatar,
          preferences: data.data.preferences
        };
        
        console.log('UserContext - User data to store:', userData);
        console.log('UserContext - User role:', userData.role);
        
        // Store token and user data
        localStorage.setItem('token', data.data.token);
        localStorage.setItem('user', JSON.stringify(userData));

        // Update user state
        setUser(userData);
        console.log('UserContext - User state updated:', userData);

        return { success: true };
      } else {
        return { success: false, error: data.message || 'Login failed' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      console.log('=== 🔐 REGISTRATION DEBUG ===');
      console.log('Timestamp:', new Date().toISOString());
      console.log('User data to register:', JSON.stringify(userData, null, 2));
      
      // Force HTTP for localhost to avoid SSL issues
      let baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      if (baseUrl.includes('localhost') && baseUrl.startsWith('https://')) {
        baseUrl = baseUrl.replace('https://', 'http://');
      }
      const registerUrl = `${baseUrl}/auth/register`;
      
      console.log('🌐 Register API URL:', registerUrl);
      console.log('🔧 Environment API URL:', process.env.REACT_APP_API_URL);
      console.log('📡 Base URL:', baseUrl);
      
      // Test server connectivity first
      try {
        console.log('🔄 Testing server connectivity...');
        const healthCheck = await fetch(`${baseUrl.replace('/api', '')}/health`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' }
        });
        console.log('🏥 Health check status:', healthCheck.status);
        console.log('🏥 Health check ok:', healthCheck.ok);
      } catch (healthError) {
        console.warn('⚠️ Health check failed - server might not be running:', healthError.message);
      }
      
      const response = await fetch(registerUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(userData)
      });

      console.log('📡 Response status:', response.status);
      console.log('📡 Response status text:', response.statusText);
      console.log('📡 Response ok:', response.ok);
      console.log('📡 Response headers:', JSON.stringify(Object.fromEntries(response.headers.entries()), null, 2));

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Registration failed with status:', response.status);
        console.error('❌ Error response body:', errorText);
        
        if (response.status === 404) {
          return { 
            success: false, 
            error: `Registration endpoint not found (404). Please ensure the backend server is running and the endpoint '/auth/register' is implemented. Server URL: ${registerUrl}` 
          };
        } else if (response.status === 500) {
          return { 
            success: false, 
            error: `Server error (500). Please check the backend server logs. Response: ${errorText.substring(0, 200)}` 
          };
        } else {
          return { 
            success: false, 
            error: `Registration failed with status ${response.status}. Response: ${errorText.substring(0, 200)}` 
          };
        }
      }

      const data = await response.json();
      console.log('📦 Registration response data:', JSON.stringify(data, null, 2));

      if (data.success) {
        const userDataToStore = {
          id: data.data.id,
          firstName: data.data.firstName,
          lastName: data.data.lastName,
          email: data.data.email,
          role: data.data.role
        };
        
        console.log('✅ User data to store (register):', JSON.stringify(userDataToStore, null, 2));
        console.log('✅ User role (register):', userDataToStore.role);
        
        // Store token and user data for immediate login
        localStorage.setItem('token', data.data.token);
        localStorage.setItem('user', JSON.stringify(userDataToStore));

        // Set user state
        setUser(userDataToStore);
        console.log('✅ User state updated (register):', JSON.stringify(userDataToStore, null, 2));

        return { success: true };
      } else {
        console.error('❌ Registration failed with success: false');
        console.error('❌ Error message:', data.message);
        return { success: false, error: data.message || 'Registration failed' };
      }
    } catch (error) {
      console.error('=== ❌ REGISTRATION ERROR ===');
      console.error('Error name:', error.name);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      console.error('Error type:', typeof error);
      
      // Enhanced error categorization
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        return { 
          success: false, 
          error: 'Network error: Unable to connect to the server. Please ensure the backend server is running at http://localhost:5000' 
        };
      } else if (error.message.includes('Failed to fetch')) {
        return { 
          success: false, 
          error: 'Connection failed: The server is not responding. Please check if the backend server is running.' 
        };
      } else if (error.message.includes('JSON')) {
        return { 
          success: false, 
          error: 'Invalid response from server. Please check the backend server configuration.' 
        };
      } else {
        return { 
          success: false, 
          error: `Registration error: ${error.message}` 
        };
      }
    }
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setWishlist([]);
  };

  // Add to wishlist
  const addToWishlist = (product) => {
    if (!user) return;
    
    setWishlist(prev => {
      const exists = prev.find(item => item.id === product.id);
      if (exists) return prev;
      return [...prev, product];
    });
  };

  // Remove from wishlist
  const removeFromWishlist = (productId) => {
    setWishlist(prev => prev.filter(item => item.id !== productId));
  };

  // Check if product is in wishlist
  const isInWishlist = (productId) => {
    return wishlist.some(item => item.id === productId);
  };

  // Get auth token for API calls
  const getAuthToken = () => {
    return localStorage.getItem('token');
  };

  // Check if user is authenticated
  const isAuthenticated = () => {
    return !!user && !!localStorage.getItem('token');
  };

  // Check if user has specific role
  const hasRole = (role) => {
    return user && user.role === role;
  };

  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  const value = {
    user,
    isLoading,
    wishlist,
    login,
    register,
    logout,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    getAuthToken,
    isAuthenticated,
    hasRole
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

export { UserContext }; 