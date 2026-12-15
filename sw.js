/* طقمي — كاش بسيط لملفات التطبيق عشان يفتح بسرعة ويتثبت على الشاشة الرئيسية.
   بيانات الدولاب والصور الشخصية مش بتتخزن هنا أبدًا؛ دي في IndexedDB بتاعة المتصفح.
   صور النسخة التجريبية (demo-images) متكاشة من الأول عشان تشتغل أوفلاين من أول مرة. */
var CACHE_NAME = 'taqmi-v10';
var ASSETS = ['./', './index.html', './style.css', './app.js', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png', './demo-images/tee-01.jpg', './demo-images/tee-02.jpg', './demo-images/tee-03.jpg', './demo-images/tee-04.jpg', './demo-images/tee-05.jpg', './demo-images/tee-06.jpg', './demo-images/tee-07.jpg', './demo-images/tee-08.jpg', './demo-images/tee-09.jpg', './demo-images/tee-10.jpg', './demo-images/tee-11.jpg', './demo-images/tee-12.jpg', './demo-images/tee-13.jpg', './demo-images/tee-14.jpg', './demo-images/tee-15.jpg', './demo-images/pants-01.jpg', './demo-images/pants-02.jpg', './demo-images/pants-03.jpg', './demo-images/pants-04.jpg', './demo-images/pants-05.jpg', './demo-images/pants-06.jpg', './demo-images/pants-07.jpg', './demo-images/pants-08.jpg', './demo-images/pants-09.jpg', './demo-images/pants-10.jpg', './demo-images/shoes-01.jpg', './demo-images/shoes-02.jpg', './demo-images/shoes-03.jpg', './demo-images/shoes-04.jpg', './demo-images/shoes-05.jpg'];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(names.map(function (n) {
        if (n !== CACHE_NAME) return caches.delete(n);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request).then(function (response) {
      var copy = response.clone();
      caches.open(CACHE_NAME).then(function (cache) { cache.put(event.request, copy); });
      return response;
    }).catch(function () { return caches.match(event.request); })
  );
});
