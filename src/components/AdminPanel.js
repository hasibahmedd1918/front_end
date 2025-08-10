import React, { useState, useEffect, useContext } from 'react';
import { 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaUsers, 
  FaBox, 
  FaChartBar, 
  FaCog, 
  FaSignOutAlt,
  FaSearch,
  FaFilter,
  FaEye,
  FaTimes,
  FaSave,
  FaUpload,
  FaImage,
  FaUserEdit,
  FaUserTimes,
  FaUserCheck,
  FaTruck,
  FaCheckCircle,
  FaExclamationTriangle,
  FaBan,
  FaUndo
} from 'react-icons/fa';
import { useUser } from '../context/UserContext';
import './AdminPanel.css';

const AdminPanel = ({ onClose }) => {
  const { user, logout } = useUser();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Product form states
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    brand: '',
    category: '',
    gender: '',
    price: '',
    images: [{ url: '', alt: '', isPrimary: true }],
    colors: [{ name: '', hex: '#FFFFFF', available: true }],
    sizes: [{ size: '', available: true, stock: 0 }]
  });

  // User management states
  const [showUserForm, setShowUserForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    role: 'user',
    isActive: true
  });

  // Order management states
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderStatusForm, setOrderStatusForm] = useState({
    status: '',
    note: ''
  });

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    role: '',
    isActive: '',
    category: '',
    status: ''
  });

  // Stats
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0
  });

  useEffect(() => {
    // Temporary admin access for testing
    const isAdmin = user?.role === 'admin' || user?.email === 'admin@aifashion.com';
    
    if (user && isAdmin) {
      fetchDashboardData();
      // Also fetch users immediately for testing
      console.log('AdminPanel - Component mounted, fetching users for testing...');
      fetchUsers();
    } else if (user && !isAdmin) {
      console.log('AdminPanel - User is not admin, role:', user.role);
      setError('Access Denied: Admin privileges required to access this panel.');
    }
  }, [user]);

     // Fetch users when users tab is active
   useEffect(() => {
     if (user && user.role === 'admin' && activeTab === 'users') {
       console.log('AdminPanel - Users tab is active, fetching users...');
       fetchUsers(currentPage, filters);
     }
   }, [user, activeTab, currentPage, filters]);

   // Fetch products when products tab is active
   useEffect(() => {
     if (user && user.role === 'admin' && activeTab === 'products') {
       console.log('AdminPanel - Products tab is active, fetching products...');
       fetchProducts();
     }
   }, [user, activeTab]);

     // Debug users state changes
   useEffect(() => {
     console.log('AdminPanel - Users state changed:', users);
     console.log('AdminPanel - Users array length:', users.length);
     console.log('AdminPanel - Is users array?', Array.isArray(users));
   }, [users]);

   // Debug products state changes
   useEffect(() => {
     console.log('AdminPanel - Products state changed:', products);
     console.log('AdminPanel - Products array length:', products.length);
     console.log('AdminPanel - Is products array?', Array.isArray(products));
   }, [products]);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      // Fix SSL protocol error for localhost
      let baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      if (baseUrl.includes('localhost') && baseUrl.startsWith('https://')) {
        baseUrl = baseUrl.replace('https://', 'http://');
      }
      
             // Fetch products
       const productsArray = await fetchProducts();

      // Fetch users with pagination
      const usersArray = await fetchUsers();

      // Fetch orders (mock data for now - replace with actual API)
      setOrders([
        { 
          id: 'ORD-001', 
          customer: 'John Doe', 
          total: 2500, 
          status: 'delivered', 
          date: '2024-01-15',
          items: [{ name: 'Traditional Red Saree', quantity: 1, price: 2500 }]
        },
        { 
          id: 'ORD-002', 
          customer: 'Jane Smith', 
          total: 1800, 
          status: 'processing', 
          date: '2024-01-18',
          items: [{ name: 'Blue Denim Jacket', quantity: 1, price: 1800 }]
        },
        { 
          id: 'ORD-003', 
          customer: 'Bob Wilson', 
          total: 3200, 
          status: 'pending', 
          date: '2024-01-20',
          items: [{ name: 'White Cotton Shirt', quantity: 2, price: 1600 }]
        }
      ]);

             // Calculate stats
       setStats({
         totalProducts: productsArray.length,
         totalUsers: usersArray.length,
         totalOrders: 3,
         totalRevenue: 7500
       });

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

     const fetchProducts = async () => {
     try {
       // Fix SSL protocol error for localhost
       let baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
       if (baseUrl.includes('localhost') && baseUrl.startsWith('https://')) {
         baseUrl = baseUrl.replace('https://', 'http://');
       }
       
       console.log('AdminPanel - Fetching products from URL:', `${baseUrl}/products/`);
       
       const response = await fetch(`${baseUrl}/products/`);
       const productsData = await response.json();
       console.log('AdminPanel - Products API response:', productsData);
       
       // Ensure products is always an array
       let productsArray = [];
       if (productsData && productsData.data && productsData.data.products && Array.isArray(productsData.data.products)) {
         productsArray = productsData.data.products;
         console.log('AdminPanel - Using data.data.products array');
       } else if (productsData && productsData.products && Array.isArray(productsData.products)) {
         productsArray = productsData.products;
         console.log('AdminPanel - Using data.products array');
       } else if (productsData && Array.isArray(productsData)) {
         productsArray = productsData;
         console.log('AdminPanel - Using data as array directly');
       } else if (productsData && productsData.data && Array.isArray(productsData.data)) {
         productsArray = productsData.data;
         console.log('AdminPanel - Using data.data array');
       } else {
         console.log('AdminPanel - No valid array found in response, using empty array');
       }
       
       console.log('AdminPanel - Setting products array:', productsArray);
       console.log('AdminPanel - Products array length:', productsArray.length);
       setProducts(productsArray);
       
       return productsArray;
     } catch (error) {
       console.error('Error fetching products:', error);
       setError('Failed to load products');
       setProducts([]);
       return [];
     }
   };

   const fetchUsers = async (page = 1, filters = {}) => {
    try {
      // Fix SSL protocol error for localhost
      let baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      if (baseUrl.includes('localhost') && baseUrl.startsWith('https://')) {
        baseUrl = baseUrl.replace('https://', 'http://');
      }
      
      let url = `${baseUrl}/users?page=${page}&limit=10`;
      
      if (filters.role) url += `&role=${filters.role}`;
      if (filters.isActive !== '') url += `&isActive=${filters.isActive}`;
      
      console.log('AdminPanel - Fetching users from URL:', url);
      console.log('AdminPanel - Base URL:', baseUrl);
      console.log('AdminPanel - Environment variable:', process.env.REACT_APP_API_URL);
      
      const token = localStorage.getItem('token');
      console.log('AdminPanel - Token available:', !!token);
      console.log('AdminPanel - Token value:', token ? token.substring(0, 20) + '...' : 'null');
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      console.log('AdminPanel - Users API response status:', response.status);
      console.log('AdminPanel - Users API response headers:', response.headers);
      
      if (!response.ok) {
        console.error('AdminPanel - Users API error status:', response.status);
        const errorText = await response.text();
        console.error('AdminPanel - Users API error response:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }
      
      const data = await response.json();
      console.log('AdminPanel - Users API response data:', data);
      console.log('AdminPanel - Response data type:', typeof data);
      console.log('AdminPanel - Is data an array?', Array.isArray(data));
      console.log('AdminPanel - Data keys:', data ? Object.keys(data) : 'null');
      
      // Ensure users is always an array
      let usersArray = [];
      if (data && data.data && data.data.users && Array.isArray(data.data.users)) {
        usersArray = data.data.users;
        console.log('AdminPanel - Using data.data.users array');
      } else if (data && data.users && Array.isArray(data.users)) {
        usersArray = data.users;
        console.log('AdminPanel - Using data.users array');
      } else if (data && Array.isArray(data)) {
        usersArray = data;
        console.log('AdminPanel - Using data as array directly');
      } else if (data && data.data && Array.isArray(data.data)) {
        usersArray = data.data;
        console.log('AdminPanel - Using data.data array');
      } else {
        console.log('AdminPanel - No valid array found in response, using empty array');
      }
      
      console.log('AdminPanel - Setting users array:', usersArray);
      console.log('AdminPanel - Users array length:', usersArray.length);
      setUsers(usersArray);
      setTotalPages(data.data?.pagination?.totalPages || data.totalPages || 1);
      
      return usersArray; // Return the array for stats calculation
    } catch (error) {
      console.error('Error fetching users:', error);
      setError('Failed to load users');
      setUsers([]); // Set empty array on error
      return []; // Return empty array on error
    }
  };

  const handleProductFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // Handle nested object fields (e.g., dimensions.length, shippingInfo.freeShipping)
    if (name.includes('.')) {
      const [parentKey, childKey] = name.split('.');
      setProductForm(prev => ({
        ...prev,
        [parentKey]: {
          ...prev[parentKey],
          [childKey]: type === 'checkbox' ? checked : value
        }
      }));
    } else {
      setProductForm(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  // Helper functions for array fields
  const addArrayItem = (fieldName, item) => {
    setProductForm(prev => ({
      ...prev,
      [fieldName]: [...(prev[fieldName] || []), item]
    }));
  };

  const removeArrayItem = (fieldName, index) => {
    setProductForm(prev => ({
      ...prev,
      [fieldName]: prev[fieldName].filter((_, i) => i !== index)
    }));
  };

  const updateArrayItem = (fieldName, index, value) => {
    setProductForm(prev => ({
      ...prev,
      [fieldName]: prev[fieldName].map((item, i) => i === index ? value : item)
    }));
  };

  // Helper functions for the new object structure
  const addImageItem = () => {
    setProductForm(prev => ({
      ...prev,
      images: [...prev.images, { url: '', alt: '', isPrimary: false }]
    }));
  };

  const updateImageItem = (index, field, value) => {
    setProductForm(prev => ({
      ...prev,
      images: prev.images.map((image, i) => 
        i === index ? { ...image, [field]: value } : image
      )
    }));
  };

  const addColorItem = () => {
    setProductForm(prev => ({
      ...prev,
      colors: [...prev.colors, { name: '', hex: '#FFFFFF', available: true }]
    }));
  };

  const updateColorItem = (index, field, value) => {
    setProductForm(prev => ({
      ...prev,
      colors: prev.colors.map((color, i) => 
        i === index ? { ...color, [field]: value } : color
      )
    }));
  };

  const addSizeItem = () => {
    setProductForm(prev => ({
      ...prev,
      sizes: [...prev.sizes, { size: '', available: true, stock: 0 }]
    }));
  };

  const updateSizeItem = (index, field, value) => {
    setProductForm(prev => ({
      ...prev,
      sizes: prev.sizes.map((size, i) => 
        i === index ? { ...size, [field]: value } : size
      )
    }));
  };

  const handleUserFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setUserForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleOrderStatusChange = (e) => {
    const { name, value } = e.target;
    setOrderStatusForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('token');
      
      // Fix SSL protocol error for localhost
      let baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      if (baseUrl.includes('localhost') && baseUrl.startsWith('https://')) {
        baseUrl = baseUrl.replace('https://', 'http://');
      }
      const apiUrl = `${baseUrl}/products/`;
      
      // Debug: Log the product form data being sent
      console.log('AdminPanel - Add Product API URL:', apiUrl);
      console.log('AdminPanel - Product Form Data:', productForm);
      console.log('AdminPanel - Product Form Data (JSON):', JSON.stringify(productForm, null, 2));
      console.log('AdminPanel - Token available:', !!token);
      console.log('AdminPanel - Token value:', token ? token.substring(0, 20) + '...' : 'null');
      
      // Clean up arrays and convert price to number
      const cleanedProductForm = {
        ...productForm,
        price: parseFloat(productForm.price) || 0,
        // Filter out empty images and ensure proper structure
        images: productForm.images
          .filter(img => img.url && img.url.trim() !== '')
          .map(img => ({
            url: img.url.trim(),
            alt: img.alt || img.url.trim(),
            isPrimary: img.isPrimary || false
          })),
        // Filter out empty colors and ensure proper structure
        colors: productForm.colors
          .filter(color => color.name && color.name.trim() !== '')
          .map(color => ({
            name: color.name.trim(),
            hex: color.hex || '#FFFFFF',
            available: color.available !== undefined ? color.available : true
          })),
        // Filter out empty sizes and ensure proper structure
        sizes: productForm.sizes
          .filter(size => size.size && size.size.trim() !== '')
          .map(size => ({
            size: size.size.trim(),
            available: size.available !== undefined ? size.available : true,
            stock: parseInt(size.stock) || 0
          }))
      };
      
      console.log('AdminPanel - Cleaned Product Form Data:', cleanedProductForm);
      console.log('AdminPanel - Cleaned Product Form Data (JSON):', JSON.stringify(cleanedProductForm, null, 2));
      
      // Validate required fields
      const requiredFields = ['name', 'description', 'brand', 'category', 'gender', 'price'];
      const missingFields = requiredFields.filter(field => !cleanedProductForm[field] || cleanedProductForm[field] === '');
      
      if (missingFields.length > 0) {
        console.error('AdminPanel - Missing required fields:', missingFields);
        setError(`Missing required fields: ${missingFields.join(', ')}`);
        return;
      }
      
      // Validate arrays have at least one item
      if (cleanedProductForm.images.length === 0) {
        console.error('AdminPanel - Missing images');
        setError('At least one image URL is required');
        return;
      }
      
      if (cleanedProductForm.colors.length === 0) {
        console.error('AdminPanel - Missing colors');
        setError('At least one color is required');
        return;
      }
      
      if (cleanedProductForm.sizes.length === 0) {
        console.error('AdminPanel - Missing sizes');
        setError('At least one size is required');
        return;
      }
      
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(cleanedProductForm)
      });

      console.log('AdminPanel - Response status:', response.status);
      console.log('AdminPanel - Response headers:', response.headers);
      
      if (!response.ok) {
        console.error('AdminPanel - Add Product API error status:', response.status);
        const errorText = await response.text();
        console.error('AdminPanel - Add Product API error response:', errorText);
        setError(`Failed to add product: ${response.status} - ${errorText}`);
        return;
      }

      const data = await response.json();
      console.log('AdminPanel - Add Product API success response:', data);

      if (data.success || response.ok) {
        setSuccess('Product added successfully!');
        setShowProductForm(false);
        setProductForm({
          name: '',
          description: '',
          brand: '',
          category: '',
          gender: '',
          price: '',
          images: [{ url: '', alt: '', isPrimary: true }],
          colors: [{ name: '', hex: '#FFFFFF', available: true }],
          sizes: [{ size: '', available: true, stock: 0 }]
        });
        fetchProducts(); // Refresh products
      } else {
        setError(data.message || 'Failed to add product');
      }
    } catch (error) {
      console.error('Error adding product:', error);
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('token');
      
      // Fix SSL protocol error for localhost
      let baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      if (baseUrl.includes('localhost') && baseUrl.startsWith('https://')) {
        baseUrl = baseUrl.replace('https://', 'http://');
      }
      const apiUrl = `${baseUrl}/products/${editingProduct.id}`;
      console.log('AdminPanel - Update Product API URL:', apiUrl);
      
      // Clean up arrays and convert price to number
      const cleanedProductForm = {
        ...productForm,
        price: parseFloat(productForm.price) || 0,
        // Filter out empty images and ensure proper structure
        images: productForm.images
          .filter(img => img.url && img.url.trim() !== '')
          .map(img => ({
            url: img.url.trim(),
            alt: img.alt || img.url.trim(),
            isPrimary: img.isPrimary || false
          })),
        // Filter out empty colors and ensure proper structure
        colors: productForm.colors
          .filter(color => color.name && color.name.trim() !== '')
          .map(color => ({
            name: color.name.trim(),
            hex: color.hex || '#FFFFFF',
            available: color.available !== undefined ? color.available : true
          })),
        // Filter out empty sizes and ensure proper structure
        sizes: productForm.sizes
          .filter(size => size.size && size.size.trim() !== '')
          .map(size => ({
            size: size.size.trim(),
            available: size.available !== undefined ? size.available : true,
            stock: parseInt(size.stock) || 0
          }))
      };
      
      const response = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(cleanedProductForm)
      });

      const data = await response.json();

      if (data.success || response.ok) {
        setSuccess('Product updated successfully!');
        setShowProductForm(false);
        setEditingProduct(null);
        setProductForm({
          name: '',
          description: '',
          brand: '',
          category: '',
          gender: '',
          price: '',
          images: [{ url: '', alt: '', isPrimary: true }],
          colors: [{ name: '', hex: '#FFFFFF', available: true }],
          sizes: [{ size: '', available: true, stock: 0 }]
        });
        fetchProducts(); // Refresh products
      } else {
        setError(data.message || 'Failed to update product');
      }
    } catch (error) {
      console.error('Error updating product:', error);
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('token');
      
      // Fix SSL protocol error for localhost
      let baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      if (baseUrl.includes('localhost') && baseUrl.startsWith('https://')) {
        baseUrl = baseUrl.replace('https://', 'http://');
      }
      const apiUrl = `${baseUrl}/products/${productId}`;
      console.log('AdminPanel - Delete Product API URL:', apiUrl);
      
      const response = await fetch(apiUrl, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        setSuccess('Product deleted successfully!');
        fetchProducts(); // Refresh products
      } else {
        setError('Failed to delete product');
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
    setUserForm({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      isActive: user.isActive
    });
    setShowUserForm(true);
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('token');
      
      // Fix SSL protocol error for localhost
      let baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      if (baseUrl.includes('localhost') && baseUrl.startsWith('https://')) {
        baseUrl = baseUrl.replace('https://', 'http://');
      }
      const apiUrl = `${baseUrl}/users/${editingUser.id}`;
      console.log('AdminPanel - Update User API URL:', apiUrl);
      
      const response = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(userForm)
      });

      const data = await response.json();

      if (data.success || response.ok) {
        setSuccess('User updated successfully!');
        setShowUserForm(false);
        setEditingUser(null);
        setUserForm({
          firstName: '',
          lastName: '',
          email: '',
          role: 'user',
          isActive: true
        });
        fetchUsers(); // Refresh users
      } else {
        setError(data.message || 'Failed to update user');
      }
    } catch (error) {
      console.error('Error updating user:', error);
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) {
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('token');
      
      // Fix SSL protocol error for localhost
      let baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      if (baseUrl.includes('localhost') && baseUrl.startsWith('https://')) {
        baseUrl = baseUrl.replace('https://', 'http://');
      }
      const apiUrl = `${baseUrl}/users/${userId}`;
      console.log('AdminPanel - Delete User API URL:', apiUrl);
      
      const response = await fetch(apiUrl, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        setSuccess('User deleted successfully!');
        fetchUsers(); // Refresh users
      } else {
        setError('Failed to delete user');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId) => {
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('token');
      
      // Fix SSL protocol error for localhost
      let baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      if (baseUrl.includes('localhost') && baseUrl.startsWith('https://')) {
        baseUrl = baseUrl.replace('https://', 'http://');
      }
      const apiUrl = `${baseUrl}/orders/${orderId}/status`;
      console.log('AdminPanel - Update Order Status API URL:', apiUrl);
      
      const response = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(orderStatusForm)
      });

      const data = await response.json();

      if (data.success || response.ok) {
        setSuccess('Order status updated successfully!');
        setShowOrderDetails(false);
        setSelectedOrder(null);
        setOrderStatusForm({
          status: '',
          note: ''
        });
        fetchDashboardData(); // Refresh data
      } else {
        setError(data.message || 'Failed to update order status');
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewOrderDetails = (order) => {
    setSelectedOrder(order);
    setOrderStatusForm({
      status: order.status,
      note: ''
    });
    setShowOrderDetails(true);
  };

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
    setCurrentPage(1);
    fetchUsers(1, { ...filters, [filterType]: value });
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    fetchUsers(page, filters);
  };

     const handleTabChange = (tab) => {
     setActiveTab(tab);
     if (tab === 'users') {
       // Fetch users when users tab is clicked
       fetchUsers(currentPage, filters);
     } else if (tab === 'products') {
       // Fetch products when products tab is clicked
       fetchProducts();
     }
   };

  const handleLogout = () => {
    logout();
    onClose();
  };

  // Debug user data
  console.log('AdminPanel - User data:', user);
  console.log('AdminPanel - User role:', user?.role);
  console.log('AdminPanel - Is user admin?', user?.role === 'admin');

  // Temporary admin access for testing
  const isAdmin = user?.role === 'admin' || user?.email === 'admin@aifashion.com';

  if (!user || !isAdmin) {
    console.log('AdminPanel - Access denied. User:', user, 'Role:', user?.role);
    return (
      <div className="admin-overlay">
        <div className="admin-modal">
          <div className="admin-access-denied">
            <h2>Access Denied</h2>
            <p>You don't have permission to access the admin panel.</p>
            <p>Debug: User role is "{user?.role}"</p>
            <p>Note: Admin users need to be created by the backend administrator.</p>
            <button className="btn btn-primary" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-overlay">
      <div className="admin-modal">
        <div className="admin-header">
          <h2>Admin Panel</h2>
          <button className="close-btn" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        <div className="admin-tabs">
          <button 
            className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => handleTabChange('dashboard')}
          >
            <FaChartBar />
            Dashboard
          </button>
          <button 
            className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => handleTabChange('products')}
          >
            <FaBox />
            Products
          </button>
          <button 
            className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => handleTabChange('users')}
          >
            <FaUsers />
            Users
          </button>
          <button 
            className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => handleTabChange('orders')}
          >
            <FaTruck />
            Orders
          </button>
          <button 
            className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => handleTabChange('settings')}
          >
            <FaCog />
            Settings
          </button>
        </div>

        <div className="admin-content">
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

          {activeTab === 'dashboard' && (
            <div className="dashboard-section">
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon">
                    <FaBox />
                  </div>
                  <div className="stat-info">
                    <h3>{stats.totalProducts}</h3>
                    <p>Total Products</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">
                    <FaUsers />
                  </div>
                  <div className="stat-info">
                    <h3>{stats.totalUsers}</h3>
                    <p>Total Users</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">
                    <FaTruck />
                  </div>
                  <div className="stat-info">
                    <h3>{stats.totalOrders}</h3>
                    <p>Total Orders</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">
                    <FaChartBar />
                  </div>
                  <div className="stat-info">
                    <h3>৳{stats.totalRevenue}</h3>
                    <p>Total Revenue</p>
                  </div>
                </div>
              </div>

              <div className="recent-activity">
                <h3>Recent Activity</h3>
                <div className="activity-list">
                  <div className="activity-item">
                    <div className="activity-icon">
                      <FaBox />
                    </div>
                    <div className="activity-content">
                      <p>New product added: Traditional Red Saree</p>
                      <span>2 hours ago</span>
                    </div>
                  </div>
                  <div className="activity-item">
                    <div className="activity-icon">
                      <FaUsers />
                    </div>
                    <div className="activity-content">
                      <p>New user registered: john@example.com</p>
                      <span>4 hours ago</span>
                    </div>
                  </div>
                  <div className="activity-item">
                    <div className="activity-icon">
                      <FaTruck />
                    </div>
                    <div className="activity-content">
                      <p>Order completed: #ORD-001</p>
                      <span>1 day ago</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="products-section">
              <div className="section-header">
                <h3>Product Management</h3>
                <button 
                  className="add-btn"
                  onClick={() => setShowProductForm(true)}
                >
                  <FaPlus />
                  Add Product
                </button>
              </div>

              <div className="products-table">
                <div className="table-header">
                  <div className="header-cell">Product</div>
                  <div className="header-cell">Brand</div>
                  <div className="header-cell">Color</div>
                  <div className="header-cell">Stock</div>
                  <div className="header-cell">Price</div>
                  <div className="header-cell">Status</div>
                  <div className="header-cell">Actions</div>
                </div>

                <div className="table-body">
                  {Array.isArray(products) && products.length > 0 ? (
                    products.map((product) => {
                      const totalStock = product.sizes ? 
                        product.sizes.reduce((total, size) => total + (parseInt(size.stock) || 0), 0) : 0;
                      const primaryColor = product.colors && product.colors.length > 0 ? 
                        product.colors[0] : null;
                      const isAlive = totalStock > 0 && product.isActive !== false;
                      
                      return (
                        <div key={product.id || product._id} className="table-row">
                          <div className="cell product-cell">
                            <div className="product-info">
                              <img 
                                src={product.images?.[0]?.url || product.imageUrl || '/placeholder-product.jpg'} 
                                alt={product.name}
                                className="product-image"
                              />
                              <div className="product-details">
                                <h4 className="product-title">{product.name}</h4>
                                <span className="product-category">{product.category}</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="cell" data-label="Brand">
                            <span className="brand-text">{product.brand || 'N/A'}</span>
                          </div>
                          
                          <div className="cell" data-label="Color">
                            <div className="color-info">
                              {primaryColor ? (
                                <>
                                  <div 
                                    className="color-swatch" 
                                    style={{ backgroundColor: primaryColor.hex }}
                                    title={primaryColor.name}
                                  ></div>
                                  <span>{primaryColor.name}</span>
                                </>
                              ) : (
                                <span>N/A</span>
                              )}
                            </div>
                          </div>
                          
                          <div className="cell" data-label="Stock">
                            <span className={`stock-badge ${totalStock > 0 ? 'in-stock' : 'out-of-stock'}`}>
                              {totalStock}
                            </span>
                          </div>
                          
                          <div className="cell" data-label="Price">
                            <span className="price-text">৳{product.price}</span>
                          </div>
                          
                          <div className="cell" data-label="Status">
                            <div className="status-toggle">
                              <label className="toggle-switch">
                                <input
                                  type="checkbox"
                                  checked={isAlive}
                                  onChange={() => {
                                    console.log('Toggle product status:', product.id || product._id);
                                    // TODO: Implement API call to update product status
                                  }}
                                />
                                <span className="toggle-slider"></span>
                              </label>
                              <span className={`status-label ${isAlive ? 'alive' : 'inactive'}`}>
                                {isAlive ? 'Live' : 'Inactive'}
                              </span>
                            </div>
                          </div>
                          
                          <div className="cell" data-label="Actions">
                            <div className="action-buttons">
                              <button 
                                className="action-btn edit"
                                onClick={() => {
                                  setEditingProduct(product);
                                  setProductForm({
                                    name: product.name,
                                    description: product.description,
                                    brand: product.brand,
                                    category: product.category,
                                    gender: product.gender,
                                    price: product.price,
                                    images: product.images || [{ url: '', alt: '', isPrimary: true }],
                                    colors: product.colors || [{ name: '', hex: '#FFFFFF', available: true }],
                                    sizes: product.sizes || [{ size: '', available: true, stock: 0 }]
                                  });
                                  setShowProductForm(true);
                                }}
                                title="Edit Product"
                              >
                                <FaEdit />
                              </button>
                              <button 
                                className="action-btn delete"
                                onClick={() => handleDeleteProduct(product.id || product._id)}
                                title="Delete Product"
                              >
                                <FaTrash />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="no-products">
                      <p>No products found. Add your first product to get started!</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="users-section">
              <div className="section-header">
                <h3>User Management</h3>
                <div className="filters">
                  <select 
                    value={filters.role} 
                    onChange={(e) => handleFilterChange('role', e.target.value)}
                    className="filter-select"
                  >
                    <option value="">All Roles</option>
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                  <select 
                    value={filters.isActive} 
                    onChange={(e) => handleFilterChange('isActive', e.target.value)}
                    className="filter-select"
                  >
                    <option value="">All Status</option>
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                  <button 
                    onClick={() => {
                      console.log('AdminPanel - Manual fetch users button clicked');
                      fetchUsers();
                    }}
                    style={{ marginLeft: '10px', padding: '8px 16px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                  >
                    Refresh Users
                  </button>
                </div>
              </div>

                             <div className="users-table">
                 <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Array.isArray(users) && users.length > 0 ? (
                      users.map((user) => (
                        <tr key={user.id}>
                          <td>{user.firstName} {user.lastName}</td>
                          <td>{user.email}</td>
                          <td>
                            <span className={`role-badge ${user.role}`}>
                              {user.role}
                            </span>
                          </td>
                          <td>
                            <span className={`status-badge ${user.isActive ? 'active' : 'inactive'}`}>
                              {user.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td>
                            <div className="action-buttons">
                              <button 
                                className="action-btn edit"
                                onClick={() => handleEditUser(user)}
                                title="Edit User"
                              >
                                <FaUserEdit />
                              </button>
                              <button 
                                className="action-btn delete"
                                onClick={() => handleDeleteUser(user.id)}
                                title="Delete User"
                              >
                                <FaUserTimes />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="no-users">
                          <p>No users found. Add your first user to get started!</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pagination">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      className={`page-btn ${currentPage === page ? 'active' : ''}`}
                      onClick={() => handlePageChange(page)}
                    >
                      {page}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="orders-section">
              <h3>Order Management</h3>
              <div className="orders-table">
                <table>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Array.isArray(orders) && orders.length > 0 ? (
                      orders.map((order) => (
                        <tr key={order.id}>
                          <td>{order.id}</td>
                          <td>{order.customer}</td>
                          <td>৳{order.total}</td>
                          <td>
                            <span className={`status-badge ${order.status}`}>
                              {order.status}
                            </span>
                          </td>
                          <td>{order.date}</td>
                          <td>
                            <button 
                              className="action-btn view"
                              onClick={() => handleViewOrderDetails(order)}
                              title="View Details"
                            >
                              <FaEye />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="no-orders">
                          <p>No orders found. Orders will appear here once customers start placing orders.</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="settings-section">
              <h3>Admin Settings</h3>
              <div className="settings-list">
                <div className="setting-item">
                  <h4>System Configuration</h4>
                  <p>Manage system-wide settings and configurations</p>
                  <button className="setting-btn">Configure</button>
                </div>
                <div className="setting-item">
                  <h4>Backup & Restore</h4>
                  <p>Create backups and restore system data</p>
                  <button className="setting-btn">Backup</button>
                </div>
                <div className="setting-item">
                  <h4>Security Settings</h4>
                  <p>Manage security policies and access controls</p>
                  <button className="setting-btn">Security</button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Form Modal */}
        {showUserForm && (
          <div className="user-form-modal">
            <div className="user-form-content">
              <div className="form-header">
                <h3>Edit User</h3>
                <button 
                  className="close-btn"
                  onClick={() => {
                    setShowUserForm(false);
                    setEditingUser(null);
                    setUserForm({
                      firstName: '',
                      lastName: '',
                      email: '',
                      role: 'user',
                      isActive: true
                    });
                  }}
                >
                  <FaTimes />
                </button>
              </div>

              <form onSubmit={handleUpdateUser}>
                <div className="form-row">
                  <div className="form-group">
                    <label>First Name</label>
                    <input
                      type="text"
                      name="firstName"
                      value={userForm.firstName}
                      onChange={handleUserFormChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Last Name</label>
                    <input
                      type="text"
                      name="lastName"
                      value={userForm.lastName}
                      onChange={handleUserFormChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={userForm.email}
                    onChange={handleUserFormChange}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Role</label>
                    <select
                      name="role"
                      value={userForm.role}
                      onChange={handleUserFormChange}
                      required
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>
                      <input
                        type="checkbox"
                        name="isActive"
                        checked={userForm.isActive}
                        onChange={handleUserFormChange}
                      />
                      Active Account
                    </label>
                  </div>
                </div>

                <div className="form-actions">
                  <button 
                    type="submit" 
                    className={`save-btn ${isLoading ? 'loading' : ''}`}
                    disabled={isLoading}
                  >
                    {isLoading ? 'Saving...' : (
                      <>
                        <FaSave />
                        Update User
                      </>
                    )}
                  </button>
                  <button 
                    type="button" 
                    className="cancel-btn"
                    onClick={() => {
                      setShowUserForm(false);
                      setEditingUser(null);
                    }}
                    disabled={isLoading}
                  >
                    <FaTimes />
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Product Form Modal */}
        {showProductForm && (
          <div className="product-form-modal">
            <div className="product-form-content">
              <div className="form-header">
                <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
                <button 
                  className="close-btn"
                  onClick={() => {
                    setShowProductForm(false);
                    setEditingProduct(null);
                    setProductForm({
                      name: '',
                      description: '',
                      brand: '',
                      category: '',
                      gender: '',
                      price: '',
                      images: [{ url: '', alt: '', isPrimary: true }],
                      colors: [{ name: '', hex: '#FFFFFF', available: true }],
                      sizes: [{ size: '', available: true, stock: 0 }]
                    });
                  }}
                >
                  <FaTimes />
                </button>
              </div>

              <form onSubmit={editingProduct ? handleUpdateProduct : handleAddProduct}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Product Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={productForm.name}
                      onChange={handleProductFormChange}
                      required
                      placeholder="Enter product name"
                    />
                  </div>
                  <div className="form-group">
                    <label>Brand *</label>
                    <input
                      type="text"
                      name="brand"
                      value={productForm.brand}
                      onChange={handleProductFormChange}
                      required
                      placeholder="Enter brand name"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Description *</label>
                  <textarea
                    name="description"
                    value={productForm.description}
                    onChange={handleProductFormChange}
                    rows="4"
                    required
                    placeholder="Enter product description"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Category *</label>
                    <select
                      name="category"
                      value={productForm.category}
                      onChange={handleProductFormChange}
                      required
                    >
                      <option value="">Select Category</option>
                      <option value="shirts">Shirts</option>
                      <option value="pants">Pants</option>
                      <option value="dresses">Dresses</option>
                      <option value="saree">Saree</option>
                      <option value="kurti">Kurti</option>
                      <option value="salwar">Salwar</option>
                      <option value="shoes">Shoes</option>
                      <option value="accessories">Accessories</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Gender *</label>
                    <select
                      name="gender"
                      value={productForm.gender}
                      onChange={handleProductFormChange}
                      required
                    >
                      <option value="">Select Gender</option>
                      <option value="women">Women</option>
                      <option value="men">Men</option>
                      <option value="kids">Kids</option>
                      <option value="unisex">Unisex</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Price (৳) *</label>
                  <input
                    type="number"
                    name="price"
                    value={productForm.price}
                    onChange={handleProductFormChange}
                    required
                    placeholder="Enter price"
                    min="0"
                    step="0.01"
                  />
                </div>

                <div className="form-section">
                  <h4>Product Images *</h4>
                  <div className="form-group">
                    <label>Product Images</label>
                    <div className="array-input">
                      {productForm.images.map((image, index) => (
                        <div key={index} className="array-item">
                          <div className="image-input-group">
                            <input
                              type="url"
                              value={image.url || ''}
                              onChange={(e) => updateImageItem(index, 'url', e.target.value)}
                              placeholder="https://example.com/image.jpg"
                            />
                            <input
                              type="text"
                              value={image.alt || ''}
                              onChange={(e) => updateImageItem(index, 'alt', e.target.value)}
                              placeholder="Image description"
                            />
                            <label className="checkbox-label">
                              <input
                                type="checkbox"
                                checked={image.isPrimary || false}
                                onChange={(e) => updateImageItem(index, 'isPrimary', e.target.checked)}
                              />
                              Primary
                            </label>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeArrayItem('images', index)}
                            className="remove-btn"
                          >
                            <FaTimes />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={addImageItem}
                        className="add-item-btn"
                      >
                        <FaImage /> Add Image
                      </button>
                    </div>
                  </div>
                </div>

                <div className="form-section">
                  <h4>Product Variants</h4>
                  <div className="form-group">
                    <label>Available Colors *</label>
                    <div className="array-input">
                      {productForm.colors.map((color, index) => (
                        <div key={index} className="array-item">
                          <div className="color-input-group">
                            <input
                              type="text"
                              value={color.name || ''}
                              onChange={(e) => updateColorItem(index, 'name', e.target.value)}
                              placeholder="Color name (e.g., Red, Blue)"
                            />
                            <input
                              type="color"
                              value={color.hex || '#FFFFFF'}
                              onChange={(e) => updateColorItem(index, 'hex', e.target.value)}
                              title="Select color"
                            />
                            <label className="checkbox-label">
                              <input
                                type="checkbox"
                                checked={color.available !== false}
                                onChange={(e) => updateColorItem(index, 'available', e.target.checked)}
                              />
                              Available
                            </label>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeArrayItem('colors', index)}
                            className="remove-btn"
                          >
                            <FaTimes />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={addColorItem}
                        className="add-item-btn"
                      >
                        <FaPlus /> Add Color
                      </button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Available Sizes *</label>
                    <div className="array-input">
                      {productForm.sizes.map((size, index) => (
                        <div key={index} className="array-item">
                          <div className="size-input-group">
                            <input
                              type="text"
                              value={size.size || ''}
                              onChange={(e) => updateSizeItem(index, 'size', e.target.value)}
                              placeholder="Size (e.g., S, M, L, XL)"
                            />
                            <input
                              type="number"
                              value={size.stock || 0}
                              onChange={(e) => updateSizeItem(index, 'stock', parseInt(e.target.value) || 0)}
                              placeholder="Stock quantity"
                              min="0"
                            />
                            <label className="checkbox-label">
                              <input
                                type="checkbox"
                                checked={size.available !== false}
                                onChange={(e) => updateSizeItem(index, 'available', e.target.checked)}
                              />
                              Available
                            </label>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeArrayItem('sizes', index)}
                            className="remove-btn"
                          >
                            <FaTimes />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={addSizeItem}
                        className="add-item-btn"
                      >
                        <FaPlus /> Add Size
                      </button>
                    </div>
                  </div>
                </div>

                <div className="form-actions">
                  <button 
                    type="submit" 
                    className={`save-btn ${isLoading ? 'loading' : ''}`}
                    disabled={isLoading}
                  >
                    {isLoading ? 'Saving...' : (
                      <>
                        <FaSave />
                        {editingProduct ? 'Update Product' : 'Add Product'}
                      </>
                    )}
                  </button>
                  <button 
                    type="button" 
                    className="cancel-btn"
                    onClick={() => {
                      setShowProductForm(false);
                      setEditingProduct(null);
                    }}
                    disabled={isLoading}
                  >
                    <FaTimes />
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* User Form Modal */}
        {showUserForm && (
          <div className="user-form-modal">
            <div className="user-form-content">
              <div className="form-header">
                <h3>Edit User</h3>
                <button 
                  className="close-btn"
                  onClick={() => {
                    setShowUserForm(false);
                    setEditingUser(null);
                    setUserForm({
                      firstName: '',
                      lastName: '',
                      email: '',
                      role: 'user',
                      isActive: true
                    });
                  }}
                >
                  <FaTimes />
                </button>
              </div>

              <form onSubmit={handleUpdateUser}>
                <div className="form-row">
                  <div className="form-group">
                    <label>First Name</label>
                    <input
                      type="text"
                      name="firstName"
                      value={userForm.firstName}
                      onChange={handleUserFormChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Last Name</label>
                    <input
                      type="text"
                      name="lastName"
                      value={userForm.lastName}
                      onChange={handleUserFormChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={userForm.email}
                    onChange={handleUserFormChange}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Role</label>
                    <select
                      name="role"
                      value={userForm.role}
                      onChange={handleUserFormChange}
                      required
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>
                      <input
                        type="checkbox"
                        name="isActive"
                        checked={userForm.isActive}
                        onChange={handleUserFormChange}
                      />
                      Active Account
                    </label>
                  </div>
                </div>

                <div className="form-actions">
                  <button 
                    type="submit" 
                    className={`save-btn ${isLoading ? 'loading' : ''}`}
                    disabled={isLoading}
                  >
                    {isLoading ? 'Saving...' : (
                      <>
                        <FaSave />
                        Update User
                      </>
                    )}
                  </button>
                  <button 
                    type="button" 
                    className="cancel-btn"
                    onClick={() => {
                      setShowUserForm(false);
                      setEditingUser(null);
                    }}
                    disabled={isLoading}
                  >
                    <FaTimes />
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Order Details Modal */}
        {showOrderDetails && selectedOrder && (
          <div className="order-details-modal">
            <div className="order-details-content">
              <div className="form-header">
                <h3>Order Details - {selectedOrder.id}</h3>
                <button 
                  className="close-btn"
                  onClick={() => {
                    setShowOrderDetails(false);
                    setSelectedOrder(null);
                    setOrderStatusForm({
                      status: '',
                      note: ''
                    });
                  }}
                >
                  <FaTimes />
                </button>
              </div>

              <div className="order-info">
                <div className="order-section">
                  <h4>Customer Information</h4>
                  <p><strong>Customer:</strong> {selectedOrder.customer}</p>
                  <p><strong>Order Date:</strong> {selectedOrder.date}</p>
                  <p><strong>Total Amount:</strong> ৳{selectedOrder.total}</p>
                </div>

                <div className="order-section">
                  <h4>Order Items</h4>
                  <div className="order-items">
                    {selectedOrder.items && Array.isArray(selectedOrder.items) && selectedOrder.items.length > 0 ? (
                      selectedOrder.items.map((item, index) => (
                        <div key={index} className="order-item">
                          <span>{item.name}</span>
                          <span>Qty: {item.quantity}</span>
                          <span>৳{item.price}</span>
                        </div>
                      ))
                    ) : (
                      <p>No items found in this order.</p>
                    )}
                  </div>
                </div>

                <div className="order-section">
                  <h4>Update Order Status</h4>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Status</label>
                      <select
                        name="status"
                        value={orderStatusForm.status}
                        onChange={handleOrderStatusChange}
                        required
                      >
                        <option value="">Select Status</option>
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="refunded">Refunded</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Note (Optional)</label>
                    <textarea
                      name="note"
                      value={orderStatusForm.note}
                      onChange={handleOrderStatusChange}
                      rows="3"
                      placeholder="Add a note about this status update..."
                    />
                  </div>
                </div>
              </div>

              <div className="form-actions">
                <button 
                  type="button" 
                  className={`save-btn ${isLoading ? 'loading' : ''}`}
                  onClick={handleUpdateOrderStatus}
                  disabled={isLoading}
                >
                  {isLoading ? 'Updating...' : (
                    <>
                      <FaCheckCircle />
                      Update Status
                    </>
                  )}
                </button>
                <button 
                  type="button" 
                  className="cancel-btn"
                  onClick={() => {
                    setShowOrderDetails(false);
                    setSelectedOrder(null);
                  }}
                  disabled={isLoading}
                >
                  <FaTimes />
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="admin-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <FaSignOutAlt />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel; 