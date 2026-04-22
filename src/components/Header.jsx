import React from 'react';

const Header = () => {
  return (
    <header className="blog-header">
      <div className="nav-container">
        <div className="logo">
          <span className="logo-icon">⚡</span>
          <span className="logo-text">TechPulse</span>
        </div>
        <nav className="main-nav">
          <a href="#" className="nav-link active">首页</a>
          <a href="#" className="nav-link">前沿技术</a>
          <a href="#" className="nav-link">深度分析</a>
          <a href="#" className="nav-link">产品设计</a>
          <a href="#" className="nav-link">开发日志</a>
        </nav>
        <div className="header-actions">
          <button className="search-btn">🔍</button>
          <button className="subscribe-btn">订阅</button>
        </div>
      </div>
    </header>
  );
};

export default Header;
