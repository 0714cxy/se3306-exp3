import Link from 'next/link';
import { CATEGORIES, listPosts } from '@/lib/db';

export const dynamic = 'force-dynamic';

type SortKey = 'time' | 'likes' | 'views';
type OrderKey = 'desc' | 'asc';

interface HomePageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    sort?: string;
    order?: string;
    page?: string;
  }>;
}

function buildHref(
  base: { q: string; category: string; sort: SortKey; order: OrderKey; page: number },
  patch: Partial<{ q: string; category: string; sort: SortKey; order: OrderKey; page: number }>,
) {
  const next = { ...base, ...patch };
  const params = new URLSearchParams();
  if (next.q) params.set('q', next.q);
  if (next.category && next.category !== '全部') params.set('category', next.category);
  if (next.sort !== 'time') params.set('sort', next.sort);
  if (next.order !== 'desc') params.set('order', next.order);
  if (next.page > 1) params.set('page', String(next.page));
  const qs = params.toString();
  return qs ? `/?${qs}` : '/';
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const sp = await searchParams;
  const q = (sp.q ?? '').trim();
  const category = sp.category ?? '全部';
  const sort: SortKey = sp.sort === 'likes' || sp.sort === 'views' ? sp.sort : 'time';
  const order: OrderKey = sp.order === 'asc' ? 'asc' : 'desc';
  const pageNum = Math.max(1, Number.parseInt(sp.page ?? '1', 10) || 1);

  const data = await listPosts({ q, category, sort, order, page: pageNum, pageSize: 5 });
  const currentQuery = { q, category, sort, order, page: data.page };

  const sortLabels: { key: SortKey; label: string }[] = [
    { key: 'time', label: '时间' },
    { key: 'likes', label: '点赞' },
    { key: 'views', label: '浏览' },
  ];

  return (
    <div className="home-wrap">
      <section className="hero-banner">
        <div>
          <span className="eyebrow">SE3306 · 实验三 · Next.js App Router 全栈博客</span>
          <h1>服务端渲染 + Server Actions + 文件数据库</h1>
          <p>
            所有查询条件通过 URL <code>searchParams</code> 驱动服务端实时渲染；发布、编辑、删除、点赞与评论全部通过 Server Actions 持久写入服务端 <code>data/blog.json</code>。
          </p>
        </div>
        <Link href="/new" className="btn-primary">
          + 发布新文章
        </Link>
      </section>

      <section className="filter-panel">
        <form action="/" method="get" className="search-form">
          {category !== '全部' && <input type="hidden" name="category" value={category} />}
          {sort !== 'time' && <input type="hidden" name="sort" value={sort} />}
          {order !== 'desc' && <input type="hidden" name="order" value={order} />}
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="搜索文章标题、摘要、正文或作者…"
          />
          <button type="submit" className="btn-primary">
            搜索
          </button>
          {q && (
            <Link href={buildHref(currentQuery, { q: '', page: 1 })} className="btn-secondary">
              清除
            </Link>
          )}
        </form>

        <div className="filter-row">
          <div className="pill-group" role="navigation" aria-label="分类筛选">
            {(['全部', ...CATEGORIES] as const).map((cat) => (
              <Link
                key={cat}
                href={buildHref(currentQuery, { category: cat, page: 1 })}
                className={`pill ${category === cat ? 'pill-active' : ''}`}
              >
                {cat}
                <span className="pill-num">{data.categoryCounts[cat] ?? 0}</span>
              </Link>
            ))}
          </div>

          <div className="sort-group">
            <span className="sort-label">排序：</span>
            {sortLabels.map((item) => (
              <Link
                key={item.key}
                href={buildHref(currentQuery, { sort: item.key, page: 1 })}
                className={`sort-link ${sort === item.key ? 'sort-active' : ''}`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href={buildHref(currentQuery, {
                order: order === 'desc' ? 'asc' : 'desc',
                page: 1,
              })}
              className="sort-order-btn"
              title="切换升降序"
            >
              {order === 'desc' ? '降序 ↓' : '升序 ↑'}
            </Link>
          </div>
        </div>
      </section>

      <section className="post-feed">
        {data.items.length === 0 ? (
          <div className="empty-card">
            <p>没有找到符合条件的文章。</p>
            <Link href="/new" className="btn-primary">
              去写一篇新文章
            </Link>
          </div>
        ) : (
          data.items.map((post) => (
            <article key={post.slug} className="feed-card">
              <div className="feed-meta">
                <span className="cat-badge">{post.category}</span>
                <span>{post.author}</span>
                <span>·</span>
                <span>{post.createdAt}</span>
                <span>·</span>
                <span>浏览 {post.views}</span>
                <span>·</span>
                <span>赞 {post.likes}</span>
                <span>·</span>
                <span>评论 {post.comments.length}</span>
                <Link href={`/posts/${post.slug}/edit`} className="edit-inline">
                  编辑
                </Link>
              </div>
              <h2>
                <Link href={`/posts/${post.slug}`}>{post.title}</Link>
              </h2>
              <p className="feed-summary">{post.summary}</p>
            </article>
          ))
        )}
      </section>

      <nav className="pagination" aria-label="分页导航">
        <div className="page-btns">
          {data.page > 1 ? (
            <Link
              href={buildHref(currentQuery, { page: data.page - 1 })}
              className="btn-secondary"
            >
              上一页
            </Link>
          ) : (
            <span className="btn-disabled">上一页</span>
          )}

          {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={buildHref(currentQuery, { page: p })}
              className={`page-num ${p === data.page ? 'page-num-active' : ''}`}
            >
              {p}
            </Link>
          ))}

          {data.page < data.totalPages ? (
            <Link
              href={buildHref(currentQuery, { page: data.page + 1 })}
              className="btn-secondary"
            >
              下一页
            </Link>
          ) : (
            <span className="btn-disabled">下一页</span>
          )}
        </div>
        <p className="page-meta">
          共 {data.total} 篇 · 每页 {data.pageSize} 篇 · 第 {data.page} / {data.totalPages} 页
        </p>
      </nav>
    </div>
  );
}
