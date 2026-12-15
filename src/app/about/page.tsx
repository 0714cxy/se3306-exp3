import Link from 'next/link';

export default function AboutPage() {
  return (
    <div className="about-card">
      <span className="eyebrow">关于本站</span>
      <h1>SE3306 实验三 · Next.js 全栈博客站</h1>
      <p>
        这是一个使用 Next.js 15 App Router 构建的真实全栈博客系统，而非纯静态页面。每一次请求均在服务端完成数据读取与 HTML 渲染，所有写操作直接通过 Server Actions 写入持久化文件数据库。
      </p>

      <div className="arch-grid">
        <div className="arch-item">
          <h3>React Server Components</h3>
          <p>首页文章列表、分类聚合与文章正文均在服务端直接渲染，零客户端拉取瀑布流，SEO 源码完整可见。</p>
        </div>
        <div className="arch-item">
          <h3>Server Actions + useOptimistic</h3>
          <p>发布、编辑、删除、点赞、评论全部走 Server Actions；点赞按钮结合 React 19 useOptimistic 实现瞬时反馈。</p>
        </div>
        <div className="arch-item">
          <h3>Suspense 流式渲染</h3>
          <p>文章详情页将评论模块包裹于 Suspense 边界内，优先推送正文，再流式补全评论区块。</p>
        </div>
        <div className="arch-item">
          <h3>原子写入文件数据库</h3>
          <p>采用串行写锁 + 临时文件 rename 落盘至 data/blog.json，并暴露 /api/posts 与 /api/health 供接口检查。</p>
        </div>
      </div>

      <div className="about-links">
        <Link href="/" className="btn-primary">
          浏览博客首页
        </Link>
        <Link href="/new" className="btn-secondary">
          去写一篇文章
        </Link>
        <a href="/api/posts" className="btn-secondary">
          查看 JSON API (/api/posts)
        </a>
      </div>
    </div>
  );
}
