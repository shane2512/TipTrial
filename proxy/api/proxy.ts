import type { IncomingMessage, ServerResponse } from 'node:http';
import { createProxy, readConfig } from '../server.ts';

let proxy: ReturnType<typeof createProxy> | undefined;

export default function handle(request: IncomingMessage, response: ServerResponse) {
  proxy ??= createProxy(readConfig());
  const url = new URL(request.url ?? '', 'http://localhost');
  const route = url.searchParams.get('__route');
  if (route && url.searchParams.getAll('__route').length === 1
    && (url.pathname === '/api/proxy' || route === url.pathname)) {
    url.searchParams.delete('__route');
    // Vercel also forwards named path captures as query parameters.
    const [, kind, address] = route.split('/');
    const capture = kind === 'token' ? 'mint' : kind === 'ohlcv' ? 'pool' : undefined;
    if (capture && url.searchParams.getAll(capture).length === 1 && url.searchParams.get(capture) === address) {
      url.searchParams.delete(capture);
    }
    request.url = route + url.search;
  } else {
    request.url = url.pathname + url.search;
  }
  proxy.emit('request', request, response);
}
