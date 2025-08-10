import React, { useState, useEffect, useMemo } from 'react';
import { useCart } from '../context/CartContext';
import { useUser } from '../context/UserContext';
import apiService from '../services/api';
import Login from './Login';
import OrderTracking from './OrderTracking';
import './Checkout.css';

const Checkout = ({ isOpen, onClose }) => {
  const cartContext = useCart();
  const { isAuthenticated, user } = useUser();
  const [showLogin, setShowLogin] = useState(false);
  const [showOrderTracking, setShowOrderTracking] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState('details'); // details, payment, processing, confirmation
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Safely extract cart data with fallbacks using useMemo
  const items = useMemo(() => cartContext?.cartItems || [], [cartContext?.cartItems]);
  const getTotalPrice = useMemo(() => cartContext?.getTotalPrice || (() => 0), [cartContext?.getTotalPrice]);
  const clearCart = useMemo(() => cartContext?.clearCart || (() => {}), [cartContext?.clearCart]);

  // Debug logging
  useEffect(() => {
    if (isOpen) {
      console.log('Checkout opened');
      console.log('Cart context:', cartContext);
      console.log('Cart items:', items);
      console.log('Cart total:', getTotalPrice());
      console.log('User authenticated:', isAuthenticated);
      console.log('User:', user);
      
      // Debug localStorage
      try {
        const localCart = localStorage.getItem('cart');
        console.log('localStorage cart data:', localCart);
        if (localCart) {
          const parsedCart = JSON.parse(localCart);
          console.log('Parsed localStorage cart:', parsedCart);
        }
      } catch (error) {
        console.error('Error reading localStorage cart:', error);
      }
    }
  }, [isOpen, cartContext, items, getTotalPrice, isAuthenticated, user]);

  // Error handling for cart context
  useEffect(() => {
    if (!cartContext) {
      console.error('Cart context is undefined or null');
    }
  }, [cartContext]);

  // Ensure cart context is properly initialized
  useEffect(() => {
    if (isOpen && cartContext) {
      console.log('Cart context is available:', {
        cartItems: cartContext.cartItems,
        getTotalPrice: cartContext.getTotalPrice,
        clearCart: cartContext.clearCart
      });
    }
  }, [isOpen, cartContext]);

  // Form data according to API specification
  const [orderData, setOrderData] = useState({
    shippingAddress: {
      firstName: '',
      lastName: '',
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'BD',
      phone: ''
    },
    billingAddress: {
      firstName: '',
      lastName: '',
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'BD'
    },
    paymentMethod: '',
    mobileNumber: '',
    transactionNumber: '',
    notes: ''
  });

  const [orderResult, setOrderResult] = useState(null);

  // Ensure items is always an array
  const cartItems = Array.isArray(items) ? items : [];
  const subtotal = getTotalPrice ? getTotalPrice() : 0;
  const deliveryCharge = 60;
  const total = subtotal + deliveryCharge;

  // Bangladeshi districts for state field
  const districts = [
    'Dhaka', 'Chittagong', 'Rajshahi', 'Khulna', 'Barisal', 'Sylhet', 'Rangpur', 'Mymensingh',
    'Comilla', 'Feni', 'Brahmanbaria', 'Rangamati', 'Noakhali', 'Chandpur', 'Lakshmipur',
    'Cox\'s Bazar', 'Bandarban', 'Khagrachhari', 'Pabna', 'Bogura', 'Rajbari', 'Manikganj',
    'Sherpur', 'Jamalpur', 'Tangail', 'Kishoreganj', 'Netrokona', 'Faridpur', 'Gopalganj',
    'Madaripur', 'Shariatpur', 'Jessore', 'Narail', 'Magura', 'Satkhira', 'Meherpur',
    'Chuadanga', 'Kushtia', 'Jhenaidah', 'Patuakhali', 'Pirojpur', 'Jhalokati', 'Barguna',
    'Bhola', 'Habiganj', 'Moulvibazar', 'Sunamganj', 'Panchagarh', 'Thakurgaon', 'Nilphamari',
    'Lalmonirhat', 'Dinajpur', 'Rangpur', 'Kurigram', 'Gaibandha'
  ];

  // Payment methods according to API specification
  const paymentMethods = [
    {
      id: 'credit_card',
      name: 'Credit Card',
      icon: '💳',
      color: '#3B82F6',
      description: 'Pay with credit card'
    },
    {
      id: 'debit_card',
      name: 'Debit Card',
      icon: '💳',
      color: '#10B981',
      description: 'Pay with debit card'
    },
    {
      id: 'paypal',
      name: 'PayPal',
      icon: '📧',
      color: '#1E40AF',
      description: 'Pay with PayPal'
    },
    {
      id: 'stripe',
      name: 'Stripe',
      icon: '💳',
      color: '#6366F1',
      description: 'Pay with Stripe'
    },
    {
      id: 'apple_pay',
      name: 'Apple Pay',
      icon: '🍎',
      color: '#000000',
      description: 'Pay with Apple Pay'
    },
    {
      id: 'google_pay',
      name: 'Google Pay',
      icon: '📱',
      color: '#4285F4',
      description: 'Pay with Google Pay'
    },
    {
      id: 'bkash',
      name: 'bKash',
      icon: '📱',
      color: '#E2136E',
      description: 'Send money to: 01812345678',
      requiresMobileNumber: true,
      requiresTransactionNumber: true
    },
    {
      id: 'nagad',
      name: 'Nagad',
      icon: '📱',
      color: '#F47920',
      description: 'Send money to: 01712345678',
      requiresMobileNumber: true,
      requiresTransactionNumber: true
    },
    {
      id: 'rocket',
      name: 'Rocket',
      icon: '🚀',
      color: '#8E44AD',
      description: 'Send money to: 01612345678',
      requiresMobileNumber: true,
      requiresTransactionNumber: true
    }
  ];

  // Check if user is authenticated
  useEffect(() => {
    // Only show login if user tries to place order without being authenticated
    // Don't automatically show login when checkout opens
  }, [isAuthenticated, isOpen]);

  // Auto-fill billing address with shipping address
  const handleSameAsShipping = () => {
    setOrderData(prev => ({
      ...prev,
      billingAddress: { ...prev.shippingAddress }
    }));
  };

  const handleInputChange = (section, field, value) => {
    setOrderData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handlePaymentMethodSelect = (method) => {
    setOrderData(prev => ({
      ...prev,
      paymentMethod: method
    }));
  };

  // Validate form according to API requirements
  const validateForm = () => {
    console.log('=== 📋 FORM VALIDATION DEBUG ===');
    console.log('Validating order data:', JSON.stringify(orderData, null, 2));
    
    const errors = [];

    // Validate shipping address
    const shipping = orderData.shippingAddress;
    console.log('Validating shipping address:', JSON.stringify(shipping, null, 2));
    
    if (!shipping.firstName) {
      errors.push('First name is required');
      console.log('❌ Shipping first name missing');
    }
    if (!shipping.lastName) {
      errors.push('Last name is required');
      console.log('❌ Shipping last name missing');
    }
    if (!shipping.street) {
      errors.push('Street address is required');
      console.log('❌ Shipping street missing');
    }
    if (!shipping.city) {
      errors.push('City is required');
      console.log('❌ Shipping city missing');
    }
    if (!shipping.state) {
      errors.push('State/District is required');
      console.log('❌ Shipping state missing');
    }
    if (!shipping.zipCode) {
      errors.push('ZIP code is required');
      console.log('❌ Shipping zip code missing');
    }
    if (!shipping.phone) {
      errors.push('Phone number is required');
      console.log('❌ Shipping phone missing');
    }

    // Validate phone number format
    if (shipping.phone && !/^01[3-9]\d{8}$/.test(shipping.phone)) {
      errors.push('Please enter a valid Bangladeshi phone number');
      console.log('❌ Invalid phone number format:', shipping.phone);
    }

    console.log('Validation errors found:', errors);
    console.log('✅ Form validation complete');
    
    return errors;
  };

  // Validate payment form
  const validatePaymentForm = () => {
    const errors = [];

    // Validate payment method
    if (!orderData.paymentMethod) {
      errors.push('Please select a payment method');
    }

    // Validate Bangladeshi payment methods
    const selectedMethod = paymentMethods.find(m => m.id === orderData.paymentMethod);
    if (selectedMethod?.requiresMobileNumber && !orderData.mobileNumber) {
      errors.push(`${selectedMethod.name} mobile number is required`);
    }
    if (selectedMethod?.requiresTransactionNumber && !orderData.transactionNumber) {
      errors.push(`${selectedMethod.name} transaction number is required`);
    }

    return errors;
  };

  const handleProceedToPayment = () => {
    const errors = validateForm();
    if (errors.length > 0) {
      setError(errors.join(', '));
      return;
    }
    setError('');
    setCheckoutStep('payment');
  };

  const handlePlaceOrder = async () => {
    // Enhanced debugging for order placement
    console.log('=== 🚀 ORDER PLACEMENT DEBUG START ===');
    console.log('Timestamp:', new Date().toISOString());
    console.log('Checkout step:', checkoutStep);
    console.log('Is loading:', isLoading);
    console.log('Has error:', !!error);
    
    // Check authentication before placing order
    if (!isAuthenticated) {
      console.log('❌ Authentication failed - redirecting to login');
      setShowLogin(true);
      return;
    }
    console.log('✅ Authentication passed');

    // Validate address fields
    const addressErrors = validateForm();
    if (addressErrors.length > 0) {
      console.log('❌ Address validation failed:', addressErrors);
      setError(addressErrors.join(', '));
      return;
    }
    console.log('✅ Address validation passed');

    // Validate payment fields
    const paymentErrors = validatePaymentForm();
    if (paymentErrors.length > 0) {
      console.log('❌ Payment validation failed:', paymentErrors);
      setError(paymentErrors.join(', '));
      return;
    }
    console.log('✅ Payment validation passed');

    setIsLoading(true);
    setError('');

    try {
      // Enhanced cart state debugging
      console.log('=== 🛒 CART STATE DEBUG ===');
      console.log('Cart items count:', cartItems.length);
      console.log('Cart items:', JSON.stringify(cartItems, null, 2));
      console.log('Cart total:', getTotalPrice());
      console.log('Cart total type:', typeof getTotalPrice());
      console.log('User authenticated:', isAuthenticated);
      console.log('User:', JSON.stringify(user, null, 2));
      console.log('User ID:', user?.id);
      console.log('User role:', user?.role);

      // Verify cart is not empty
      if (!cartItems || cartItems.length === 0) {
        console.log('❌ Cart is empty - cannot proceed with order');
        throw new Error('Cart is empty. Please add items to cart before placing order.');
      }
      console.log('✅ Cart is not empty - proceeding with order');

      // Enhanced order payload debugging
      console.log('=== 📦 ORDER PAYLOAD DEBUG ===');
      console.log('Order data:', JSON.stringify(orderData, null, 2));
      
      // Prepare order data according to API specification
      const orderPayload = {
        shippingAddress: orderData.shippingAddress,
        billingAddress: orderData.billingAddress,
        paymentMethod: orderData.paymentMethod,
        notes: orderData.notes,
        // Include cart items with size information
        items: cartItems.map(item => ({
          productId: item.id,
          quantity: item.quantity,
          price: item.price,
          size: item.size || item.selectedSize || 'Free Size' // Add size information with fallbacks
        }))
      };

      // Add conditional fields for Bangladeshi payment methods
      if (['bkash', 'nagad', 'rocket'].includes(orderData.paymentMethod)) {
        orderPayload.mobileNumber = orderData.mobileNumber;
        orderPayload.transactionNumber = orderData.transactionNumber;
        console.log('✅ Mobile payment fields added:', {
          mobileNumber: orderData.mobileNumber,
          transactionNumber: orderData.transactionNumber
        });
      }

      console.log('📋 Final order payload:', JSON.stringify(orderPayload, null, 2));
      console.log('📦 Cart items included in order:', JSON.stringify(orderPayload.items, null, 2));
      console.log('💰 Total order value:', orderPayload.items.reduce((sum, item) => sum + (item.price * item.quantity), 0));

      console.log('=== 🌐 API CALL DEBUG ===');
      console.log('Making API call to create order...');
      console.log('API URL:', process.env.REACT_APP_API_URL || 'http://localhost:5000/api');
      
      const response = await apiService.createOrder(orderPayload);
      
      console.log('=== 📡 API RESPONSE DEBUG ===');
      console.log('Response received:', JSON.stringify(response, null, 2));
      console.log('Response success:', response.success);
      console.log('Response error:', response.error);
      console.log('Response data:', response.data);
      
      if (response.success) {
        console.log('✅ Order created successfully!');
        console.log('Order ID:', response.data?.id || response.data?.orderId);
        console.log('Order status:', response.data?.status);
        console.log('Clearing cart after successful order...');
        setOrderResult(response.data);
        
        // Only clear cart after successful order creation
        try {
          await clearCart();
          console.log('✅ Cart cleared successfully after order');
        } catch (clearError) {
          console.error('❌ Failed to clear cart after order:', clearError);
          // Don't throw error as order was successful
        }
        
        setCheckoutStep('confirmation');
        console.log('✅ Checkout step set to confirmation');
      } else {
        console.log('❌ Order creation failed');
        console.log('Error details:', response.error);
        
        // Enhanced error handling with specific error types
        if (response.error && response.error.includes('Cart is empty')) {
          console.log('🔍 Backend cart is empty due to cart endpoints not being implemented');
          console.log('💡 This is a backend limitation - frontend cart has items but backend cart is empty');
          setError('Order creation is temporarily unavailable. Please try again later or contact support.');
        } else if (response.error && response.error.includes('400')) {
          console.log('🔍 Bad Request (400) - likely validation error');
          setError('Invalid order data. Please check your information and try again.');
        } else if (response.error && response.error.includes('401')) {
          console.log('🔍 Unauthorized (401) - authentication issue');
          setError('Authentication failed. Please log in again.');
        } else if (response.error && response.error.includes('500')) {
          console.log('🔍 Server Error (500) - backend issue');
          setError('Server error. Please try again later.');
        } else {
          console.log('🔍 Unknown error type');
          throw new Error(response.message || 'Failed to create order');
        }
      }
    } catch (error) {
      console.log('=== ❌ ERROR HANDLING DEBUG ===');
      console.error('Order creation error:', error);
      console.log('Error name:', error.name);
      console.log('Error message:', error.message);
      console.log('Error stack:', error.stack);
      console.log('Error type:', typeof error);
      
      // Enhanced error categorization
      if (error.name === 'TypeError') {
        console.log('🔍 TypeError detected - likely network or API issue');
        setError('Network error. Please check your connection and try again.');
      } else if (error.message.includes('fetch')) {
        console.log('🔍 Fetch error detected - API endpoint issue');
        setError('Unable to connect to server. Please try again later.');
      } else if (error.message.includes('JSON')) {
        console.log('🔍 JSON parsing error detected');
        setError('Invalid response from server. Please try again.');
      } else {
        console.log('🔍 Generic error - using default message');
        setError(error.message || 'Failed to create order. Please try again.');
      }
    } finally {
      console.log('=== 🏁 ORDER PLACEMENT DEBUG END ===');
      console.log('Setting loading to false');
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setCheckoutStep('details');
    setOrderData({
      shippingAddress: {
        firstName: '', lastName: '', street: '', city: '', state: '', zipCode: '', country: 'BD', phone: ''
      },
      billingAddress: {
        firstName: '', lastName: '', street: '', city: '', state: '', zipCode: '', country: 'BD'
      },
      paymentMethod: '',
      mobileNumber: '',
      transactionNumber: '',
      notes: ''
    });
    setError('');
    setOrderResult(null);
    onClose();
  };

  if (!isOpen) return null;

  // Don't show checkout if cart is empty
  if (cartItems.length === 0) {
    return (
      <div className="checkout-overlay" onClick={onClose}>
        <div className="checkout-modal" onClick={(e) => e.stopPropagation()}>
          <button className="close-btn" onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
          <div className="checkout-content">
            <div className="empty-cart-message">
              <h3>Your cart is empty</h3>
              <p>Please add some items to your cart before proceeding to checkout.</p>
              <button className="btn btn-primary" onClick={onClose}>
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-overlay" onClick={onClose}>
      <div className="checkout-modal" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={handleClose}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>

        <div className="checkout-content">
          {/* Header */}
          <div className="checkout-header">
            <h2>Checkout</h2>
            <div className="checkout-steps">
              <div className={`step ${checkoutStep === 'details' ? 'active' : checkoutStep === 'payment' || checkoutStep === 'processing' || checkoutStep === 'confirmation' ? 'completed' : ''}`}>
                <span>1</span>
                <span>Details</span>
              </div>
              <div className={`step ${checkoutStep === 'payment' ? 'active' : checkoutStep === 'processing' || checkoutStep === 'confirmation' ? 'completed' : ''}`}>
                <span>2</span>
                <span>Payment</span>
              </div>
              <div className={`step ${checkoutStep === 'processing' ? 'active' : checkoutStep === 'confirmation' ? 'completed' : ''}`}>
                <span>3</span>
                <span>Processing</span>
                </div>
              <div className={`step ${checkoutStep === 'confirmation' ? 'active' : ''}`}>
                <span>4</span>
                <span>Confirmed</span>
                        </div>
                          </div>
                        </div>

          {/* Error Display */}
          {error && (
            <div className="error-message">
              <span>⚠️ {error}</span>
                        </div>
          )}

          {/* Order Details Step */}
          {checkoutStep === 'details' && (
            <div className="checkout-step">
              <div className="checkout-main">
                <h3>Delivery Information</h3>
                
                {/* Login Prompt */}
                {!isAuthenticated && (
                  <div className="login-prompt">
                    <div className="login-prompt-content">
                      <span className="login-icon">🔐</span>
                      <div className="login-prompt-text">
                        <h4>Login Required</h4>
                        <p>You need to be logged in to complete your order. You can fill out the form below and login when you're ready to place the order.</p>
                        <button 
                          className="login-btn"
                          onClick={() => setShowLogin(true)}
                        >
                          Login Now
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Shipping Address */}
                <div className="address-section">
                  <h4>Shipping Address</h4>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>First Name *</label>
                      <input
                        type="text"
                        value={orderData.shippingAddress.firstName}
                        onChange={(e) => handleInputChange('shippingAddress', 'firstName', e.target.value)}
                        placeholder="Enter first name"
                        required
                      />
                  </div>

                    <div className="form-group">
                      <label>Last Name *</label>
                      <input
                        type="text"
                        value={orderData.shippingAddress.lastName}
                        onChange={(e) => handleInputChange('shippingAddress', 'lastName', e.target.value)}
                        placeholder="Enter last name"
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Phone Number *</label>
                      <input
                        type="tel"
                        value={orderData.shippingAddress.phone}
                        onChange={(e) => handleInputChange('shippingAddress', 'phone', e.target.value)}
                        placeholder="01XXXXXXXXX"
                        pattern="01[3-9][0-9]{8}"
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>District/State *</label>
                      <select
                        value={orderData.shippingAddress.state}
                        onChange={(e) => handleInputChange('shippingAddress', 'state', e.target.value)}
                        required
                      >
                        <option value="">Select District</option>
                        {districts.map(district => (
                          <option key={district} value={district}>{district}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="form-group">
                      <label>City *</label>
                      <input
                        type="text"
                        value={orderData.shippingAddress.city}
                        onChange={(e) => handleInputChange('shippingAddress', 'city', e.target.value)}
                        placeholder="Enter city"
                        required
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>ZIP Code *</label>
                      <input
                        type="text"
                        value={orderData.shippingAddress.zipCode}
                        onChange={(e) => handleInputChange('shippingAddress', 'zipCode', e.target.value)}
                        placeholder="Enter ZIP code"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group full-width">
                    <label>Street Address *</label>
                    <textarea
                      value={orderData.shippingAddress.street}
                      onChange={(e) => handleInputChange('shippingAddress', 'street', e.target.value)}
                      placeholder="House/Flat, Road, Area, Landmark"
                      required
                      rows="3"
                    />
                  </div>
                </div>

                {/* Billing Address */}
                <div className="address-section">
                  <div className="section-header">
                    <h4>Billing Address</h4>
                    <button 
                      type="button" 
                      className="same-as-shipping-btn"
                      onClick={handleSameAsShipping}
                    >
                      Same as Shipping
                    </button>
                  </div>
                  
                  <div className="form-grid">
                    <div className="form-group">
                      <label>First Name</label>
                      <input
                        type="text"
                        value={orderData.billingAddress.firstName}
                        onChange={(e) => handleInputChange('billingAddress', 'firstName', e.target.value)}
                        placeholder="Enter first name"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Last Name</label>
                      <input
                        type="text"
                        value={orderData.billingAddress.lastName}
                        onChange={(e) => handleInputChange('billingAddress', 'lastName', e.target.value)}
                        placeholder="Enter last name"
                      />
                    </div>

                    <div className="form-group">
                      <label>District/State</label>
                      <select
                        value={orderData.billingAddress.state}
                        onChange={(e) => handleInputChange('billingAddress', 'state', e.target.value)}
                      >
                        <option value="">Select District</option>
                        {districts.map(district => (
                          <option key={district} value={district}>{district}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="form-group">
                      <label>City</label>
                      <input
                        type="text"
                        value={orderData.billingAddress.city}
                        onChange={(e) => handleInputChange('billingAddress', 'city', e.target.value)}
                        placeholder="Enter city"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>ZIP Code</label>
                      <input
                        type="text"
                        value={orderData.billingAddress.zipCode}
                        onChange={(e) => handleInputChange('billingAddress', 'zipCode', e.target.value)}
                        placeholder="Enter ZIP code"
                      />
                    </div>
                  </div>
                  
                  <div className="form-group full-width">
                    <label>Street Address</label>
                    <textarea
                      value={orderData.billingAddress.street}
                      onChange={(e) => handleInputChange('billingAddress', 'street', e.target.value)}
                      placeholder="House/Flat, Road, Area, Landmark"
                      rows="3"
                    />
                  </div>
                </div>
                
                <div className="form-group full-width">
                  <label>Order Notes (Optional)</label>
                  <textarea
                    value={orderData.notes}
                    onChange={(e) => setOrderData(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="Any special instructions for delivery"
                    rows="2"
                  />
                </div>

                <button className="btn btn-primary checkout-btn" onClick={handleProceedToPayment}>
                  Proceed to Payment
                </button>
              </div>

              <div className="checkout-sidebar">
                <div className="order-summary">
                  <h3>Order Summary</h3>
                  <div className="summary-items">
                    {cartItems.map((item) => (
                      <div key={item.id} className="summary-item">
                        <img src={item.image || item.imageUrl} alt={item.name} />
                        <div className="item-details">
                          <h4>{item.name}</h4>
                          <p>Qty: {item.quantity}</p>
                        </div>
                        <span className="item-price">৳{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>
                  <div className="summary-totals">
                    <div className="total-row">
                      <span>Subtotal:</span>
                      <span>৳{subtotal}</span>
                    </div>
                    <div className="total-row">
                      <span>Delivery:</span>
                      <span>৳{deliveryCharge}</span>
                    </div>
                    <div className="total-row final">
                      <span>Total:</span>
                      <span>৳{total}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Payment Step */}
          {checkoutStep === 'payment' && (
            <div className="checkout-step">
              <div className="checkout-main">
                <h3>Select Payment Method</h3>
                
                {/* Payment Instructions */}
                <div className="payment-instructions">
                  <p>Please select your preferred payment method to complete your order.</p>
                </div>

                {/* Shipping Details Summary */}
                <div className="shipping-summary">
                  <h4>Shipping Details</h4>
                  <div className="summary-details">
                    <p><strong>Name:</strong> {orderData.shippingAddress.firstName} {orderData.shippingAddress.lastName}</p>
                    <p><strong>Phone:</strong> {orderData.shippingAddress.phone}</p>
                    <p><strong>Address:</strong> {orderData.shippingAddress.street}, {orderData.shippingAddress.city}, {orderData.shippingAddress.state}</p>
                  </div>
              </div>

                {/* Login Prompt for Payment */}
                {!isAuthenticated && (
                  <div className="login-prompt">
                    <div className="login-prompt-content">
                      <span className="login-icon">🔐</span>
                      <div className="login-prompt-text">
                        <h4>Login Required to Complete Order</h4>
                        <p>You need to be logged in to place your order. Please login to continue.</p>
                        <button 
                          className="login-btn"
                          onClick={() => setShowLogin(true)}
                        >
                          Login Now
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="payment-methods">
                  {paymentMethods.map((method) => (
                    <div
                      key={method.id}
                      className={`payment-method ${orderData.paymentMethod === method.id ? 'selected' : ''}`}
                      onClick={() => handlePaymentMethodSelect(method.id)}
                    >
                      <div className="method-info">
                        <span className="method-icon" style={{ color: method.color }}>
                          {method.icon}
                        </span>
                        <div className="method-details">
                          <h4>{method.name}</h4>
                          <p>{method.description}</p>
                        </div>
                      </div>
                      <div className="method-radio">
                        <input
                          type="radio"
                          name="payment"
                          value={method.id}
                          checked={orderData.paymentMethod === method.id}
                          onChange={() => handlePaymentMethodSelect(method.id)}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Payment Details for Bangladeshi Methods */}
                {orderData.paymentMethod && ['bkash', 'nagad', 'rocket'].includes(orderData.paymentMethod) && (
                  <div className="payment-details">
                    <h4>Payment Details</h4>
                    <div className="payment-form">
                      <div className="form-group">
                        <label>Your {paymentMethods.find(m => m.id === orderData.paymentMethod)?.name} Number *</label>
                        <input
                          type="tel"
                          value={orderData.mobileNumber}
                          onChange={(e) => setOrderData(prev => ({ ...prev, mobileNumber: e.target.value }))}
                          placeholder="01XXXXXXXXX"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Transaction Number *</label>
                        <input
                          type="text"
                          value={orderData.transactionNumber}
                          onChange={(e) => setOrderData(prev => ({ ...prev, transactionNumber: e.target.value }))}
                          placeholder="Enter transaction number"
                          required
                        />
                      </div>
                      <div className="payment-amount">
                        <span>Amount to Pay: ৳{total}</span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="checkout-actions">
                  <button 
                    className="btn btn-secondary"
                    onClick={() => setCheckoutStep('details')}
                  >
                    Back
                  </button>
                  <button 
                    className="btn btn-primary checkout-btn" 
                    onClick={handlePlaceOrder}
                    disabled={isLoading}
                  >
                    {isLoading ? 'Processing...' : 'Place Order'}
                  </button>
                </div>
              </div>
              
              <div className="checkout-sidebar">
                <div className="order-summary">
                  <h3>Order Summary</h3>
                  <div className="summary-totals">
                    <div className="total-row">
                      <span>Subtotal:</span>
                      <span>৳{subtotal}</span>
                    </div>
                    <div className="total-row">
                      <span>Delivery:</span>
                      <span>৳{deliveryCharge}</span>
                    </div>
                    <div className="total-row final">
                      <span>Total:</span>
                      <span>৳{total}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Processing Step */}
          {checkoutStep === 'processing' && (
            <div className="checkout-step processing">
              <div className="processing-content">
                <div className="processing-spinner"></div>
                <h3>Processing Your Order...</h3>
                <p>Please wait while we process your payment and confirm your order.</p>
              </div>
                </div>
          )}

          {/* Confirmation Step */}
          {checkoutStep === 'confirmation' && orderResult && (
            <div className="checkout-step confirmation">
              <div className="confirmation-content">
                <div className="success-icon">✅</div>
                <h3>Order Confirmed!</h3>
                <p>Thank you for your order. Your order has been successfully placed.</p>
                
                <div className="order-details">
                  <div className="detail-row">
                    <span>Order Number:</span>
                    <span className="order-number">{orderResult.orderNumber}</span>
                  </div>
                  <div className="detail-row">
                    <span>Total Amount:</span>
                    <span>৳{orderResult.total}</span>
                  </div>
                  <div className="detail-row">
                    <span>Payment Method:</span>
                    <span>{paymentMethods.find(m => m.id === orderData.paymentMethod)?.name}</span>
                  </div>
                  <div className="detail-row">
                    <span>Status:</span>
                    <span className={`status-${orderResult.status}`}>{orderResult.status}</span>
                  </div>
                  <div className="detail-row">
                    <span>Delivery Address:</span>
                    <span>{orderData.shippingAddress.street}, {orderData.shippingAddress.city}, {orderData.shippingAddress.state}</span>
                  </div>
                </div>
                
                <div className="confirmation-actions">
                  <button className="btn btn-primary" onClick={handleClose}>
                    Continue Shopping
                  </button>
                  <button className="btn btn-secondary" onClick={() => setShowOrderTracking(true)}>
                    Track Order
                  </button>
                </div>
                
                <div className="delivery-info">
                  <p>📦 Your order will be delivered within 2-5 business days</p>
                  <p>📞 We'll call you at {orderData.shippingAddress.phone} for delivery confirmation</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Login Modal */}
        {showLogin && (
          <Login
            isOpen={showLogin}
            onClose={() => setShowLogin(false)}
            onLoginSuccess={() => {
              setShowLogin(false);
              // Stay on current checkout step after successful login
            }}
          />
        )}

        {/* Order Tracking Modal */}
        {showOrderTracking && (
          <OrderTracking
            isOpen={showOrderTracking}
            onClose={() => setShowOrderTracking(false)}
            orderNumber={orderResult?.orderNumber}
            orderDetails={orderResult}
          />
        )}
      </div>
    </div>
  );
};

export default Checkout; 