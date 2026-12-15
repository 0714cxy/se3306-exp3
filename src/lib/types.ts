export type Category = '随笔' | '技术' | '生活';

export const CATEGORIES: Category[] = ['随笔', '技术', '生活'];

export interface CommentItem {
  id: string;
  author: string;
  content: string;
  createdAt: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  category: Category;
  summary: string;
  content: string;
  author: string;
  createdAt: string;
  updatedAt: string;
  views: number;
  likes: number;
  comments: CommentItem[];
}
