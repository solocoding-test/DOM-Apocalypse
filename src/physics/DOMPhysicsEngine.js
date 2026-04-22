import Matter from 'matter-js';

const {
  Engine,
  World,
  Bodies,
  Body,
  Events,
  Composite,
  Runner,
  Render,
  Mouse,
  MouseConstraint,
  Vector
} = Matter;

class DOMPhysicsEngine {
  constructor() {
    this.engine = Engine.create();
    this.runner = Runner.create();
    this.world = this.engine.world;
    this.bodiesMap = new Map();
    this.elementMap = new Map();
    this.originalStyles = new Map();
    this.isActive = false;
    this.animationFrameId = null;
    this.lastTimestamp = 0;
    this.blackhole = null;
    this.blackholeElement = null;
    this.isDraggingBlackhole = false;
    this.mutationObserver = null;
    this.scheduledUpdates = new Set();
    this.updateFrameId = null;
    
    this.world.gravity.y = 0.5;
    this.world.gravity.scale = 0.002;
  }

  init(container) {
    this.container = container;
    this.setupBoundaries();
    this.setupMutationObserver();
  }

  setupBoundaries() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const thickness = 100;

    this.ground = Bodies.rectangle(width / 2, height + thickness / 2, width, thickness, {
      isStatic: true,
      label: 'ground'
    });

    this.leftWall = Bodies.rectangle(-thickness / 2, height / 2, thickness, height * 3, {
      isStatic: true,
      label: 'wall'
    });

    this.rightWall = Bodies.rectangle(width + thickness / 2, height / 2, thickness, height * 3, {
      isStatic: true,
      label: 'wall'
    });

    this.ceiling = Bodies.rectangle(width / 2, -thickness / 2, width, thickness, {
      isStatic: true,
      label: 'ceiling'
    });

