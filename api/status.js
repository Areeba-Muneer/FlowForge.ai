import { hasModel } from '../src/engine.js';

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
  fetch(req) {
    if (req.method !== 'GET') {
      return json({ error: 'Method not allowed' }, 405);
    }
    return json({ live: hasModel(process.env) });
  },
};
