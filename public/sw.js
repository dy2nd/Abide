// Keep authenticated pages on the network. Never cache private responses.
self.addEventListener('fetch', event => {
  const request = event.request
  if (request.mode !== 'navigate' || request.method !== 'GET' ||
      new URL(request.url).pathname !== '/') return
  event.respondWith(fetch(request).catch(() => new Response(
    '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Abide</title><main style="margin:12%;color:#302820"><h1>Abide</h1><p>Reconnect to the internet to open your verses.</p><a href="/">Try again</a></main>',
    {headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}}
  )))
})
