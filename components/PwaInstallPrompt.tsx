'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import type { PWAInstallElement, PWAInstallProps } from '@khmyznikov/pwa-install';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'pwa-install': PWAInstallProps;
    }
  }
}

const DISMISS_STORAGE_KEY = 'propcalc_a2hs_banner_dismissed_v1';

export function PwaInstallBannerAndDialog() {
  const pwaInstallRef = useRef<PWAInstallElement | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isStandalone, setIsStandalone] = useState(true);
  const [isDismissed, setIsDismissed] = useState(false);

  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

  useEffect(() => {
    let mounted = true;

    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIsStandalone(standalone);

    try {
      setIsDismissed(localStorage.getItem(DISMISS_STORAGE_KEY) === '1');
    } catch {
      setIsDismissed(false);
    }

    import('@khmyznikov/pwa-install')
      .then(() => {
        if (mounted) setIsLoaded(true);
      })
      .catch((err) => {
        console.error('Failed to load @khmyznikov/pwa-install:', err);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const handleOpenInstall = () => {
    pwaInstallRef.current?.showDialog(true);
  };

  const handleDismiss = () => {
    setIsDismissed(true);
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, '1');
    } catch {
      // ignore storage failures
    }
  };

  return (
    <>
      {isLoaded && (
        <pwa-install
          ref={pwaInstallRef}
          manifest-url={`${basePath}/manifest.json`}
          name="PropCalc"
          description="Offline Property Cost Sheet & Brokerage Calculator"
          icon={`${basePath}/icons/icon-512.png`}
          install-description="Add PropCalc to your Home Screen for 1-tap offline access anytime."
          use-local-storage="true"
          styles={{ '--tint-color': '#2563eb' }}
        />
      )}

      {!isStandalone && !isDismissed && (
        <div
          role="region"
          aria-label="Install PropCalc App Recommendation"
          style={{
            width: '100%',
            maxWidth: '580px',
            marginBottom: '12px',
            background: '#0f172a',
            color: '#ffffff',
            borderRadius: 'var(--radius-md)',
            padding: '10px 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '8px',
                background: '#1e293b',
                border: '1px solid #334155',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                color: '#34d399',
              }}
            >
              <Smartphone size={17} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '12.5px', fontWeight: 800, lineHeight: 1.25 }}>
                Add PropCalc to Home Screen
              </div>
              <div style={{ fontSize: '11px', color: '#94a3b8', lineHeight: 1.3 }}>
                Recommended for 1-tap launch &amp; offline cost sheets
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
            <button
              type="button"
              onClick={handleOpenInstall}
              style={{
                background: '#2563eb',
                color: '#ffffff',
                fontSize: '11.5px',
                fontWeight: 800,
                padding: '6px 10px',
                borderRadius: 'var(--radius-xs)',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                whiteSpace: 'nowrap',
              }}
            >
              <Download size={13} />
              <span>Install App</span>
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss install recommendation"
              style={{
                color: '#94a3b8',
                padding: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function PwaInstallTopbarButton() {
  const [isStandalone, setIsStandalone] = useState(true);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIsStandalone(standalone);
  }, []);

  if (isStandalone) return null;

  const handleClick = () => {
    const el = document.querySelector('pwa-install') as PWAInstallElement | null;
    el?.showDialog(true);
  };

  return (
    <button
      type="button"
      className="rate-badge-btn"
      onClick={handleClick}
      title="Add to Home Screen"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '5px',
        padding: '6px 10px',
        height: '36px',
        fontSize: '11.5px',
        fontWeight: 700,
        background: 'var(--bg-surface)',
        borderColor: 'var(--border-hairline)',
        color: 'var(--text-primary)',
      }}
    >
      <Download size={13} />
      <span>Add App</span>
    </button>
  );
}
