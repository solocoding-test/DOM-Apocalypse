import Matter from 'matter-js';

const {
  Engine,
  World,
  Bodies,
  Body,
  Composite,
  Runner,
  Vector
} = Matter;

class DOMPhysicsEngine {
  constructor() {
    this.engine = Engine.create();
    this.runner = Runner.create();
    this.world = this.engine.world;
    this.bodiesMap = new Map();
    this.elementMap = new Map();
    this.elementData = new Map();
    this.isActive = false;
    this.animationFrameId = null;
    this.blackhole = null;
    this.blackholeElement = null;
    this.isDraggingBlackhole = false;
    this.mutationObserver = null;
    
    this.world.gravity.y = 0.8;
    this.world.gravity.scale = 0.001;
  }

  init() {
    this.setupBoundaries();
  }

  setupBoundaries() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const thickness = 200;

    this.ground = Bodies.rectangle(width / 2, height + thickness / 2, width, thickness, {
      isStatic: true,
      label: 'ground',
      friction: 1,
      restitution: 0.3
    });

    this.leftWall = Bodies.rectangle(-thickness / 2, height / 2, thickness, height * 3, {
      isStatic: true,
      label: 'wall',
      friction: 1
    });

    this.rightWall = Bodies.rectangle(width + thickness / 2, height / 2, thickness, height * 3, {
      isStatic: true,
      label: 'wall',
      friction: 1
    });

    this.ceiling = Bodies.rectangle(width / 2, -thickness / 2, width, thickness, {
      isStatic: true,
      label: 'ceiling',
      friction: 1
    });

