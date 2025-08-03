import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useUser } from '../context/UserContext';
import Login from './Login';
import './Checkout.css';

const Checkout = ({ isOpen, onClose }) => {
  const { items, getTotalPrice, clearCart } = useCart();
  const { isAuthenticated, user } = useUser();
  const [showLogin, setShowLogin] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState('cart'); // cart, shipping, payment, confirmation

  const handleProceedToCheckout = () => {
    if (!isAuthenticated) {
      setShowLogin(true);
      return;
    }
    setCheckoutStep('shipping');
  };

  const handleLoginSuccess = () => {
    setShowLogin(false);
    setCheckoutStep('shipping');
  };

  const handlePlaceOrder = () => {
    // Simulate order placement
    setTimeout(() => {
      setCheckoutStep('confirmation');
      clearCart();
    }, 2000);
  };

  const handleClose = () => {
    setCheckoutStep('cart');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="checkout-overlay" onClick={onClose}>
      <div className="checkout-modal" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={handleClose}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>

        <div className="checkout-content">
          {checkoutStep === 'cart' && (
            <div className="checkout-step">
              <div className="step-header">
                <h2>Shopping Cart</h2>
                <span className="item-count">{items.length} items</span>
              </div>

              {items.length === 0 ? (
                <div className="empty-cart">
                  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                    <path d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m6-5v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6m8 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v4.01"/>
                  </svg>
                  <h3>Your cart is empty</h3>
                  <p>Add some products to get started</p>
                </div>
              ) : (
                <>
                  <div className="cart-items">
                    {items.map((item, index) => (
                      <div key={index} className="cart-item">
                        <div className="item-image">
                          <img src={item.imageUrl || item.image} alt={item.name} />
                        </div>
                        <div className="item-details">
                          <h4>{item.name}</h4>
                          <p className="item-price">${item.price}</p>
                          <div className="item-options">
                            {item.selectedSize && <span>Size: {item.selectedSize}</span>}
                            {item.selectedColor && <span>Color: {item.selectedColor}</span>}
                          </div>
                        </div>
                        <div className="item-total">
                          ${(item.price * item.quantity).toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="cart-summary">
                    <div className="summary-row">
                      <span>Subtotal</span>
                      <span>${getTotalPrice().toFixed(2)}</span>
                    </div>
                    <div className="summary-row">
                      <span>Shipping</span>
                      <span>Free</span>
                    </div>
                    <div className="summary-row total">
                      <span>Total</span>
                      <span>${getTotalPrice().toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="checkout-actions">
                    <button 
                      className="btn btn-primary checkout-btn"
                      onClick={handleProceedToCheckout}
                    >
                      {isAuthenticated ? 'Proceed to Checkout' : 'Sign in to Checkout'}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {checkoutStep === 'shipping' && (
            <div className="checkout-step">
              <div className="step-header">
                <h2>Shipping Information</h2>
                <p>Welcome back, {user?.firstName}!</p>
              </div>

              <div className="shipping-form">
                <div className="form-section">
                  <h3>Shipping Address</h3>
                  <div className="form-row">
                    <div className="form-group">
                      <label>First Name</label>
                      <input type="text" defaultValue={user?.firstName} />
                    </div>
                    <div className="form-group">
                      <label>Last Name</label>
                      <input type="text" defaultValue={user?.lastName} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Address</label>
                    <input type="text" placeholder="Street address" />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>City</label>
                      <input type="text" />
                    </div>
                    <div className="form-group">
                      <label>State</label>
                      <input type="text" />
                    </div>
                    <div className="form-group">
                      <label>ZIP Code</label>
                      <input type="text" />
                    </div>
                  </div>
                </div>

                <div className="form-section">
                  <h3>Contact Information</h3>
                  <div className="form-group">
                    <label>Email</label>
                    <input type="email" defaultValue={user?.email} />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input type="tel" placeholder="(555) 123-4567" />
                  </div>
                </div>

                <div className="checkout-actions">
                  <button 
                    className="btn btn-secondary"
                    onClick={() => setCheckoutStep('cart')}
                  >
                    Back to Cart
                  </button>
                  <button 
                    className="btn btn-primary"
                    onClick={() => setCheckoutStep('payment')}
                  >
                    Continue to Payment
                  </button>
                </div>
              </div>
            </div>
          )}

          {checkoutStep === 'payment' && (
            <div className="checkout-step">
              <div className="step-header">
                <h2>Payment Information</h2>
              </div>

              <div className="payment-form">
                <div className="form-section">
                  <h3>Payment Method</h3>
                  <div className="payment-methods">
                    <label className="payment-method">
                      <input type="radio" name="payment" value="card" defaultChecked />
                      <span className="method-label">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
                          <line x1="1" y1="10" x2="23" y2="10"/>
                        </svg>
                        Credit/Debit Card
                      </span>
                    </label>
                    <label className="payment-method">
                      <input type="radio" name="payment" value="paypal" />
                      <span className="method-label">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                          <circle cx="9" cy="7" r="4"/>
                          <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                          <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                        </svg>
                        PayPal
                      </span>
                    </label>
                  </div>

                  <div className="card-form">
                    <div className="form-group">
                      <label>Card Number</label>
                      <input type="text" placeholder="1234 5678 9012 3456" />
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Expiry Date</label>
                        <input type="text" placeholder="MM/YY" />
                      </div>
                      <div className="form-group">
                        <label>CVV</label>
                        <input type="text" placeholder="123" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="order-summary">
                  <h3>Order Summary</h3>
                  <div className="summary-item">
                    <span>Subtotal</span>
                    <span>${getTotalPrice().toFixed(2)}</span>
                  </div>
                  <div className="summary-item">
                    <span>Shipping</span>
                    <span>Free</span>
                  </div>
                  <div className="summary-item total">
                    <span>Total</span>
                    <span>${getTotalPrice().toFixed(2)}</span>
                  </div>
                </div>

                <div className="checkout-actions">
                  <button 
                    className="btn btn-secondary"
                    onClick={() => setCheckoutStep('shipping')}
                  >
                    Back
                  </button>
                  <button 
                    className="btn btn-primary"
                    onClick={handlePlaceOrder}
                  >
                    Place Order
                  </button>
                </div>
              </div>
            </div>
          )}

          {checkoutStep === 'confirmation' && (
            <div className="checkout-step">
              <div className="confirmation">
                <div className="success-icon">
                  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                    <polyline points="22,4 12,14.01 9,11.01"/>
                  </svg>
                </div>
                <h2>Order Confirmed!</h2>
                <p>Thank you for your purchase. Your order has been successfully placed.</p>
                <div className="order-details">
                  <p><strong>Order Number:</strong> #AI-{Date.now().toString().slice(-6)}</p>
                  <p><strong>Total Amount:</strong> ${getTotalPrice().toFixed(2)}</p>
                  <p><strong>Estimated Delivery:</strong> 3-5 business days</p>
                </div>
                <div className="checkout-actions">
                  <button 
                    className="btn btn-primary"
                    onClick={handleClose}
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Login Modal */}
        {showLogin && (
          <Login onClose={() => setShowLogin(false)} onLoginSuccess={handleLoginSuccess} />
        )}
      </div>
    </div>
  );
};

export default Checkout; 