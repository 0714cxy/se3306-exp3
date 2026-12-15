import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: '我的博客 · SE3306 实验三 Next.js 全栈博客站',
  description: '基于 Next.js App Router、React Server Components、Server Actions 与文件数据库构建的全栈博客应用。',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>
        <header className="site-header">
          <div className="nav-inner">
            <Link href="/" className="brand">
              <span className="brand-dot" />
              <span>我的博客</span>
              <span className="brand-badge">Next.js 全栈</span>
            </Link>
            <nav className="nav-links" aria-label="主导航">
              <Link href="/">首页</Link>
              <Link href="/about">关于</Link>
              <Link href="/new" className="nav-cta">
                写文章
              </Link>
            </nav>
          </div>
        </header>
        <main className="page-container">{children}</main>
        <footer className="site-footer">
          © 2026 我的博客 · SE3306 实验三（se3306-exp3）· Next.js App Router + Server Actions + File DB
        </footer>
      </body>
    </html>
  );
}
