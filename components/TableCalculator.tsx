'use client';

import React, { useState, useEffect } from 'react';
import { CalculationInputs, CalculationResult } from '@/lib/types';
import { formatIndianCurrency } from '@/lib/calculations';

interface TableCalculatorProps {
  inputs: CalculationInputs;
  result: CalculationResult;
  onChange: (inputs: CalculationInputs) => void;
}

export const TableCalculator: React.FC<TableCalculatorProps> = ({
  inputs,
  result,
  onChange,
}) => {
  const [currentPctInput, setCurrentPctInput] = useState<string>(
    String(inputs.currentPaymentPercent ?? 10)
  );

  const [isEditingAgv, setIsEditingAgv] = useState(false);
  const [agvInput, setAgvInput] = useState('');

  const [isEditingTotal, setIsEditingTotal] = useState(false);
  const [totalInput, setTotalInput] = useState('');

  useEffect(() => {
    const val = inputs.currentPaymentPercent ?? 10;
    const parsed = parseFloat(currentPctInput);
    if (isNaN(parsed) ? val !== 0 : parsed !== val) {
      setCurrentPctInput(String(val));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputs.currentPaymentPercent]);

  const updateInput = (key: keyof CalculationInputs, value: any) => {
    onChange({
      ...inputs,
      [key]: value,
    });
  };

  const handleCurrentPctChange = (val: string) => {
    if (!/^\d*\.?\d*$/.test(val)) return;
    setCurrentPctInput(val);
    const parsed = parseFloat(val);
    updateInput('currentPaymentPercent', isNaN(parsed) ? 0 : Math.min(100, parsed));
  };

  const handleCarpetChange = (val: string) => {
    const num = Number(val.replace(/[^0-9]/g, '')) || 0;
    updateInput('carpetArea', num);
  };

  const handleRateChange = (val: string) => {
    const num = Number(val.replace(/[^0-9]/g, '')) || 0;
    updateInput('ratePerSqFt', num);
  };

  const handleAgvChange = (val: string) => {
    const digits = val.replace(/[^0-9]/g, '');
    setAgvInput(digits);
    const targetAgv = digits === '' ? 0 : Number(digits);
    const newRate = inputs.carpetArea > 0 ? Math.round(targetAgv / inputs.carpetArea) : 0;
    updateInput('ratePerSqFt', newRate);
  };

  const handleLegalChange = (val: string) => {
    const num = Number(val.replace(/[^0-9]/g, '')) || 0;
    updateInput('regLegalCharges', num);
  };

  const handleParkingChange = (val: string) => {
    const num = Number(val.replace(/[^0-9]/g, '')) || 0;
    updateInput('useCustomParking', true);
    updateInput('carParkingCustomAmount', num);
  };

  const handleTotalChange = (val: string) => {
    const digits = val.replace(/[^0-9]/g, '');
    setTotalInput(digits);
    const targetTotal = digits === '' ? 0 : Number(digits);
    const fixedExtras = result.regLegalCharges + result.devChargesAmount + result.carParkingAmount;
    const taxMultiplier = 1 + (inputs.gstPercent + inputs.stampDutyPercent) / 100;
    const targetAgv = Math.max(0, (targetTotal - fixedExtras) / taxMultiplier);
    const newRate = inputs.carpetArea > 0 ? Math.round(targetAgv / inputs.carpetArea) : 0;
    updateInput('ratePerSqFt', newRate);
  };

  const allPlusPlusChecked = Boolean(
    inputs.currentPaymentIncludeGst &&
      inputs.currentPaymentIncludeStampDuty &&
      inputs.currentPaymentIncludeCarParking &&
      inputs.currentPaymentIncludeRegLegal &&
      inputs.currentPaymentIncludeDevCharges
  );

  const toggleAllPlusPlus = (checked: boolean) => {
    onChange({
      ...inputs,
      currentPaymentIncludeGst: checked,
      currentPaymentIncludeStampDuty: checked,
      currentPaymentIncludeCarParking: checked,
      currentPaymentIncludeRegLegal: checked,
      currentPaymentIncludeDevCharges: checked,
    });
  };

  return (
    <div style={{ width: '100%', maxWidth: '580px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* Primary Cost Sheet Table (Exact Clean Match to Handwritten Note) */}
      <div className="sheet-card">
        {/* Sheet Header */}
        <div className="sheet-header">
          <span className="sheet-title">Agreement &amp; Cost Sheet</span>
          <span className="sheet-date">
            {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
          </span>
        </div>

        {/* Main Table */}
        <div className="cost-table">
          {/* Carpet Area Row */}
          <div className="table-row">
            <div className="row-label-col">
              <span>Carpet Area</span>
            </div>
            <div className="row-dash-col">—</div>
            <div className="row-value-col">
              <input
                type="text"
                inputMode="numeric"
                className="table-input-pill"
                value={inputs.carpetArea || ''}
                onChange={(e) => handleCarpetChange(e.target.value)}
                placeholder="760"
              />
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>sq.ft</span>
            </div>
          </div>

          {/* Rate PSF Row */}
          <div className="table-row">
            <div className="row-label-col">
              <span>Rate (PSF)</span>
            </div>
            <div className="row-dash-col">—</div>
            <div className="row-value-col">
              <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>₹</span>
              <input
                type="text"
                inputMode="numeric"
                className="table-input-pill"
                style={{ width: '110px' }}
                value={inputs.ratePerSqFt ? inputs.ratePerSqFt.toLocaleString('en-IN') : ''}
                onChange={(e) => handleRateChange(e.target.value)}
                placeholder="21,000"
              />
            </div>
          </div>

          {/* Agreement Value (AGV) Row (Editable) */}
          <div className="table-row" style={{ background: '#f8fafc' }}>
            <div className="row-label-col">
              <strong style={{ letterSpacing: '1px' }}>A G V</strong>
            </div>
            <div className="row-dash-col">—</div>
            <div className="row-value-col">
              <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>₹</span>
              <input
                type="text"
                inputMode="numeric"
                aria-label="Agreement Value (AGV)"
                className="table-input-pill row-calc-agv"
                style={{ width: '135px', background: '#ffffff' }}
                value={
                  isEditingAgv
                    ? agvInput
                      ? Number(agvInput).toLocaleString('en-IN')
                      : ''
                    : result.agreementValue
                    ? result.agreementValue.toLocaleString('en-IN')
                    : '0'
                }
                onFocus={() => {
                  setIsEditingAgv(true);
                  setAgvInput(result.agreementValue ? String(result.agreementValue) : '');
                }}
                onChange={(e) => handleAgvChange(e.target.value)}
                onBlur={() => setIsEditingAgv(false)}
                placeholder="1,59,60,000"
              />
            </div>
          </div>

          {/* Divider */}
          <div className="table-divider-subtle" />

          {/* GST Row */}
          <div className="table-row">
            <div className="row-label-col">
              <span>GST {inputs.gstPercent}%</span>
            </div>
            <div className="row-dash-col">—</div>
            <div className="row-value-col">
              <span className="row-calc-value">{formatIndianCurrency(result.gstAmount)}</span>
            </div>
          </div>

          {/* Stamp Duty Row */}
          <div className="table-row">
            <div className="row-label-col">
              <span>Stamp Duty {inputs.stampDutyPercent}%</span>
            </div>
            <div className="row-dash-col">—</div>
            <div className="row-value-col">
              <span className="row-calc-value">{formatIndianCurrency(result.stampDutyAmount)}</span>
            </div>
          </div>

          {/* Reg & Legal Charges Row */}
          <div className="table-row">
            <div className="row-label-col">
              <span>Reg &amp; Legal charges</span>
            </div>
            <div className="row-dash-col">—</div>
            <div className="row-value-col">
              <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>₹</span>
              <input
                type="text"
                inputMode="numeric"
                className="table-input-pill"
                style={{ width: '100px' }}
                value={inputs.regLegalCharges ? inputs.regLegalCharges.toLocaleString('en-IN') : ''}
                onChange={(e) => handleLegalChange(e.target.value)}
                placeholder="50,000"
              />
            </div>
          </div>

          {/* Development Charges Row */}
          <div className="table-row">
            <div className="row-label-col">
              <div>
                <span>Development charges</span>
                <span className="row-subnote">
                  {inputs.carpetArea < inputs.devChargesThreshold
                    ? `Fixed (< ${inputs.devChargesThreshold} sq.ft)`
                    : `₹${inputs.devChargesPsfRate}/sq.ft (${inputs.carpetArea} sq.ft)`}
                </span>
              </div>
            </div>
            <div className="row-dash-col">—</div>
            <div className="row-value-col">
              <span className="row-calc-value">{formatIndianCurrency(result.devChargesAmount)}</span>
            </div>
          </div>

          {/* Car Parking Row */}
          <div className="table-row">
            <div className="row-label-col">
              <span>Car Parking</span>
            </div>
            <div className="row-dash-col">—</div>
            <div className="row-value-col">
              <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>₹</span>
              <input
                type="text"
                inputMode="numeric"
                className="table-input-pill"
                style={{ width: '120px' }}
                value={result.carParkingAmount ? result.carParkingAmount.toLocaleString('en-IN') : '0'}
                onChange={(e) => handleParkingChange(e.target.value)}
                placeholder="12,00,000"
              />
            </div>
          </div>

          {/* Total Solid Divider */}
          <div className="table-divider-solid" />

          {/* Total Row (Editable for reverse PSF calculation) */}
          <div className="total-row">
            <div>
              <div className="total-label-text">Total</div>
              <span className="row-subnote">Edit to reverse-calc PSF</span>
            </div>
            <div className="total-equal-sign">=</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span className="total-number-display" style={{ fontSize: '18px', color: 'var(--text-muted)' }}>₹</span>
              <input
                type="text"
                inputMode="numeric"
                aria-label="Total amount"
                className="table-input-pill total-number-display"
                style={{
                  width: '175px',
                  background: '#ffffff',
                  border: '1.5px solid var(--border-subtle)',
                  padding: '6px 10px',
                }}
                value={
                  isEditingTotal
                    ? totalInput
                      ? Number(totalInput).toLocaleString('en-IN')
                      : ''
                    : result.grandTotal
                    ? result.grandTotal.toLocaleString('en-IN')
                    : '0'
                }
                onFocus={() => {
                  setIsEditingTotal(true);
                  setTotalInput(result.grandTotal ? String(result.grandTotal) : '');
                }}
                onChange={(e) => handleTotalChange(e.target.value)}
                onBlur={() => setIsEditingTotal(false)}
                placeholder="2,00,00,000"
              />
            </div>
          </div>

          {/* Total in Words */}
          <div className="total-words-box" style={{ marginBottom: 0, borderBottom: 'none' }}>
            {result.amountInWords}
          </div>
        </div>
      </div>

      {/* Current Payment Section (After Current Cost Sheet) */}
      <div className="sheet-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '12px',
            paddingBottom: '10px',
            borderBottom: '2px solid var(--border-strong)',
          }}
        >
          <div>
            <span style={{ fontSize: '15px', fontWeight: 900, textTransform: 'uppercase', color: 'var(--text-primary)' }}>
              Current Payment
            </span>
            <span className="row-subnote">Calculated on Agreement Value (AGV)</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <input
              type="text"
              inputMode="decimal"
              aria-label="Current payment percentage of AGV"
              style={{
                width: '64px',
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
              value={currentPctInput}
              onChange={(e) => handleCurrentPctChange(e.target.value)}
            />
            <span style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-primary)' }}>% of AGV</span>
          </div>
        </div>

        {/* AGV Portion */}
        <div className="table-row" style={{ background: '#f8fafc' }}>
          <div className="row-label-col">
            <span>{result.currentPaymentPercent}% of AGV</span>
          </div>
          <div className="row-dash-col">—</div>
          <div className="row-value-col">
            <span className="row-calc-value">{formatIndianCurrency(result.currentPaymentAgvAmount)}</span>
          </div>
        </div>

        {/* Plus-Plus (++) Checkboxes */}
        <div style={{ marginTop: '12px', marginBottom: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              Include ++ Charges
            </span>
            <button
              type="button"
              className="rate-badge-btn"
              onClick={() => toggleAllPlusPlus(!allPlusPlusChecked)}
            >
              {allPlusPlusChecked ? 'Uncheck All ++' : 'Include All ++'}
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label className="table-row" style={{ cursor: 'pointer', padding: '8px' }}>
              <div className="row-label-col">
                <input
                  type="checkbox"
                  checked={Boolean(inputs.currentPaymentIncludeGst)}
                  onChange={(e) => updateInput('currentPaymentIncludeGst', e.target.checked)}
                  style={{ width: '16px', height: '16px', accentColor: '#090d16', cursor: 'pointer' }}
                />
                <span>GST ({inputs.gstPercent}%)</span>
              </div>
              <div className="row-value-col">
                <span className="row-calc-value">{formatIndianCurrency(result.currentPaymentGstAmount)}</span>
              </div>
            </label>

            <label className="table-row" style={{ cursor: 'pointer', padding: '8px' }}>
              <div className="row-label-col">
                <input
                  type="checkbox"
                  checked={Boolean(inputs.currentPaymentIncludeStampDuty)}
                  onChange={(e) => updateInput('currentPaymentIncludeStampDuty', e.target.checked)}
                  style={{ width: '16px', height: '16px', accentColor: '#090d16', cursor: 'pointer' }}
                />
                <span>Stamp Duty ({inputs.stampDutyPercent}%)</span>
              </div>
              <div className="row-value-col">
                <span className="row-calc-value">{formatIndianCurrency(result.currentPaymentStampDutyAmount)}</span>
              </div>
            </label>

            <label className="table-row" style={{ cursor: 'pointer', padding: '8px' }}>
              <div className="row-label-col">
                <input
                  type="checkbox"
                  checked={Boolean(inputs.currentPaymentIncludeCarParking)}
                  onChange={(e) => updateInput('currentPaymentIncludeCarParking', e.target.checked)}
                  style={{ width: '16px', height: '16px', accentColor: '#090d16', cursor: 'pointer' }}
                />
                <span>Car Parking</span>
              </div>
              <div className="row-value-col">
                <span className="row-calc-value">{formatIndianCurrency(result.carParkingAmount)}</span>
              </div>
            </label>

            <label className="table-row" style={{ cursor: 'pointer', padding: '8px' }}>
              <div className="row-label-col">
                <input
                  type="checkbox"
                  checked={Boolean(inputs.currentPaymentIncludeRegLegal)}
                  onChange={(e) => updateInput('currentPaymentIncludeRegLegal', e.target.checked)}
                  style={{ width: '16px', height: '16px', accentColor: '#090d16', cursor: 'pointer' }}
                />
                <span>Reg &amp; Legal Charges</span>
              </div>
              <div className="row-value-col">
                <span className="row-calc-value">{formatIndianCurrency(result.regLegalCharges)}</span>
              </div>
            </label>

            <label className="table-row" style={{ cursor: 'pointer', padding: '8px' }}>
              <div className="row-label-col">
                <input
                  type="checkbox"
                  checked={Boolean(inputs.currentPaymentIncludeDevCharges)}
                  onChange={(e) => updateInput('currentPaymentIncludeDevCharges', e.target.checked)}
                  style={{ width: '16px', height: '16px', accentColor: '#090d16', cursor: 'pointer' }}
                />
                <span>Development Charges</span>
              </div>
              <div className="row-value-col">
                <span className="row-calc-value">{formatIndianCurrency(result.devChargesAmount)}</span>
              </div>
            </label>
          </div>
        </div>

        <div className="table-divider-solid" />

        {/* Current Payable Total */}
        <div className="total-row">
          <div className="total-label-text" style={{ fontSize: '15px' }}>Current Payable</div>
          <div className="total-equal-sign">=</div>
          <div className="total-number-display" style={{ color: '#2563eb' }}>
            {formatIndianCurrency(result.currentPaymentTotal)}
          </div>
        </div>

        <div className="total-words-box" style={{ marginBottom: 0, borderBottom: 'none' }}>
          {result.currentPaymentInWords}
        </div>
      </div>
    </div>
  );
};
