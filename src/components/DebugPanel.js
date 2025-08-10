import React, { useState, useEffect, useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { useUser } from '../context/UserContext';
import './DebugPanel.css';

const DebugPanel = () => {
  const { cartItems, getTotalItems, getTotalPrice } = useContext(CartContext);
  const { user, isAuthenticated } = useUser();
  const [isVisible, setIsVisible] = useState(false);
  const [debugLogs, setDebugLogs] = useState([]);
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Capture console logs
  useEffect(() => {
    const originalLog = console.log;
    const originalError = console.error;
    const originalWarn = console.warn;

    const addToDebugLogs = (type, ...args) => {
      const timestamp = new Date().toISOString();
      const message = args.map(arg => 
        typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
      ).join(' ');
      
      setDebugLogs(prev => [...prev.slice(-50), { timestamp, type, message }]);
    };

    console.log = (...args) => {
      originalLog(...args);
      addToDebugLogs('log', ...args);
    };

    console.error = (...args) => {
      originalError(...args);
      addToDebugLogs('error', ...args);
    };

    console.warn = (...args) => {
      originalWarn(...args);
      addToDebugLogs('warn', ...args);
    };

    return () => {
      console.log = originalLog;
      console.error = originalError;
      console.warn = originalWarn;
    };
  }, []);

  // Auto-refresh debug info
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      // Force re-render to update debug info
      setDebugLogs(prev => [...prev]);
    }, 2000);

    return () => clearInterval(interval);
  }, [autoRefresh]);

  const getLocalStorageInfo = () => {
    try {
      const cart = localStorage.getItem('cart');
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');
      
      return {
        cart: cart ? JSON.parse(cart) : null,
        token: token ? `${token.substring(0, 20)}...` : null,
        user: userData ? JSON.parse(userData) : null,
        cartSize: cart ? JSON.parse(cart).length : 0
      };
    } catch (error) {
      return { error: error.message };
    }
  };

  const clearDebugLogs = () => {
    setDebugLogs([]);
  };

  const exportDebugInfo = () => {
    const debugInfo = {
      timestamp: new Date().toISOString(),
      user: user,
      cart: {
        items: cartItems,
        totalItems: getTotalItems(),
        totalPrice: getTotalPrice()
      },
      localStorage: getLocalStorageInfo(),
      logs: debugLogs
    };

    const blob = new Blob([JSON.stringify(debugInfo, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `debug-info-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isVisible) {
    return (
      <button 
        className="debug-toggle-btn"
        onClick={() => setIsVisible(true)}
        title="Open Debug Panel"
      >
        🐛
      </button>
    );
  }

  return (
    <div className="debug-panel">
      <div className="debug-header">
        <h3>🐛 Debug Panel</h3>
        <div className="debug-controls">
          <button onClick={() => setAutoRefresh(!autoRefresh)}>
            {autoRefresh ? '⏸️' : '▶️'} Auto-refresh
          </button>
          <button onClick={clearDebugLogs}>🗑️ Clear Logs</button>
          <button onClick={exportDebugInfo}>📥 Export</button>
          <button onClick={() => setIsVisible(false)}>❌ Close</button>
        </div>
      </div>

      <div className="debug-content">
        <div className="debug-section">
          <h4>👤 User Info</h4>
          <div className="debug-info">
            <p><strong>Authenticated:</strong> {isAuthenticated() ? '✅ Yes' : '❌ No'}</p>
            <p><strong>User ID:</strong> {user?.id || 'None'}</p>
            <p><strong>User Role:</strong> {user?.role || 'None'}</p>
            <p><strong>User Email:</strong> {user?.email || 'None'}</p>
          </div>
        </div>

        <div className="debug-section">
          <h4>🛒 Cart Info</h4>
          <div className="debug-info">
            <p><strong>Items Count:</strong> {cartItems.length}</p>
            <p><strong>Total Items:</strong> {getTotalItems()}</p>
            <p><strong>Total Price:</strong> ৳{getTotalPrice()}</p>
            <p><strong>Cart Items:</strong></p>
            <pre>{JSON.stringify(cartItems, null, 2)}</pre>
          </div>
        </div>

        <div className="debug-section">
          <h4>💾 LocalStorage Info</h4>
          <div className="debug-info">
            <pre>{JSON.stringify(getLocalStorageInfo(), null, 2)}</pre>
          </div>
        </div>

        <div className="debug-section">
          <h4>📝 Debug Logs</h4>
          <div className="debug-logs">
            {debugLogs.map((log, index) => (
              <div key={index} className={`debug-log debug-log-${log.type}`}>
                <span className="debug-timestamp">{log.timestamp.split('T')[1].split('.')[0]}</span>
                <span className="debug-type">{log.type.toUpperCase()}</span>
                <span className="debug-message">{log.message}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DebugPanel; 