import React, { useState, useContext, useEffect } from 'react';
import {
  FaSearch,
  FaShoppingCart,
  FaUser,
  FaUserCircle,
  FaComments,
  FaBars,
  FaTimes,
  FaTruck,
  FaHeart,
  FaSignInAlt,
  FaSignOutAlt,
  FaCog
} from 'react-icons/fa';
import { CartContext } from '../context/CartContext';
import { useUser } from '../context/UserContext';
import Login from './Login';
import Cart from './Cart';
import AIChatbot from './AIChatbot';
import OrderTracking from './OrderTracking';
import Profile from './Profile';
import AdminPanel from './AdminPanel';
import './Header.css';

const Header = ({ onSearch }) => {
  const { cartItems } = useContext(CartContext);
  const { user, logout, isAuthenticated } = useUser();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showChatbot, setShowChatbot] = useState(false);
  const [showOrderTracking, setShowOrderTracking] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');

  const cartItemCount = cartItems.length;

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (onSearch) {
      onSearch(query);
    }
    setShowSearchResults(false);
  };

  const handleSearchInputChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    
    if (query.trim()) {
      // Mock search results - in real app, this would be an API call
      const mockResults = [
        { id: 1, name: 'Red Saree', category: 'Traditional' },
        { id: 2, name: 'Blue Jeans', category: 'Casual' },
        { id: 3, name: 'White Shirt', category: 'Formal' },
        { id: 4, name: 'Black Dress', category: 'Party' },
        { id: 5, name: 'Green Kurta', category: 'Ethnic' }
      ].filter(item => 
        item.name.toLowerCase().includes(query.toLowerCase()) ||
        item.category.toLowerCase().includes(query.toLowerCase())
      );
      setSearchResults(mockResults);
      setShowSearchResults(true);
    } else {
      setShowSearchResults(false);
    }
  };

  const handleSearchResultClick = (result) => {
    handleSearch(result.name);
    setShowSearchResults(false);
  };

  const handleLogout = () => {
    logout();
    setShowLogin(false);
  };

  const handleCategoryClick = (category) => {
    setActiveCategory(category);
    // You can add API call here to filter products by category
    if (onSearch) {
      onSearch(''); // Clear search when changing category
    }
  };

  // Listen for admin panel open event
  useEffect(() => {
    const handleOpenAdminPanel = () => {
      setShowAdminPanel(true);
    };

    window.addEventListener('openAdminPanel', handleOpenAdminPanel);
    
    return () => {
      window.removeEventListener('openAdminPanel', handleOpenAdminPanel);
    };
  }, []);

  return (
    <header className="header">
      <div className="header-content">
        {/* Logo Section */}
        <div className="logo">
          <div className="logo-icon">
            <span className="logo-letter">G</span>
          </div>
          <div className="logo-text">
            <h1>GenAI Fashion</h1>
            <span>Bangladesh's Smart Fashion</span>
          </div>
        </div>

        {/* Search Bar */}
        <div className="header-search">
          <div className="search-container">
            <div className="search-icon">
              <FaSearch />
            </div>
            <input
              type="text"
              placeholder="Search for sarees, panjabis, dresses..."
              value={searchQuery}
              onChange={handleSearchInputChange}
              onFocus={() => searchQuery.trim() && setShowSearchResults(true)}
            />
            {searchQuery && (
              <button 
                className="clear-search"
                onClick={() => {
                  setSearchQuery('');
                  setShowSearchResults(false);
                }}
              >
                <FaTimes />
              </button>
            )}
          </div>
          
          {/* Search Results Dropdown */}
          {showSearchResults && searchResults.length > 0 && (
            <div className="search-results-dropdown">
              {searchResults.map((result) => (
                <div
                  key={result.id}
                  className="search-result-item"
                  onClick={() => handleSearchResultClick(result)}
                >
                  <div className="result-icon">
                    <FaSearch />
                  </div>
                  <div className="result-content">
                    <div className="result-name">{result.name}</div>
                    <div className="result-category">{result.category}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Navigation Links */}
        <div className="header-navigation">
          <button 
            className={`nav-link ${activeCategory === 'all' ? 'active' : ''}`}
            onClick={() => handleCategoryClick('all')}
          >
            All Products
          </button>
          <button 
            className={`nav-link ${activeCategory === 'mens' ? 'active' : ''}`}
            onClick={() => handleCategoryClick('mens')}
          >
            Men's
          </button>
          <button 
            className={`nav-link ${activeCategory === 'womens' ? 'active' : ''}`}
            onClick={() => handleCategoryClick('womens')}
          >
            Women's
          </button>
          <button 
            className={`nav-link ${activeCategory === 'kids' ? 'active' : ''}`}
            onClick={() => handleCategoryClick('kids')}
          >
            Kids
          </button>
        </div>

        {/* Header Actions */}
        <div className="header-right">
          <div className="header-actions">
            {/* AI Chat Button */}
            <button 
              className="icon-btn ai-btn"
              onClick={() => setShowChatbot(true)}
              title="AI Assistant"
            >
              <span>AI</span>
            </button>

            {/* Cart */}
            <button 
              className="icon-btn cart-btn"
              onClick={() => setShowCart(true)}
              title="Shopping Cart"
            >
              <FaShoppingCart />
              {cartItemCount > 0 && (
                <span className="cart-badge">{cartItemCount}</span>
              )}
            </button>

            {/* User Menu */}
            <div className="user-menu">
              {isAuthenticated() ? (
                <div className="user-dropdown">
                  <button className="icon-btn user-btn" title="Profile">
                    {user.avatar ? (
                      <img src={user.avatar} alt="Profile" className="user-avatar" />
                    ) : (
                      <FaUserCircle />
                    )}
                  </button>
                  <div className="user-dropdown-menu">
                    <div className="user-info">
                      <span className="user-name">{user.firstName} {user.lastName}</span>
                      <span className="user-email">{user.email}</span>
                    </div>
                    <div className="dropdown-divider"></div>
                                               <button className="dropdown-item" onClick={() => setShowProfile(true)}>
                             <FaUser />
                             <span>My Profile</span>
                           </button>
                           {user.role === 'admin' && (
                             <button className="dropdown-item" onClick={() => setShowAdminPanel(true)}>
                               <FaCog />
                               <span>Admin Panel</span>
                             </button>
                           )}
                    <button className="dropdown-item">
                      <FaHeart />
                      <span>My Wishlist</span>
                    </button>
                    <button className="dropdown-item">
                      <FaTruck />
                      <span>My Orders</span>
                    </button>
                    <div className="dropdown-divider"></div>
                    <button className="dropdown-item logout-btn" onClick={handleLogout}>
                      <FaSignOutAlt />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              ) : (
                <button 
                  className="icon-btn login-btn"
                  onClick={() => setShowLogin(true)}
                  title="Login"
                >
                  <FaUser />
                </button>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button 
              className="mobile-menu-btn"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="mobile-menu">
          <div className="mobile-menu-item">
            <FaComments />
            <span>AI Chat</span>
          </div>
          <div className="mobile-menu-item">
            <FaTruck />
            <span>Track Order</span>
          </div>
          <div className="mobile-menu-item">
            <FaHeart />
            <span>Wishlist</span>
          </div>
          {user ? (
            <div className="mobile-menu-item">
              <FaUserCircle />
              <span>Profile</span>
            </div>
          ) : (
            <div className="mobile-menu-item" onClick={() => setShowLogin(true)}>
              <FaSignInAlt />
              <span>Login</span>
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      {showLogin && (
        <Login onClose={() => setShowLogin(false)} />
      )}

      {showCart && (
        <Cart onClose={() => setShowCart(false)} />
      )}

      {showChatbot && (
        <AIChatbot onClose={() => setShowChatbot(false)} />
      )}

                   {showOrderTracking && (
               <OrderTracking
                 onClose={() => setShowOrderTracking(false)}
                 orderNumber="ORD-2024-001"
                 orderDetails={{
                   id: "ORD-2024-001",
                   status: "In Transit",
                   estimatedDelivery: "2024-01-20",
                   items: [
                     { name: "Traditional Red Saree", quantity: 1, price: 2500 }
                   ]
                 }}
               />
             )}

             {showProfile && (
               <Profile onClose={() => setShowProfile(false)} />
             )}

             {showAdminPanel && (
               <AdminPanel onClose={() => setShowAdminPanel(false)} />
             )}
    </header>
  );
};

export default Header; 