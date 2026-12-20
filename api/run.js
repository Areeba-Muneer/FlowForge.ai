import { execute } from '../src/engine.js';

const maxRequestBytes = 250000;

const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Cache-Control': 'no-store',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'",
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...securityHeaders,
      'content-type': 'application/json;charset=utf-8',
    },
  });
}

export default {
  async fetch(req) {
    if (req.method !== 'POST') {
      return json({ error: 'Method not allowed' }, 405);
    }
    try {
      const len = Number(req.headers.get('content-length') || 0);
      if (len > maxRequestBytes) {
        return json({ error: 'Request too large' }, 413);
      }
      const body = await req.text();
      if (Buffer.byteLength(body, 'utf8') > maxRequestBytes) {
        return json({ error: 'Request too large' }, 413);
      }
      const result = await execute(JSON.parse(body), process.env);
      return json(result);
    } catch (e) {
      console.error('Workflow execution failed:', e.message);
      return json({ error: e.message }, 400);
    }
  },
};
