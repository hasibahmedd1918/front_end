import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { useCart } from '../context/CartContext';
import apiService from '../services/api';
import './Profile.css';

const Profile = ({ isOpen, onClose }) => {
  const { user, updateUser, logout, getWishlist, removeFromWishlist, refreshUserProfile } = useUser();
  const { addItem } = useCart();
  const [activeTab, setActiveTab] = useState('overview');
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [orders, setOrders] = useState([]);
  const [userStats, setUserStats] = useState({
    ordersCount: 0,
    wishlistCount: 0,
    rewardsPoints: 0
  });
  
  const [formData, setFormData] = useState({
    firstName: user?.firstName || user?.name?.split(' ')[0] || '',
    lastName: user?.lastName || user?.name?.split(' ')[1] || '',
    email: user?.email || '',
    phone: user?.phone || user?.phoneNumber || '',
    address: user?.address?.street || user?.address || '',
    city: user?.address?.city || user?.city || '',
    state: user?.address?.state || user?.state || '',
    zipCode: user?.address?.zipCode || user?.zipCode || ''
  });

  // Fetch user profile and related data when component opens
  useEffect(() => {
    if (isOpen && user) {
      fetchUserData();
    }
  }, [isOpen, user]);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Fetching user profile data...');
      console.log('Current user before refresh:', user);
      console.log('Auth token:', localStorage.getItem('token'));
      console.log('Is authenticated:', user ? 'Yes' : 'No');
      
      // Test direct API call first
      try {
        console.log('Testing direct API call to /auth/me...');
        const directResponse = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/auth/me`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'application/json'
          }
        });
        console.log('Direct API response status:', directResponse.status);
        const directData = await directResponse.json();
        console.log('Direct API response data:', directData);
      } catch (directError) {
        console.error('Direct API call failed:', directError);
      }
      
      // Refresh user profile data
      const refreshedUser = await refreshUserProfile();
      console.log('Refreshed user data:', refreshedUser);
      
      // Fetch user orders
      console.log('Fetching user orders...');
      const ordersResponse = await apiService.getOrders();
      console.log('Orders response:', ordersResponse);
      
      // Handle different response structures
      let ordersArray = [];
      if (Array.isArray(ordersResponse)) {
        ordersArray = ordersResponse;
      } else if (ordersResponse.success && ordersResponse.data && Array.isArray(ordersResponse.data)) {
        ordersArray = ordersResponse.data;
      } else if (ordersResponse.orders && Array.isArray(ordersResponse.orders)) {
        ordersArray = ordersResponse.orders;
      }
      
      setOrders(ordersArray);
      
      // Update user stats
      const wishlist = getWishlist();
      setUserStats({
        ordersCount: ordersArray.length,
        wishlistCount: wishlist.length,
        rewardsPoints: user?.rewardsPoints || user?.points || 0
      });
      
    } catch (error) {
      console.error('Error fetching user data:', error);
      setError(`Failed to load profile data: ${error.message}`);
      
      // Even if API fails, we can still show the user data we have from localStorage
      console.log('Using existing user data from context:', user);
      
      // Set basic stats with current data
      const wishlist = getWishlist();
      setUserStats({
        ordersCount: 0,
        wishlistCount: wishlist.length,
        rewardsPoints: user?.rewardsPoints || user?.points || 0
      });
      
      // Set empty orders array
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveProfile = async () => {
    try {
      setLoading(true);
      const result = await updateUser(formData);
      if (result.success) {
        setIsEditing(false);
        setError(null);
      } else {
        setError(result.error || 'Failed to update profile');
      }
    } catch (error) {
      setError('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setFormData({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: user?.phone || '',
      address: user?.address || '',
      city: user?.city || '',
      state: user?.state || '',
      zipCode: user?.zipCode || ''
    });
    setIsEditing(false);
  };

  const handleLogout = () => {
    logout();
    onClose();
  };

  const handleRemoveFromWishlist = (productId) => {
    removeFromWishlist(productId);
  };

  const handleAddToCart = (wishlistItem) => {
    const cartItem = {
      id: wishlistItem.id,
      name: wishlistItem.name,
      price: wishlistItem.price,
      imageUrl: wishlistItem.image,
      selectedSize: 'M', // Default size
      selectedColor: 'Default',
      quantity: 1
    };
    addItem(cartItem);
  };

  // Get real wishlist data
  const wishlist = getWishlist();

  if (!isOpen) return null;

  // Show login prompt if user is not authenticated
  if (!user || !localStorage.getItem('token')) {
    return (
      <div className="profile-overlay" onClick={onClose}>
        <div className="profile-modal" onClick={(e) => e.stopPropagation()}>
          <button className="close-btn" onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>

          <div className="profile-content">
            <div className="login-required">
              <div style={{ textAlign: 'center', padding: '3rem' }}>
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" style={{ marginBottom: '1rem', color: '#666' }}>
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
                <h2>Login Required</h2>
                <p>Please log in to view your profile and account information.</p>
                <button 
                  className="btn btn-primary" 
                  onClick={onClose}
                  style={{ marginTop: '1rem' }}
                >
                  Close and Login
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-overlay" onClick={onClose}>
      <div className="profile-modal" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>

        <div className="profile-content">
          <div className="profile-header">
            <div className="profile-avatar">
              {user?.avatar || user?.profilePicture ? (
                <img src={user.avatar || user.profilePicture} alt="Profile" />
              ) : (
                <span>
                  {user?.firstName?.charAt(0) || 
                   user?.name?.charAt(0) || 
                   user?.email?.charAt(0) || 
                   '?'}
                </span>
              )}
            </div>
            <div className="profile-info">
              <h2>
                {user?.firstName && user?.lastName 
                  ? `${user.firstName} ${user.lastName}`
                  : user?.name || user?.email || 'User'
                }
              </h2>
              <p>{user?.email}</p>
              <span className="member-since">
                Member since {user?.createdAt 
                  ? new Date(user.createdAt).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long' 
                    })
                  : 'Recently'
                }
              </span>
              {user?.isVerified && (
                <span className="verified-badge">✓ Verified</span>
              )}
            </div>
          </div>

          <div className="profile-tabs">
            <button 
              className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 3h18v18H3z"/>
                <path d="M3 9h18"/>
                <path d="M9 21V9"/>
              </svg>
              Overview
            </button>
            <button 
              className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 12l2 2 4-4"/>
                <path d="M21 12c-1 0-2.4-.4-3.5-1.5S16 8 16 7s.4-2.4 1.5-3.5S20 2 21 2s2.4.4 3.5 1.5S26 6 26 7s-.4 2.4-1.5 3.5S22 12 21 12z"/>
              </svg>
              Orders
            </button>
            <button 
              className={`tab-btn ${activeTab === 'wishlist' ? 'active' : ''}`}
              onClick={() => setActiveTab('wishlist')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
              Wishlist
            </button>
            <button 
              className={`tab-btn ${activeTab === 'preferences' ? 'active' : ''}`}
              onClick={() => setActiveTab('preferences')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="3"/>
                <path d="M12 1v6m0 6v6"/>
                <path d="M21 12h-6m-6 0H3"/>
              </svg>
              Preferences
            </button>
            <button 
              className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="3"/>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1 1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
              </svg>
              Settings
            </button>
          </div>

          <div className="tab-content">
            {activeTab === 'overview' && (
              <div className="overview-tab">
                {loading ? (
                  <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Loading profile data...</p>
                  </div>
                ) : (
                  <>
                    <div className="overview-stats">
                      <div className="stat-card">
                        <div className="stat-number">{userStats.ordersCount}</div>
                        <div className="stat-label">Orders</div>
                      </div>
                      <div className="stat-card">
                        <div className="stat-number">{userStats.wishlistCount}</div>
                        <div className="stat-label">Wishlist Items</div>
                      </div>
                      <div className="stat-card">
                        <div className="stat-number">{userStats.rewardsPoints}</div>
                        <div className="stat-label">Rewards Points</div>
                      </div>
                    </div>

                    <div className="recent-activity">
                      <h3>Recent Activity</h3>
                      <div className="activity-list">
                        {orders.slice(0, 3).map((order) => (
                          <div key={order._id || order.id} className="activity-item">
                            <div className="activity-icon">
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M9 12l2 2 4-4"/>
                                <path d="M21 12c-1 0-2.4-.4-3.5-1.5S16 8 16 7s.4-2.4 1.5-3.5S20 2 21 2s2.4.4 3.5 1.5S26 6 26 7s-.4 2.4-1.5 3.5S22 12 21 12z"/>
                              </svg>
                            </div>
                            <div className="activity-content">
                              <p>Order #{order.orderNumber || order._id} {order.status}</p>
                              <span>{new Date(order.createdAt || order.date).toLocaleDateString()}</span>
                            </div>
                          </div>
                        ))}
                        {getWishlist().length > 0 && (
                          <div className="activity-item">
                            <div className="activity-icon">
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                              </svg>
                            </div>
                            <div className="activity-content">
                              <p>Added {getWishlist()[0].name} to wishlist</p>
                              <span>{new Date(getWishlist()[0].addedAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        )}
                        {orders.length === 0 && getWishlist().length === 0 && (
                          <div className="no-activity">
                            <p>No recent activity</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="orders-tab">
                <h3>Order History</h3>
                {loading ? (
                  <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Loading orders...</p>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="empty-orders">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                      <path d="M9 12l2 2 4-4"/>
                      <path d="M21 12c-1 0-2.4-.4-3.5-1.5S16 8 16 7s.4-2.4 1.5-3.5S20 2 21 2s2.4.4 3.5 1.5S26 6 26 7s-.4 2.4-1.5 3.5S22 12 21 12z"/>
                    </svg>
                    <h4>No orders yet</h4>
                    <p>Start shopping to see your orders here</p>
                  </div>
                ) : (
                  <div className="orders-list">
                    {orders.map((order) => (
                      <div key={order._id || order.id} className="order-card">
                        <div className="order-header">
                          <div className="order-info">
                            <h4>Order #{order.orderNumber || order._id}</h4>
                            <p>Placed on {new Date(order.createdAt || order.date).toLocaleDateString()}</p>
                          </div>
                          <div className="order-status">
                            <span className={`status-badge ${(order.status || '').toLowerCase()}`}>
                              {order.status || 'Processing'}
                            </span>
                            <span className="order-total">
                              ${(order.totalAmount || order.total || 0).toFixed(2)}
                            </span>
                          </div>
                        </div>
                        <div className="order-items">
                          {(order.items || []).map((item, index) => (
                            <div key={index} className="order-item">
                              <span>{item.name || item.productName || 'Product'}</span>
                              <span>Qty: {item.quantity || 1}</span>
                              <span>${(item.price || item.unitPrice || 0).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>
                        <div className="order-actions">
                          <button className="btn btn-secondary">Track Order</button>
                          <button className="btn btn-secondary">Reorder</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'wishlist' && (
              <div className="wishlist-tab">
                <h3>My Wishlist</h3>
                {wishlist.length === 0 ? (
                  <div className="empty-wishlist">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                    </svg>
                    <h4>Your wishlist is empty</h4>
                    <p>Start adding items to your wishlist to see them here</p>
                  </div>
                ) : (
                  <div className="wishlist-grid">
                    {wishlist.map((item) => (
                      <div key={item.id} className="wishlist-item">
                        <div className="item-image">
                          <img src={item.image} alt={item.name} />
                          <button 
                            className="remove-wishlist"
                            onClick={() => handleRemoveFromWishlist(item.id)}
                            title="Remove from wishlist"
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M18 6L6 18M6 6l12 12"/>
                            </svg>
                          </button>
                        </div>
                        <div className="item-details">
                          <h4>{item.name}</h4>
                          <p className="item-price">${item.price}</p>
                          <button 
                            className="btn btn-primary"
                            onClick={() => handleAddToCart(item)}
                          >
                            Add to Cart
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'preferences' && (
              <div className="preferences-tab">
                <h3>Shopping Preferences</h3>
                <div className="preferences-form">
                  <div className="form-section">
                    <h4>Size Preferences</h4>
                    <div className="preference-group">
                      <label>Preferred Size:</label>
                      <select defaultValue={user?.preferences?.size || 'M'}>
                        <option value="XS">XS</option>
                        <option value="S">S</option>
                        <option value="M">M</option>
                        <option value="L">L</option>
                        <option value="XL">XL</option>
                        <option value="XXL">XXL</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-section">
                    <h4>Style Preferences</h4>
                    <div className="preference-group">
                      <label>Preferred Style:</label>
                      <select defaultValue={user?.preferences?.style || 'casual'}>
                        <option value="casual">Casual</option>
                        <option value="formal">Formal</option>
                        <option value="sporty">Sporty</option>
                        <option value="vintage">Vintage</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-section">
                    <h4>Color Preferences</h4>
                    <div className="color-preferences">
                      {['Blue', 'Black', 'White', 'Gray', 'Red', 'Green'].map((color) => (
                        <label key={color} className="color-option">
                          <input 
                            type="checkbox" 
                            defaultChecked={user?.preferences?.colors?.includes(color.toLowerCase())}
                          />
                          <span className="color-name">{color}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="form-section">
                    <h4>Notifications</h4>
                    <div className="notification-preferences">
                      <label className="checkbox-label">
                        <input type="checkbox" defaultChecked />
                        <span className="checkmark"></span>
                        New arrivals
                      </label>
                      <label className="checkbox-label">
                        <input type="checkbox" defaultChecked />
                        <span className="checkmark"></span>
                        Sale notifications
                      </label>
                      <label className="checkbox-label">
                        <input type="checkbox" defaultChecked />
                        <span className="checkmark"></span>
                        Order updates
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="settings-tab">
                <h3>Account Settings</h3>
                
                <div className="settings-section">
                  <h4>Personal Information</h4>
                  {isEditing ? (
                    <div className="edit-form">
                      <div className="form-row">
                        <div className="form-group">
                          <label>First Name</label>
                          <input
                            type="text"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleInputChange}
                          />
                        </div>
                        <div className="form-group">
                          <label>Last Name</label>
                          <input
                            type="text"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="form-group">
                        <label>Email</label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                        />
                      </div>
                      <div className="form-group">
                        <label>Phone</label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                        />
                      </div>
                      <div className="form-actions">
                        <button className="btn btn-primary" onClick={handleSaveProfile}>
                          Save Changes
                        </button>
                        <button className="btn btn-secondary" onClick={handleCancelEdit}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="info-display">
                      <div className="info-row">
                        <span className="info-label">Name:</span>
                        <span className="info-value">
                          {user?.firstName && user?.lastName 
                            ? `${user.firstName} ${user.lastName}`
                            : user?.name || 'Not provided'
                          }
                        </span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">Email:</span>
                        <span className="info-value">{user?.email}</span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">Phone:</span>
                        <span className="info-value">
                          {user?.phone || user?.phoneNumber || 'Not provided'}
                        </span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">Address:</span>
                        <span className="info-value">
                          {user?.address?.street || user?.address || 'Not provided'}
                        </span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">Role:</span>
                        <span className="info-value">{user?.role || 'Customer'}</span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">Account Status:</span>
                        <span className="info-value">
                          {user?.isVerified ? '✓ Verified' : 'Unverified'}
                        </span>
                      </div>
                      <button className="btn btn-primary" onClick={() => setIsEditing(true)}>
                        Edit Information
                      </button>
                    </div>
                  )}
                </div>

                <div className="settings-section">
                  <h4>Security</h4>
                  <button className="btn btn-secondary">Change Password</button>
                  <button className="btn btn-secondary">Two-Factor Authentication</button>
                </div>

                <div className="settings-section">
                  <h4>Account Actions</h4>
                  <button className="btn btn-secondary">Download My Data</button>
                  <button className="btn btn-danger" onClick={handleLogout}>
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile; 