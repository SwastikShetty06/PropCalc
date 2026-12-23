'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { CalculationInputs, CalculationResult } from '@/lib/types';
import {
  DEFAULT_INPUTS,
  calculateAll,
  formatIndianCurrency,
} from '@/lib/calculations';
import {
  getLastInputs,
  saveLastInputs,
} from '@/lib/storage';
import { SettingsDrawer } from '@/components/SettingsDrawer';
import { PwaInstallBannerAndDialog, PwaInstallTopbarButton } from '@/components/PwaInstallPrompt';
import { ServiceWorkerManager } from '../sw-register';
import {
  Sliders,
  FileText,
  Calculator,
  Briefcase,
  RotateCcw,
} from 'lucide-react';

export default function BrokeragePage() {
  const [inputs, setInputs] = useState<CalculationInputs>(DEFAULT_INPUTS);
  const [brokerageInput, setBrokerageInput] = useState<string>(String(DEFAULT_INPUTS.brokeragePercent));
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    const loaded = getLastInputs();
    setInputs(loaded);
    setBrokerageInput(String(loaded.brokeragePercent ?? 3.5));
  }, []);

  const handleInputsChange = (newInputs: CalculationInputs) => {
    setInputs(newInputs);
    saveLastInputs(newInputs);
  };

  const updateInput = (key: keyof CalculationInputs, value: any) => {
    handleInputsChange({
      ...inputs,
      [key]: value,
    });
  };

  const handleBrokerageChange = (val: string) => {
    if (!/^\d*\.?\d*$/.test(val)) return;
    setBrokerageInput(val);
    const parsed = parseFloat(val);
    updateInput('brokeragePercent', isNaN(parsed) ? 0 : parsed);
  };

  const handleResetToDefaults = () => {
    handleInputsChange(DEFAULT_INPUTS);
    setBrokerageInput(String(DEFAULT_INPUTS.brokeragePercent));
  };

  const result: CalculationResult = useMemo(() => {
    return calculateAll(inputs);
  }, [inputs]);

  const contentMaxWidth = '580px';

  return (
    <div className="page-container">
      {/* Top Header Bar */}
      <header className="app-topbar" style={{ maxWidth: contentMaxWidth }}>
        <div className="brand-title">
          <FileText size={18} />
          <span>PropCalc</span>
          <span className="brand-badge">Offline PWA</span>
        </div>

        <div className="topbar-actions">
          <ServiceWorkerManager />
          <PwaInstallTopbarButton />
          <button
            className="btn-icon"
            onClick={() => setIsSettingsOpen(true)}
            title="Settings &amp; Default Rules"
          >
            <Sliders size={16} />
          </button>
        </div>
      </header>

      <PwaInstallBannerAndDialog />

      {/* Navigation Tabs */}
      <nav className="nav-tab-bar" style={{ maxWidth: contentMaxWidth }} aria-label="Primary Navigation">
        <Link href="/" className="nav-tab-btn" style={{ textDecoration: 'none' }}>
          <Calculator size={15} />
          <span>Cost Sheet</span>
        </Link>
        <Link href="/brokerage" className="nav-tab-btn active" style={{ textDecoration: 'none' }}>
          <Briefcase size={15} />
          <span>Brokerage</span>
        </Link>
      </nav>

      {/* Dedicated Brokerage Section */}
      <div style={{ width: '100%', maxWidth: contentMaxWidth, display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div
          className="sheet-card"
          style={{
            border: '1.5px solid #0f172a',
            background: '#ffffff',
          }}
        >
          <div className="sheet-header">
            <span className="sheet-title">Brokerage Calculator</span>
            <span className="sheet-date">
              {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-secondary)' }}>
              Brokerage Rate
            </span>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input
                type="text"
                inputMode="decimal"
                aria-label="Brokerage percentage"
                style={{
                  width: '72px',
                  textAlign: 'right',
                  padding: '5px 8px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '14px',
                  fontWeight: 800,
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '4px',
                  background: 'var(--bg-subtle)',
                  color: 'var(--text-primary)',
                }}
                value={brokerageInput}
                onChange={(e) => handleBrokerageChange(e.target.value)}
              />
              <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>%</span>
              {inputs.brokeragePercent !== 3.5 && (
                <button
                  type="button"
                  className="rate-badge-btn"
                  onClick={() => {
                    setBrokerageInput('3.5');
                    updateInput('brokeragePercent', 3.5);
                  }}
                >
                  3.5%
                </button>
              )}
            </div>
          </div>

          {/* Quick Rate Presets */}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '14px' }}>
            {[1, 2, 2.5, 3, 3.5, 4].map((rate) => (
              <button
                key={rate}
                type="button"
                className={`rate-badge-btn ${inputs.brokeragePercent === rate ? 'active' : ''}`}
                onClick={() => {
                  setBrokerageInput(String(rate));
                  updateInput('brokeragePercent', rate);
                }}
              >
                {rate}%
              </button>
            ))}
          </div>

          {/* Brokerage Calculation Box */}
          <div
            style={{
              background: '#f8fafc',
              border: '1px solid var(--border-hairline)',
              borderRadius: 'var(--radius-sm)',
              padding: '14px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Property: {result.carpetArea} sq.ft @ ₹{result.ratePerSqFt.toLocaleString('en-IN')}/sq.ft
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Base Agreement Value (AGV)
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '15px', fontWeight: 800 }}>
                {formatIndianCurrency(result.agreementValue)}
              </span>
            </div>

            {/* Line items for Brokerage and GST on Brokerage */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px dashed var(--border-hairline)', paddingTop: '10px', marginBottom: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
                  Brokerage ({result.brokeragePercent}% on AGV):
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                  {formatIndianCurrency(result.brokerageAmount)}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
                  + GST on Brokerage ({result.brokerageGstPercent}%):
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#3b82f6' }}>
                  {formatIndianCurrency(result.brokerageGstAmount)}
                </span>
              </div>
            </div>

            {/* Total Brokerage Payout */}
            <div
              style={{
                borderTop: '2px solid #0f172a',
                paddingTop: '10px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
              }}
            >
              <div>
                <div style={{ fontSize: '13px', fontWeight: 900, textTransform: 'uppercase', color: 'var(--text-primary)' }}>
                  Total Brokerage (Incl. GST)
                </div>
                <div style={{ fontSize: '11px', color: '#16a34a', fontWeight: 600, marginTop: '3px' }}>
                  {result.brokerageTotalInWords}
                </div>
              </div>

              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '22px',
                  fontWeight: 900,
                  color: '#16a34a',
                }}
              >
                {formatIndianCurrency(result.brokerageTotalPayout)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <footer className="bottom-bar">
        <div className="bar-inner" style={{ maxWidth: contentMaxWidth }}>
          <Link href="/" className="btn-main" style={{ textDecoration: 'none' }}>
            <Calculator size={16} />
            <span>Back to Cost Sheet</span>
          </Link>
          <button
            className="btn-icon"
            style={{ width: '44px', height: '44px' }}
            onClick={handleResetToDefaults}
            title="Reset to Defaults"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </footer>

      <SettingsDrawer
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        inputs={inputs}
        onUpdateInputs={(updated) => handleInputsChange({ ...inputs, ...updated })}
        onResetDefaults={handleResetToDefaults}
      />
    </div>
  );
}
