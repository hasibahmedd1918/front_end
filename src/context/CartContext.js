import React, { createContext, useContext, useReducer, useEffect } from 'react';
import apiService from '../services/api';
import { useUser } from './UserContext';

const CartContext = createContext({
  cartItems: [],
  addItem: () => {},
  removeItem: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
  getTotalItems: () => 0,
  getTotalPrice: () => 0,
});

const cartReducer = (state, action) => {
  console.log('CartReducer - Action:', action.type, action.payload);
  
  switch (action.type) {
    case 'SET_CART':
      return {
        ...state,
        cartItems: action.payload,
      };

    case 'ADD_ITEM':
      const existingItem = state.cartItems.find(item => item.id === action.payload.id);
      if (existingItem) {
        return {
          ...state,
          cartItems: state.cartItems.map(item =>
            item.id === action.payload.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        };
      }
      return {
        ...state,
        cartItems: [...state.cartItems, { ...action.payload, quantity: 1 }],
      };

    case 'REMOVE_ITEM':
      return {
        ...state,
        cartItems: state.cartItems.filter(item => item.id !== action.payload),
      };

    case 'UPDATE_QUANTITY':
      return {
        ...state,
        cartItems: state.cartItems.map(item =>
          item.id === action.payload.id
            ? { ...item, quantity: action.payload.quantity }
            : item
        ),
      };

    case 'CLEAR_CART':
      return {
        ...state,
        cartItems: [],
      };

    default:
      return state;
  }
};

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, { cartItems: [] });
  const { isAuthenticated } = useUser();

  console.log('CartProvider - State:', state);
  console.log('CartProvider - Cart items count:', state.cartItems.length);

  // Load cart from backend API on mount and when authentication changes
  useEffect(() => {
    const loadCart = async () => {
      try {
        console.log('=== 📂 LOADING CART FROM BACKEND ===');
        
        if (!isAuthenticated) {
          console.log('⚠️ User not authenticated, skipping backend cart load');
          return;
        }

        console.log('🔄 Fetching cart from backend API...');
        const backendCart = await apiService.getCart();
        console.log('📦 Backend cart response:', JSON.stringify(backendCart, null, 2));
        
        if (backendCart && Array.isArray(backendCart)) {
          console.log('✅ Backend cart loaded successfully');
          console.log('📊 Cart items count:', backendCart.length);
          console.log('📋 Cart items:', JSON.stringify(backendCart, null, 2));
          dispatch({ type: 'SET_CART', payload: backendCart });
        } else if (backendCart && backendCart.items && Array.isArray(backendCart.items)) {
          console.log('✅ Backend cart loaded successfully (nested items)');
          console.log('📊 Cart items count:', backendCart.items.length);
          console.log('📋 Cart items:', JSON.stringify(backendCart.items, null, 2));
          dispatch({ type: 'SET_CART', payload: backendCart.items });
        } else {
          console.log('⚠️ No cart items found in backend or invalid response format');
          dispatch({ type: 'SET_CART', payload: [] });
        }
      } catch (error) {
        console.error('❌ Error loading cart from backend:', error);
        console.error('Error details:', {
          name: error.name,
          message: error.message,
          stack: error.stack
        });
        
        // Fallback to localStorage if backend fails
        console.log('🔄 Falling back to localStorage...');
        const localCart = loadCartFromLocalStorage();
        if (localCart.length > 0) {
          console.log('✅ Using localStorage cart as fallback');
          dispatch({ type: 'SET_CART', payload: localCart });
        } else {
          console.log('⚠️ No cart items found in localStorage either');
          dispatch({ type: 'SET_CART', payload: [] });
        }
      }
    };

    loadCart();
  }, [isAuthenticated]);

  // Sync localStorage cart with backend when user logs in
  useEffect(() => {
    const syncLocalCartWithBackend = async () => {
      if (!isAuthenticated) return;
      
      try {
        console.log('=== 🔄 SYNCING LOCAL CART WITH BACKEND ===');
        const localCart = loadCartFromLocalStorage();
        
        if (localCart.length > 0) {
          console.log('📦 Local cart items found:', localCart.length);
          console.log('📋 Local cart items:', JSON.stringify(localCart, null, 2));
          
          // Add each local cart item to backend
          for (const item of localCart) {
            try {
              console.log(`🔄 Syncing item: ${item.name} (ID: ${item.id})`);
              const cartItemData = {
                productId: item.id,
                quantity: item.quantity,
                price: item.price,
                size: item.size || item.selectedSize || 'Free Size'
              };
              
              await apiService.addToCart(cartItemData);
              console.log(`✅ Successfully synced item: ${item.name}`);
            } catch (syncError) {
              console.error(`❌ Failed to sync item ${item.name}:`, syncError);
            }
          }
          
          // Clear localStorage after successful sync
          console.log('🗑️ Clearing localStorage after successful sync');
          saveCartToLocalStorage([]);
          
          // Reload cart from backend
          console.log('🔄 Reloading cart from backend after sync');
          const backendCart = await apiService.getCart();
          if (backendCart && Array.isArray(backendCart)) {
            dispatch({ type: 'SET_CART', payload: backendCart });
          } else if (backendCart && backendCart.items && Array.isArray(backendCart.items)) {
            dispatch({ type: 'SET_CART', payload: backendCart.items });
          }
        } else {
          console.log('📦 No local cart items to sync');
        }
      } catch (error) {
        console.error('❌ Error syncing local cart with backend:', error);
      }
    };

    // Only sync when user becomes authenticated
    if (isAuthenticated) {
      syncLocalCartWithBackend();
    }
  }, [isAuthenticated]);

  const addItem = async (item) => {
    try {
      console.log('=== 🛒 ADD ITEM DEBUG ===');
      console.log('Timestamp:', new Date().toISOString());
      console.log('Item to add:', JSON.stringify(item, null, 2));
      console.log('Current cart items count:', state.cartItems.length);
      console.log('Current cart items:', JSON.stringify(state.cartItems, null, 2));
      
      // Validate item data
      if (!item.id) {
        console.error('❌ Item missing ID');
        throw new Error('Item must have an ID');
      }
      if (!item.price || item.price <= 0) {
        console.error('❌ Item has invalid price:', item.price);
        throw new Error('Item must have a valid price');
      }
      console.log('✅ Item validation passed');
      
      // Check authentication
      if (!isAuthenticated) {
        console.log('⚠️ User not authenticated, using localStorage only');
        // Add to local state immediately for better UX
        dispatch({ type: 'ADD_ITEM', payload: item });
        saveCartToLocalStorage([...state.cartItems, { ...item, quantity: 1 }]);
        showNotification('Item added to cart!', 'success');
        return;
      }
      
      // Add to backend first
      console.log('🔄 Adding item to backend cart...');
      const cartItemData = {
        productId: item.id,
        quantity: 1,
        price: item.price,
        size: item.size || item.selectedSize || 'Free Size'
      };
      
      console.log('📦 Cart item data for backend:', JSON.stringify(cartItemData, null, 2));
      const backendResponse = await apiService.addToCart(cartItemData);
      console.log('📡 Backend response:', JSON.stringify(backendResponse, null, 2));
      
      if (backendResponse && backendResponse.success) {
        console.log('✅ Item added to backend cart successfully');
        
        // Update local state to match backend
        const updatedItems = [...state.cartItems, { ...item, quantity: 1 }];
        dispatch({ type: 'SET_CART', payload: updatedItems });
        
        // Also save to localStorage as backup
        saveCartToLocalStorage(updatedItems);
        
        console.log('✅ Local state updated to match backend');
        console.log('New cart total items:', updatedItems.length);
        console.log('New cart total price:', updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0));
        
        showNotification('Item added to cart!', 'success');
      } else {
        console.error('❌ Failed to add item to backend cart');
        throw new Error(backendResponse?.message || 'Failed to add item to cart');
      }
      
      console.log('=== 🛒 ADD ITEM DEBUG END ===');
    } catch (error) {
      console.error('❌ Error adding item to cart:', error);
      console.log('Error details:', {
        name: error.name,
        message: error.message,
        stack: error.stack
      });
      
      // Revert local state if something goes wrong
      dispatch({ type: 'REMOVE_ITEM', payload: item.id });
      showNotification('Failed to add item to cart', 'error');
    }
  };

  const removeItem = async (itemId) => {
    try {
      console.log('=== 🗑️ REMOVE ITEM DEBUG ===');
      console.log('Item ID to remove:', itemId);
      console.log('Current cart items count:', state.cartItems.length);
      
      // Check authentication
      if (!isAuthenticated) {
        console.log('⚠️ User not authenticated, using localStorage only');
        dispatch({ type: 'REMOVE_ITEM', payload: itemId });
        const updatedItems = state.cartItems.filter(item => item.id !== itemId);
        saveCartToLocalStorage(updatedItems);
        showNotification('Item removed from cart!', 'success');
        return;
      }
      
      // Remove from backend first
      console.log('🔄 Removing item from backend cart...');
      const backendResponse = await apiService.removeFromCart(itemId);
      console.log('📡 Backend response:', JSON.stringify(backendResponse, null, 2));
      
      if (backendResponse && backendResponse.success) {
        console.log('✅ Item removed from backend cart successfully');
        
        // Update local state to match backend
        const updatedItems = state.cartItems.filter(item => item.id !== itemId);
        dispatch({ type: 'SET_CART', payload: updatedItems });
        
        // Also update localStorage as backup
        saveCartToLocalStorage(updatedItems);
        
        console.log('✅ Local state updated to match backend');
        showNotification('Item removed from cart!', 'success');
      } else {
        console.error('❌ Failed to remove item from backend cart');
        throw new Error(backendResponse?.message || 'Failed to remove item from cart');
      }
    } catch (error) {
      console.error('❌ Error removing item from cart:', error);
      console.log('Error details:', {
        name: error.name,
        message: error.message,
        stack: error.stack
      });
      showNotification('Failed to remove item from cart', 'error');
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      console.log('=== 🔄 UPDATE QUANTITY DEBUG ===');
      console.log('Item ID:', itemId);
      console.log('New quantity:', quantity);
      console.log('Current cart items count:', state.cartItems.length);
      
      if (quantity <= 0) {
        console.log('⚠️ Quantity is 0 or negative, removing item instead');
        removeItem(itemId);
        return;
      }
      
      // Check authentication
      if (!isAuthenticated) {
        console.log('⚠️ User not authenticated, using localStorage only');
        dispatch({ type: 'UPDATE_QUANTITY', payload: { id: itemId, quantity } });
        const updatedItems = state.cartItems.map(item =>
          item.id === itemId ? { ...item, quantity } : item
        );
        saveCartToLocalStorage(updatedItems);
        return;
      }
      
      // Update backend first
      console.log('🔄 Updating quantity in backend cart...');
      const backendResponse = await apiService.updateCartItem(itemId, quantity);
      console.log('📡 Backend response:', JSON.stringify(backendResponse, null, 2));
      
      if (backendResponse && backendResponse.success) {
        console.log('✅ Quantity updated in backend cart successfully');
        
        // Update local state to match backend
        const updatedItems = state.cartItems.map(item =>
          item.id === itemId ? { ...item, quantity } : item
        );
        dispatch({ type: 'SET_CART', payload: updatedItems });
        
        // Also update localStorage as backup
        saveCartToLocalStorage(updatedItems);
        
        console.log('✅ Local state updated to match backend');
      } else {
        console.error('❌ Failed to update quantity in backend cart');
        throw new Error(backendResponse?.message || 'Failed to update quantity');
      }
    } catch (error) {
      console.error('❌ Error updating quantity:', error);
      console.log('Error details:', {
        name: error.name,
        message: error.message,
        stack: error.stack
      });
      showNotification('Failed to update quantity', 'error');
    }
  };

  const clearCart = async () => {
    try {
      console.log('=== 🗑️ CLEAR CART DEBUG ===');
      console.log('Current cart items count:', state.cartItems.length);
      
      // Check authentication
      if (!isAuthenticated) {
        console.log('⚠️ User not authenticated, using localStorage only');
        dispatch({ type: 'CLEAR_CART' });
        saveCartToLocalStorage([]);
        showNotification('Cart cleared!', 'success');
        return;
      }
      
      // Clear backend cart first
      console.log('🔄 Clearing backend cart...');
      const backendResponse = await apiService.clearCart();
      console.log('📡 Backend response:', JSON.stringify(backendResponse, null, 2));
      
      if (backendResponse && backendResponse.success) {
        console.log('✅ Backend cart cleared successfully');
        
        // Update local state to match backend
        dispatch({ type: 'SET_CART', payload: [] });
        
        // Also clear localStorage as backup
        saveCartToLocalStorage([]);
        
        console.log('✅ Local state updated to match backend');
        showNotification('Cart cleared!', 'success');
      } else {
        console.error('❌ Failed to clear backend cart');
        throw new Error(backendResponse?.message || 'Failed to clear cart');
      }
    } catch (error) {
      console.error('❌ Error clearing cart:', error);
      console.log('Error details:', {
        name: error.name,
        message: error.message,
        stack: error.stack
      });
      showNotification('Failed to clear cart', 'error');
    }
  };

  const getTotalItems = () => {
    const total = state.cartItems.reduce((total, item) => total + item.quantity, 0);
    console.log('🛒 CartContext - Total items:', total);
    console.log('🛒 CartContext - Items breakdown:', state.cartItems.map(item => ({
      id: item.id,
      name: item.name,
      quantity: item.quantity,
      price: item.price
    })));
    return total;
  };

  const getTotalPrice = () => {
    const total = state.cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
    console.log('💰 CartContext - Total price:', total);
    console.log('💰 CartContext - Price breakdown:', state.cartItems.map(item => ({
      id: item.id,
      name: item.name,
      quantity: item.quantity,
      price: item.price,
      subtotal: item.price * item.quantity
    })));
    return total;
  };

  const saveCartToLocalStorage = (items) => {
    try {
      console.log('=== 💾 SAVING CART TO LOCALSTORAGE ===');
      console.log('Items to save:', JSON.stringify(items, null, 2));
      console.log('Items count:', items.length);
      console.log('Items validation:', items.map(item => ({
        hasId: !!item.id,
        hasName: !!item.name,
        hasPrice: !!item.price,
        hasQuantity: !!item.quantity,
        priceType: typeof item.price,
        quantityType: typeof item.quantity
      })));
      
      localStorage.setItem('cart', JSON.stringify(items));
      console.log('✅ Cart saved to localStorage successfully');
      
      // Verify the save
      const savedData = localStorage.getItem('cart');
      const savedItems = savedData ? JSON.parse(savedData) : [];
      console.log('✅ Verification - loaded from localStorage:', JSON.stringify(savedItems, null, 2));
      console.log('✅ Verification - items count match:', savedItems.length === items.length);
    } catch (error) {
      console.error('❌ Error saving cart to localStorage:', error);
      console.error('Error details:', {
        name: error.name,
        message: error.message,
        stack: error.stack
      });
    }
  };

  const loadCartFromLocalStorage = () => {
    try {
      console.log('=== 📂 LOADING CART FROM LOCALSTORAGE ===');
      const cartData = localStorage.getItem('cart');
      console.log('Raw cart data from localStorage:', cartData);
      
      if (!cartData) {
        console.log('⚠️ No cart data found in localStorage');
        return [];
      }
      
      const items = JSON.parse(cartData);
      console.log('✅ Parsed cart items:', JSON.stringify(items, null, 2));
      console.log('✅ Items count:', items.length);
      
      // Validate loaded items
      const validItems = items.filter(item => {
        const isValid = item && item.id && item.name && item.price && item.quantity;
        if (!isValid) {
          console.warn('⚠️ Invalid cart item found:', item);
        }
        return isValid;
      });
      
      if (validItems.length !== items.length) {
        console.warn(`⚠️ Filtered out ${items.length - validItems.length} invalid items`);
      }
      
      console.log('✅ Valid items count:', validItems.length);
      return validItems;
    } catch (error) {
      console.error('❌ Error loading cart from localStorage:', error);
      console.error('Error details:', {
        name: error.name,
        message: error.message,
        stack: error.stack
      });
      return [];
    }
  };

  const showNotification = (message, type) => {
    // Simple notification - you can enhance this with a proper notification system
    console.log(`${type.toUpperCase()}: ${message}`);
  };

  const value = {
    cartItems: state.cartItems,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    getTotalItems,
    getTotalPrice,
  };

  console.log('CartProvider - Providing value:', value);

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export { CartContext }; 