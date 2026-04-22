import React from 'react';

const Hero = () => {
  return (
    <section className="hero-section">
      <div className="hero-content">
        <div className="hero-tag">
          <span className="tag-dot"></span>
          <span>2026 技术趋势报告</span>
        </div>
        <h1 className="hero-title">
          生成式 AI 的下一个十年：
          <br />
          <span className="highlight">从模仿到创造</span>
        </h1>
        <p className="hero-subtitle">
          探索人工智能如何从"复制粘贴"进化到真正的创造性思维，
          以及这对开发者、设计师和整个科技行业意味着什么。
        </p>
        <div className="hero-meta">
          <div className="author-info">
            <div className="author-avatar"></div>
            <div className="author-details">
              <span className="author-name">张明远</span>
              <span className="publish-date">2026年4月20日 · 阅读 8 分钟</span>
            </div>
          </div>
          <div className="share-actions">
            <button className="share-btn">📤 分享</button>
            <button className="bookmark-btn">🔖 收藏</button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
