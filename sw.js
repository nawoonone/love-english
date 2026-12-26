/* 설레는 연애 영어 PWA — 오프라인 캐시 서비스 워커 (shell + 72 MP3 precache) */
'use strict';
/* v3: 튜터 립싱크/대기 MP4(assets/video/*.mp4, 약 3.2MB)는 프리캐시하지 않고
   런타임 캐시(200 응답) / 네트워크 스트리밍(Range 206은 그대로 통과)으로 처리해 초기 로딩을 가볍게 유지한다. */
var CACHE_NAME = 'love-english-pwa-v3';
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
      return cache.addAll(PRECACHE);
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k === CACHE_NAME ? null : caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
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
      fetch(req).then(function (res) {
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
