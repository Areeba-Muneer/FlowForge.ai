import http from 'node:http';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadEnvFile } from 'node:process';

const envPath = fileURLToPath(new URL('../.env', import.meta.url));
if (existsSync(envPath)) loadEnvFile(envPath);
const { default: app } = await import('../dist/server/index.js');
const host = '127.0.0.1';
const port = Number(process.env.PORT || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer from 1 to 65535.');
}
const maxRequestBytes = 250000;
const server = http.createServer(async (req, res) => {
  const origin = 'http://' + host + ':' + port;
  const expectedHosts = new Set([host + ':' + port, 'localhost:' + port]);
  if (!expectedHosts.has(req.headers.host)) {
    res.writeHead(403);
    return res.end('Invalid host');
  }
  if (req.method === 'POST' && req.headers.origin &&
      ![origin, 'http://localhost:' + port].includes(req.headers.origin)) {
    res.writeHead(403);
    return res.end('Invalid origin');
  }
  try {
    const headers = new Headers();
    for (const [name, value] of Object.entries(req.headers)) {
      if (value !== undefined) headers.set(name, Array.isArray(value) ? value.join(', ') : value);
    }
    const chunks = [];
    let bytes = 0;
    for await (const chunk of req) {
      bytes += chunk.length;
      if (bytes > maxRequestBytes) {
        res.writeHead(413, {'Content-Type': 'application/json'});
        res.end(JSON.stringify({error:'Request too large'}));
        return;
      }
      chunks.push(chunk);
    }
    const url = new URL(req.url, origin);
    if (url.origin !== origin) {
      res.writeHead(400); return res.end('Invalid URL');
    }
    const request = new Request(url, {
      method: req.method,
      headers,
      ...(['GET','HEAD'].includes(req.method) ? {} : {body: Buffer.concat(chunks)})
    });
    const result = await app.fetch(request, {
      GEMINI_API_KEY: process.env.GEMINI_API_KEY,
      GEMINI_MODEL: process.env.GEMINI_MODEL
    });
    res.writeHead(result.status, Object.fromEntries(result.headers));
    res.end(Buffer.from(await result.arrayBuffer()));
  } catch (error) {
    console.error('Local request failed:', error.message);
    if (!res.headersSent) res.writeHead(500, {'Content-Type':'application/json'});
    res.end(JSON.stringify({error:'Local server error'}));
  }
});
server.listen(port, host, () => {
  console.log('FlowForge AI running at http://' + host + ':' + port);
  console.log(process.env.GEMINI_API_KEY && process.env.GEMINI_MODEL
    ? 'Gemini configuration detected (connection is verified only on execution).'
    : 'Demo mode enabled.');
  console.log('Press Ctrl+C to stop.');
});
server.on('error', error => {
  console.error('Could not start FlowForge AI:', error.message);
  process.exitCode = 1;
});
