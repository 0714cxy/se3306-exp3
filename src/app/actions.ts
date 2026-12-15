'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import {
  addComment,
  CATEGORIES,
  Category,
  createPost,
  deletePost,
  likePost,
  updatePost,
} from '@/lib/db';

export interface ActionState {
  error?: string;
}

function parseCategory(raw: FormDataEntryValue | null): Category {
  const val = String(raw ?? '技术');
  return (CATEGORIES as string[]).includes(val) ? (val as Category) : '技术';
}

export async function createPostAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const title = String(formData.get('title') ?? '').trim();
  const category = parseCategory(formData.get('category'));
  const summary = String(formData.get('summary') ?? '').trim();
  const content = String(formData.get('content') ?? '').trim();
  const author = String(formData.get('author') ?? '').trim();

  if (!title) return { error: '请输入文章标题' };
  if (title.length > 100) return { error: '标题长度不能超过 100 字' };
  if (!content) return { error: '请输入文章正文内容' };

  const created = await createPost({ title, category, summary, content, author });
  revalidatePath('/');
  redirect(`/posts/${created.slug}`);
}

export async function updatePostAction(
  slug: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const title = String(formData.get('title') ?? '').trim();
  const category = parseCategory(formData.get('category'));
  const summary = String(formData.get('summary') ?? '').trim();
  const content = String(formData.get('content') ?? '').trim();

  if (!title) return { error: '请输入文章标题' };
  if (!content) return { error: '请输入文章正文内容' };

  const updated = await updatePost(slug, { title, category, summary, content });
  if (!updated) return { error: '未找到要编辑的文章' };

  revalidatePath('/');
  revalidatePath(`/posts/${slug}`);
  redirect('/');
}

export async function deletePostAction(slug: string): Promise<void> {
  await deletePost(slug);
  revalidatePath('/');
  redirect('/');
}

export async function likePostAction(slug: string): Promise<{ likes: number | null }> {
  const likes = await likePost(slug);
  revalidatePath('/');
  revalidatePath(`/posts/${slug}`);
  return { likes };
}

export async function addCommentAction(
  slug: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const author = String(formData.get('author') ?? '').trim() || '匿名访客';
  const content = String(formData.get('content') ?? '').trim();

  if (!content) return { error: '评论内容不能为空' };
  if (content.length > 500) return { error: '评论不能超过 500 字' };

  const saved = await addComment(slug, author, content);
  if (!saved) return { error: '文章不存在，无法评论' };

  revalidatePath(`/posts/${slug}`);
  revalidatePath('/');
  return {};
}
