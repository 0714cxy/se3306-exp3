'use client';

import { useTransition } from 'react';
import { deletePostAction } from '@/app/actions';

export function DeletePostButton({ slug }: { slug: string }) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    if (!window.confirm('确定要删除这篇文章吗？删除后将从服务端数据文件中移除。')) {
      return;
    }
    startTransition(async () => {
      await deletePostAction(slug);
    });
  };

  return (
    <button
      type="button"
      className="btn-danger"
      onClick={handleDelete}
      disabled={isPending}
    >
      {isPending ? '删除中…' : '删除本文'}
    </button>
  );
}
