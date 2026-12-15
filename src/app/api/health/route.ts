import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'se3306-exp3-nextjs-blog',
    timestamp: new Date().toISOString(),
  });
}
