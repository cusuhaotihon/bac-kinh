/* Lưu trọn trang trong máy để mở được cả khi wifi Trung Quốc chặn hoặc làm chậm github.io.
   Trang: thử mạng tối đa 2,5 giây, quá thì mở bản đã lưu và cập nhật ngầm. */
const CACHE = "bk26-v3";
const ALL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./i18n-en.js",
  "./i18n-zh.js",
  "./fonts/be-vietnam-pro-latin-400-normal.woff2",
  "./fonts/be-vietnam-pro-latin-500-normal.woff2",
  "./fonts/be-vietnam-pro-latin-600-normal.woff2",
  "./fonts/be-vietnam-pro-latin-700-normal.woff2",
  "./fonts/be-vietnam-pro-latin-800-normal.woff2",
  "./fonts/be-vietnam-pro-latin-ext-400-normal.woff2",
  "./fonts/be-vietnam-pro-latin-ext-500-normal.woff2",
  "./fonts/be-vietnam-pro-latin-ext-600-normal.woff2",
  "./fonts/be-vietnam-pro-latin-ext-700-normal.woff2",
  "./fonts/be-vietnam-pro-latin-ext-800-normal.woff2",
  "./fonts/be-vietnam-pro-vietnamese-400-normal.woff2",
  "./fonts/be-vietnam-pro-vietnamese-500-normal.woff2",
  "./fonts/be-vietnam-pro-vietnamese-600-normal.woff2",
  "./fonts/be-vietnam-pro-vietnamese-700-normal.woff2",
  "./fonts/be-vietnam-pro-vietnamese-800-normal.woff2",
  "./fonts/ma-shan-zheng-bk.woff2",
  "./fonts/playfair-display-latin-700-normal.woff2",
  "./fonts/playfair-display-latin-800-normal.woff2",
  "./fonts/playfair-display-latin-ext-700-normal.woff2",
  "./fonts/playfair-display-latin-ext-800-normal.woff2",
  "./fonts/playfair-display-vietnamese-700-normal.woff2",
  "./fonts/playfair-display-vietnamese-800-normal.woff2",
  "./img/apple-touch-icon.png",
  "./img/ha-co-thien-an-mon-24-11.jpg",
  "./img/icon-192.png",
  "./img/icon-512.png",
  "./img/khach-san-xac-nhan.jpg",
  "./img/ve-tu-cam-thanh-25-11.jpg"
];
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(ALL.map(u =>
    fetch(new Request(u, { cache: "reload" })).then(res => { if (res.ok) return c.put(u === "./" ? "./index.html" : u, res); }).catch(() => {})
  ))));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
function fromCache(key) {
  return caches.open(CACHE).then(c => c.match(key, { ignoreSearch: true }));
}
function save(key, res) {
  if (res && res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(key, cp)); }
  return res;
}
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  if (u.searchParams.has("nocache")) return; // kiểm tra bản mới: để trình duyệt tự đi mạng
  const isPage = r.mode === "navigate" || u.pathname.endsWith("/") || u.pathname.endsWith(".html");
  if (isPage) {
    const key = "./index.html";
    const net = fetch(r).then(res => save(key, res));
    const timer = new Promise(res => setTimeout(res, 2500)).then(() => fromCache(key));
    e.respondWith(Promise.race([net.catch(() => fromCache(key)), timer]).then(hit => hit || net).catch(() => fromCache(key)));
    e.waitUntil(net.catch(() => {}));
    return;
  }
  // phông, ảnh, file js: lấy trong máy trước cho nhanh, rồi cập nhật ngầm
  e.respondWith(caches.open(CACHE).then(c => c.match(r, { ignoreSearch: true }).then(hit => {
    const net = fetch(r).then(res => { if (res.ok) c.put(r.url.split("?")[0], res.clone()); return res; }).catch(() => hit);
    return hit || net;
  })));
});
