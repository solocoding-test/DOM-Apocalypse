import React from 'react';

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <div className="sidebar-section">
        <h3 className="sidebar-title">关于作者</h3>
        <div className="author-card">
          <div className="author-avatar-large"></div>
          <h4 className="author-name">张明远</h4>
          <p className="author-bio">
            资深技术研究员，专注于人工智能与机器学习领域。曾任 Google Brain 工程师，现独立研究 AI 伦理与未来发展。
          </p>
          <div className="author-stats">
            <div className="stat">
              <span className="stat-number">127</span>
              <span className="stat-label">文章</span>
            </div>
            <div className="stat">
              <span className="stat-number">45.2K</span>
              <span className="stat-label">粉丝</span>
            </div>
          </div>
        </div>
      </div>

      <div className="sidebar-section">
        <h3 className="sidebar-title">热门文章</h3>
        <div className="popular-articles">
          <a href="#" className="popular-article">
            <span className="article-rank">01</span>
            <div className="article-info">
              <h4>Rust 2.0：系统编程的新纪元</h4>
              <span className="article-meta">3.2K 阅读</span>
            </div>
          </a>
          <a href="#" className="popular-article">
            <span className="article-rank">02</span>
            <div className="article-info">
              <h4>WebAssembly 在生产环境的实践</h4>
              <span className="article-meta">2.8K 阅读</span>
            </div>
          </a>
          <a href="#" className="popular-article">
            <span className="article-rank">03</span>
            <div className="article-info">
              <h4>为什么我们放弃了微服务架构</h4>
              <span className="article-meta">2.1K 阅读</span>
            </div>
          </a>
          <a href="#" className="popular-article">
            <span className="article-rank">04</span>
            <div className="article-info">
              <h4>React Server Components 深度解析</h4>
              <span className="article-meta">1.8K 阅读</span>
            </div>
          </a>
          <a href="#" className="popular-article">
            <span className="article-rank">05</span>
            <div className="article-info">
              <h4>从零构建自己的编程语言</h4>
              <span className="article-meta">1.5K 阅读</span>
            </div>
          </a>
        </div>
      </div>

      <div className="sidebar-section">
        <h3 className="sidebar-title">推荐标签</h3>
        <div className="tag-cloud">
          <a href="#" className="cloud-tag">JavaScript</a>
          <a href="#" className="cloud-tag large">React</a>
          <a href="#" className="cloud-tag">TypeScript</a>
          <a href="#" className="cloud-tag">Node.js</a>
          <a href="#" className="cloud-tag large">Python</a>
          <a href="#" className="cloud-tag">Rust</a>
          <a href="#" className="cloud-tag">Go</a>
          <a href="#" className="cloud-tag large">AI</a>
          <a href="#" className="cloud-tag">DevOps</a>
          <a href="#" className="cloud-tag">云原生</a>
          <a href="#" className="cloud-tag large">架构设计</a>
          <a href="#" className="cloud-tag">性能优化</a>
        </div>
      </div>

      <div className="sidebar-section">
        <div className="newsletter-box">
          <div className="newsletter-icon">📬</div>
          <h3>订阅技术周刊</h3>
          <p>每周精选技术文章，第一时间送达你的邮箱</p>
          <div className="newsletter-form">
            <input type="email" placeholder="输入你的邮箱" className="email-input" />
            <button className="subscribe-action">立即订阅</button>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
