import { NextRequest, NextResponse } from 'next/server';
import { getDatabaseStatus } from '@/server/config/database';
import { ENV } from '@/server/config/env';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(_req: NextRequest) {
  const dbStatus = getDatabaseStatus();
  return NextResponse.json({
    success: true,
    data: {
      status: 'healthy',
      framework: 'Next.js App Router (Fullstack TypeScript)',
      environment: ENV.NODE_ENV,
      database: dbStatus,
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    },
  });
}
