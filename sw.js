/* Di Martina Salone: recibe las alertas aunque la app esté cerrada. No guarda datos. */
const APP = new URL(self.location).searchParams.get('app');
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

async function mostrar() {
  let r = { t: 'Di Martina Salone', c: 'Tienes citas o recordatorios por revisar.' };
  try {
    const s = await self.registration.pushManager.getSubscription();
    const x = await Promise.race([
      fetch(APP, { method: 'POST', body: JSON.stringify({ m: 'aviso', t: s.endpoint }) }).then(y => y.json()),
      new Promise((_, n) => setTimeout(() => n(new Error('lento')), 12000))
    ]);
    if (x && x.t) r = x;
  } catch (e) {}
  return self.registration.showNotification(r.t, { body: r.c, icon: 'icono.png', badge: 'icono.png', tag: 'dimartina', renotify: true, data: 'recordatorios' });
}
self.addEventListener('push', e => e.waitUntil(mostrar()));

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    const c = l.find(x => !x.url.includes('p=reservar'));
    if (c) { c.postMessage('recordatorios'); return c.focus(); }
    return self.clients.openWindow('./#recordatorios');
  }));
});
