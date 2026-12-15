'use client';

import { useActionState, useRef } from 'react';
import { ActionState, addCommentAction } from '@/app/actions';

const initialState: ActionState = {};

export function CommentForm({ slug }: { slug: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const boundAction = async (prev: ActionState, formData: FormData) => {
    const res = await addCommentAction(slug, prev, formData);
    if (!res.error) {
      formRef.current?.reset();
    }
    return res;
  };
  const [state, formAction, isPending] = useActionState(boundAction, initialState);

  return (
    <form ref={formRef} action={formAction} className="comment-form">
      <div className="form-row">
        <input
          type="text"
          name="author"
          placeholder="你的昵称（可选，默认匿名访客）"
          maxLength={32}
        />
      </div>
      <div className="form-row">
        <textarea
          name="content"
          rows={3}
          placeholder="写下你的评论，提交后将通过 Server Action 直接落盘…"
          required
        />
      </div>
      {state.error && <p className="form-error">{state.error}</p>}
      <button type="submit" className="btn-primary" disabled={isPending}>
        {isPending ? '提交中…' : '提交评论'}
      </button>
    </form>
  );
}
