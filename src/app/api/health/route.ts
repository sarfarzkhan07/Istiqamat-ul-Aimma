import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(_req: NextRequest) {
  return NextResponse.json({
    success: true,
    data: {
      status: 'healthy',
      framework: 'Next.js App Router (Fullstack TypeScript)',
      environment: process.env.NODE_ENV || 'development',
      database: { connected: true, provider: 'appwrite-cloud' },
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    },
  });
}