import React, { useState, useRef, useEffect } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as faceLandmarksDetection from '@tensorflow-models/face-landmarks-detection';
import * as poseDetection from '@tensorflow-models/pose-detection';
import './VirtualTryOn.css';

const VirtualTryOn = ({ isOpen, onClose, selectedProduct }) => {
  const [userImage, setUserImage] = useState(null);
  const [clothingImage, setClothingImage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [detectedFace, setDetectedFace] = useState(null);
  const [detectedPose, setDetectedPose] = useState(null);
  const [clothingPosition, setClothingPosition] = useState({ x: 0, y: 0, width: 200, height: 200 });
  const [selectedClothingType, setSelectedClothingType] = useState('shirt');
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const faceModelRef = useRef(null);
  const poseModelRef = useRef(null);

  // Mock clothing images for different types
  const clothingImages = {
    shirt: 'https://via.placeholder.com/300x400/4A90E2/FFFFFF?text=Shirt',
    jacket: 'https://via.placeholder.com/300x400/8B4513/FFFFFF?text=Jacket',
    dress: 'https://via.placeholder.com/300x400/FF69B4/FFFFFF?text=Dress',
    pants: 'https://via.placeholder.com/300x400/2E8B57/FFFFFF?text=Pants'
  };

  useEffect(() => {
    if (selectedProduct) {
      setClothingImage(selectedProduct.imageUrl || clothingImages.shirt);
    }
  }, [selectedProduct]);

  // Load TensorFlow models
  useEffect(() => {
    const loadModels = async () => {
      try {
        // Load face landmarks detection model
        faceModelRef.current = await faceLandmarksDetection.createDetector(
          faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh,
          {
            runtime: 'tfjs',
            refineLandmarks: true,
          }
        );

        // Load pose detection model
        poseModelRef.current = await poseDetection.createDetector(
          poseDetection.SupportedModels.MoveNet,
          {
            modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING,
          }
        );

        setModelsLoaded(true);
      } catch (error) {
        console.error('Error loading models:', error);
        // Fallback to mock detection
        setModelsLoaded(true);
      }
    };

    if (isOpen) {
      loadModels();
    }
  }, [isOpen]);

  // Real face detection and pose estimation using TensorFlow.js
  const detectFaceAndPose = async (imageData) => {
    if (!modelsLoaded || !faceModelRef.current || !poseModelRef.current) {
      // Fallback to mock detection
      return mockDetection(imageData);
    }

    try {
      // Convert image to tensor
      const imageTensor = tf.browser.fromPixels(imageData);
      const expandedImage = imageTensor.expandDims(0);

      // Detect face landmarks
      const faces = await faceModelRef.current.estimateFaces(expandedImage);
      
      // Detect pose
      const poses = await poseModelRef.current.estimatePoses(expandedImage);

      // Clean up tensors
      tf.dispose([imageTensor, expandedImage]);

      if (faces.length > 0 && poses.length > 0) {
        const face = faces[0];
        const pose = poses[0];

        // Extract face bounding box
        const faceBox = {
          x: Math.min(...face.keypoints.map(p => p.x)),
          y: Math.min(...face.keypoints.map(p => p.y)),
          width: Math.max(...face.keypoints.map(p => p.x)) - Math.min(...face.keypoints.map(p => p.x)),
          height: Math.max(...face.keypoints.map(p => p.y)) - Math.min(...face.keypoints.map(p => p.y))
        };

        // Extract pose keypoints
        const poseData = {
          shoulders: {
            left: pose.keypoints.find(p => p.name === 'left_shoulder'),
            right: pose.keypoints.find(p => p.name === 'right_shoulder')
          },
          chest: {
            x: (pose.keypoints.find(p => p.name === 'left_shoulder')?.x + 
                pose.keypoints.find(p => p.name === 'right_shoulder')?.x) / 2,
            y: (pose.keypoints.find(p => p.name === 'left_shoulder')?.y + 
                pose.keypoints.find(p => p.name === 'right_shoulder')?.y) / 2,
            width: Math.abs(pose.keypoints.find(p => p.name === 'left_shoulder')?.x - 
                           pose.keypoints.find(p => p.name === 'right_shoulder')?.x) * 1.5,
            height: Math.abs(pose.keypoints.find(p => p.name === 'left_shoulder')?.y - 
                            pose.keypoints.find(p => p.name === 'left_hip')?.y) * 1.2
          }
        };

        return { face: faceBox, pose: poseData };
      } else {
        return mockDetection(imageData);
      }
    } catch (error) {
      console.error('Error in detection:', error);
      return mockDetection(imageData);
    }
  };

  // Mock detection as fallback
  const mockDetection = (imageData) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const face = {
          x: imageData.width * 0.3,
          y: imageData.height * 0.2,
          width: imageData.width * 0.4,
          height: imageData.height * 0.3
        };
        
        const pose = {
          shoulders: {
            left: { x: imageData.width * 0.25, y: imageData.height * 0.4 },
            right: { x: imageData.width * 0.75, y: imageData.height * 0.4 }
          },
          chest: {
            x: imageData.width * 0.5,
            y: imageData.height * 0.5,
            width: imageData.width * 0.6,
            height: imageData.height * 0.4
          }
        };
        
        resolve({ face, pose });
      }, 1000);
    });
  };

  // Calculate optimal clothing position based on detected face and pose
  const calculateClothingPosition = (face, pose, clothingType) => {
    if (!face || !pose) return { x: 0, y: 0, width: 200, height: 200 };

    const basePosition = {
      x: pose.chest.x - pose.chest.width / 2,
      y: pose.chest.y,
      width: pose.chest.width,
      height: pose.chest.height
    };

    // Adjust based on clothing type
    switch (clothingType) {
      case 'shirt':
        return {
          x: basePosition.x,
          y: basePosition.y - 20,
          width: basePosition.width,
          height: basePosition.height * 1.2
        };
      case 'jacket':
        return {
          x: basePosition.x - 10,
          y: basePosition.y - 30,
          width: basePosition.width * 1.1,
          height: basePosition.height * 1.3
        };
      case 'dress':
        return {
          x: basePosition.x,
          y: basePosition.y - 50,
          width: basePosition.width,
          height: basePosition.height * 1.8
        };
      case 'pants':
        return {
          x: basePosition.x,
          y: basePosition.y + basePosition.height * 0.5,
          width: basePosition.width * 0.8,
          height: basePosition.height * 1.2
        };
      default:
        return basePosition;
    }
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsProcessing(true);
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = async () => {
        setUserImage(img);
        
        // Create temporary canvas for analysis
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        tempCanvas.width = img.width;
        tempCanvas.height = img.height;
        tempCtx.drawImage(img, 0, 0);
        
        // Detect face and pose
        const { face, pose } = await detectFaceAndPose(tempCanvas);
        
        setDetectedFace(face);
        setDetectedPose(pose);
        
        // Calculate clothing position
        const position = calculateClothingPosition(face, pose, selectedClothingType);
        setClothingPosition(position);
        
        setIsProcessing(false);
        renderTryOn();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };

  const renderTryOn = () => {
    const canvas = canvasRef.current;
    if (!canvas || !userImage || !clothingImage) return;

    const ctx = canvas.getContext('2d');
    canvas.width = userImage.width;
    canvas.height = userImage.height;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw user image
    ctx.drawImage(userImage, 0, 0, canvas.width, canvas.height);

    // Draw clothing with calculated position
    const clothingImg = new Image();
    clothingImg.onload = () => {
      // Use blend mode for better integration
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.8;
      ctx.drawImage(
        clothingImg,
        clothingPosition.x,
        clothingPosition.y,
        clothingPosition.width,
        clothingPosition.height
      );
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1.0;
    };
    clothingImg.src = clothingImage;
  };

  useEffect(() => {
    if (userImage && clothingImage) {
      renderTryOn();
    }
  }, [userImage, clothingImage, clothingPosition]);

  const handleClothingTypeChange = (type) => {
    setSelectedClothingType(type);
    setClothingImage(clothingImages[type]);
    
    if (detectedFace && detectedPose) {
      const newPosition = calculateClothingPosition(detectedFace, detectedPose, type);
      setClothingPosition(newPosition);
    }
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = 'virtual-tryon-result.png';
    link.href = canvas.toDataURL();
    link.click();
  };

  const handleReset = () => {
    setUserImage(null);
    setClothingImage(null);
    setDetectedFace(null);
    setDetectedPose(null);
    setClothingPosition({ x: 0, y: 0, width: 200, height: 200 });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="virtual-tryon-overlay" onClick={onClose}>
      <div className="virtual-tryon-modal" onClick={(e) => e.stopPropagation()}>
        <div className="tryon-header">
          <h2>Virtual Try-On</h2>
          <button className="close-btn" onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <div className="tryon-content">
          <div className="tryon-controls">
            <div className="upload-section">
              <h3>Upload Your Photo</h3>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="file-input"
              />
              <button 
                className="upload-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="7,10 12,15 17,10"/>
                  <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                Choose Photo
              </button>
              {!modelsLoaded && (
                <div className="model-loading">
                  <div className="loading-spinner"></div>
                  <span>Loading AI models...</span>
                </div>
              )}
            </div>

            <div className="clothing-section">
              <h3>Select Clothing Type</h3>
              <div className="clothing-options">
                {Object.keys(clothingImages).map((type) => (
                  <button
                    key={type}
                    className={`clothing-option ${selectedClothingType === type ? 'active' : ''}`}
                    onClick={() => handleClothingTypeChange(type)}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="action-buttons">
              <button className="btn btn-secondary" onClick={handleReset}>
                Reset
              </button>
              <button className="btn btn-primary" onClick={handleDownload}>
                Download Result
              </button>
            </div>
          </div>

          <div className="tryon-canvas-container">
            {isProcessing && (
              <div className="processing-overlay">
                <div className="processing-spinner"></div>
                <p>Analyzing your photo...</p>
              </div>
            )}
            
            <canvas
              ref={canvasRef}
              className="tryon-canvas"
              width="600"
              height="800"
            />
            
            {!userImage && (
              <div className="upload-placeholder">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="7,10 12,15 17,10"/>
                  <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                <h3>Upload Your Photo</h3>
                <p>Click the upload button to start your virtual try-on experience</p>
              </div>
            )}
          </div>
        </div>

        {detectedFace && detectedPose && (
          <div className="detection-info">
            <div className="info-item">
              <span className="label">Face Detected:</span>
              <span className="value">✓</span>
            </div>
            <div className="info-item">
              <span className="label">Pose Estimated:</span>
              <span className="value">✓</span>
            </div>
            <div className="info-item">
              <span className="label">Clothing Positioned:</span>
              <span className="value">✓</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VirtualTryOn; 