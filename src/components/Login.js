import React, { useState, useContext, useEffect } from 'react';
import { FaUser, FaLock, FaEye, FaEyeSlash, FaGoogle, FaFacebook, FaTimes, FaPhone } from 'react-icons/fa';
import { UserContext } from '../context/UserContext';
import './Login.css';

const Login = ({ onClose }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phone: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [retryCount, setRetryCount] = useState(0);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const { login, register } = useContext(UserContext);

  // Start countdown when rate limited
  useEffect(() => {
    if (isRateLimited && countdown === 0) {
      setCountdown(60); // 60 seconds countdown
    }
  }, [isRateLimited]);

  // Countdown timer
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0 && isRateLimited) {
      setIsRateLimited(false);
      setRetryCount(0);
    }
  }, [countdown, isRateLimited]);

  const validateForm = () => {
    const errors = {};

    if (!isLogin) {
      // Registration validation
      if (!formData.firstName || formData.firstName.length < 2 || formData.firstName.length > 50) {
        errors.firstName = 'First name must be between 2 and 50 characters';
      }
      if (!formData.lastName || formData.lastName.length < 2 || formData.lastName.length > 50) {
        errors.lastName = 'Last name must be between 2 and 50 characters';
      }
      if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) {
        errors.email = 'Please enter a valid email address';
      }
      if (!formData.password || formData.password.length < 6) {
        errors.password = 'Password must be at least 6 characters';
      } else if (!/\d/.test(formData.password)) {
        errors.password = 'Password must contain at least one number';
      }
      if (formData.phone && !/^\+?[0-9]{10,15}$/.test(formData.phone.replace(/\s/g, ''))) {
        errors.phone = 'Please enter a valid phone number';
      }
    } else {
      // Login validation
      if (!formData.email) {
        errors.email = 'Email is required';
      }
      if (!formData.password) {
        errors.password = 'Password is required';
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    setError('');
    setSuccess('');
    
    // Clear field-specific validation error
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // Reset rate limit state on new attempt
    if (isRateLimited) {
      setIsRateLimited(false);
      setRetryCount(0);
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      if (isLogin) {
        // Use UserContext login function
        const result = await login({
          email: formData.email,
          password: formData.password
        });

        if (result.success) {
          setSuccess('Login successful! Welcome back!');
          setTimeout(() => {
            onClose();
            
            // Get user data from localStorage to check role
            const userData = JSON.parse(localStorage.getItem('user') || '{}');
            console.log('Login - User data from localStorage:', userData);
            console.log('Login - User role from localStorage:', userData.role);
            
            // Check if user is admin and redirect accordingly
            if (userData.role === 'admin') {
              // For admin users, trigger admin panel
              setTimeout(() => {
                // Dispatch custom event to open admin panel
                window.dispatchEvent(new CustomEvent('openAdminPanel'));
              }, 100);
            } else {
              // For regular users, open profile
              setTimeout(() => {
                const profileButton = document.querySelector('.dropdown-item');
                if (profileButton) {
                  profileButton.click();
                }
              }, 100);
            }
          }, 1500);
        } else {
          setError(result.error || 'Login failed. Please check your credentials.');
        }
      } else {
        // Use UserContext register function
        const registerData = {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          password: formData.password,
          ...(formData.phone && { phone: formData.phone })
        };

        const result = await register(registerData);

        if (result.success) {
          setSuccess('Registration successful! Welcome to AI Fashion!');
          setTimeout(() => {
            onClose();
            // Trigger profile modal to open after successful registration
            setTimeout(() => {
              const profileButton = document.querySelector('.dropdown-item');
              if (profileButton) {
                profileButton.click();
              }
            }, 100);
          }, 1500);
        } else {
          if (result.error === 'User already exists with this email') {
            setError('An account with this email already exists. Please login instead.');
          } else if (result.details) {
            // Handle validation errors from server
            const serverErrors = {};
            result.details.forEach(detail => {
              serverErrors[detail.path] = detail.msg;
            });
            setValidationErrors(serverErrors);
          } else {
            setError(result.error || 'Registration failed. Please try again.');
          }
        }
      }
    } catch (error) {
      console.error('Auth error:', error);
      if (error.name === 'TypeError' && error.message.includes('JSON')) {
        setError('Server returned an invalid response. Please try again.');
      } else if (error.name === 'TypeError' && error.message.includes('fetch')) {
        setError('Network error. Please check your connection and try again.');
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetry = () => {
    setError('');
    setIsRateLimited(false);
    setRetryCount(0);
    handleSubmit(new Event('submit'));
  };

  const handleDemoLogin = () => {
    setFormData({
      email: 'demo@example.com',
      password: 'demo123',
      firstName: '',
      lastName: '',
      phone: ''
    });
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError('');
    setSuccess('');
    setValidationErrors({});
    setFormData({ email: '', password: '', firstName: '', lastName: '', phone: '' });
  };

  return (
    <div className="login-overlay">
      <div className="login-modal">
        <button className="close-btn" onClick={onClose}>
          <FaTimes />
        </button>

        <div className="login-header">
          <div className="logo-section">
            <div className="logo-icon">
              <FaUser />
            </div>
            <h2>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
            <p>{isLogin ? 'Sign in to your account' : 'Join our fashion community'}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {!isLogin && (
            <div className="name-fields">
              <div className="form-group">
                <label>First Name *</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  placeholder="Enter your first name"
                  required
                  className={validationErrors.firstName ? 'error' : ''}
                />
                {validationErrors.firstName && (
                  <span className="field-error">{validationErrors.firstName}</span>
                )}
              </div>
              <div className="form-group">
                <label>Last Name *</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  placeholder="Enter your last name"
                  required
                  className={validationErrors.lastName ? 'error' : ''}
                />
                {validationErrors.lastName && (
                  <span className="field-error">{validationErrors.lastName}</span>
                )}
              </div>
            </div>
          )}

          <div className="form-group">
            <label>Email Address *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Enter your email"
              required
              className={validationErrors.email ? 'error' : ''}
            />
            {validationErrors.email && (
              <span className="field-error">{validationErrors.email}</span>
            )}
          </div>

          {!isLogin && (
            <div className="form-group">
              <label>Phone Number (Optional)</label>
              <div className="phone-input">
                <FaPhone className="phone-icon" />
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="+880 1712345678"
                  className={validationErrors.phone ? 'error' : ''}
                />
              </div>
              {validationErrors.phone && (
                <span className="field-error">{validationErrors.phone}</span>
              )}
            </div>
          )}

          <div className="form-group">
            <label>Password *</label>
            <div className="password-input">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder={isLogin ? "Enter your password" : "Create a password (min 6 chars, 1 number)"}
                required
                className={validationErrors.password ? 'error' : ''}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={togglePasswordVisibility}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            {validationErrors.password && (
              <span className="field-error">{validationErrors.password}</span>
            )}
          </div>

          {isLogin && (
            <div className="form-options">
              <label className="remember-me">
                <input type="checkbox" />
                <span>Remember me</span>
              </label>
              <button type="button" className="forgot-password">
                Forgot Password?
              </button>
            </div>
          )}

          {error && (
            <div className="error-message">
              <div className="error-content">
                {error}
                {isRateLimited && countdown > 0 && (
                  <div className="countdown">
                    You can try again in {countdown} seconds
                  </div>
                )}
              </div>
              {isRateLimited && retryCount < 3 && countdown === 0 && (
                <button 
                  type="button" 
                  className={`retry-btn ${isLoading ? 'loading' : ''}`}
                  onClick={handleRetry}
                  disabled={isLoading}
                >
                  {isLoading ? 'Retrying...' : 'Try Again'}
                </button>
              )}
            </div>
          )}
          {success && <div className="success-message">{success}</div>}

          <button
            type="submit"
            className={`submit-btn ${isLoading ? 'loading' : ''}`}
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="loading-spinner"></div>
            ) : (
              isLogin ? 'Sign In' : 'Create Account'
            )}
          </button>

          {isLogin && (
            <button
              type="button"
              className="demo-btn"
              onClick={handleDemoLogin}
            >
              Try Demo Login
            </button>
          )}
        </form>

        <div className="social-login">
          <div className="divider">
            <span>or continue with</span>
          </div>
          <div className="social-buttons">
            <button type="button" className="social-btn google">
              <FaGoogle />
              <span>Google</span>
            </button>
            <button type="button" className="social-btn facebook">
              <FaFacebook />
              <span>Facebook</span>
            </button>
          </div>
        </div>

        <div className="login-footer">
          <p>
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button
              type="button"
              className="toggle-btn"
              onClick={toggleMode}
            >
              {isLogin ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login; 