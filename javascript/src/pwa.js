/**
 * Helper PWA: registrasi service worker dan tombol "Install" berbasis
 * event `beforeinstallprompt`. Semua fungsi aman dipanggil di lingkungan
 * tanpa dukungan PWA (mengembalikan status `supported: false`).
 */

const DEV_HOSTNAMES = new Set(['localhost', '127.0.0.1', '[::1]', '0.0.0.0']);

/**
 * true saat dijalankan di host pengembangan lokal. Dipakai pemanggil untuk
 * melewati registerServiceWorker() sepenuhnya di dev — tanpa ini, cache
 * network-first SW bikin perubahan file terasa "tidak nyambung" sampai
 * versi cache dinaikkan manual tiap kali.
 */
export function isLocalDev(hostname = typeof location !== 'undefined' ? location.hostname : '') {
  return DEV_HOSTNAMES.has(hostname) || hostname.endsWith('.localhost');
}

/** Lepas semua registrasi SW + hapus semua cache Cache API — buat dibersihkan saat dev. */
export async function unregisterServiceWorkers() {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  const registrations = await navigator.serviceWorker.getRegistrations();
  await Promise.all(registrations.map((registration) => registration.unregister()));
  if (typeof caches !== 'undefined') {
    const keys = await caches.keys();
    await Promise.all(keys.map((key) => caches.delete(key)));
  }
}


export function registerServiceWorker({ url = './sw.js', scope = './', onUpdate = null, onError = null } = {}) {
  const supported = typeof navigator !== 'undefined' && 'serviceWorker' in navigator;
  const handle = { supported, registration: null, updateReady: false };

  handle.register = async () => {
    if (!supported) return null;
    try {
      const registration = await navigator.serviceWorker.register(url, { scope });
      handle.registration = registration;

      registration.addEventListener?.('updatefound', () => {
        const installing = registration.installing;
        installing?.addEventListener?.('statechange', () => {
          const hasController = Boolean(navigator.serviceWorker.controller);
          if (installing.state === 'installed' && hasController) {
            handle.updateReady = true;
            onUpdate?.(registration);
          }
        });
      });

      return registration;
    } catch (error) {
      onError?.(error);
      return null;
    }
  };

  handle.checkUpdate = async () => {
    await handle.registration?.update?.();
    return handle.registration ?? null;
  };

  return handle;
}

export function createInstallPrompt({ window: scope = typeof window !== 'undefined' ? window : null } = {}) {
  const listeners = new Set();
  const state = { available: false, installed: false, event: null };

  const notify = () => {
    const payload = { available: state.available, installed: state.installed };
    for (const listener of listeners) listener(payload);
  };

  const isStandalone = () => {
    try {
      return Boolean(scope?.matchMedia?.('(display-mode: standalone)')?.matches);
    } catch {
      return false;
    }
  };

  state.installed = isStandalone();

  const onBeforeInstall = (event) => {
    event.preventDefault?.();
    state.event = event;
    state.available = true;
    notify();
  };

  const onInstalled = () => {
    state.installed = true;
    state.available = false;
    state.event = null;
    notify();
  };

  scope?.addEventListener?.('beforeinstallprompt', onBeforeInstall);
  scope?.addEventListener?.('appinstalled', onInstalled);

  return {
    get available() { return state.available; },
    get installed() { return state.installed; },

    async prompt() {
      if (!state.available || !state.event) return 'unavailable';
      const event = state.event;
      state.available = false;
      state.event = null;
      try {
        await event.prompt?.();
        const choice = await event.userChoice;
        const outcome = choice?.outcome === 'accepted' ? 'accepted' : 'dismissed';
        if (outcome === 'accepted') state.installed = true;
        notify();
        return outcome;
      } catch {
        notify();
        return 'dismissed';
      }
    },

    subscribe(listener) {
      listeners.add(listener);
      listener({ available: state.available, installed: state.installed });
      return () => listeners.delete(listener);
    },

    dispose() {
      listeners.clear();
      scope?.removeEventListener?.('beforeinstallprompt', onBeforeInstall);
      scope?.removeEventListener?.('appinstalled', onInstalled);
    }
  };
}
