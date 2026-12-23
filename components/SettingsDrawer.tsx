'use client';

import React, { useState, useEffect } from 'react';
import { CalculationInputs } from '@/lib/types';
import { formatIndianCurrency } from '@/lib/calculations';
import { RotateCcw, X, Check } from 'lucide-react';

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  inputs: CalculationInputs;
  onUpdateInputs: (updated: Partial<CalculationInputs>) => void;
  onResetDefaults: () => void;
}

interface SettingsNumberInputProps {
  value: number;
  onChange: (num: number) => void;
  allowDecimal?: boolean;
  placeholder?: string;
  style?: React.CSSProperties;
}

const SettingsNumberInput: React.FC<SettingsNumberInputProps> = ({
  value,
  onChange,
  allowDecimal = false,
  placeholder = '0',
  style,
}) => {
  const [text, setText] = useState<string>(value === 0 ? '' : String(value));
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!isFocused) {
      setText(value === 0 ? '' : String(value));
    }
  }, [value, isFocused]);

  const handleChange = (raw: string) => {
    const pattern = allowDecimal ? /^\d*\.?\d*$/ : /^\d*$/;
    if (!pattern.test(raw)) return;
    setText(raw);
    if (raw === '' || raw === '.') {
      onChange(0);
    } else {
      const parsed = allowDecimal ? parseFloat(raw) : parseInt(raw, 10);
      onChange(isNaN(parsed) ? 0 : parsed);
    }
  };

  return (
    <input
      type="text"
      inputMode={allowDecimal ? 'decimal' : 'numeric'}
      style={style}
      placeholder={placeholder}
      value={text}
      onFocus={() => setIsFocused(true)}
      onBlur={() => {
        setIsFocused(false);
        setText(value === 0 ? '' : String(value));
      }}
      onChange={(e) => handleChange(e.target.value)}
    />
  );
};

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  isOpen,
  onClose,
  inputs,
  onUpdateInputs,
  onResetDefaults,
}) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="bottom-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">Settings &amp; Default Rates</span>
          <button className="btn-icon" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px', maxHeight: '60vh', overflowY: 'auto' }}>
          {/* GST % Input */}
          <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)', padding: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <label style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-main)' }}>
                  Property GST Percentage
                </label>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  Default is 12%
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <SettingsNumberInput
                  allowDecimal
                  value={inputs.gstPercent}
                  onChange={(num) => onUpdateInputs({ gstPercent: num })}
                  style={{ width: '70px', background: '#ffffff', border: '1px solid var(--border-light)', borderRadius: '4px', padding: '6px 8px', fontFamily: 'var(--font-mono)', fontSize: '14px', textAlign: 'right', fontWeight: 700 }}
                />
                <span style={{ fontSize: '13px', fontWeight: 700 }}>%</span>
              </div>
            </div>
          </div>

          {/* Stamp Duty % Input */}
          <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)', padding: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <label style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-main)' }}>
                  Stamp Duty Percentage
                </label>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  Default is 6%
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <SettingsNumberInput
                  allowDecimal
                  value={inputs.stampDutyPercent}
                  onChange={(num) => onUpdateInputs({ stampDutyPercent: num })}
                  style={{ width: '70px', background: '#ffffff', border: '1px solid var(--border-light)', borderRadius: '4px', padding: '6px 8px', fontFamily: 'var(--font-mono)', fontSize: '14px', textAlign: 'right', fontWeight: 700 }}
                />
                <span style={{ fontSize: '13px', fontWeight: 700 }}>%</span>
              </div>
            </div>
          </div>

          {/* GST on Brokerage % Input */}
          <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)', padding: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <label style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-main)' }}>
                  GST on Brokerage (Invoice)
                </label>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  Standard is 18%
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <SettingsNumberInput
                  allowDecimal
                  value={inputs.brokerageGstPercent ?? 18}
                  onChange={(num) => onUpdateInputs({ brokerageGstPercent: num })}
                  style={{ width: '70px', background: '#ffffff', border: '1px solid var(--border-light)', borderRadius: '4px', padding: '6px 8px', fontFamily: 'var(--font-mono)', fontSize: '14px', textAlign: 'right', fontWeight: 700 }}
                />
                <span style={{ fontSize: '13px', fontWeight: 700 }}>%</span>
              </div>
            </div>
          </div>

          {/* Development Charges Rule */}
          <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)', padding: '12px' }}>
            <span style={{ fontSize: '13px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
              Development Charges Rule
            </span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '10px' }}>
              Fixed flat amount below threshold, or rate per sq.ft when equal or above.
            </span>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
              <div>
                <label style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>
                  Threshold (sq.ft)
                </label>
                <SettingsNumberInput
                  value={inputs.devChargesThreshold}
                  onChange={(num) => onUpdateInputs({ devChargesThreshold: num })}
                  style={{ width: '100%', background: '#ffffff', border: '1px solid var(--border-light)', borderRadius: '4px', padding: '6px 8px', fontFamily: 'var(--font-mono)', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>
                  Rate if ≥ {inputs.devChargesThreshold} (₹/sqft)
                </label>
                <SettingsNumberInput
                  value={inputs.devChargesPsfRate}
                  onChange={(num) => onUpdateInputs({ devChargesPsfRate: num })}
                  style={{ width: '100%', background: '#ffffff', border: '1px solid var(--border-light)', borderRadius: '4px', padding: '6px 8px', fontFamily: 'var(--font-mono)', fontSize: '13px' }}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>
                Fixed Flat Amount if &lt; {inputs.devChargesThreshold} sq.ft (₹)
              </label>
              <SettingsNumberInput
                value={inputs.devChargesFlatRate}
                onChange={(num) => onUpdateInputs({ devChargesFlatRate: num })}
                style={{ width: '100%', background: '#ffffff', border: '1px solid var(--border-light)', borderRadius: '4px', padding: '6px 8px', fontFamily: 'var(--font-mono)', fontSize: '13px' }}
              />
              <span style={{ fontSize: '11px', color: '#16a34a', marginTop: '3px', display: 'block', fontFamily: 'var(--font-mono)' }}>
                {formatIndianCurrency(inputs.devChargesFlatRate)}
              </span>
            </div>
          </div>

          {/* Legal Charges Default */}
          <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)', padding: '12px' }}>
            <label style={{ fontSize: '13px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
              Default Reg &amp; Legal Charges (₹)
            </label>
            <SettingsNumberInput
              value={inputs.regLegalCharges}
              onChange={(num) => onUpdateInputs({ regLegalCharges: num })}
              style={{ width: '100%', background: '#ffffff', border: '1px solid var(--border-light)', borderRadius: '4px', padding: '6px 8px', fontFamily: 'var(--font-mono)', fontSize: '13px' }}
            />
          </div>

          {/* Standard Car Parking Base */}
          <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)', padding: '12px' }}>
            <label style={{ fontSize: '13px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
              Cost Per Parking Slot (₹)
            </label>
            <SettingsNumberInput
              value={inputs.carParkingCostPerSlot}
              onChange={(num) => onUpdateInputs({ carParkingCostPerSlot: num })}
              style={{ width: '100%', background: '#ffffff', border: '1px solid var(--border-light)', borderRadius: '4px', padding: '6px 8px', fontFamily: 'var(--font-mono)', fontSize: '13px' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn-main" style={{ flex: 1 }} onClick={onClose}>
            <Check size={16} />
            <span>Save Settings</span>
          </button>
          <button className="btn-sub" style={{ width: 'auto' }} onClick={onResetDefaults}>
            <RotateCcw size={16} />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
};
