// Saves the whole game on the first visit so it plays with no connection.
// build_web.sh fills in the version and copies this over Godot's own worker.
const CACHE = 'kicker-20261230072702';
const FILES = ['index.html', 'index.js', 'index.wasm', 'index.pck', 'index.png', 'index.manifest.json', 'index.icon.png',
	'index.apple-touch-icon.png', 'index.144x144.png', 'index.180x180.png', 'index.512x512.png',
	'index.audio.worklet.js', 'index.audio.position.worklet.js'];

self.addEventListener('install', (event) => {
	event.waitUntil(caches.open(CACHE)
		.then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
		.then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
	event.waitUntil(caches.keys()
		.then((keys) => Promise.all(keys.filter((k) => k.startsWith('kicker-') && k !== CACHE).map((k) => caches.delete(k))))
		.then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
	if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope)) {
		return;
	}
	const wanted = event.request.mode === 'navigate' ? 'index.html' : event.request;
	event.respondWith(caches.open(CACHE)
		.then((cache) => cache.match(wanted, { ignoreSearch: true }))
		.then((saved) => saved || fetch(event.request)));
});
