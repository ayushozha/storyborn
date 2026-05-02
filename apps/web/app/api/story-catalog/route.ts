import { NextResponse } from 'next/server';
import { loadStoryCatalog } from '@/db/queries/catalog';

export const runtime = 'nodejs';
export const revalidate = 60;

export async function GET() {
  const catalog = await loadStoryCatalog();
  return NextResponse.json(catalog, {
    headers: { 'cache-control': 's-maxage=60, stale-while-revalidate=600' }
  });
}
