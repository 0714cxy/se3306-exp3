import Link from 'next/link';
import { createPostAction } from '@/app/actions';
import { PostForm } from '@/components/PostForm';

export default function NewPostPage() {
  return (
    <div className="editor-wrap">
      <div className="back-row">
        <Link href="/" className="back-link">
          ← 返回首页
        </Link>
      </div>
      <div className="editor-card">
        <h1>写文章</h1>
        <PostForm
          action={createPostAction}
          submitLabel="发布文章"
          helperText="文章将通过 Server Action 写入服务端文件数据库并跳转到详情页。"
          showAuthor
        />
      </div>
    </div>
  );
}
