import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { BlogPost, CATEGORIES, Category, CommentItem } from './types';

export { CATEGORIES };
export type { BlogPost, Category, CommentItem };

interface BlogDatabase {
  posts: BlogPost[];
}

const DEFAULT_DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : process.env.VERCEL
    ? path.join(os.tmpdir(), 'se3306-exp3-data')
    : path.join(process.cwd(), 'data');

let activeDataDir = DEFAULT_DATA_DIR;
const getDbFile = () => path.join(activeDataDir, 'blog.json');

const SEED_POSTS: BlogPost[] = [
  {
    slug: 'fullstack-experience',
    title: '全栈是什么感觉：当 Server Components 遇上 Server Actions',
    category: '随笔',
    summary: '后厨直接端菜，传菜员少跑一半路。服务端组件直连数据层，表单提交直接调用服务端函数。',
    content:
      '过去做前后端分离时，一个简单的“发表评论”往往需要定义接口路径、手写 fetch、处理 JSON 序列化、再在客户端同步刷新列表。而在 Next.js App Router 里，Server Components 直接在服务端读取文件数据库并吐出完整 HTML，写操作通过带有 "use server" 指令的 Server Actions 完成，落库后调用 revalidatePath 即可让页面自动刷新到最新真相。',
    author: '曾达辉',
    createdAt: '2026-10-18',
    updatedAt: '2026-10-18',
    views: 28,
    likes: 9,
    comments: [
      {
        id: 'c-1',
        author: '课程助教',
        content: '后厨端菜的比喻非常形象，Server Actions 确实大幅减少了前后端胶水代码。',
        createdAt: '2026-10-19 10:15',
      },
    ],
  },
  {
    slug: 'rsc-architecture-notes',
    title: 'RSC 学习笔记：服务端组件与客户端组件边界划分',
    category: '技术',
    summary: '默认所有组件都是 Server Component，只在需要事件监听、useState 或浏览器 API 时才标记 "use client"。',
    content:
      'React Server Components（RSC）最大的价值不只是首屏 SSR，更在于把只用于渲染静态内容和读数据的代码彻底留在服务端，不打包进浏览器 JS Bundle。像文章详情正文、数据库查询完全放在 Server Component；只有点赞按钮、评论表单、确认删除交互才下沉为精简的 Client Component。',
    author: '曾达辉',
    createdAt: '2026-10-15',
    updatedAt: '2026-10-15',
    views: 42,
    likes: 14,
    comments: [
      {
        id: 'c-2',
        author: '前端同学',
        content: '把 "use client" 尽量推到叶子节点，确实能让客户端包体积明显变小。',
        createdAt: '2026-10-16 14:40',
      },
    ],
  },
  {
    slug: 'nextjs-app-router-routing',
    title: 'Next.js 文件系统路由与动态参数 [slug] 实践',
    category: '技术',
    summary: '梳理 App Router 中 layout.tsx、page.tsx、loading.tsx 与动态路由 /posts/[slug]/edit 的组织方式。',
    content:
      'App Router 将目录结构直接映射为 URL 路径：/ 对应 app/page.tsx，/new 对应发布页，/posts/[slug] 对应文章详情页，/posts/[slug]/edit 对应编辑页。通过 searchParams 驱动分页、关键词检索、分类筛选与排序，不仅天然支持浏览器前进后退，也能直接复制 URL 分享当前筛选视图。',
    author: '曾达辉',
    createdAt: '2026-10-12',
    updatedAt: '2026-10-12',
    views: 31,
    likes: 7,
    comments: [],
  },
  {
    slug: 'streaming-suspense-guide',
    title: '用 Suspense 流式渲染优化博客详情页首屏体验',
    category: '技术',
    summary: '主文章正文先行直出，评论区包裹在 React Suspense 边界内按需流式推送，缩短 TTFB 与 FCP。',
    content:
      '当文章正文与评论数据来自不同数据源或查询耗时不同，将评论区拆分为独立的异步 Server Component 并用 <Suspense fallback={...}> 包裹后，浏览器无需等待评论查询结束就能立刻看到完整正文，随后服务端通过同一条 HTTP 响应流式补全评论区块。',
    author: '曾达辉',
    createdAt: '2026-10-09',
    updatedAt: '2026-10-09',
    views: 19,
    likes: 6,
    comments: [],
  },
  {
    slug: 'file-db-atomic-write',
    title: '零外部依赖的文件数据库设计与原子写入',
    category: '技术',
    summary: '使用 data/blog.json 持久化文章、点赞与评论，通过串行写队列与临时文件 rename 防止并发写坏。',
    content:
      '教学与轻量部署场景下，JSON 文件数据库免去了单独维护 PostgreSQL 或 MySQL 的运维成本。为了避免多请求同时点赞导致文件写穿，本站在数据访问层引入 Promise 串行锁，并先写入 .tmp 临时文件再调用 fs.rename 原子替换，重启 Node 进程数据完整保留。',
    author: '曾达辉',
    createdAt: '2026-10-06',
    updatedAt: '2026-10-06',
    views: 25,
    likes: 11,
    comments: [],
  },
  {
    slug: 'my-first-blog-post',
    title: '我的第一篇全栈博客：从实验一到实验三的演进',
    category: '随笔',
    summary: '回顾从手写 Express 拼接 HTML，到 React SPA，再到 Next.js 全栈元框架的三周跨越。',
    content:
      '实验一手写 SSR 时体会到服务端直出 HTML 对 SEO 和首屏的优势，但缺少客户端交互与工程化路由；实验二用 Vite + React 做好了交互与状态管理，但仍是纯 CSR；实验三用 Next.js 把服务端渲染、流式 Suspense、客户端乐观交互与持久化后端统一进同一个项目里。',
    author: '曾达辉',
    createdAt: '2026-10-03',
    updatedAt: '2026-10-03',
    views: 36,
    likes: 12,
    comments: [],
  },
  {
    slug: 'campus-autumn-walk',
    title: '东校区傍晚散步与晚风记录',
    category: '生活',
    summary: '调通最后一个 Server Action 后去操场走了三圈，晚霞和秋风都恰到好处。',
    content:
      '写代码写到眼睛发酸的时候，关掉终端出去走二十分钟往往比盯着屏幕发呆更有用。回来一眼就发现之前 revalidatePath 漏刷了首页列表路径，两行代码直接收尾。',
    author: '曾达辉',
    createdAt: '2026-10-01',
    updatedAt: '2026-10-01',
    views: 15,
    likes: 5,
    comments: [],
  },
];

