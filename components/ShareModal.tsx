'use client';

import React, { useState, useEffect } from 'react';
import { CalculationResult, CalculationInputs } from '@/lib/types';
import { formatIndianCurrency } from '@/lib/calculations';
import { downloadCostSheetPdf } from '@/lib/pdfGenerator';
import { Printer, Download, X, Plus, Trash2 } from 'lucide-react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: CalculationResult;
  inputs: CalculationInputs;
  onInputsChange: (inputs: CalculationInputs) => void;
  projectName?: string;
  onProjectNameChange?: (name: string) => void;
  points?: string[];
  onPointsChange?: (points: string[]) => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  result,
  inputs,
  onInputsChange,
  projectName = '',
  onProjectNameChange,
  points = [],
  onPointsChange,
}) => {
  const [pctInput, setPctInput] = useState<string>(
    String(inputs.currentPaymentPercent ?? 10)
  );
  const [formattedDateTime, setFormattedDateTime] = useState<string>('');

  useEffect(() => {
    const val = inputs.currentPaymentPercent ?? 10;
    const parsed = parseFloat(pctInput);
    if (isNaN(parsed) ? val !== 0 : parsed !== val) {
      setPctInput(String(val));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputs.currentPaymentPercent]);

  useEffect(() => {
    if (!isOpen) return;
    const now = new Date();
    setFormattedDateTime(
      `${now.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })}, ${now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })}`
    );
  }, [isOpen]);

  if (!isOpen) return null;

  const updateInput = (key: keyof CalculationInputs, value: any) => {
    onInputsChange({
      ...inputs,
      [key]: value,
    });
  };

  const handlePctChange = (val: string) => {
    if (!/^\d*\.?\d*$/.test(val)) return;
    setPctInput(val);
    const parsed = parseFloat(val);
    updateInput('currentPaymentPercent', isNaN(parsed) ? 0 : Math.min(100, parsed));
  };

  const allPlusPlusChecked = Boolean(
    inputs.currentPaymentIncludeGst &&
      inputs.currentPaymentIncludeStampDuty &&
      inputs.currentPaymentIncludeCarParking &&
      inputs.currentPaymentIncludeRegLegal &&
      inputs.currentPaymentIncludeDevCharges
  );

  const toggleAllPlusPlus = (checked: boolean) => {
    onInputsChange({
      ...inputs,
      currentPaymentIncludeGst: checked,
      currentPaymentIncludeStampDuty: checked,
      currentPaymentIncludeCarParking: checked,
      currentPaymentIncludeRegLegal: checked,
      currentPaymentIncludeDevCharges: checked,
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    downloadCostSheetPdf(inputs, result, projectName, points);
  };

  const handleAddPoint = () => {
    onPointsChange?.([...points, '']);
  };

  const handleUpdatePoint = (index: number, value: string) => {
    const next = [...points];
    next[index] = value;
    onPointsChange?.(next);
  };

  const handleRemovePoint = (index: number) => {
    onPointsChange?.(points.filter((_, i) => i !== index));
  };

  const validPoints = points.map((p) => p.trim()).filter(Boolean);
  const trimmedProjectName = projectName.trim();

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="bottom-sheet"
        style={{ maxWidth: '580px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <span className="modal-title">Share Cost Sheet</span>
          <button className="btn-icon" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        {/* Optional Project Name Input */}
        <div style={{ marginBottom: '12px' }}>
          <label
            style={{
              fontSize: '12px',
              fontWeight: 700,
              color: 'var(--text-secondary)',
              marginBottom: '4px',
              display: 'block',
            }}
          >
            Project Name (Optional)
          </label>
          <input
            type="text"
            style={{
              width: '100%',
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-sm)',
              padding: '9px 12px',
              fontSize: '14px',
              fontWeight: 600,
              color: 'var(--text-primary)',
              outline: 'none',
            }}
            placeholder="e.g. Lodha Park / Oberoi Sky City"
            value={projectName}
            onChange={(e) => onProjectNameChange?.(e.target.value)}
          />
        </div>

        {/* Optional Current Payment Section */}
        <div
          style={{
            marginBottom: '14px',
            padding: '10px 12px',
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-hairline)',
            borderRadius: 'var(--radius-sm)',
          }}
        >
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="checkbox"
                checked={Boolean(inputs.currentPaymentEnabled)}
                onChange={(e) => updateInput('currentPaymentEnabled', e.target.checked)}
                style={{ width: '16px', height: '16px', accentColor: '#090d16', cursor: 'pointer' }}
              />
              <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Include Current Payment (Optional)
              </span>
            </div>
            <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>
              % of AGV
            </span>
          </label>

          {inputs.currentPaymentEnabled && (
            <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px dashed var(--border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  Percentage of Agreement Value (AGV):
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <input
                    type="text"
                    inputMode="decimal"
                    aria-label="Current payment percentage"
                    style={{
                      width: '60px',
                      textAlign: 'right',
                      padding: '4px 8px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '13px',
                      fontWeight: 800,
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '4px',
                      background: '#ffffff',
                      color: 'var(--text-primary)',
                    }}
                    value={pctInput}
                    onChange={(e) => handlePctChange(e.target.value)}
                  />
                  <span style={{ fontSize: '12px', fontWeight: 700 }}>%</span>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                  Include ++ Values
                </span>
                <button
                  type="button"
                  className="rate-badge-btn"
                  onClick={() => toggleAllPlusPlus(!allPlusPlusChecked)}
                >
                  {allPlusPlusChecked ? 'Uncheck All' : 'Include All ++'}
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontSize: '12px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={Boolean(inputs.currentPaymentIncludeGst)}
                    onChange={(e) => updateInput('currentPaymentIncludeGst', e.target.checked)}
                    style={{ accentColor: '#090d16' }}
                  />
                  <span>GST ({inputs.gstPercent}%)</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={Boolean(inputs.currentPaymentIncludeStampDuty)}
                    onChange={(e) => updateInput('currentPaymentIncludeStampDuty', e.target.checked)}
                    style={{ accentColor: '#090d16' }}
                  />
                  <span>Stamp Duty ({inputs.stampDutyPercent}%)</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={Boolean(inputs.currentPaymentIncludeCarParking)}
                    onChange={(e) => updateInput('currentPaymentIncludeCarParking', e.target.checked)}
                    style={{ accentColor: '#090d16' }}
                  />
                  <span>Car Parking</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={Boolean(inputs.currentPaymentIncludeRegLegal)}
                    onChange={(e) => updateInput('currentPaymentIncludeRegLegal', e.target.checked)}
                    style={{ accentColor: '#090d16' }}
                  />
                  <span>Reg &amp; Legal</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={Boolean(inputs.currentPaymentIncludeDevCharges)}
                    onChange={(e) => updateInput('currentPaymentIncludeDevCharges', e.target.checked)}
                    style={{ accentColor: '#090d16' }}
                  />
                  <span>Dev Charges</span>
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Optional Notes / Points Section (Saved in Memory) */}
        <div
          style={{
            marginBottom: '14px',
            padding: '10px 12px',
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-hairline)',
            borderRadius: 'var(--radius-sm)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: points.length > 0 ? '8px' : '0' }}>
            <div>
              <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', display: 'block' }}>
                Notes / Points (Optional)
              </span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Saved automatically — each point appears in a new table row
              </span>
            </div>
            <button
              type="button"
              className="rate-badge-btn active"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '5px 10px' }}
              onClick={handleAddPoint}
            >
              <Plus size={13} />
              <span>Add Point</span>
            </button>
          </div>

          {points.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {points.map((pt, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--text-muted)', width: '18px', textAlign: 'right', flexShrink: 0 }}>
                    {idx + 1}.
                  </span>
                  <input
                    type="text"
                    style={{
                      flex: 1,
                      background: '#ffffff',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-xs)',
                      padding: '7px 10px',
                      fontSize: '13px',
                      color: 'var(--text-primary)',
                      outline: 'none',
                    }}
                    placeholder={`Enter point ${idx + 1}...`}
                    value={pt}
                    onChange={(e) => handleUpdatePoint(idx, e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn-icon"
                    style={{ width: '32px', height: '32px', flexShrink: 0, color: '#ef4444' }}
                    onClick={() => handleRemovePoint(idx)}
                    aria-label={`Remove point ${idx + 1}`}
                    title="Remove point"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Two Action Buttons ONLY: Print & Download PDF */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '14px' }}>
          <button className="btn-sub" onClick={handlePrint}>
            <Printer size={15} />
            <span>Print</span>
          </button>
          <button className="btn-main" onClick={handleDownloadPdf}>
            <Download size={15} />
            <span>Download PDF</span>
          </button>
        </div>

        {/* PDF Preview */}
        <div>
          <label
            style={{
              fontSize: '11px',
              fontWeight: 700,
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
              marginBottom: '6px',
              display: 'block',
            }}
          >
            PDF Preview
          </label>
          <div
            style={{
              background: '#ffffff',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-sm)',
              padding: '14px',
              maxHeight: '280px',
              overflowY: 'auto',
              boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.04)',
            }}
          >
            {/* Optional Project Name above Cost Sheet */}
            {trimmedProjectName && (
              <div
                style={{
                  fontSize: '13px',
                  fontWeight: 800,
                  color: '#0f172a',
                  marginBottom: '4px',
                }}
              >
                {trimmedProjectName}
              </div>
            )}

            {/* Header */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                paddingBottom: '6px',
                marginBottom: '8px',
                borderBottom: '2px solid #000000',
              }}
            >
              <span style={{ fontSize: '13px', fontWeight: 900, textTransform: 'uppercase', color: '#000000' }}>
                COST SHEET
              </span>
              <span style={{ fontSize: '9px', fontFamily: 'var(--font-mono)', fontWeight: 600, color: '#475569' }}>
                {formattedDateTime}
              </span>
            </div>

            {/* Cost Sheet Table */}
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '11px',
                fontFamily: 'var(--font-mono)',
                border: '1.5px solid #000000',
              }}
            >
              <tbody>
                <tr>
                  <td style={{ padding: '5px 8px', fontFamily: 'var(--font-sans)', fontWeight: 700, border: '1px solid #000000' }}>
                    CARPET AREA
                  </td>
                  <td style={{ padding: '5px 8px', textAlign: 'right', fontWeight: 700, border: '1px solid #000000' }}>
                    {result.carpetArea} sq.ft
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: '5px 8px', fontFamily: 'var(--font-sans)', fontWeight: 700, border: '1px solid #000000' }}>
                    RATE (PSF)
                  </td>
                  <td style={{ padding: '5px 8px', textAlign: 'right', fontWeight: 700, border: '1px solid #000000' }}>
                    {formatIndianCurrency(result.ratePerSqFt)}
                  </td>
                </tr>
                <tr style={{ background: '#f8fafc' }}>
                  <td style={{ padding: '5px 8px', fontFamily: 'var(--font-sans)', fontWeight: 800, border: '1px solid #000000' }}>
                    A G V
                  </td>
                  <td style={{ padding: '5px 8px', textAlign: 'right', fontWeight: 800, border: '1px solid #000000' }}>
                    {formatIndianCurrency(result.agreementValue)}
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: '5px 8px', fontFamily: 'var(--font-sans)', border: '1px solid #000000' }}>
                    GST {result.gstPercent}%
                  </td>
                  <td style={{ padding: '5px 8px', textAlign: 'right', border: '1px solid #000000' }}>
                    {formatIndianCurrency(result.gstAmount)}
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: '5px 8px', fontFamily: 'var(--font-sans)', border: '1px solid #000000' }}>
                    STAMP DUTY {result.stampDutyPercent}%
                  </td>
                  <td style={{ padding: '5px 8px', textAlign: 'right', border: '1px solid #000000' }}>
                    {formatIndianCurrency(result.stampDutyAmount)}
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: '5px 8px', fontFamily: 'var(--font-sans)', border: '1px solid #000000' }}>
                    REG &amp; LEGAL CHARGES
                  </td>
                  <td style={{ padding: '5px 8px', textAlign: 'right', border: '1px solid #000000' }}>
                    {formatIndianCurrency(result.regLegalCharges)}
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: '5px 8px', fontFamily: 'var(--font-sans)', border: '1px solid #000000' }}>
                    DEVELOPMENT CHARGES
                  </td>
                  <td style={{ padding: '5px 8px', textAlign: 'right', border: '1px solid #000000' }}>
                    {formatIndianCurrency(result.devChargesAmount)}
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: '5px 8px', fontFamily: 'var(--font-sans)', border: '1px solid #000000' }}>
                    CAR PARKING
                  </td>
                  <td style={{ padding: '5px 8px', textAlign: 'right', border: '1px solid #000000' }}>
                    {formatIndianCurrency(result.carParkingAmount)}
                  </td>
                </tr>
                <tr style={{ background: '#f1f5f9', fontWeight: 900 }}>
                  <td style={{ padding: '7px 8px', fontFamily: 'var(--font-sans)', fontSize: '12px', fontWeight: 900, border: '1.5px solid #000000' }}>
                    TOTAL
                  </td>
                  <td style={{ padding: '7px 8px', textAlign: 'right', fontSize: '12px', fontWeight: 900, border: '1.5px solid #000000' }}>
                    {formatIndianCurrency(result.grandTotal)}
                  </td>
                </tr>
              </tbody>
            </table>

            <div style={{ fontSize: '10px', fontStyle: 'italic', color: '#475569', marginTop: '6px' }}>
              {result.amountInWords}
            </div>

            {/* Optional Current Payment Preview */}
            {inputs.currentPaymentEnabled && (
              <div style={{ marginTop: '12px' }}>
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: 900,
                    textTransform: 'uppercase',
                    color: '#000000',
                    paddingBottom: '4px',
                    marginBottom: '6px',
                    borderBottom: '1.5px solid #000000',
                  }}
                >
                  CURRENT PAYMENT ({result.currentPaymentPercent}% OF AGV)
                </div>

                <table
                  style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontSize: '11px',
                    fontFamily: 'var(--font-mono)',
                    border: '1.5px solid #000000',
                  }}
                >
                  <tbody>
                    <tr style={{ background: '#f8fafc' }}>
                      <td style={{ padding: '5px 8px', fontFamily: 'var(--font-sans)', fontWeight: 700, border: '1px solid #000000' }}>
                        {result.currentPaymentPercent}% OF AGV
                      </td>
                      <td style={{ padding: '5px 8px', textAlign: 'right', fontWeight: 700, border: '1px solid #000000' }}>
                        {formatIndianCurrency(result.currentPaymentAgvAmount)}
                      </td>
                    </tr>
                    {inputs.currentPaymentIncludeGst && (
                      <tr>
                        <td style={{ padding: '5px 8px', fontFamily: 'var(--font-sans)', border: '1px solid #000000' }}>
                          GST ({result.gstPercent}%)
                        </td>
                        <td style={{ padding: '5px 8px', textAlign: 'right', border: '1px solid #000000' }}>
                          {formatIndianCurrency(result.currentPaymentGstAmount)}
                        </td>
                      </tr>
                    )}
                    {inputs.currentPaymentIncludeStampDuty && (
                      <tr>
                        <td style={{ padding: '5px 8px', fontFamily: 'var(--font-sans)', border: '1px solid #000000' }}>
                          STAMP DUTY ({result.stampDutyPercent}%)
                        </td>
                        <td style={{ padding: '5px 8px', textAlign: 'right', border: '1px solid #000000' }}>
                          {formatIndianCurrency(result.currentPaymentStampDutyAmount)}
                        </td>
                      </tr>
                    )}
                    {inputs.currentPaymentIncludeCarParking && (
                      <tr>
                        <td style={{ padding: '5px 8px', fontFamily: 'var(--font-sans)', border: '1px solid #000000' }}>
                          CAR PARKING
                        </td>
                        <td style={{ padding: '5px 8px', textAlign: 'right', border: '1px solid #000000' }}>
                          {formatIndianCurrency(result.carParkingAmount)}
                        </td>
                      </tr>
                    )}
                    {inputs.currentPaymentIncludeRegLegal && (
                      <tr>
                        <td style={{ padding: '5px 8px', fontFamily: 'var(--font-sans)', border: '1px solid #000000' }}>
                          REG &amp; LEGAL CHARGES
                        </td>
                        <td style={{ padding: '5px 8px', textAlign: 'right', border: '1px solid #000000' }}>
                          {formatIndianCurrency(result.regLegalCharges)}
                        </td>
                      </tr>
                    )}
                    {inputs.currentPaymentIncludeDevCharges && (
                      <tr>
                        <td style={{ padding: '5px 8px', fontFamily: 'var(--font-sans)', border: '1px solid #000000' }}>
                          DEVELOPMENT CHARGES
                        </td>
                        <td style={{ padding: '5px 8px', textAlign: 'right', border: '1px solid #000000' }}>
                          {formatIndianCurrency(result.devChargesAmount)}
                        </td>
                      </tr>
                    )}
                    <tr style={{ background: '#f1f5f9', fontWeight: 900 }}>
                      <td style={{ padding: '6px 8px', fontFamily: 'var(--font-sans)', fontWeight: 900, border: '1.5px solid #000000' }}>
                        CURRENT PAYABLE
                      </td>
                      <td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: 900, border: '1.5px solid #000000' }}>
                        {formatIndianCurrency(result.currentPaymentTotal)}
                      </td>
                    </tr>
                  </tbody>
                </table>

                <div style={{ fontSize: '10px', fontStyle: 'italic', color: '#475569', marginTop: '5px' }}>
                  {result.currentPaymentInWords}
                </div>
              </div>
            )}

            {/* Optional Tabular Points / Notes Preview at the bottom */}
            {validPoints.length > 0 && (
              <div style={{ marginTop: '12px' }}>
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: 900,
                    textTransform: 'uppercase',
                    color: '#000000',
                    paddingBottom: '4px',
                    marginBottom: '6px',
                    borderBottom: '1.5px solid #000000',
                  }}
                >
                  NOTES / POINTS
                </div>

                <table
                  style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontSize: '11px',
                    fontFamily: 'var(--font-sans)',
                    border: '1.5px solid #000000',
                  }}
                >
                  <tbody>
                    {validPoints.map((pt, idx) => (
                      <tr key={idx}>
                        <td
                          style={{
                            width: '26px',
                            padding: '5px 6px',
                            textAlign: 'center',
                            fontWeight: 800,
                            border: '1px solid #000000',
                            verticalAlign: 'top',
                          }}
                        >
                          {idx + 1}
                        </td>
                        <td
                          style={{
                            padding: '5px 8px',
                            textAlign: 'left',
                            border: '1px solid #000000',
                            whiteSpace: 'pre-wrap',
                          }}
                        >
                          {pt}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
