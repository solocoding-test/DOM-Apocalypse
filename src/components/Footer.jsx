import React from 'react';

const Footer = () => {
  return (
    <footer className="blog-footer">
      <div className="footer-content">
        <div className="footer-section">
          <div className="footer-logo">
            <span className="logo-icon">⚡</span>
            <span className="logo-text">TechPulse</span>
          </div>
          <p className="footer-description">
            探索技术边界，分享前沿洞见。致力于为开发者提供高质量的技术内容与深度分析。
          </p>
          <div className="social-links">
            <a href="#" className="social-link">🐦 Twitter</a>
            <a href="#" className="social-link">📘 GitHub</a>
            <a href="#" className="social-link">💬 Discord</a>
          </div>
        </div>
        
        <div className="footer-links">
          <div className="link-column">
            <h4>内容分类</h4>
            <a href="#">前沿技术</a>
            <a href="#">深度分析</a>
            <a href="#">产品设计</a>
            <a href="#">开发日志</a>
            <a href="#">职业发展</a>
          </div>
          <div className="link-column">
            <h4>关于我们</h4>
            <a href="#">团队介绍</a>
            <a href="#">投稿指南</a>
            <a href="#">广告合作</a>
            <a href="#">隐私政策</a>
            <a href="#">使用条款</a>
          </div>
          <div className="link-column">
            <h4>订阅方式</h4>
            <a href="#">RSS Feed</a>
            <a href="#">邮件订阅</a>
            <a href="#">微信公众号</a>
            <a href="#">播客</a>
            <a href="#">Newsletter</a>
          </div>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p>© 2026 TechPulse. 保留所有权利。</p>
        <p className="footer-hint">
          提示：按 <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>A</kbd> 触发惊喜...
        </p>
      </div>
    </footer>
  );
};

export default Footer;
