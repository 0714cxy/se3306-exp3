import { NextRequest, NextResponse } from 'next/server';
import { CATEGORIES, Category, createPost, listPosts } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const sortRaw = sp.get('sort');
  const sort = sortRaw === 'likes' || sortRaw === 'views' ? sortRaw : 'time';
  const order = sp.get('order') === 'asc' ? 'asc' : 'desc';
  const page = Math.max(1, Number.parseInt(sp.get('page') ?? '1', 10) || 1);
  const pageSize = Math.min(50, Math.max(1, Number.parseInt(sp.get('pageSize') ?? '10', 10) || 10));

  const result = await listPosts({
    q: sp.get('q') ?? undefined,
    category: sp.get('category') ?? undefined,
    sort,
    order,
    page,
    pageSize,
  });
  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.title !== 'string' || typeof body.content !== 'string') {
    return NextResponse.json({ error: 'title and content are required' }, { status: 400 });
  }
  const catRaw = String(body.category ?? '技术');
  const category: Category = (CATEGORIES as string[]).includes(catRaw)
    ? (catRaw as Category)
    : '技术';
  const created = await createPost({
    title: body.title,
    category,
    summary: typeof body.summary === 'string' ? body.summary : '',
    content: body.content,
    author: typeof body.author === 'string' ? body.author : 'API 用户',
  });
  return NextResponse.json(created, { status: 201 });
}
