import React, { useState, useRef } from 'react';
import { FaCamera, FaTimes, FaUpload, FaExchangeAlt, FaShoppingCart, FaImage, FaUser, FaTshirt, FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import { MdCameraAlt, MdClose, MdUpload, MdSwapHoriz, MdShoppingCart, MdImage, MdPerson, MdCheckroom, MdArrowBack, MdArrowForward } from 'react-icons/md';
import { BsCamera, BsX, BsUpload, BsArrowLeftRight, BsCart3, BsImage, BsPerson, BsTshirt, BsArrowLeft, BsArrowRight } from 'react-icons/bs';
import { HiOutlineCamera, HiOutlineX, HiOutlineUpload, HiOutlineSwitchHorizontal, HiOutlineShoppingCart, HiOutlinePhotograph, HiOutlineUser, HiOutlineCollection, HiOutlineArrowLeft, HiOutlineArrowRight } from 'react-icons/hi';
import { IoCameraOutline, IoCloseOutline, IoCloudUploadOutline, IoSwapHorizontalOutline, IoCartOutline, IoImageOutline, IoPersonOutline, IoShirtOutline, IoArrowBackOutline, IoArrowForwardOutline } from 'react-icons/io5';
import './VirtualTryOn.css';

const VirtualTryOn = ({ isOpen, onClose }) => {
  const [uploadedImage, setUploadedImage] = useState(null);
  const [currentProduct, setCurrentProduct] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef(null);

  // Sample products for try-on
  const products = [
    {
      id: 1,
      name: "Traditional Red Saree",
      category: "Traditional",
      image: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400&h=500&fit=crop",
      price: 2500
    },
    {
      id: 2,
      name: "Modern Blue Kurta",
      category: "Ethnic",
      image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=500&fit=crop",
      price: 1800
    },
    {
      id: 3,
      name: "Casual White Shirt",
      category: "Casual",
      image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&h=500&fit=crop",
      price: 1200
    },
    {
      id: 4,
      name: "Elegant Black Dress",
      category: "Party",
      image: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&h=500&fit=crop",
      price: 3200
    },
    {
      id: 5,
      name: "Designer Green Kurta",
      category: "Designer",
      image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=400&h=500&fit=crop",
      price: 4500
    }
  ];

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImage(e.target.result);
        setCurrentProduct(products[0]); // Set first product as default
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProductSelect = (product) => {
    setCurrentProduct(product);
  };

  const handleClose = () => {
    setUploadedImage(null);
    setCurrentProduct(null);
        setIsProcessing(false);
    onClose();
  };

  const renderTryOn = () => {
    if (!uploadedImage || !currentProduct) return null;

    return (
      <div className="try-on-result">
        <div className="result-container">
          <img 
            src={uploadedImage} 
            alt="Your photo" 
            className="user-photo"
          />
          <div className="product-overlay">
            <img 
              src={currentProduct.image} 
              alt={currentProduct.name}
              className="product-image"
            />
          </div>
        </div>
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="virtual-tryon-overlay" onClick={handleClose}>
      <div className="virtual-tryon-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="tryon-header">
          <div className="header-content">
            <div className="header-title">
              <div className="tryon-icon">
                <FaCamera />
              </div>
              <div>
          <h2>Virtual Try-On</h2>
                <p>Upload your photo and try our products virtually</p>
              </div>
            </div>
            <button className="close-button" onClick={handleClose}>
              <FaTimes />
          </button>
          </div>
        </div>

        <div className="tryon-content">
          {!uploadedImage ? (
            /* Upload Section */
            <div className="upload-section">
              <div className="upload-area">
                <div className="upload-icon">
                  <FaUpload />
                </div>
              <h3>Upload Your Photo</h3>
                <p>Choose a clear photo of yourself to try on our products virtually</p>
              <button 
                className="upload-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                Choose Photo
              </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  accept="image/*"
                  style={{ display: 'none' }}
                />
              </div>
              <div className="upload-tips">
                <h4>Tips for best results:</h4>
                <ul>
                  <li>Use a clear, well-lit photo</li>
                  <li>Stand against a plain background</li>
                  <li>Wear form-fitting clothes</li>
                  <li>Face the camera directly</li>
                </ul>
                </div>
            </div>
          ) : (
            /* Try-On Section */
            <div className="tryon-section">
              <div className="main-display">
                <div className="display-header">
                  <h3>Your Virtual Try-On</h3>
                  <button className="change-photo-btn" onClick={() => fileInputRef.current?.click()}>
                    <FaExchangeAlt />
                    Change Photo
                  </button>
              </div>
                <div className="try-on-display">
                  {renderTryOn()}
            </div>
                <div className="product-info">
                  <h4>{currentProduct?.name}</h4>
                  <p className="product-category">{currentProduct?.category}</p>
                  <button className="add-to-cart-btn">
                    <FaShoppingCart />
                    Add to Cart - ৳{currentProduct?.price}
              </button>
            </div>
          </div>

              <div className="product-selector">
                <h4>Try Different Products</h4>
                <div className="product-grid">
                  {products.map((product) => (
                    <button
                      key={product.id}
                      className={`product-thumbnail ${currentProduct?.id === product.id ? 'active' : ''}`}
                      onClick={() => handleProductSelect(product)}
                    >
                      <img src={product.image} alt={product.name} className="thumbnail-image" />
                      <div className="thumbnail-info">
                        <span className="product-name">{product.name}</span>
                        <span className="product-category">{product.category}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
              </div>
            )}
        </div>

        {/* Processing Indicator */}
        {isProcessing && (
          <div className="processing-overlay">
            <div className="processing-spinner">
              <div className="spinner"></div>
              <p>Processing your try-on...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VirtualTryOn; 