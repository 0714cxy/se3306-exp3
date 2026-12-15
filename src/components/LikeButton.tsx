'use client';

import { useOptimistic, useTransition } from 'react';
import { likePostAction } from '@/app/actions';

export function LikeButton({ slug, initialLikes }: { slug: string; initialLikes: number }) {
  const [optimisticLikes, addOptimisticLike] = useOptimistic(
    initialLikes,
    (current: number, delta: number) => current + delta,
  );
  const [isPending, startTransition] = useTransition();

  const handleLike = () => {
    startTransition(async () => {
      addOptimisticLike(1);
      await likePostAction(slug);
    });
  };

  return (
    <button
      type="button"
      className="btn-primary"
      onClick={handleLike}
      disabled={isPending}
    >
      👍 点赞 {optimisticLikes}
    </button>
  );
}
