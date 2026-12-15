import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="empty-card">
      <h2>404 · 未找到该文章</h2>
      <p>文章可能已被删除或链接路径不存在。</p>
      <Link href="/" className="btn-primary">
        返回首页
      </Link>
    </div>
  );
}
