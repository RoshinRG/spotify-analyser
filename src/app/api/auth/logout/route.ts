import { NextResponse } from 'next/server';
import { deleteSession } from '@/lib/session';

export async function GET(request: Request) {
  await deleteSession();
  const { searchParams } = new URL(request.url);
  const next = searchParams.get('next') || '/';
  return NextResponse.redirect(new URL(next, request.url));
}
