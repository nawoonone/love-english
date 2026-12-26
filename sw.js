/* 설레는 연애 영어 PWA — 오프라인 캐시 서비스 워커 (shell + 72 MP3 precache) */
'use strict';
/* v6: 구버전(v1~v5) 캐시 강제 교체 + 열린 페이지 자동 새로고침(SW_UPDATED) — v4와 동일한 교체 로직
   - navigate 요청은 HTTP 캐시까지 무시(cache: 'no-store')하고 항상 네트워크에서 최신 index.html을 받아 캐시 갱신
   - MP4(assets/video/*.mp4)는 프리캐시하지 않고 런타임 캐시(200 응답) / Range 스트리밍(206) 그대로 통과 */
var CACHE_NAME = 'love-english-pwa-v6';
var SW_VERSION = 'v6';
var PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './assets/tutor_female.webp',
  './assets/tutor_male.webp',
  './audio/en_ko_f_0_0.mp3',
  './audio/en_ko_f_0_1.mp3',
  './audio/en_ko_f_0_2.mp3',
  './audio/en_ko_f_0_3.mp3',
  './audio/en_ko_f_0_4.mp3',
  './audio/en_ko_f_0_5.mp3',
  './audio/en_ko_f_1_0.mp3',
  './audio/en_ko_f_1_1.mp3',
  './audio/en_ko_f_1_2.mp3',
  './audio/en_ko_f_1_3.mp3',
  './audio/en_ko_f_1_4.mp3',
  './audio/en_ko_f_1_5.mp3',
  './audio/en_ko_f_2_0.mp3',
  './audio/en_ko_f_2_1.mp3',
  './audio/en_ko_f_2_2.mp3',
  './audio/en_ko_f_2_3.mp3',
  './audio/en_ko_f_2_4.mp3',
  './audio/en_ko_f_2_5.mp3',
  './audio/en_ko_m_0_0.mp3',
  './audio/en_ko_m_0_1.mp3',
  './audio/en_ko_m_0_2.mp3',
  './audio/en_ko_m_0_3.mp3',
  './audio/en_ko_m_0_4.mp3',
  './audio/en_ko_m_0_5.mp3',
  './audio/en_ko_m_1_0.mp3',
  './audio/en_ko_m_1_1.mp3',
  './audio/en_ko_m_1_2.mp3',
  './audio/en_ko_m_1_3.mp3',
  './audio/en_ko_m_1_4.mp3',
  './audio/en_ko_m_1_5.mp3',
  './audio/en_ko_m_2_0.mp3',
  './audio/en_ko_m_2_1.mp3',
  './audio/en_ko_m_2_2.mp3',
  './audio/en_ko_m_2_3.mp3',
  './audio/en_ko_m_2_4.mp3',
  './audio/en_ko_m_2_5.mp3',
  './audio/f_0_0.mp3',
  './audio/f_0_1.mp3',
  './audio/f_0_2.mp3',
  './audio/f_0_3.mp3',
  './audio/f_0_4.mp3',
  './audio/f_0_5.mp3',
  './audio/f_1_0.mp3',
  './audio/f_1_1.mp3',
  './audio/f_1_2.mp3',
  './audio/f_1_3.mp3',
  './audio/f_1_4.mp3',
  './audio/f_1_5.mp3',
  './audio/f_2_0.mp3',
  './audio/f_2_1.mp3',
  './audio/f_2_2.mp3',
  './audio/f_2_3.mp3',
  './audio/f_2_4.mp3',
  './audio/f_2_5.mp3',
  './audio/m_0_0.mp3',
  './audio/m_0_1.mp3',
  './audio/m_0_2.mp3',
  './audio/m_0_3.mp3',
  './audio/m_0_4.mp3',
  './audio/m_0_5.mp3',
  './audio/m_1_0.mp3',
  './audio/m_1_1.mp3',
  './audio/m_1_2.mp3',
  './audio/m_1_3.mp3',
  './audio/m_1_4.mp3',
  './audio/m_1_5.mp3',
  './audio/m_2_0.mp3',
  './audio/m_2_1.mp3',
  './audio/m_2_2.mp3',
  './audio/m_2_3.mp3',
  './audio/m_2_4.mp3',
  './audio/m_2_5.mp3'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(PRECACHE).then(function () {
        /* precache의 index.html이 HTTP 캐시(최대 10분)로 구버전일 수 있으므로 no-store로 한 번 더 갱신 */
        return fetch('./index.html', { cache: 'no-store' }).then(function (res) {
          if (res && res.ok) return cache.put('./index.html', res);
        }, function () {});
      });
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  var hadOldCache = false;
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k === CACHE_NAME) return null;
        hadOldCache = true;
        return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
      .then(function () {
        if (!self.clients || typeof self.clients.matchAll !== 'function') return null;
        return self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
          for (var i = 0; i < (list || []).length; i++) {
            var c = list[i];
            try { c.postMessage({ type: 'SW_UPDATED', version: SW_VERSION }); } catch (e1) {}
            /* 구버전 페이지에는 SW_UPDATED 리스너가 없으므로, 업그레이드(구캐시 삭제)일 때만 강제 네비게이트(1회·루프 없음) */
            if (hadOldCache && c && typeof c.navigate === 'function' && c.url) {
              try {
                var np = c.navigate(c.url);
                if (np && typeof np.catch === 'function') np.catch(function () {});
              } catch (e2) {}
            }
          }
        });
      })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (!req || req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req.url, { cache: 'no-store' }).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put('./index.html', copy); });
        }
        return res;
      }).catch(function () {
        return caches.match('./index.html').then(function (hit) { return hit || caches.match('./'); });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      });
    })
  );
});
