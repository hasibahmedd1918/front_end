import React, { useState } from 'react';
import apiService from '../services/api';

const ApiTest = () => {
  const [testResults, setTestResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const runTest = async (testName, testFunction) => {
    setIsLoading(true);
    try {
      const result = await testFunction();
      setTestResults(prev => [...prev, { name: testName, success: true, result }]);
    } catch (error) {
      setTestResults(prev => [...prev, { name: testName, success: false, error: error.message }]);
    } finally {
      setIsLoading(false);
    }
  };

  const testHealthCheck = () => apiService.healthCheck();
  const testProducts = () => apiService.getProducts();
  const testCategories = () => apiService.getProductCategories();
  const testDirectAPI = async () => {
    const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/products/`);
    return await response.json();
  };
  const testUserProfile = () => apiService.getCurrentUser();
  const testUserOrders = () => apiService.getOrders();

  const runAllTests = async () => {
    setTestResults([]);
    await runTest('Health Check', testHealthCheck);
    await runTest('Get Products (via API service)', testProducts);
    await runTest('Get Products (direct fetch)', testDirectAPI);
    await runTest('Get Categories', testCategories);
    await runTest('Get User Profile (/auth/me)', testUserProfile);
    await runTest('Get User Orders', testUserOrders);
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h2>API Connection Test</h2>
      <p>Current API URL: {process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}</p>
      
      <button 
        onClick={runAllTests} 
        disabled={isLoading}
        style={{ 
          padding: '10px 20px', 
          backgroundColor: '#007bff', 
          color: 'white', 
          border: 'none', 
          borderRadius: '5px',
          cursor: isLoading ? 'not-allowed' : 'pointer'
        }}
      >
        {isLoading ? 'Running Tests...' : 'Run API Tests'}
      </button>

      <div style={{ marginTop: '20px' }}>
        <h3>Test Results:</h3>
        {testResults.map((test, index) => (
          <div 
            key={index} 
            style={{ 
              margin: '10px 0', 
              padding: '10px', 
              border: '1px solid #ddd', 
              borderRadius: '5px',
              backgroundColor: test.success ? '#d4edda' : '#f8d7da'
            }}
          >
            <strong>{test.name}:</strong> {test.success ? '✅ PASSED' : '❌ FAILED'}
            {test.error && (
              <div style={{ marginTop: '5px', color: '#721c24' }}>
                Error: {test.error}
              </div>
            )}
            {test.result && (
              <div style={{ marginTop: '5px', fontSize: '12px', color: '#666' }}>
                Result: {JSON.stringify(test.result, null, 2)}
              </div>
            )}
          </div>
        ))}
      </div>

      <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
        <h4>Troubleshooting Tips:</h4>
        <ul>
          <li>Make sure your backend server is running</li>
          <li>Check that the API URL in your .env file is correct</li>
          <li>Verify that your backend has the expected endpoints</li>
          <li>Check for CORS issues in your browser's network tab</li>
          <li>Ensure your backend is returning JSON responses</li>
        </ul>
      </div>
    </div>
  );
};

export default ApiTest; 