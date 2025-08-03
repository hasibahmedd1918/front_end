import React, { createContext, useContext, useReducer, useEffect } from 'react';
import apiService from '../services/api';

const UserContext = createContext();

const initialState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  wishlist: []
};

const userReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN_START':
      return {
        ...state,
        isLoading: true,
        error: null
      };
    
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
        error: null
      };
    
    case 'LOGIN_FAILURE':
      return {
        ...state,
        isLoading: false,
        error: action.payload
      };
    
    case 'SIGNUP_START':
      return {
        ...state,
        isLoading: true,
        error: null
      };
    
    case 'SIGNUP_SUCCESS':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
        error: null
      };
    
    case 'SIGNUP_FAILURE':
      return {
        ...state,
        isLoading: false,
        error: action.payload
      };
    
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
        wishlist: []
      };
    
    case 'UPDATE_USER':
      return {
        ...state,
        user: { ...state.user, ...action.payload }
      };
    
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null
      };
    
    case 'ADD_TO_WISHLIST':
      const existingWishlistItem = state.wishlist.find(item => item.id === action.payload.id);
      if (existingWishlistItem) {
        return state; // Item already exists in wishlist
      }
      return {
        ...state,
        wishlist: [...state.wishlist, action.payload]
      };
    
    case 'REMOVE_FROM_WISHLIST':
      return {
        ...state,
        wishlist: state.wishlist.filter(item => item.id !== action.payload)
      };
    
    case 'CLEAR_WISHLIST':
      return {
        ...state,
        wishlist: []
      };
    
    default:
      return state;
  }
};

export const UserProvider = ({ children }) => {
  const [state, dispatch] = useReducer(userReducer, initialState);

  const login = async (credentials) => {
    dispatch({ type: 'LOGIN_START' });
    
    try {
      const response = await apiService.login(credentials);
      const user = response.user;
      
      // Store in localStorage for persistence
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('isAuthenticated', 'true');
      
      dispatch({ type: 'LOGIN_SUCCESS', payload: user });
      return { success: true };
    } catch (error) {
      dispatch({ type: 'LOGIN_FAILURE', payload: error.message });
      return { success: false, error: error.message };
    }
  };

  const signup = async (userData) => {
    dispatch({ type: 'SIGNUP_START' });
    
    try {
      const response = await apiService.register(userData);
      const user = response.user;
      
      // Store in localStorage for persistence
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('isAuthenticated', 'true');
      
      dispatch({ type: 'SIGNUP_SUCCESS', payload: user });
      return { success: true };
    } catch (error) {
      dispatch({ type: 'SIGNUP_FAILURE', payload: error.message });
      return { success: false, error: error.message };
    }
  };

  const logout = async () => {
    try {
      await apiService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('user');
      localStorage.removeItem('isAuthenticated');
      localStorage.removeItem('wishlist');
      dispatch({ type: 'LOGOUT' });
    }
  };

  const updateUser = async (updates) => {
    try {
      const updatedUser = await apiService.updateProfile(updates);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      dispatch({ type: 'UPDATE_USER', payload: updatedUser });
      return { success: true };
    } catch (error) {
      console.error('Error updating user:', error);
      return { success: false, error: error.message };
    }
  };

  const refreshUserProfile = async () => {
    try {
      console.log('Calling getCurrentUser API...');
      const response = await apiService.getCurrentUser();
      console.log('getCurrentUser response:', response);
      
      // Handle different response structures
      let userData = response;
      if (response.success && response.data) {
        userData = response.data;
      } else if (response.user) {
        userData = response.user;
      }
      
      console.log('Processed user data:', userData);
      localStorage.setItem('user', JSON.stringify(userData));
      dispatch({ type: 'UPDATE_USER', payload: userData });
      return userData;
    } catch (error) {
      console.error('Error refreshing user profile:', error);
      throw error;
    }
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const addToWishlist = async (product) => {
    try {
      await apiService.addToWishlist(product.id);
      
      const wishlistItem = {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.imageUrl || product.image,
        addedAt: new Date().toISOString()
      };
      
      dispatch({ type: 'ADD_TO_WISHLIST', payload: wishlistItem });
      
      // Persist wishlist to localStorage
      const updatedWishlist = [...state.wishlist, wishlistItem];
      localStorage.setItem('wishlist', JSON.stringify(updatedWishlist));
    } catch (error) {
      console.error('Error adding to wishlist:', error);
      throw error;
    }
  };

  const removeFromWishlist = async (productId) => {
    try {
      await apiService.removeFromWishlist(productId);
      
      dispatch({ type: 'REMOVE_FROM_WISHLIST', payload: productId });
      
      // Update localStorage
      const updatedWishlist = state.wishlist.filter(item => item.id !== productId);
      localStorage.setItem('wishlist', JSON.stringify(updatedWishlist));
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      throw error;
    }
  };

  const clearWishlist = async () => {
    try {
      await apiService.clearWishlist();
      dispatch({ type: 'CLEAR_WISHLIST' });
      localStorage.removeItem('wishlist');
    } catch (error) {
      console.error('Error clearing wishlist:', error);
      throw error;
    }
  };

  const getWishlist = () => {
    return state.wishlist;
  };

  const isInWishlist = (productId) => {
    return state.wishlist.some(item => item.id === productId);
  };

  const checkAuthStatus = async () => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    const storedWishlist = localStorage.getItem('wishlist');
    
    if (token && storedUser) {
      try {
        // Verify token with backend
        const user = await apiService.getCurrentUser();
        const wishlist = storedWishlist ? JSON.parse(storedWishlist) : [];
        
        // Update state with user and wishlist
        dispatch({ 
          type: 'LOGIN_SUCCESS', 
          payload: { ...user, wishlist } 
        });
      } catch (error) {
        console.error('Token verification failed:', error);
        // Clear invalid token
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('isAuthenticated');
        localStorage.removeItem('wishlist');
        dispatch({ type: 'LOGOUT' });
      }
    }
  };

  const value = {
    ...state,
    login,
    signup,
    logout,
    updateUser,
    refreshUserProfile,
    clearError,
    checkAuthStatus,
    addToWishlist,
    removeFromWishlist,
    clearWishlist,
    getWishlist,
    isInWishlist
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}; 