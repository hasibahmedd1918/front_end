import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useUser } from '../context/UserContext';
import Login from './Login';
import Profile from './Profile';
import Orders from './Orders';
import Wishlist from './Wishlist';
import AIChatbot from './AIChatbot';
import './Header.css';

const Header = ({ onCartClick }) => {
  const { getTotalItems } = useCart();
  const { user, isAuthenticated, logout, checkAuthStatus } = useUser();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  const handleChatClick = () => {
    setIsChatbotOpen(true);
  };

  const closeChatbot = () => {
    setIsChatbotOpen(false);
  };

  const handleLoginClick = () => {
    setIsLoginOpen(true);
  };

  const closeLogin = () => {
    setIsLoginOpen(false);
  };

  const handleProfileClick = () => {
    setIsProfileOpen(true);
    setShowUserMenu(false);
  };

  const closeProfile = () => {
    setIsProfileOpen(false);
  };

  const handleOrdersClick = () => {
    setIsOrdersOpen(true);
    setShowUserMenu(false);
  };

  const closeOrders = () => {
    setIsOrdersOpen(false);
  };

  const handleWishlistClick = () => {
    setIsWishlistOpen(true);
    setShowUserMenu(false);
  };

  const closeWishlist = () => {
    setIsWishlistOpen(false);
  };

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
  };

  const toggleUserMenu = () => {
    setShowUserMenu(!showUserMenu);
  };

  return (
    <>
      <header className="header">
        <div className="container">
          <div className="header-content">
            {/* Logo */}
            <div className="logo">
              <h1>AI Fashion</h1>
            </div>
            
            {/* Main Navigation */}
            <nav className="nav">
              <ul className="nav-list">
                <li><a href="#home">Home</a></li>
                <li className="dropdown">
                  <a href="#women">Women</a>
                  <div className="dropdown-menu">
                    <a href="#dresses">Dresses</a>
                    <a href="#tops">Tops</a>
                    <a href="#bottoms">Bottoms</a>
                    <a href="#outerwear">Outerwear</a>
                  </div>
                </li>
                <li className="dropdown">
                  <a href="#men">Men</a>
                  <div className="dropdown-menu">
                    <a href="#shirts">Shirts</a>
                    <a href="#pants">Pants</a>
                    <a href="#jackets">Jackets</a>
                    <a href="#accessories">Accessories</a>
                  </div>
                </li>
                <li><a href="#sale">Sale</a></li>
                <li><a href="#new">New Arrivals</a></li>
              </ul>
            </nav>
            
            {/* Header Actions */}
            <div className="header-actions">
              {/* Search */}
              <button 
                className="icon-btn" 
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                title="Search"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                </svg>
              </button>

              {/* Chat with AI */}
              <button 
                className="icon-btn" 
                onClick={handleChatClick}
                title="Chat with AI"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
              </button>

              {/* User Account */}
              {isAuthenticated ? (
                <div className="user-menu-container">
                  <button 
                    className="icon-btn user-btn" 
                    title="Account"
                    onClick={toggleUserMenu}
                  >
                    <div className="user-avatar">
                      {user?.avatar ? (
                        <img src={user.avatar} alt="User" />
                      ) : (
                        <span>{user?.firstName?.charAt(0) || user?.email?.charAt(0)}</span>
                      )}
                    </div>
                  </button>
                  
                  {showUserMenu && (
                    <div className="user-menu">
                      <div className="user-info">
                        <div className="user-name">
                          {user?.firstName} {user?.lastName}
                        </div>
                        <div className="user-email">{user?.email}</div>
                      </div>
                      <div className="user-menu-items">
                        <button onClick={handleProfileClick} className="menu-item">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                            <circle cx="12" cy="7" r="4"/>
                          </svg>
                          Profile
                        </button>
                        <button onClick={handleOrdersClick} className="menu-item">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M9 12l2 2 4-4"/>
                            <path d="M21 12c-1 0-2.4-.4-3.5-1.5S16 8 16 7s.4-2.4 1.5-3.5S20 2 21 2s2.4.4 3.5 1.5S26 6 26 7s-.4 2.4-1.5 3.5S22 12 21 12z"/>
                          </svg>
                          Orders
                        </button>
                        <button onClick={handleWishlistClick} className="menu-item">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                          </svg>
                          Wishlist
                        </button>
                        <button onClick={handleLogout} className="menu-item logout-btn">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                            <polyline points="16,17 21,12 16,7"/>
                            <line x1="21" y1="12" x2="9" y2="12"/>
                          </svg>
                          Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <button 
                  className="icon-btn" 
                  title="Account"
                  onClick={handleLoginClick}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                </button>
              )}

              {/* Wishlist */}
              <button className="icon-btn" title="Wishlist">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
              </button>
              
              {/* Cart */}
              <button 
                className="icon-btn cart-btn" 
                onClick={onCartClick}
                title="Shopping Cart"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m6-5v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6m8 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v4.01"/>
                </svg>
                {getTotalItems() > 0 && (
                  <span className="cart-badge">{getTotalItems()}</span>
                )}
              </button>
            </div>
          </div>

          {/* Search Bar */}
          {isSearchOpen && (
            <div className="search-bar">
              <div className="search-input-wrapper">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                </svg>
                <input 
                  type="text" 
                  placeholder="Search for products..." 
                  className="search-input"
                  autoFocus
                />
                <button 
                  className="close-search"
                  onClick={() => setIsSearchOpen(false)}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 6L6 18M6 6l12 12"/>
                  </svg>
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Login Modal */}
      {isLoginOpen && (
        <Login onClose={closeLogin} />
      )}

      {/* Profile Modal */}
      {isProfileOpen && (
        <Profile isOpen={isProfileOpen} onClose={closeProfile} />
      )}

      {/* Orders Modal */}
      {isOrdersOpen && (
        <Orders isOpen={isOrdersOpen} onClose={closeOrders} />
      )}

      {/* Wishlist Modal */}
      {isWishlistOpen && (
        <Wishlist isOpen={isWishlistOpen} onClose={closeWishlist} />
      )}

      {/* AI Chatbot Modal */}
      {isChatbotOpen && (
        <AIChatbot isOpen={isChatbotOpen} onClose={closeChatbot} />
      )}
    </>
  );
};

export default Header; 