'use client';

import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone, Sparkles } from 'lucide-react';
import { useTheme } from '@/lib/theme/context';
import { Logo } from './Logo';

export function PWAInstallToast() {
  const { activeColor } = useTheme();
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showToast, setShowToast] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    // Check if already in standalone mode (already installed)
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone ||
      document.referrer.includes('android-app://');

    if (isStandalone) {
      return;
    }

    const dismissed = localStorage.getItem('saeed_pwa_dismissed');
    if (dismissed) {
      setIsDismissed(true);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      if (!isDismissed) {
        setShowToast(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Also show toast as helpful guide if not installed after 3 seconds
    const timer = setTimeout(() => {
      if (!isStandalone && !isDismissed) {
        setShowToast(true);
      }
    }, 3000);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      clearTimeout(timer);
    };
  }, [isDismissed]);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setShowToast(false);
      }
      setDeferredPrompt(null);
    } else {
      alert(
        'To install Saeed Dairies App:\n• On Chrome / Edge: Click the install icon in your URL bar.\n• On iOS Safari: Tap Share -> Add to Home Screen.'
      );
      setShowToast(false);
    }
  };

  const handleDismiss = () => {
    setShowToast(false);
    setIsDismissed(true);
    localStorage.setItem('saeed_pwa_dismissed', 'true');
  };

  if (!showToast || isDismissed) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-11/12 max-w-md animate-in slide-in-from-bottom-5 duration-300">
      <div className="flex items-center justify-between gap-3.5 rounded-2xl border border-emerald-500/30 bg-slate-900/95 p-3.5 shadow-2xl backdrop-blur-md text-white">
        <div className="flex items-center gap-3">
          <Logo size={32} />
          <div>
            <h4 className="font-bold text-xs leading-tight flex items-center gap-1.5">
              <span>Install Saeed Dairies App</span>
              <span className="rounded-full bg-emerald-500/20 px-1.5 py-0.2 text-[9px] font-bold text-emerald-300">
                PWA
              </span>
            </h4>
            <p className="text-[11px] text-slate-300 mt-0.5">
              Fast, offline-ready mobile & desktop experience
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handleInstall}
            className="flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold text-white shadow-md transition hover:scale-105"
            style={{ backgroundColor: activeColor.primary }}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Install</span>
          </button>
          <button
            onClick={handleDismiss}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition"
            title="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
