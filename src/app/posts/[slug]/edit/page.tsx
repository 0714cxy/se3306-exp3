import Link from 'next/link';
import { notFound } from 'next/navigation';
import { updatePostAction } from '@/app/actions';
import { PostForm } from '@/components/PostForm';
import { getPostBySlug } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const boundUpdate = updatePostAction.bind(null, post.slug);

  return (
    <div className="editor-wrap">
      <div className="back-row">
        <Link href={`/posts/${post.slug}`} className="back-link">
          ← 返回文章详情
        </Link>
      </div>
      <div className="editor-card">
        <h1>编辑文章</h1>
        <PostForm
          action={boundUpdate}
          submitLabel="保存修改"
          helperText="保存后会自动返回首页并刷新缓存。"
          initial={{
            title: post.title,
            category: post.category,
            summary: post.summary,
            content: post.content,
          }}
        />
      </div>
    </div>
  );
}
