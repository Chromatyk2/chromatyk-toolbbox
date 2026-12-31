export async function onRequest({ request, env }) {
  if (!env.PIC_WORKER) return new Response(JSON.stringify({ error: 'Le Worker Pictionary n’est pas encore relié à Pages (binding PIC_WORKER).' }), { status: 503, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
  const url = new URL(request.url);
  url.pathname = url.pathname.replace(/^\/api\/pictionary/, '') || '/';
  return env.PIC_WORKER.fetch(new Request(url.toString(), request));
}
