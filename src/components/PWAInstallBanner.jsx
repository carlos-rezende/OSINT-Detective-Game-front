import { useState, useEffect } from 'react';

const DISMISS_KEY = 'osint_pwa_install_dismissed';
const DISMISS_DAYS = 7;

function wasDismissedRecently() {
  try {
    const val = localStorage.getItem(DISMISS_KEY);
    if (!val) return false;
    const ts = parseInt(val, 10);
    return Date.now() - ts < DISMISS_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

function setDismissed() {
  try {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
  } catch (_) {}
}

function isStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true ||
    document.referrer.includes('android-app://')
  );
}

export function PWAInstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isStandalone() || wasDismissedRecently()) return;

    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setVisible(true);
    };

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') setVisible(false);
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setDismissed();
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-sm z-50 animate-screen-enter">
      <div className="bg-hacker-card border-2 border-hacker-cyan/60 rounded-xl p-4 shadow-xl flex items-center gap-4">
        <span className="text-3xl">📱</span>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-200 text-sm">Instalar como app</p>
          <p className="text-gray-500 text-xs">Use o OSINT LAB offline e na tela inicial.</p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={handleInstall}
            className="px-3 py-1.5 rounded-lg bg-hacker-green text-hacker-bg font-semibold text-sm hover:bg-hacker-green/90 transition"
          >
            Instalar
          </button>
          <button
            onClick={handleDismiss}
            className="px-3 py-1.5 rounded-lg border border-hacker-border text-gray-500 text-sm hover:text-gray-300 transition"
          >
            Agora não
          </button>
        </div>
      </div>
    </div>
  );
}
