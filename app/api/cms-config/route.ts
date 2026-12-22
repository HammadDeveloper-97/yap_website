import { NextResponse } from 'next/server';
import { buildCmsConfig } from '@/lib/cms-config';
import { missingConfig } from '@/lib/oauth';

export const dynamic = 'force-dynamic';

// Tells /admin whether the CMS is fully configured. Never exposes secrets.
export async function GET() {
  const missing = missingConfig(process.env);
  const headers = { 'Cache-Control': 'no-store' };
  if (missing.length) return NextResponse.json({ ready: false, missing }, { headers });
  return NextResponse.json({ ready: true, config: buildCmsConfig(process.env.CMS_GITHUB_REPO!.trim(), (process.env.CMS_GITHUB_BRANCH || 'main').trim()) }, { headers });
}
