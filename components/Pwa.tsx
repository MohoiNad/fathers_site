'use client';
import { useEffect, useRef, useState } from 'react';
import { assetPath, basePath } from '../lib/paths';
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
export default function Pwa() {
  const [install, setInstall] = useState<InstallEvent | null>(null);
  const [waiting, setWaiting] = useState<ServiceWorkerRegistration | null>(null);
  const reloading = useRef(false);
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    let mounted = true;
    const onInstall = (e: Event) => { e.preventDefault(); setInstall(e as InstallEvent); };
    const installed = () => setInstall(null);
    const controllerChanged = () => { if (reloading.current) window.location.reload(); };
    window.addEventListener('beforeinstallprompt', onInstall);
    window.addEventListener('appinstalled', installed);
    navigator.serviceWorker.addEventListener('controllerchange', controllerChanged);
    navigator.serviceWorker.register(assetPath('/sw.js'), { scope: `${basePath}/`, updateViaCache: 'none' }).then(reg => {
      if (mounted && reg.waiting) setWaiting(reg);
      reg.addEventListener('updatefound', () => {
        const worker = reg.installing;
        worker?.addEventListener('statechange', () => {
          if (mounted && worker.state === 'installed' && navigator.serviceWorker.controller) setWaiting(reg);
        });
      });
    }).catch(() => { /* Online site stays available if installation is unsupported. */ });
    return () => { mounted = false; window.removeEventListener('beforeinstallprompt', onInstall); window.removeEventListener('appinstalled', installed); navigator.serviceWorker.removeEventListener('controllerchange', controllerChanged); };
  }, []);
  if (!install && !waiting) return null;
  return <aside className="pwa-actions" aria-label="Приложение сайта">
    {install && <button onClick={async () => { await install.prompt(); await install.userChoice; setInstall(null); }}>Установить сайт</button>}
    {waiting && <button onClick={() => { reloading.current = true; waiting.waiting?.postMessage({ type: 'SKIP_WAITING' }); }}>Доступна новая версия. Обновить</button>}
  </aside>;
}
