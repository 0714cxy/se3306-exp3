'use client';

import { useActionState } from 'react';
import { ActionState } from '@/app/actions';
import { CATEGORIES, Category } from '@/lib/types';

interface PostFormProps {
  action: (prevState: ActionState, formData: FormData) => Promise<ActionState>;
  submitLabel: string;
  helperText?: string;
  initial?: {
    title: string;
    category: Category;
    summary: string;
    content: string;
    author?: string;
  };
  showAuthor?: boolean;
}

const initialState: ActionState = {};

export function PostForm({
  action,
  submitLabel,
  helperText,
  initial,
  showAuthor = false,
}: PostFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="post-form">
      <label>
        <span>标题 *</span>
        <input
          type="text"
          name="title"
          defaultValue={initial?.title ?? ''}
          placeholder="输入文章标题"
          required
        />
      </label>

      <div className="two-field-row">
        <label>
          <span>分类</span>
          <select name="category" defaultValue={initial?.category ?? '技术'}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        {showAuthor && (
          <label>
            <span>作者</span>
            <input
              type="text"
              name="author"
              defaultValue={initial?.author ?? '曾达辉'}
              placeholder="作者署名"
            />
          </label>
        )}
      </div>

      <label>
        <span>摘要（留空则自动截取正文前 70 字）</span>
        <input
          type="text"
          name="summary"
          defaultValue={initial?.summary ?? ''}
          placeholder="一句话概括文章主题…"
        />
      </label>

      <label>
        <span>正文 *</span>
        <textarea
          name="content"
          rows={9}
          defaultValue={initial?.content ?? ''}
          placeholder="在此编写文章正文…"
          required
        />
      </label>

      {state.error && <p className="form-error">{state.error}</p>}

      <div className="form-footer">
        <button type="submit" className="btn-primary" disabled={isPending}>
          {isPending ? '提交中…' : submitLabel}
        </button>
        {helperText && <span className="muted-note">{helperText}</span>}
      </div>
    </form>
  );
}