let writeQueue: Promise<unknown> = Promise.resolve();

function enqueueWrite<T>(task: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(task, task);
  writeQueue = next.then(
    () => undefined,
    () => undefined,
  );
  return next;
}

async function ensureDb(): Promise<BlogDatabase> {
  try {
    const raw = await fs.readFile(getDbFile(), 'utf-8');
    const parsed = JSON.parse(raw) as BlogDatabase;
    if (Array.isArray(parsed.posts)) {
      return parsed;
    }
  } catch {
    // initialize seed file
  }
  const initial: BlogDatabase = { posts: structuredClone(SEED_POSTS) };
  await writeDbAtomic(initial);
  return initial;
}

async function writeDbAtomic(db: BlogDatabase): Promise<void> {
  try {
    await fs.mkdir(activeDataDir, { recursive: true });
    const dbFile = getDbFile();
    const tmpFile = `${dbFile}.${Date.now()}.tmp`;
    await fs.writeFile(tmpFile, JSON.stringify(db, null, 2), 'utf-8');
    await fs.rename(tmpFile, dbFile);
  } catch {
    // Fallback to OS temp dir if deployment filesystem is read-only
    activeDataDir = path.join(os.tmpdir(), 'se3306-exp3-data');
    await fs.mkdir(activeDataDir, { recursive: true });
    const dbFile = getDbFile();
    const tmpFile = `${dbFile}.${Date.now()}.tmp`;
    await fs.writeFile(tmpFile, JSON.stringify(db, null, 2), 'utf-8');
    await fs.rename(tmpFile, dbFile);
  }
}