    Composite.add(this.world, [this.ground, this.leftWall, this.rightWall, this.ceiling]);
  }

  saveElementState(element) {
    const data = {
      style: {
        position: element.style.position,
        top: element.style.top,
        left: element.style.left,
        right: element.style.right,
        bottom: element.style.bottom,
        transform: element.style.transform,
        transition: element.style.transition,
        zIndex: element.style.zIndex,
        willChange: element.style.willChange,
        pointerEvents: element.style.pointerEvents,
        margin: element.style.margin,
        marginTop: element.style.marginTop,
        marginRight: element.style.marginRight,
        marginBottom: element.style.marginBottom,
        marginLeft: element.style.marginLeft,
        display: element.style.display,
        opacity: element.style.opacity
      }
    };
    
    this.elementData.set(element, data);
    return data;
  }

  restoreElementState(element) {
    const data = this.elementData.get(element);
    if (!data) return;
    
    element.style.position = data.style.position;
    element.style.top = data.style.top;
    element.style.left = data.style.left;
    element.style.right = data.style.right;
    element.style.bottom = data.style.bottom;
    element.style.transform = data.style.transform;
    element.style.transition = data.style.transition;
    element.style.zIndex = data.style.zIndex;
    element.style.willChange = data.style.willChange;
    element.style.pointerEvents = data.style.pointerEvents;
    element.style.margin = data.style.margin;
    element.style.marginTop = data.style.marginTop;
    element.style.marginRight = data.style.marginRight;
    element.style.marginBottom = data.style.marginBottom;
    element.style.marginLeft = data.style.marginLeft;
    element.style.display = data.style.display;
    element.style.opacity = data.style.opacity;
  }

  shouldCaptureElement(element) {
    const tag = element.tagName.toLowerCase();
    
    const containerTags = ['html', 'body', 'head', 'script', 'style', 'link', 'meta', 'title', 'noscript'];
    if (containerTags.includes(tag)) return false;
    
    const layoutTags = ['main', 'header', 'footer', 'nav', 'aside', 'section', 'article'];
    const isLayoutContainer = layoutTags.includes(tag) && 
                              element.children.length > 3 &&
                              !this.isTextElement(element);
    
    if (isLayoutContainer) {
      const width = element.offsetWidth;
      const height = element.offsetHeight;
      if (width > window.innerWidth * 0.7 && height > 200) {
        return false;
      }
    }
    
    if (element.closest('[data-physics-ignore]')) return false;
    
    if (element.classList.contains('physics-blackhole')) return false;
    if (element.classList.contains('physics-hint-banner')) return false;
    if (element.classList.contains('physics-active-indicator')) return false;
    
    const rect = element.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return false;
    
    if (rect.width > window.innerWidth * 0.95 && rect.height > window.innerHeight * 0.95) return false;
    
    return true;
  }

  isTextElement(element) {
    const textTags = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'span', 'a', 'li', 'code', 'pre', 'blockquote', 'figcaption', 'button', 'label'];
    if (textTags.includes(element.tagName.toLowerCase())) return true;
    
    if (element.childNodes.length > 0) {
      for (const node of element.childNodes) {
        if (node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 3) {
          return true;
        }
      }
    }
    
    return false;
  }

  createBodyForElement(element) {
    if (this.elementMap.has(element)) return null;
    if (!this.shouldCaptureElement(element)) return null;
    
    const rect = element.getBoundingClientRect();
    
    this.saveElementState(element);
    
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const density = this.calculateDensity(element);
    const friction = this.calculateFriction(element);
    
    const bodyOptions = {
      friction: friction,
      frictionAir: 0.01,
      restitution: 0.5,
      density: density,
      label: element.tagName.toLowerCase(),
      isStatic: false,
      sleepThreshold: 30
    };
    
    const body = Bodies.rectangle(centerX, centerY, rect.width, rect.height, bodyOptions);
    
    this.bodiesMap.set(body, element);
    this.elementMap.set(element, body);
    
    element.style.position = 'fixed';
    element.style.top = '0';
    element.style.left = '0';
    element.style.margin = '0';
    element.style.marginTop = '0';
    element.style.marginRight = '0';
    element.style.marginBottom = '0';
    element.style.marginLeft = '0';
    element.style.transition = 'none';
    element.style.willChange = 'transform';
    element.style.pointerEvents = 'none';
    element.style.zIndex = '1000';
    
    const originalTransform = `translate(${rect.left}px, ${rect.top}px)`;
    element.style.transform = originalTransform;
    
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

  calculateDensity(element) {
    const tag = element.tagName.toLowerCase();
    if (['img', 'video', 'figure', 'canvas'].includes(tag)) return 0.01;
    if (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tag)) return 0.004;
    if (['button', 'input', 'select', 'textarea'].includes(tag)) return 0.008;
    if (['p', 'span', 'a', 'li', 'code', 'pre', 'blockquote'].includes(tag)) return 0.002;
    return 0.005;
  }

  calculateFriction(element) {
    const tag = element.tagName.toLowerCase();
    if (['img', 'video'].includes(tag)) return 0.05;
    if (['button', 'a', 'span'].includes(tag)) return 0.02;
    return 0.1;
  }

  applyInitialImpulse(body, element) {
    const randomAngle = (Math.random() - 0.5) * Math.PI;
    const randomForce = 0.001 + Math.random() * 0.003;
    
    const force = {
      x: Math.cos(randomAngle) * randomForce * body.mass,
      y: -Math.abs(Math.sin(randomAngle)) * randomForce * body.mass * 2
    };
    
    Body.applyForce(body, body.position, force);
    
    const randomTorque = (Math.random() - 0.5) * 0.01;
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
      'pre',
      'code',
      'blockquote',
      'figure',
      'figcaption',
      'span:not([data-physics-ignore])',
      'input',
      'select',
      'textarea',
      'label'
    ];
    
    const elements = document.querySelectorAll(selectors.join(', '));
    
    const leafElements = [];
    const seen = new Set();
    
    for (const element of elements) {
      if (seen.has(element)) continue;
      
      let isLeaf = true;
      for (const child of element.querySelectorAll(selectors.join(', '))) {
        if (this.shouldCaptureElement(child)) {
          isLeaf = false;
          break;
        }
      }
      
      if (isLeaf && this.shouldCaptureElement(element)) {
        leafElements.push(element);
        seen.add(element);
      }
    }
    
    for (const element of leafElements) {
      try {
        this.createBodyForElement(element);
      } catch (e) {
        console.warn('Failed to create body for element:', element, e);
      }
    }
  }

  createBlackhole(x, y) {
    if (this.blackhole) {
      this.removeBlackhole();
    }
    
    const radius = 40;
    
    this.blackhole = Bodies.circle(x, y, radius, {
      isStatic: true,
      label: 'blackhole'
    });
    
    const element = document.createElement('div');
    element.className = 'physics-blackhole';
    element.style.cssText = `
      position: fixed;
      width: ${radius * 2}px;
      height: ${radius * 2}px;
      border-radius: 50%;
      background: radial-gradient(circle at 30% 30%, #2a0040 0%, #000 50%, #000 100%);
      box-shadow: 0 0 20px 8px rgba(138, 43, 226, 0.6),
                  0 0 50px 20px rgba(138, 43, 226, 0.3),
                  0 0 100px 40px rgba(138, 43, 226, 0.1),
                  inset 0 0 30px rgba(0, 0, 0, 0.9);
      pointer-events: auto;
      cursor: grab;
      z-index: 99999;
      transform: translate(-50%, -50%);
      animation: blackholePulse 2s ease-in-out infinite;
    `;
    
    element.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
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
    const gravityStrength = 0.015;
    const maxDistance = 500;
    
    this.bodiesMap.forEach((element, body) => {
      if (body.isStatic) return;
      
      const dx = blackholePos.x - body.position.x;
      const dy = blackholePos.y - body.position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < 30) {
        const angle = Math.random() * Math.PI * 2;
        const escapeForce = 0.005 * body.mass;
        Body.setVelocity(body, {
          x: Math.cos(angle) * escapeForce * 10,
          y: Math.sin(angle) * escapeForce * 10 - 2
        });
        Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.1);
        return;
      }
      
      if (distance < maxDistance) {
        const force = gravityStrength / (distance * distance) * 50000 * body.mass;
        const angle = Math.atan2(dy, dx);
        
        const gravityForce = {
          x: Math.cos(angle) * force,
          y: Math.sin(angle) * force
        };
        
        Body.applyForce(body, body.position, gravityForce);
        
        const torque = (Math.random() - 0.5) * 0.0005;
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
    
    this.createBlackhole(window.innerWidth / 2, window.innerHeight / 3);
    
    this.setupMouseInteraction();
    
    Runner.run(this.runner, this.engine);
    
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
    
    const bodies = Array.from(this.bodiesMap.keys());
    
    for (const body of bodies) {
      Composite.remove(this.world, body);
      
      const element = this.bodiesMap.get(body);
      if (element && element.isConnected) {
        this.restoreElementState(element);
        
        if (element.physicsPlaceholder) {
          try {
            element.physicsPlaceholder.parentNode.replaceChild(element, element.physicsPlaceholder);
          } catch (e) {
            console.warn('Failed to restore element position:', e);
          }
          delete element.physicsPlaceholder;
        }
      }
    }
    
    this.bodiesMap.clear();
    this.elementMap.clear();
    this.elementData.clear();
    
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
    const thickness = 200;
    
    if (this.ground) {
      Body.setPosition(this.ground, { x: width / 2, y: height + thickness / 2 });
    }
    if (this.rightWall) {
      Body.setPosition(this.rightWall, { x: width + thickness / 2, y: height / 2 });
    }
    if (this.leftWall) {
      Body.setPosition(this.leftWall, { x: -thickness / 2, y: height / 2 });
    }
    if (this.ceiling) {
      Body.setPosition(this.ceiling, { x: width / 2, y: -thickness / 2 });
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

export default DOMPhysicsEngine;
