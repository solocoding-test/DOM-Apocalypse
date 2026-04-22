import React, { useEffect, useRef, useState, useCallback } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import ArticleContent from './components/ArticleContent';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import DOMPhysicsEngine from './physics/DOMPhysicsEngine';
import './App.css';

function App() {
  const physicsEngineRef = useRef(null);
  const isPhysicsActiveRef = useRef(false);
  const [isPhysicsActive, setIsPhysicsActive] = useState(false);
  const [showHint, setShowHint] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowHint(false);
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  const togglePhysics = useCallback(() => {
    if (!physicsEngineRef.current) return;

    if (isPhysicsActiveRef.current) {
      physicsEngineRef.current.stop();
      isPhysicsActiveRef.current = false;
      setIsPhysicsActive(false);
    } else {
      physicsEngineRef.current.start();
      isPhysicsActiveRef.current = true;
      setIsPhysicsActive(true);
    }
  }, []);

  useEffect(() => {
    const physicsEngine = new DOMPhysicsEngine();
    physicsEngine.init(document.getElementById('root'));
    physicsEngineRef.current = physicsEngine;

    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        togglePhysics();
      }
      
      if (e.key === 'Escape' && isPhysicsActiveRef.current) {
        e.preventDefault();
        togglePhysics();
      }
    };

    const handleResize = () => {
      if (physicsEngineRef.current && physicsEngineRef.current.isActive) {
        physicsEngineRef.current.updateBoundaries();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
      if (physicsEngineRef.current) {
        physicsEngineRef.current.destroy();
      }
    };
  }, [togglePhysics]);

  return (
    <>
      <Header />
      
      <main className="main-content">
        <Hero />
        
        <div className="content-layout">
          <ArticleContent />
          <Sidebar />
        </div>
      </main>
      
      <Footer />

      {showHint && !isPhysicsActive && (
        <div className="physics-hint-banner">
          <span className="hint-icon">🎮</span>
          <span className="hint-text">
            按 <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>A</kbd> 触发物理沙盒崩溃模式
          </span>
          <button 
            className="hint-close" 
            onClick={() => setShowHint(false)}
          >
            ×
          </button>
        </div>
      )}

      {isPhysicsActive && (
        <div className="physics-active-indicator">
          <div className="indicator-pulse"></div>
          <span>物理沙盒模式已激活</span>
          <span className="esc-hint">按 ESC 退出</span>
        </div>
      )}
    </>
  );
}

export default App;
