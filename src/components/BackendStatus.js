import React, { useState, useEffect } from 'react';
import './BackendStatus.css';

const BackendStatus = () => {
  const [status, setStatus] = useState('checking');
  const [details, setDetails] = useState({});
  const [isVisible, setIsVisible] = useState(false);

  const checkBackendStatus = async () => {
    try {
      setStatus('checking');
      
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const serverUrl = baseUrl.replace('/api', '');
      
      console.log('=== 🔍 BACKEND STATUS CHECK ===');
      console.log('🌐 Server URL:', serverUrl);
      console.log('🔧 Environment API URL:', process.env.REACT_APP_API_URL);
      
      // Check health endpoint
      const healthResponse = await fetch(`${serverUrl}/health`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });
      
      console.log('🏥 Health check status:', healthResponse.status);
      console.log('🏥 Health check ok:', healthResponse.ok);
      
      if (healthResponse.ok) {
        const healthData = await healthResponse.json();
        console.log('🏥 Health data:', healthData);
        
        // Check auth endpoints
        const authEndpoints = [
          '/api/auth/register',
          '/api/auth/login',
          '/api/auth/me'
        ];
        
        const endpointStatus = {};
        
        for (const endpoint of authEndpoints) {
          try {
            const response = await fetch(`${serverUrl}${endpoint}`, {
              method: 'GET',
              headers: { 'Content-Type': 'application/json' }
            });
            endpointStatus[endpoint] = {
              status: response.status,
              ok: response.ok,
              exists: response.status !== 404
            };
          } catch (error) {
            endpointStatus[endpoint] = {
              status: 'error',
              ok: false,
              exists: false,
              error: error.message
            };
          }
        }
        
        setDetails({
          serverUrl,
          health: {
            status: healthResponse.status,
            data: healthData
          },
          endpoints: endpointStatus,
          timestamp: new Date().toISOString()
        });
        
        setStatus('online');
        console.log('✅ Backend is online');
      } else {
        setDetails({
          serverUrl,
          health: {
            status: healthResponse.status,
            error: 'Health check failed'
          },
          timestamp: new Date().toISOString()
        });
        setStatus('error');
        console.log('❌ Backend health check failed');
      }
    } catch (error) {
      console.error('❌ Backend status check error:', error);
      setDetails({
        serverUrl: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
        error: error.message,
        timestamp: new Date().toISOString()
      });
      setStatus('offline');
    }
  };

  useEffect(() => {
    checkBackendStatus();
  }, []);

  const getStatusColor = () => {
    switch (status) {
      case 'online': return '#10B981';
      case 'offline': return '#EF4444';
      case 'error': return '#F59E0B';
      case 'checking': return '#6B7280';
      default: return '#6B7280';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'online': return '🟢 Online';
      case 'offline': return '🔴 Offline';
      case 'error': return '🟡 Error';
      case 'checking': return '🔄 Checking...';
      default: return '❓ Unknown';
    }
  };

  if (!isVisible) {
    return (
      <button 
        className="backend-status-toggle"
        onClick={() => setIsVisible(true)}
        title="Check Backend Status"
      >
        🔍
      </button>
    );
  }

  return (
    <div className="backend-status-panel">
      <div className="backend-status-header">
        <h3>🔍 Backend Status</h3>
        <div className="backend-status-controls">
          <button onClick={checkBackendStatus}>🔄 Refresh</button>
          <button onClick={() => setIsVisible(false)}>❌ Close</button>
        </div>
      </div>

      <div className="backend-status-content">
        <div className="status-indicator">
          <div 
            className="status-dot" 
            style={{ backgroundColor: getStatusColor() }}
          ></div>
          <span className="status-text">{getStatusText()}</span>
        </div>

        <div className="status-details">
          <h4>Server Information</h4>
          <p><strong>Server URL:</strong> {details.serverUrl}</p>
          <p><strong>Environment API URL:</strong> {process.env.REACT_APP_API_URL || 'Not set'}</p>
          <p><strong>Last Check:</strong> {details.timestamp}</p>

          {details.health && (
            <div className="health-section">
              <h4>Health Check</h4>
              <p><strong>Status:</strong> {details.health.status}</p>
              {details.health.data && (
                <pre>{JSON.stringify(details.health.data, null, 2)}</pre>
              )}
              {details.health.error && (
                <p className="error-text">{details.health.error}</p>
              )}
            </div>
          )}

          {details.endpoints && (
            <div className="endpoints-section">
              <h4>Auth Endpoints</h4>
              {Object.entries(details.endpoints).map(([endpoint, info]) => (
                <div key={endpoint} className="endpoint-item">
                  <span className="endpoint-path">{endpoint}</span>
                  <span className={`endpoint-status ${info.exists ? 'exists' : 'missing'}`}>
                    {info.exists ? '✅' : '❌'} {info.status}
                  </span>
                </div>
              ))}
            </div>
          )}

          {details.error && (
            <div className="error-section">
              <h4>Error Details</h4>
              <p className="error-text">{details.error}</p>
            </div>
          )}
        </div>

        <div className="troubleshooting">
          <h4>🔧 Troubleshooting</h4>
          <ul>
            <li>Ensure the backend server is running on port 5000</li>
            <li>Check if the server has the required endpoints implemented</li>
            <li>Verify CORS configuration on the backend</li>
            <li>Check the backend server logs for errors</li>
            <li>Ensure the .env file has the correct REACT_APP_API_URL</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default BackendStatus; 