    Composite.add(this.world, [this.ground, this.leftWall, this.rightWall, this.ceiling]);
  }

  setupMutationObserver() {
    this.mutationObserver = new MutationObserver((mutations) => {
      if (!this.isActive) return;
      
      for (const mutation of mutations) {
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach(node => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              this.scheduleElementCheck(node);
            }
          });
        }
      }
    });

    this.mutationObserver.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  scheduleElementCheck(element) {
    this.scheduledUpdates.add(element);
    if (!this.updateFrameId) {
      this.updateFrameId = requestAnimationFrame(() => {
        this.processScheduledUpdates();
      });
    }
  }

  processScheduledUpdates() {
    this.scheduledUpdates.forEach(element => {
      this.checkAndAddElement(element);
    });
    this.scheduledUpdates.clear();
    this.updateFrameId = null;
  }

  checkAndAddElement(element) {
    if (this.elementMap.has(element)) return;
    
    const selectors = ['div', 'img', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'a', 'button', 'li', 'header', 'section', 'article', 'aside', 'footer', 'nav', 'ul', 'ol', 'pre', 'code', 'blockquote', 'figure', 'figcaption'];
    
    if (selectors.some(sel => element.matches && element.matches(sel))) {
      this.createBodyForElement(element);
    }
    
    element.querySelectorAll && element.querySelectorAll(selectors.join(', ')).forEach(child => {
      if (!this.elementMap.has(child)) {
        this.createBodyForElement(child);
      }
    });
  }

  createBodyForElement(element) {
    if (this.elementMap.has(element)) return;
    if (element.closest('[data-physics-ignore]')) return;
    if (element === this.blackholeElement) return;
    
    const rect = element.getBoundingClientRect();
    if (rect.width < 5 || rect.height < 5) return;
    if (rect.width > window.innerWidth * 0.9 && rect.height > window.innerHeight * 0.9) return;
    
    const originalStyle = {
      position: element.style.position,
      top: element.style.top,
      left: element.style.left,
      transform: element.style.transform,
      transition: element.style.transition,
      zIndex: element.style.zIndex,
      willChange: element.style.willChange,
      pointerEvents: element.style.pointerEvents
    };
    this.originalStyles.set(element, originalStyle);
    
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const density = this.calculateDensity(element);
    const friction = this.calculateFriction(element);
    
    const bodyOptions = {
      friction: friction,
      frictionAir: 0.02,
      restitution: 0.3,
      density: density,
      label: element.tagName.toLowerCase(),
      isStatic: false
    };
    
    let body;
    if (element.tagName === 'IMG' || element.querySelector('img')) {
      body = Bodies.rectangle(centerX, centerY, rect.width, rect.height, bodyOptions);
    } else if (this.isTextElement(element)) {
      body = Bodies.rectangle(centerX, centerY, rect.width, rect.height, {
        ...bodyOptions,
        density: density * 0.7,
        frictionAir: 0.03
      });
    } else {
      body = Bodies.rectangle(centerX, centerY, rect.width, rect.height, bodyOptions);
    }
    
    this.bodiesMap.set(body, element);
    this.elementMap.set(element, body);
    
    element.style.position = 'fixed';
    element.style.top = '0';
    element.style.left = '0';
    element.style.margin = '0';
    element.style.transition = 'none';
    element.style.willChange = 'transform';
    element.style.pointerEvents = 'none';
    element.style.zIndex = '1000';
    
    if (element.parentElement && element.parentElement !== document.body) {
      const placeholder = document.createElement('div');
      placeholder.style.display = 'none';
      placeholder.dataset.physicsPlaceholder = 'true';
      element.physicsPlaceholder = placeholder;
      element.parentNode.replaceChild(placeholder, element);
      document.body.appendChild(element);
    }
    
    this.applyInitialImpulse(body, element);
    
    Composite.add(this.world, body);
    
    return body;
  }

  isTextElement(element) {
    const textTags = ['P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'SPAN', 'A', 'LI', 'CODE', 'PRE', 'BLOCKQUOTE'];
    return textTags.includes(element.tagName) || 
           (element.childNodes.length > 0 && 
            Array.from(element.childNodes).some(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim()));
  }

  calculateDensity(element) {
    const tag = element.tagName.toLowerCase();
    if (['img', 'video', 'figure'].includes(tag)) return 0.005;
    if (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tag)) return 0.003;
    if (['p', 'span', 'a', 'li', 'code', 'pre'].includes(tag)) return 0.001;
    if (['button', 'input', 'select'].includes(tag)) return 0.004;
    return 0.002;
  }

  calculateFriction(element) {
    const tag = element.tagName.toLowerCase();
    if (['img', 'video'].includes(tag)) return 0.1;
    if (['button', 'a', 'span'].includes(tag)) return 0.05;
    return 0.1;
  }

  applyInitialImpulse(body, element) {
    const randomAngle = Math.random() * Math.PI * 2;
    const randomForce = 0.01 + Math.random() * 0.05;
    
    const force = {
      x: Math.cos(randomAngle) * randomForce,
      y: Math.sin(randomAngle) * randomForce
    };
    
    Body.applyForce(body, body.position, force);
    
    const randomTorque = (Math.random() - 0.5) * 0.02;
    Body.setAngularVelocity(body, randomTorque);
  }

  captureAllElements() {
    const selectors = [
      'div:not([data-physics-placeholder])',
      'img',
      'p',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'a',
      'button',
      'li',
      'header',
      'section',
      'article',
      'aside',
      'footer',
      'nav',
      'ul:not([data-physics-ignore])',
      'ol',
      'pre',
      'code',
      'blockquote',
      'figure',
      'figcaption',
      'span:not([data-physics-ignore])'
    ];
    
    const elements = document.querySelectorAll(selectors.join(', '));
    
    const sortedElements = Array.from(elements).sort((a, b) => {
      return (b.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1;
    });
    
    const uniqueElements = [];
    const seen = new Set();
    
    for (const element of sortedElements) {
      let hasPhysicsParent = false;
      let parent = element.parentElement;
      while (parent) {
        if (seen.has(parent)) {
          hasPhysicsParent = true;
          break;
        }
        parent = parent.parentElement;
      }
      
      if (!hasPhysicsParent && !seen.has(element)) {
        uniqueElements.push(element);
        seen.add(element);
      }
    }
    
    uniqueElements.forEach(element => {
      try {
        this.createBodyForElement(element);
      } catch (e) {
        console.warn('Failed to create body for element:', element, e);
      }
    });
  }

  createBlackhole(x, y) {
    if (this.blackhole) {
      this.removeBlackhole();
    }
    
    const radius = 50;
    
    this.blackhole = Bodies.circle(x, y, radius, {
      isStatic: true,
      label: 'blackhole',
      render: {
        fillStyle: '#000'
      }
    });
    
    const element = document.createElement('div');
    element.className = 'physics-blackhole';
    element.style.cssText = `
      position: fixed;
      width: ${radius * 2}px;
      height: ${radius * 2}px;
      border-radius: 50%;
      background: radial-gradient(circle, #000 0%, #1a0033 50%, transparent 70%);
      box-shadow: 0 0 30px 10px rgba(138, 43, 226, 0.5),
                  0 0 60px 20px rgba(138, 43, 226, 0.3),
                  inset 0 0 30px rgba(0, 0, 0, 0.8);
      pointer-events: auto;
      cursor: grab;
      z-index: 9999;
      transform: translate(-50%, -50%);
      animation: blackholePulse 2s ease-in-out infinite;
    `;
    
    element.addEventListener('mousedown', (e) => {
      e.preventDefault();
      this.isDraggingBlackhole = true;
      element.style.cursor = 'grabbing';
    });
    
    document.body.appendChild(element);
    this.blackholeElement = element;
    Composite.add(this.world, this.blackhole);
    
    this.updateBlackholePosition(x, y);
    
    return this.blackhole;
  }

  removeBlackhole() {
    if (this.blackhole) {
      Composite.remove(this.world, this.blackhole);
      this.blackhole = null;
    }
    if (this.blackholeElement) {
      this.blackholeElement.remove();
      this.blackholeElement = null;
    }
    this.isDraggingBlackhole = false;
  }

  updateBlackholePosition(x, y) {
    if (this.blackhole) {
      Body.setPosition(this.blackhole, { x, y });
    }
    if (this.blackholeElement) {
      this.blackholeElement.style.left = `${x}px`;
      this.blackholeElement.style.top = `${y}px`;
    }
  }

  applyBlackholeGravity() {
    if (!this.blackhole) return;
    
    const blackholePos = this.blackhole.position;
    const gravityStrength = 0.008;
    const maxDistance = 400;
    
    this.bodiesMap.forEach((element, body) => {
      if (body.isStatic) return;
      
      const dx = blackholePos.x - body.position.x;
      const dy = blackholePos.y - body.position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < 20) {
        Body.setPosition(body, {
          x: blackholePos.x + (Math.random() - 0.5) * 10,
          y: blackholePos.y + (Math.random() - 0.5) * 10
        });
        Body.setVelocity(body, { x: 0, y: 0 });
        return;
      }
      
      if (distance < maxDistance) {
        const force = gravityStrength / (distance * distance) * 10000;
        const angle = Math.atan2(dy, dx);
        
        const gravityForce = {
          x: Math.cos(angle) * force,
          y: Math.sin(angle) * force
        };
        
        Body.applyForce(body, body.position, gravityForce);
        
        const torque = (Math.random() - 0.5) * 0.001;
        Body.setAngularVelocity(body, body.angularVelocity + torque);
      }
    });
  }

  setupMouseInteraction() {
    const handleMouseMove = (e) => {
      if (this.isDraggingBlackhole) {
        this.updateBlackholePosition(e.clientX, e.clientY);
      }
    };
    
    const handleMouseUp = () => {
      if (this.isDraggingBlackhole && this.blackholeElement) {
        this.isDraggingBlackhole = false;
        this.blackholeElement.style.cursor = 'grab';
      }
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    
    this.mouseCleanup = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }

  start() {
    if (this.isActive) return;
    
    this.isActive = true;
    
    this.captureAllElements();
    
    this.createBlackhole(window.innerWidth / 2, window.innerHeight / 2);
    
    this.setupMouseInteraction();
    
    Runner.run(this.runner, this.engine);
    
    this.lastTimestamp = performance.now();
    this.syncLoop();
    
    document.documentElement.classList.add('physics-active');
  }

  stop() {
    if (!this.isActive) return;
    
    this.isActive = false;
    
    Runner.stop(this.runner);
    
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    
    this.removeBlackhole();
    
    if (this.mouseCleanup) {
      this.mouseCleanup();
      this.mouseCleanup = null;
    }
    
    this.bodiesMap.forEach((element, body) => {
      Composite.remove(this.world, body);
      
      const originalStyle = this.originalStyles.get(element);
      if (originalStyle) {
        element.style.position = originalStyle.position;
        element.style.top = originalStyle.top;
        element.style.left = originalStyle.left;
        element.style.transform = originalStyle.transform;
        element.style.transition = originalStyle.transition;
        element.style.zIndex = originalStyle.zIndex;
        element.style.willChange = originalStyle.willChange;
        element.style.pointerEvents = originalStyle.pointerEvents;
      }
      
      if (element.physicsPlaceholder) {
        element.physicsPlaceholder.parentNode.replaceChild(element, element.physicsPlaceholder);
        delete element.physicsPlaceholder;
      }
    });
    
    this.bodiesMap.clear();
    this.elementMap.clear();
    this.originalStyles.clear();
    
    document.documentElement.classList.remove('physics-active');
  }

  syncLoop() {
    if (!this.isActive) return;
    
    this.applyBlackholeGravity();
    this.syncBodiesToDOM();
    
    this.animationFrameId = requestAnimationFrame(() => this.syncLoop());
  }

  syncBodiesToDOM() {
    this.bodiesMap.forEach((element, body) => {
      if (!element || !element.isConnected) return;
      
      const { x, y } = body.position;
      const angle = body.angle;
      
      const transform = `translate(${x - element.offsetWidth / 2}px, ${y - element.offsetHeight / 2}px) rotate(${angle}rad)`;
      
      element.style.transform = transform;
    });
  }

  updateBoundaries() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const thickness = 100;
    
    if (this.ground) {
      Body.setPosition(this.ground, { x: width / 2, y: height + thickness / 2 });
    }
    if (this.rightWall) {
      Body.setPosition(this.rightWall, { x: width + thickness / 2, y: height / 2 });
    }
  }

  destroy() {
    this.stop();
    
    if (this.mutationObserver) {
      this.mutationObserver.disconnect();
      this.mutationObserver = null;
    }
    
    Composite.clear(this.world);
    Engine.clear(this.engine);
  }
}

const style = document.createElement('style');
style.textContent = `
  @keyframes blackholePulse {
    0%, 100% {
      box-shadow: 0 0 30px 10px rgba(138, 43, 226, 0.5),
                  0 0 60px 20px rgba(138, 43, 226, 0.3),
                  inset 0 0 30px rgba(0, 0, 0, 0.8);
    }
    50% {
      box-shadow: 0 0 40px 15px rgba(138, 43, 226, 0.7),
                  0 0 80px 30px rgba(138, 43, 226, 0.4),
                  inset 0 0 40px rgba(0, 0, 0, 0.9);
    }
  }
  
  html.physics-active,
  html.physics-active body {
    overflow: hidden !important;
  }
`;
document.head.appendChild(style);

export default DOMPhysicsEngine;
