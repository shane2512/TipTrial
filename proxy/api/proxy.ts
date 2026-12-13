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
    request.url = route + url.search;
  } else {
    request.url = url.pathname + url.search;
  }
  proxy.emit('request', request, response);
}
