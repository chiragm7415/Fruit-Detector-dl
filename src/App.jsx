import React, { useState, useRef, useEffect } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, ImageIcon, Search, RefreshCw, CheckCircle2, AlertCircle, Cpu, BarChart3 } from 'lucide-react';
import ChatBot from './components/ChatBot';
import './index.css';

// Fruits common in COCO dataset
const FRUIT_CLASSES = ['apple', 'banana', 'orange', 'broccoli', 'carrot', 'strawberry', 'mango'];

function App() {
  const [model, setModel] = useState(null);
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [predictions, setPredictions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDetecting, setIsDetecting] = useState(false);
  const [error, setError] = useState(null);

  const imageRef = useRef();
  const canvasRef = useRef();

  useEffect(() => {
    async function loadModel() {
      try {
        setIsLoading(true);
        await tf.ready();
        const loadedModel = await cocoSsd.load();
        setModel(loadedModel);
        setIsLoading(false);
      } catch (err) {
        console.error("Failed to load model:", err);
        setError("AI Engine failed to initialize. Please check your connection.");
        setIsLoading(false);
      }
    }
    loadModel();
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setImage(file);
      setPredictions([]);
      
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
  };

  const detectFruits = async () => {
    if (!model || !imageRef.current) return;

    setIsDetecting(true);
    try {
      // Small timeout to allow the UI to show 'Analyzing'
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const results = await model.detect(imageRef.current);
      // Filter for fruits or high-confidence items
      const fruitResults = results.filter(res => 
        FRUIT_CLASSES.includes(res.class) || (res.score > 0.6 && !['person', 'cell phone', 'laptop'].includes(res.class))
      );
      
      setPredictions(fruitResults);
      drawBoundingBoxes(fruitResults);
    } catch (err) {
      console.error("Detection error:", err);
      setError("Analysis failed. Try a different image.");
    } finally {
      setIsDetecting(false);
    }
  };

  const drawBoundingBoxes = (results) => {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    
    canvas.width = img.clientWidth;
    canvas.height = img.clientHeight;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const scaleX = canvas.width / img.naturalWidth;
    const scaleY = canvas.height / img.naturalHeight;

    results.forEach((prediction, index) => {
      const [x, y, width, height] = prediction.bbox;
      const color = `hsl(${index * 45 + 180}, 100%, 50%)`;
      
      // Draw smooth rectangle
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(x * scaleX, y * scaleY, width * scaleX, height * scaleY);
      ctx.setLineDash([]);

      // Draw label badge
      ctx.fillStyle = color;
      const label = `${prediction.class} ${Math.round(prediction.score * 100)}%`;
      const labelWidth = ctx.measureText(label).width + 10;
      ctx.fillRect(x * scaleX, y * scaleY - 25, labelWidth, 25);

      ctx.fillStyle = '#000';
      ctx.font = '600 12px Inter';
      ctx.fillText(label, x * scaleX + 5, y * scaleY - 8);
    });
  };

  return (
    <div className="app-container">
      <AnimatePresence>
        {isLoading && (
          <motion.div 
            className="loading-overlay"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="spinner"></div>
            <motion.h2
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              Waking up AI Engine...
            </motion.h2>
            <p style={{ color: 'var(--text-dim)', marginTop: '0.5rem' }}>This might take a moment on first load.</p>
          </motion.div>
        )}
      </AnimatePresence>

      <header>
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <h1>FruitVision AI</h1>
          <p>Advanced Computer Vision for Botanical Identification</p>
        </motion.div>
      </header>

      <main className="main-card">
        {!previewUrl ? (
          <motion.div 
            className="upload-section"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => document.getElementById('file-upload').click()}
          >
            <Upload className="upload-icon" />
            <h2>Select Image to Analyze</h2>
            <p style={{ marginTop: '0.5rem' }}>Drag & drop or click to explore</p>
            <input 
              id="file-upload" 
              type="file" 
              hidden 
              accept="image/*" 
              onChange={handleImageUpload} 
            />
          </motion.div>
        ) : (
          <div className="detection-container">
            <div className="image-preview-container">
              <img 
                ref={imageRef}
                src={previewUrl} 
                alt="Upload preview" 
                className="preview-image"
                onLoad={() => {
                  setTimeout(detectFruits, 500);
                }}
              />
              <canvas ref={canvasRef} className="detection-canvas" />
            </div>

            <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
              <div className="stats-grid" style={{ flex: 2 }}>
                <div className="stat-card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <BarChart3 size={20} color="var(--primary)" />
                    <p className="stat-label">Detected</p>
                  </div>
                  <p className="stat-value">{predictions.length}</p>
                </div>
                <div className="stat-card">
                   <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Cpu size={20} color="var(--primary)" />
                    <p className="stat-label">Model Status</p>
                  </div>
                  <p className="stat-value" style={{ fontSize: '1.2rem' }}>
                    {isDetecting ? 'Processing...' : 'Ready'}
                  </p>
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <button className="btn btn-secondary" onClick={() => setPreviewUrl(null)}>
                  <RefreshCw size={18} /> Clear
                </button>
                <button className="btn" onClick={detectFruits} disabled={isDetecting}>
                  <Search size={18} /> Analyze Again
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {predictions.length > 0 ? (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  key="results"
                >
                  <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <CheckCircle2 color="var(--primary)" /> Identified Species
                  </h3>
                  <div className="results-list">
                    {predictions.map((pred, i) => (
                      <motion.div 
                        key={i} 
                        className="tag"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                      >
                        {pred.class.toUpperCase()} - {Math.round(pred.score * 100)}% Match
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              ) : !isDetecting && (
                <motion.div 
                  className="stat-card" 
                  style={{ border: '1px solid rgba(255, 0, 128, 0.3)' }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <p style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <AlertCircle color="var(--accent)" /> No common fruits detected. Try a clearer image!
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </main>

      <footer style={{ marginTop: 'auto', padding: '3rem 0', textAlign: 'center', color: 'var(--text-dim)' }}>
        <p>© 2026 FruitVision Advanced Systems • Powered by Neural Networks</p>
      </footer>

      <ChatBot predictions={predictions} />
    </div>
  );
}

export default App;