export function todayString(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function nowString(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${todayString()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function makeSlug(title: string): string {
  const ascii = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 32);
  const stamp = Date.now().toString(36);
  return ascii ? `${ascii}-${stamp}` : `post-${stamp}`;
}

export function makeSummary(summary: string, content: string): string {
  const clean = summary.trim();
  if (clean) return clean;
  const plain = content.trim().replace(/\s+/g, ' ');
  return plain.length > 70 ? `${plain.slice(0, 70)}…` : plain;
}

export interface ListPostsQuery {
  q?: string;
  category?: string;
  sort?: 'time' | 'likes' | 'views';
  order?: 'desc' | 'asc';
  page?: number;
  pageSize?: number;
}

export async function listPosts(query: ListPostsQuery = {}) {
  const db = await ensureDb();
  const q = (query.q ?? '').trim().toLowerCase();
  const category = query.category && query.category !== '全部' ? query.category : '';
  const sort = query.sort ?? 'time';
  const order = query.order ?? 'desc';
  const pageSize = query.pageSize ?? 5;

  const filtered = db.posts.filter((p) => {
    const catOk = !category || p.category === category;
    const kwOk =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q) ||
      p.content.toLowerCase().includes(q) ||
      p.author.toLowerCase().includes(q);
    return catOk && kwOk;
  });

  const sorted = [...filtered].sort((a, b) => {
    let diff = 0;
    if (sort === 'likes') {
      diff = a.likes - b.likes;
    } else if (sort === 'views') {
      diff = a.views - b.views;
    } else {
      diff = a.createdAt.localeCompare(b.createdAt);
    }
    return order === 'asc' ? diff : -diff;
  });

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, query.page ?? 1), totalPages);
  const start = (page - 1) * pageSize;
  const items = sorted.slice(start, start + pageSize);

  const categoryCounts: Record<string, number> = { 全部: db.posts.length };
  for (const c of CATEGORIES) {
    categoryCounts[c] = db.posts.filter((p) => p.category === c).length;
  }

  return {
    items,
    total,
    page,
    pageSize,
    totalPages,
    categoryCounts,
  };
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const db = await ensureDb();
  return db.posts.find((p) => p.slug === slug) ?? null;
}

export async function incrementPostViews(slug: string): Promise<BlogPost | null> {
  return enqueueWrite(async () => {
    const db = await ensureDb();
    const target = db.posts.find((p) => p.slug === slug);
    if (!target) return null;
    target.views += 1;
    await writeDbAtomic(db);
    return target;
  });
}

export async function createPost(input: {
  title: string;
  category: Category;
  summary: string;
  content: string;
  author?: string;
}): Promise<BlogPost> {
  return enqueueWrite(async () => {
    const db = await ensureDb();
    const today = todayString();
    const post: BlogPost = {
      slug: makeSlug(input.title),
      title: input.title.trim(),
      category: input.category,
      summary: makeSummary(input.summary, input.content),
      content: input.content.trim(),
      author: (input.author ?? '').trim() || '匿名作者',
      createdAt: today,
      updatedAt: today,
      views: 0,
      likes: 0,
      comments: [],
    };
    db.posts.unshift(post);
    await writeDbAtomic(db);
    return post;
  });
}

export async function updatePost(
  slug: string,
  input: {
    title: string;
    category: Category;
    summary: string;
    content: string;
  },
): Promise<BlogPost | null> {
  return enqueueWrite(async () => {
    const db = await ensureDb();
    const target = db.posts.find((p) => p.slug === slug);
    if (!target) return null;
    target.title = input.title.trim();
    target.category = input.category;
    target.summary = makeSummary(input.summary, input.content);
    target.content = input.content.trim();
    target.updatedAt = todayString();
    await writeDbAtomic(db);
    return target;
  });
}

export async function deletePost(slug: string): Promise<boolean> {
  return enqueueWrite(async () => {
    const db = await ensureDb();
    const before = db.posts.length;
    db.posts = db.posts.filter((p) => p.slug !== slug);
    if (db.posts.length === before) return false;
    await writeDbAtomic(db);
    return true;
  });
}

export async function likePost(slug: string): Promise<number | null> {
  return enqueueWrite(async () => {
    const db = await ensureDb();
    const target = db.posts.find((p) => p.slug === slug);
    if (!target) return null;
    target.likes += 1;
    await writeDbAtomic(db);
    return target.likes;
  });
}

export async function addComment(
  slug: string,
  author: string,
  content: string,
): Promise<CommentItem | null> {
  return enqueueWrite(async () => {
    const db = await ensureDb();
    const target = db.posts.find((p) => p.slug === slug);
    if (!target) return null;
    const item: CommentItem = {
      id: `c-${Date.now()}`,
      author: author.trim() || '访客',
      content: content.trim(),
      createdAt: nowString(),
    };
    target.comments.unshift(item);
    await writeDbAtomic(db);
    return item;
  });
}
