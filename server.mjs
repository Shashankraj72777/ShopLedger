import {createServer} from 'node:http';
import {localApp} from './scripts/local.mjs';

const handle = localApp();
const server = createServer(async (req, res) => {
  try {
    const base = 'http://127.0.0.1:' + server.address().port;
    if (req.headers.host !== new URL(base).host) return res.writeHead(400).end();
    const parts = [];
    let bytes = 0;
    for await (const chunk of req) {
      bytes += chunk.length;
      if (bytes > 8192) return res.writeHead(413).end();
      parts.push(chunk);
    }
    const result = await handle(new Request(base + req.url, {
      method: req.method, headers: req.headers,
      body: parts.length ? Buffer.concat(parts) : undefined
    }));
    const headers = Object.fromEntries(result.headers);
    // Only this loopback HTTP adapter needs a non-Secure cookie.
    if (headers['set-cookie']) headers['set-cookie'] = headers['set-cookie'].replace('; Secure', '');
    res.writeHead(result.status, headers);
    res.end(Buffer.from(await result.arrayBuffer()));
  } catch {
    res.writeHead(500).end('Demo request failed');
  }
});
server.listen(Number(process.env.PORT || 3000), '127.0.0.1', () =>
  console.log('ShopLedger demo http://127.0.0.1:' + server.address().port));
