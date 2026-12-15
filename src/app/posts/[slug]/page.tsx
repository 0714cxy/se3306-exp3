import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CommentForm } from '@/components/CommentForm';
import { DeletePostButton } from '@/components/DeletePostButton';
import { LikeButton } from '@/components/LikeButton';
import { getPostBySlug, incrementPostViews } from '@/lib/db';

export const dynamic = 'force-dynamic';

async function CommentsSection({ slug }: { slug: string }) {
  const post = await getPostBySlug(slug);
  if (!post) return null;

  return (
    <section className="comments-card">
      <h3>评论 ({post.comments.length})</h3>
      <CommentForm slug={slug} />
      {post.comments.length === 0 ? (
        <p className="empty-comment">还没有评论，来写第一条吧。</p>
      ) : (
        <ul className="comment-list">
          {post.comments.map((c) => (
            <li key={c.id} className="comment-item">
              <div className="comment-head">
                <strong>{c.author}</strong>
                <span>{c.createdAt}</span>
              </div>
              <p>{c.content}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await incrementPostViews(slug);
  if (!post) notFound();

  return (
    <div className="detail-wrap">
      <div className="back-row">
        <Link href="/" className="back-link">
          ← 返回文章列表
        </Link>
      </div>

      <article className="article-card">
        <div className="feed-meta">
          <span className="cat-badge"># {post.category}</span>
          <span>作者：{post.author}</span>
          <span>·</span>
          <span>发布于 {post.createdAt}</span>
          <span>·</span>
          <span>浏览 {post.views}</span>
        </div>
        <h1>{post.title}</h1>
        <p className="article-summary">{post.summary}</p>
        <div className="article-body">{post.content}</div>

        <div className="article-actions">
          <LikeButton slug={post.slug} initialLikes={post.likes} />
          <Link href={`/posts/${post.slug}/edit`} className="btn-secondary">
            编辑本文
          </Link>
          <DeletePostButton slug={post.slug} />
        </div>
      </article>

      <Suspense fallback={<div className="loading-box">评论加载中…</div>}>
        <CommentsSection slug={post.slug} />
      </Suspense>
    </div>
  );
}
