import React from 'react';
import { useUser } from '../context/UserContext';
import './Orders.css';

const Orders = ({ isOpen, onClose }) => {
  const { user } = useUser();

  // Mock order history - in real app this would come from API
  const orderHistory = [
    {
      id: 'AI-123456',
      date: '2024-01-15',
      status: 'Delivered',
      total: 89.99,
      items: [
        { name: 'AI-Styled Denim Jacket', quantity: 1, price: 89.99, image: 'https://tse2.mm.bing.net/th/id/OIP._f4Uj58OJGqZJ49W3ZVZQAHaJ3?rs=1&pid=ImgDetMain&o=7&rm=3' }
      ],
      shippingAddress: {
        street: '123 Main St',
        city: 'New York',
        state: 'NY',
        zipCode: '10001'
      },
      trackingNumber: 'TRK123456789'
    },
    {
      id: 'AI-123457',
      date: '2024-01-10',
      status: 'Shipped',
      total: 129.98,
      items: [
        { name: 'Smart Casual Shirt', quantity: 1, price: 64.99, image: 'https://via.placeholder.com/300x400/f8f9fa/666?text=Smart+Shirt' },
        { name: 'AI-Fit Jeans', quantity: 1, price: 64.99, image: 'https://via.placeholder.com/300x400/f8f9fa/666?text=AI+Jeans' }
      ],
      shippingAddress: {
        street: '123 Main St',
        city: 'New York',
        state: 'NY',
        zipCode: '10001'
      },
      trackingNumber: 'TRK987654321'
    },
    {
      id: 'AI-123458',
      date: '2024-01-05',
      status: 'Processing',
      total: 199.97,
      items: [
        { name: 'Premium Wool Sweater', quantity: 1, price: 79.99, image: 'https://via.placeholder.com/300x400/f8f9fa/666?text=Wool+Sweater' },
        { name: 'Designer T-Shirt', quantity: 2, price: 34.99, image: 'https://via.placeholder.com/300x400/f8f9fa/666?text=Designer+T-Shirt' },
        { name: 'Smart Casual Blazer', quantity: 1, price: 149.99, image: 'https://via.placeholder.com/300x400/f8f9fa/666?text=Smart+Blazer' }
      ],
      shippingAddress: {
        street: '123 Main St',
        city: 'New York',
        state: 'NY',
        zipCode: '10001'
      },
      trackingNumber: null
    }
  ];

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return '#166534';
      case 'shipped':
        return '#1e40af';
      case 'processing':
        return '#d97706';
      case 'cancelled':
        return '#dc2626';
      default:
        return '#666';
    }
  };

  const getStatusBgColor = (status) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return '#dcfce7';
      case 'shipped':
        return '#dbeafe';
      case 'processing':
        return '#fef3c7';
      case 'cancelled':
        return '#fef2f2';
      default:
        return '#f8f9fa';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="orders-overlay" onClick={onClose}>
      <div className="orders-modal" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>

        <div className="orders-content">
          <div className="orders-header">
            <h2>My Orders</h2>
            <p>Track your orders and view order history</p>
          </div>

          {orderHistory.length === 0 ? (
            <div className="empty-orders">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                <path d="M9 12l2 2 4-4"/>
                <path d="M21 12c-1 0-2.4-.4-3.5-1.5S16 8 16 7s.4-2.4 1.5-3.5S20 2 21 2s2.4.4 3.5 1.5S26 6 26 7s-.4 2.4-1.5 3.5S22 12 21 12z"/>
              </svg>
              <h3>No orders yet</h3>
              <p>Start shopping to see your orders here</p>
            </div>
          ) : (
            <div className="orders-list">
              {orderHistory.map((order) => (
                <div key={order.id} className="order-card">
                  <div className="order-header">
                    <div className="order-info">
                      <h3>Order #{order.id}</h3>
                      <p>Placed on {new Date(order.date).toLocaleDateString()}</p>
                      <div className="order-address">
                        <span>Shipped to: {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</span>
                      </div>
                    </div>
                    <div className="order-status">
                      <span 
                        className="status-badge"
                        style={{
                          backgroundColor: getStatusBgColor(order.status),
                          color: getStatusColor(order.status)
                        }}
                      >
                        {order.status}
                      </span>
                      <span className="order-total">${order.total}</span>
                    </div>
                  </div>

                  <div className="order-items">
                    {order.items.map((item, index) => (
                      <div key={index} className="order-item">
                        <div className="item-image">
                          <img src={item.image} alt={item.name} />
                        </div>
                        <div className="item-details">
                          <h4>{item.name}</h4>
                          <p>Quantity: {item.quantity}</p>
                          <p>Price: ${item.price}</p>
                        </div>
                        <div className="item-total">
                          ${(item.price * item.quantity).toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="order-footer">
                    <div className="order-actions">
                      {order.trackingNumber && (
                        <button className="btn btn-secondary">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M9 12l2 2 4-4"/>
                            <path d="M21 12c-1 0-2.4-.4-3.5-1.5S16 8 16 7s.4-2.4 1.5-3.5S20 2 21 2s2.4.4 3.5 1.5S26 6 26 7s-.4 2.4-1.5 3.5S22 12 21 12z"/>
                          </svg>
                          Track Order
                        </button>
                      )}
                      <button className="btn btn-secondary">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m6-5v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6m8 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v4.01"/>
                        </svg>
                        Reorder
                      </button>
                      {order.status === 'Delivered' && (
                        <button className="btn btn-primary">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                          </svg>
                          Write Review
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Orders; 