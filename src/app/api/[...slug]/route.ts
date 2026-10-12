import { NextRequest } from 'next/server';
import { handleNextApiRequest } from '@/server/nextAdapter';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  return handleNextApiRequest(req);
}

export async function POST(req: NextRequest) {
  return handleNextApiRequest(req);
}

export async function PUT(req: NextRequest) {
  return handleNextApiRequest(req);
}

export async function PATCH(req: NextRequest) {
  return handleNextApiRequest(req);
}

export async function DELETE(req: NextRequest) {
  return handleNextApiRequest(req);
}

export async function OPTIONS(req: NextRequest) {
  return handleNextApiRequest(req);
}

export async function HEAD(req: NextRequest) {
  return handleNextApiRequest(req);
}
