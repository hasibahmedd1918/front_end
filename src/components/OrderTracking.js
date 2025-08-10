import React, { useState, useEffect } from 'react';
import './OrderTracking.css';

const OrderTracking = ({ isOpen, onClose, orderNumber, orderDetails }) => {
  const [trackingStep, setTrackingStep] = useState('search'); // search, tracking, history
  const [searchOrderNumber, setSearchOrderNumber] = useState('');
  const [orderStatus, setOrderStatus] = useState('processing');
  const [estimatedDelivery, setEstimatedDelivery] = useState('');

  // Mock order tracking data
  const mockOrderData = {
    orderNumber: orderNumber || 'GF123456',
    orderDate: new Date().toLocaleDateString(),
    totalAmount: orderDetails?.total || '৳2,560',
    paymentMethod: orderDetails?.paymentMethod || 'bKash',
    deliveryAddress: orderDetails?.address || 'Dhaka, Bangladesh',
    items: orderDetails?.items || [
      { name: 'Traditional Saree', quantity: 1, price: '৳1,800' },
      { name: 'Designer Kurti', quantity: 1, price: '৳760' }
    ],
    trackingSteps: [
      {
        id: 'ordered',
        title: 'Order Placed',
        description: 'Your order has been successfully placed',
        status: 'completed',
        time: '2 hours ago',
        icon: '📦'
      },
      {
        id: 'confirmed',
        title: 'Order Confirmed',
        description: 'We have confirmed your order and payment',
        status: 'completed',
        time: '1 hour ago',
        icon: '✅'
      },
      {
        id: 'processing',
        title: 'Processing',
        description: 'Your order is being prepared for shipping',
        status: 'active',
        time: '30 minutes ago',
        icon: '⚙️'
      },
      {
        id: 'shipped',
        title: 'Shipped',
        description: 'Your order is on its way to you',
        status: 'pending',
        time: 'Estimated: Tomorrow',
        icon: '🚚'
      },
      {
        id: 'delivered',
        title: 'Delivered',
        description: 'Your order has been delivered',
        status: 'pending',
        time: 'Estimated: 2-3 days',
        icon: '🏠'
      }
    ]
  };

  useEffect(() => {
    if (orderNumber) {
      setSearchOrderNumber(orderNumber);
      setTrackingStep('tracking');
    }
  }, [orderNumber]);

  const handleSearchOrder = () => {
    if (searchOrderNumber.trim()) {
      setTrackingStep('tracking');
    }
  };

  const handleViewHistory = () => {
    setTrackingStep('history');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#10B981';
      case 'active': return '#8B5CF6';
      case 'pending': return '#9CA3AF';
      default: return '#9CA3AF';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return '✅';
      case 'active': return '⏳';
      case 'pending': return '⏸️';
      default: return '⏸️';
    }
  };

  return (
    <div className="order-tracking-overlay" onClick={onClose}>
      <div className="order-tracking-modal" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>

        <div className="order-tracking-content">
          {/* Header */}
          <div className="tracking-header">
            <h2>Order Tracking</h2>
            <p>Track your order status and delivery progress</p>
          </div>

          {/* Search Step */}
          {trackingStep === 'search' && (
            <div className="tracking-search">
              <div className="search-container">
                <h3>Track Your Order</h3>
                <p>Enter your order number to track your delivery</p>
                
                <div className="search-form">
                  <input
                    type="text"
                    placeholder="Enter Order Number (e.g., GF123456)"
                    value={searchOrderNumber}
                    onChange={(e) => setSearchOrderNumber(e.target.value)}
                    className="order-search-input"
                  />
                  <button 
                    className="search-btn"
                    onClick={handleSearchOrder}
                    disabled={!searchOrderNumber.trim()}
                  >
                    Track Order
                  </button>
                </div>

                <div className="quick-actions">
                  <button className="history-btn" onClick={handleViewHistory}>
                    📋 View Order History
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Tracking Step */}
          {trackingStep === 'tracking' && (
            <div className="tracking-details">
              <div className="order-info">
                <div className="order-header">
                  <h3>Order #{mockOrderData.orderNumber}</h3>
                  <span className="order-date">Placed on {mockOrderData.orderDate}</span>
                </div>

                <div className="order-summary">
                  <div className="summary-item">
                    <span>Total Amount:</span>
                    <span className="amount">{mockOrderData.totalAmount}</span>
                  </div>
                  <div className="summary-item">
                    <span>Payment Method:</span>
                    <span>{mockOrderData.paymentMethod}</span>
                  </div>
                  <div className="summary-item">
                    <span>Delivery Address:</span>
                    <span>{mockOrderData.deliveryAddress}</span>
                  </div>
                </div>

                <div className="order-items">
                  <h4>Order Items:</h4>
                  {mockOrderData.items.map((item, index) => (
                    <div key={index} className="item">
                      <span>{item.name}</span>
                      <span>Qty: {item.quantity}</span>
                      <span>{item.price}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="tracking-timeline">
                <h3>Delivery Progress</h3>
                <div className="timeline">
                  {mockOrderData.trackingSteps.map((step, index) => (
                    <div key={step.id} className={`timeline-step ${step.status}`}>
                      <div className="step-icon" style={{ backgroundColor: getStatusColor(step.status) }}>
                        {getStatusIcon(step.status)}
                      </div>
                      <div className="step-content">
                        <h4>{step.title}</h4>
                        <p>{step.description}</p>
                        <span className="step-time">{step.time}</span>
                      </div>
                      {index < mockOrderData.trackingSteps.length - 1 && (
                        <div className="step-connector" style={{ backgroundColor: getStatusColor(step.status) }}></div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="delivery-estimate">
                  <div className="estimate-card">
                    <div className="estimate-icon">📅</div>
                    <div className="estimate-info">
                      <h4>Estimated Delivery</h4>
                      <p>2-3 Business Days</p>
                      <span className="estimate-date">Expected: {new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* History Step */}
          {trackingStep === 'history' && (
            <div className="order-history">
              <h3>Order History</h3>
              <div className="history-list">
                {[
                  { orderNumber: 'GF123456', date: '2024-01-15', status: 'Delivered', amount: '৳2,560' },
                  { orderNumber: 'GF123455', date: '2024-01-10', status: 'Delivered', amount: '৳1,890' },
                  { orderNumber: 'GF123454', date: '2024-01-05', status: 'Delivered', amount: '৳3,200' },
                  { orderNumber: 'GF123453', date: '2024-01-01', status: 'Delivered', amount: '৳1,450' }
                ].map((order, index) => (
                  <div key={index} className="history-item">
                    <div className="history-order-info">
                      <h4>Order #{order.orderNumber}</h4>
                      <span className="history-date">{order.date}</span>
                    </div>
                    <div className="history-status">
                      <span className={`status-badge ${order.status.toLowerCase()}`}>
                        {order.status}
                      </span>
                      <span className="history-amount">{order.amount}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="tracking-actions">
            {trackingStep === 'tracking' && (
              <>
                <button className="btn btn-secondary" onClick={() => setTrackingStep('search')}>
                  Track Another Order
                </button>
                <button className="btn btn-primary" onClick={handleViewHistory}>
                  View Order History
                </button>
              </>
            )}
            {trackingStep === 'history' && (
              <button className="btn btn-primary" onClick={() => setTrackingStep('search')}>
                Track New Order
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderTracking; 