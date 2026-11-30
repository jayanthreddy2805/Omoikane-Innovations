import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { queryAnalyticsService } from '@/services/queryAnalyticsService';
import { API_BASE_URL } from '@/lib/apiBaseUrl';
import { consumeRateLimit, resolveClientIp } from '@/lib/rateLimitMemory';

const DISALLOWED_DEFAULT_KEY_HASHES = new Set([
  '3cef7d73598d89ff44e0fd5a4767432c50b8d7cb3c06cb385cfa94c8008a7254',
]);

function sha256(value) {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

async function isAuthorizedAdminKey(providedKey) {
  const key = typeof providedKey === 'string' ? providedKey.trim() : '';
  if (!key || key.length > 512 || /[\u0000-\u001F\u007F]/.test(key)) {
    return false;
  }
  const keyDigest = sha256(key);
  if (DISALLOWED_DEFAULT_KEY_HASHES.has(keyDigest.toString('hex'))) {
    return false;
  }

  const localSecret = process.env.ADMIN_SECRET_KEY?.trim() || '';
  if (localSecret) {
    const secretDigest = sha256(localSecret);
    if (DISALLOWED_DEFAULT_KEY_HASHES.has(secretDigest.toString('hex'))) return false;
    return crypto.timingSafeEqual(secretDigest, keyDigest);
  }

  if (!API_BASE_URL) return false;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(`${API_BASE_URL}/api/admin/auth/verify`, {
      method: 'POST',
      headers: { 'X-Admin-Key': key },
      cache: 'no-store',
      signal: controller.signal,
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Authenticated endpoint for administrators to review chatbot query metrics.
 * GET /api/chat/analytics
 */
export async function GET(request) {
  const clientIp = resolveClientIp(request);
  if (!consumeRateLimit('chat-analytics', clientIp, 10)) {
    return NextResponse.json(
      { success: false, message: 'Too many requests. Please try again later.' },
      { status: 429, headers: { 'Retry-After': '60', 'Cache-Control': 'private, no-store, max-age=0' } }
    );
  }

  const providedKey = request.headers.get('x-admin-key');
  if (!(await isAuthorizedAdminKey(providedKey))) {
    return NextResponse.json(
      { success: false, message: 'Unauthorized' },
      { status: 401, headers: { 'Cache-Control': 'private, no-store, max-age=0' } }
    );
  }

  const summary = queryAnalyticsService.getAnalyticsSummary();
  return NextResponse.json(
    {
      status: 'success',
      timestamp: new Date().toISOString(),
      metrics: summary,
    },
    { headers: { 'Cache-Control': 'private, no-store, max-age=0' } }
  );
}
