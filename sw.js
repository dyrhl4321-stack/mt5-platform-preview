// 알림 받기만 한다. 화면을 저장해 두지 않는다(늘 새 값).
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("push", e => { let m = {}; try { m = e.data.json() } catch (_) {} e.waitUntil(self.registration.showNotification(m.t || "TST", { body: m.d || "", tag: m.id ? "tst-" + m.id : undefined, icon: "icon-192.png", badge: "icon-192.png" })) });
self.addEventListener("notificationclick", e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(l => { const w = l.find(c => new URL(c.url).pathname.startsWith("/my") || c.url.includes("/my.html")); return w ? w.focus() : self.clients.openWindow("my.html#alert") })) });
