import React, { useState, useContext } from 'react';
import { FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, FaEdit, FaSave, FaTimes, FaSignOutAlt, FaHeart, FaShoppingBag, FaCog } from 'react-icons/fa';
import { useUser } from '../context/UserContext';
import './Profile.css';

const Profile = ({ onClose }) => {
  const { user, logout } = useUser();
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
    postalCode: user?.postalCode || '',
    preferences: user?.preferences || {
      notifications: {
        email: true,
        sms: false,
        push: true
      },
      privacy: {
        profileVisibility: 'public',
        showEmail: false
      },
      fashion: {
        preferredCategories: ['shirts', 'dresses'],
        preferredColors: ['blue', 'black'],
        sizePreference: 'M'
      }
    }
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePreferenceChange = (section, key, value) => {
    setFormData(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        [section]: {
          ...prev.preferences[section],
          [key]: value
        }
      }
    }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    setError('');
    setSuccess('');
    
    // Debug environment variables
    console.log('All environment variables:', {
      REACT_APP_API_URL: process.env.REACT_APP_API_URL,
      NODE_ENV: process.env.NODE_ENV,
      PUBLIC_URL: process.env.PUBLIC_URL
    });

              try {
      const token = localStorage.getItem('token');
      // Force HTTP for localhost to avoid SSL issues
      let baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      if (baseUrl.includes('localhost') && baseUrl.startsWith('https://')) {
        baseUrl = baseUrl.replace('https://', 'http://');
      }
      const apiUrl = `${baseUrl}/auth/profile`;
      console.log('Environment REACT_APP_API_URL:', process.env.REACT_APP_API_URL);
      console.log('Base URL after fix:', baseUrl);
      console.log('Final API URL being used:', apiUrl);
      
      const response = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          phone: formData.phone,
          preferences: formData.preferences
        })
      });
        console.log('Profile update request:', {
          firstName: formData.firstName,
          lastName: formData.lastName,
          phone: formData.phone,
          preferences: formData.preferences
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error('Profile update error response:', errorText);
          throw new Error(`HTTP ${response.status}: ${errorText}`);
        }

        const data = await response.json();
        console.log('Profile update response:', data);

              if (data.success) {
          setSuccess('Profile updated successfully!');
          
          // Handle both possible response structures
          const responseData = data.data || data;
          
          // Update local storage with new user data
          const updatedUser = {
            ...user,
            firstName: responseData.firstName,
            lastName: responseData.lastName,
            phone: responseData.phone,
            preferences: responseData.preferences
          };
          localStorage.setItem('user', JSON.stringify(updatedUser));
          
          // Update form data with the response data
          setFormData(prev => ({
            ...prev,
            firstName: responseData.firstName,
            lastName: responseData.lastName,
            phone: responseData.phone,
            preferences: responseData.preferences
          }));

        setIsEditing(false);
        
        // Clear success message after 3 seconds
        setTimeout(() => {
          setSuccess('');
        }, 3000);
      } else {
          setError(data.message || 'Failed to update profile. Please try again.');
      }
    } catch (error) {
        console.error('Profile update error:', error);
        setError(error.message || 'Network error. Please check your connection and try again.');
    } finally {
        setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: user?.phone || '',
      address: user?.address || '',
      city: user?.city || '',
      postalCode: user?.postalCode || '',
      preferences: user?.preferences || {
        notifications: {
          email: true,
          sms: false,
          push: true
        },
        privacy: {
          profileVisibility: 'public',
          showEmail: false
        },
        fashion: {
          preferredCategories: ['shirts', 'dresses'],
          preferredColors: ['blue', 'black'],
          sizePreference: 'M'
        }
      }
    });
    setIsEditing(false);
    setError('');
    setSuccess('');
  };

  const handleLogout = () => {
    logout();
    onClose();
  };

  if (!user) {
    return null;
  }

    return (
    <div className="profile-overlay">
      <div className="profile-modal">
        <div className="profile-header">
          <h2>My Profile</h2>
          <button className="close-btn" onClick={onClose}>
            <FaTimes />
          </button>
          </div>

          <div className="profile-tabs">
            <button 
            className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <FaUser />
            Profile
            </button>
            <button 
              className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
            <FaShoppingBag />
              Orders
            </button>
            <button 
              className={`tab-btn ${activeTab === 'wishlist' ? 'active' : ''}`}
              onClick={() => setActiveTab('wishlist')}
            >
            <FaHeart />
              Wishlist
            </button>
            <button 
              className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
            <FaCog />
              Settings
            </button>
          </div>

        <div className="profile-content">
          {error && (
            <div className="error-message">
              {error}
              </div>
            )}

          {success && (
            <div className="success-message">
              {success}
              </div>
            )}

          {activeTab === 'profile' && (
            <div className="profile-section">
              <div className="profile-avatar">
                {user.avatar ? (
                  <img src={user.avatar} alt="Profile" />
                ) : (
                  <div className="avatar-placeholder">
                    {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                  </div>
                )}
                <div className="profile-info">
                  <h3>{user.firstName} {user.lastName}</h3>
                  <p className="user-email">{user.email}</p>
                  <p className="user-role">{user.role}</p>
                </div>
              </div>
                
              <div className="profile-form">
                      <div className="form-row">
                        <div className="form-group">
                          <label>First Name</label>
                          <input
                            type="text"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleInputChange}
                      disabled={!isEditing}
                          />
                        </div>
                        <div className="form-group">
                          <label>Last Name</label>
                          <input
                            type="text"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleInputChange}
                      disabled={!isEditing}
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
                    disabled={true}
                    className="disabled-input"
                        />
                  <small className="field-note">Email cannot be changed</small>
                      </div>

                      <div className="form-group">
                        <label>Phone</label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                    disabled={!isEditing}
                    placeholder="+880 1XXXXXXXXX"
                  />
                </div>

                <div className="form-group">
                  <label>Address</label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    placeholder="Enter your full address"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>City</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="form-group">
                    <label>Postal Code</label>
                    <input
                      type="text"
                      name="postalCode"
                      value={formData.postalCode}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                        />
                      </div>
                </div>

                {/* Preferences Section */}
                {isEditing && (
                  <div className="preferences-section">
                    <h4>Preferences</h4>
                    
                    <div className="preference-group">
                      <label>Size Preference</label>
                      <select
                        value={formData.preferences?.fashion?.sizePreference || 'M'}
                        onChange={(e) => handlePreferenceChange('fashion', 'sizePreference', e.target.value)}
                        disabled={!isEditing}
                      >
                        <option value="XS">XS</option>
                        <option value="S">S</option>
                        <option value="M">M</option>
                        <option value="L">L</option>
                        <option value="XL">XL</option>
                        <option value="XXL">XXL</option>
                      </select>
                    </div>

                    <div className="preference-group">
                      <label>Profile Visibility</label>
                      <select
                        value={formData.preferences?.privacy?.profileVisibility || 'public'}
                        onChange={(e) => handlePreferenceChange('privacy', 'profileVisibility', e.target.value)}
                        disabled={!isEditing}
                      >
                        <option value="public">Public</option>
                        <option value="private">Private</option>
                        <option value="friends">Friends Only</option>
                      </select>
                    </div>

                    <div className="preference-group">
                      <label>Notifications</label>
                      <div className="checkbox-group">
                        <label className="checkbox-label">
                          <input
                            type="checkbox"
                            checked={formData.preferences?.notifications?.email || false}
                            onChange={(e) => handlePreferenceChange('notifications', 'email', e.target.checked)}
                            disabled={!isEditing}
                          />
                          <span className="checkmark"></span>
                          Email Notifications
                        </label>
                        <label className="checkbox-label">
                          <input
                            type="checkbox"
                            checked={formData.preferences?.notifications?.sms || false}
                            onChange={(e) => handlePreferenceChange('notifications', 'sms', e.target.checked)}
                            disabled={!isEditing}
                          />
                          <span className="checkmark"></span>
                          SMS Notifications
                        </label>
                        <label className="checkbox-label">
                          <input
                            type="checkbox"
                            checked={formData.preferences?.notifications?.push || false}
                            onChange={(e) => handlePreferenceChange('notifications', 'push', e.target.checked)}
                            disabled={!isEditing}
                          />
                          <span className="checkmark"></span>
                          Push Notifications
                        </label>
                      </div>
                    </div>
                  </div>
                )}

                <div className="profile-actions">
                  {!isEditing ? (
                    <button 
                      className="edit-btn"
                      onClick={() => setIsEditing(true)}
                    >
                      <FaEdit />
                      Edit Profile
                    </button>
                  ) : (
                    <div className="edit-actions">
                      <button 
                        className={`save-btn ${isLoading ? 'loading' : ''}`}
                        onClick={handleSave}
                        disabled={isLoading}
                      >
                        {isLoading ? 'Saving...' : (
                          <>
                            <FaSave />
                            Save Changes
                          </>
                        )}
                      </button>
                      <button 
                        className="cancel-btn"
                        onClick={handleCancel}
                        disabled={isLoading}
                      >
                        <FaTimes />
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="profile-section">
              <h3>Order History</h3>
              <div className="orders-list">
                <div className="order-item">
                  <div className="order-header">
                    <span className="order-id">#ORD-2024-001</span>
                    <span className="order-status delivered">Delivered</span>
                  </div>
                  <div className="order-details">
                    <p>Traditional Red Silk Saree</p>
                    <p className="order-date">Ordered on: Jan 15, 2024</p>
                    <p className="order-total">Total: ৳2,500</p>
                  </div>
                </div>
                <div className="order-item">
                  <div className="order-header">
                    <span className="order-id">#ORD-2024-002</span>
                    <span className="order-status processing">Processing</span>
                  </div>
                  <div className="order-details">
                    <p>Blue Denim Jacket</p>
                    <p className="order-date">Ordered on: Jan 18, 2024</p>
                    <p className="order-total">Total: ৳1,800</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div className="profile-section">
              <h3>My Wishlist</h3>
              <div className="wishlist-empty">
                <FaHeart />
                <p>Your wishlist is empty</p>
                <p>Start adding items you love!</p>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="profile-section">
              <h3>Account Settings</h3>
              <div className="settings-list">
                <div className="setting-item">
                  <h4>Change Password</h4>
                  <p>Update your account password</p>
                  <button className="setting-btn">Change Password</button>
                </div>
                <div className="setting-item">
                  <h4>Notification Preferences</h4>
                  <p>Manage your email and push notifications</p>
                  <button className="setting-btn">Manage Notifications</button>
                </div>
                <div className="setting-item">
                  <h4>Privacy Settings</h4>
                  <p>Control your privacy and data sharing</p>
                  <button className="setting-btn">Privacy Settings</button>
                </div>
                </div>
              </div>
            )}
          </div>

        <div className="profile-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <FaSignOutAlt />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile; 