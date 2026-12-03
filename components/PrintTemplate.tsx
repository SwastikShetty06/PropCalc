'use client';

import React, { useState, useEffect } from 'react';
import { CalculationInputs, CalculationResult } from '@/lib/types';
import { formatIndianCurrency } from '@/lib/calculations';

interface PrintTemplateProps {
  customInputs?: CalculationInputs;
  customResult?: CalculationResult;
  projectName?: string;
}

export const PrintTemplate: React.FC<PrintTemplateProps> = ({
  customInputs,
  customResult,
}) => {
  const [formattedDateTime, setFormattedDateTime] = useState<string>('');

  useEffect(() => {
    const now = new Date();
    const dt = `${now.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })}, ${now.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })}`;
    setFormattedDateTime(dt);
  }, []);

  // Custom Cost Sheet Print Template
  if (!customResult || !customInputs) return null;

  return (
    <div className="print-only-container">
      {/* Cost Sheet Title + Date & Time ONLY */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          paddingBottom: '8px',
          marginBottom: '10px',
          borderBottom: '2px solid #000000',
        }}
      >
        <div
          style={{
            fontSize: '18px',
            fontWeight: 900,
            fontFamily: 'var(--font-sans)',
            textTransform: 'uppercase',
            letterSpacing: '-0.3px',
            color: '#000000',
          }}
        >
          COST SHEET
        </div>
        <div
          style={{
            fontSize: '12px',
            fontFamily: 'var(--font-mono)',
            fontWeight: 700,
            color: '#000000',
          }}
        >
          {formattedDateTime}
        </div>
      </div>

      {/* Pure Table ONLY */}
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '14px',
          fontFamily: 'var(--font-mono)',
          border: '2px solid #000000',
        }}
      >
        <tbody>
          <tr style={{ borderBottom: '1px solid #000000' }}>
            <td style={{ padding: '8px 12px', textAlign: 'left', fontFamily: 'var(--font-sans)', fontWeight: 700, border: '1px solid #000000' }}>
              CARPET AREA
            </td>
            <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, border: '1px solid #000000' }}>
              {customResult.carpetArea} sq.ft
            </td>
          </tr>

          <tr style={{ borderBottom: '1px solid #000000' }}>
            <td style={{ padding: '8px 12px', textAlign: 'left', fontFamily: 'var(--font-sans)', fontWeight: 700, border: '1px solid #000000' }}>
              RATE (PSF)
            </td>
            <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, border: '1px solid #000000' }}>
              {formatIndianCurrency(customResult.ratePerSqFt)}
            </td>
          </tr>

          <tr style={{ borderBottom: '1px solid #000000' }}>
            <td style={{ padding: '8px 12px', textAlign: 'left', fontFamily: 'var(--font-sans)', fontWeight: 800, border: '1px solid #000000' }}>
              A G V
            </td>
            <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 800, border: '1px solid #000000' }}>
              {formatIndianCurrency(customResult.agreementValue)}
            </td>
          </tr>

          <tr style={{ borderBottom: '1px solid #000000' }}>
            <td style={{ padding: '8px 12px', textAlign: 'left', fontFamily: 'var(--font-sans)', border: '1px solid #000000' }}>
              GST {customResult.gstPercent}%
            </td>
            <td style={{ padding: '8px 12px', textAlign: 'right', border: '1px solid #000000' }}>
              {formatIndianCurrency(customResult.gstAmount)}
            </td>
          </tr>

          <tr style={{ borderBottom: '1px solid #000000' }}>
            <td style={{ padding: '8px 12px', textAlign: 'left', fontFamily: 'var(--font-sans)', border: '1px solid #000000' }}>
              STAMP DUTY {customResult.stampDutyPercent}%
            </td>
            <td style={{ padding: '8px 12px', textAlign: 'right', border: '1px solid #000000' }}>
              {formatIndianCurrency(customResult.stampDutyAmount)}
            </td>
          </tr>

          <tr style={{ borderBottom: '1px solid #000000' }}>
            <td style={{ padding: '8px 12px', textAlign: 'left', fontFamily: 'var(--font-sans)', border: '1px solid #000000' }}>
              REG &amp; LEGAL CHARGES
            </td>
            <td style={{ padding: '8px 12px', textAlign: 'right', border: '1px solid #000000' }}>
              {formatIndianCurrency(customResult.regLegalCharges)}
            </td>
          </tr>

          <tr style={{ borderBottom: '1px solid #000000' }}>
            <td style={{ padding: '8px 12px', textAlign: 'left', fontFamily: 'var(--font-sans)', border: '1px solid #000000' }}>
              DEVELOPMENT CHARGES
            </td>
            <td style={{ padding: '8px 12px', textAlign: 'right', border: '1px solid #000000' }}>
              {formatIndianCurrency(customResult.devChargesAmount)}
            </td>
          </tr>

          <tr style={{ borderBottom: '1.5px solid #000000' }}>
            <td style={{ padding: '8px 12px', textAlign: 'left', fontFamily: 'var(--font-sans)', border: '1px solid #000000' }}>
              CAR PARKING
            </td>
            <td style={{ padding: '8px 12px', textAlign: 'right', border: '1px solid #000000' }}>
              {formatIndianCurrency(customResult.carParkingAmount)}
            </td>
          </tr>

          {/* Total */}
          <tr style={{ borderBottom: '2px solid #000000', fontWeight: 900 }}>
            <td style={{ padding: '12px', textAlign: 'left', fontFamily: 'var(--font-sans)', fontSize: '15px', fontWeight: 900, border: '1.5px solid #000000' }}>
              TOTAL
            </td>
            <td style={{ padding: '12px', textAlign: 'right', fontSize: '16px', fontWeight: 900, border: '1.5px solid #000000' }}>
              {formatIndianCurrency(customResult.grandTotal)}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

