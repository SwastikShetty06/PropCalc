'use client';

import React, { useState, useEffect } from 'react';
import { CalculationInputs, CalculationResult } from '@/lib/types';
import { formatIndianCurrency } from '@/lib/calculations';

interface PrintTemplateProps {
  customInputs?: CalculationInputs;
  customResult?: CalculationResult;
  projectName?: string;
  points?: string[];
}

export const PrintTemplate: React.FC<PrintTemplateProps> = ({
  customInputs,
  customResult,
  projectName,
  points,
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

  const trimmedProjectName = projectName?.trim();

  return (
    <div className="print-only-container">
      {/* Optional Project Name above Cost Sheet */}
      {trimmedProjectName && (
        <div
          style={{
            fontSize: '16px',
            fontWeight: 800,
            fontFamily: 'var(--font-sans)',
            color: '#0f172a',
            marginBottom: '6px',
          }}
        >
          {trimmedProjectName}
        </div>
      )}

      {/* Cost Sheet Title + Date & Time */}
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

      <div style={{ fontSize: '11px', fontStyle: 'italic', marginTop: '8px', color: '#333333' }}>
        {customResult.amountInWords}
      </div>

      {/* Optional Current Payment Print Section */}
      {customInputs.currentPaymentEnabled && (
        <div style={{ marginTop: '20px' }}>
          <div
            style={{
              fontSize: '15px',
              fontWeight: 900,
              fontFamily: 'var(--font-sans)',
              textTransform: 'uppercase',
              paddingBottom: '6px',
              marginBottom: '8px',
              borderBottom: '2px solid #000000',
            }}
          >
            CURRENT PAYMENT ({customResult.currentPaymentPercent}% OF AGV)
          </div>

          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '13px',
              fontFamily: 'var(--font-mono)',
              border: '2px solid #000000',
            }}
          >
            <tbody>
              <tr style={{ borderBottom: '1px solid #000000' }}>
                <td style={{ padding: '8px 12px', textAlign: 'left', fontFamily: 'var(--font-sans)', fontWeight: 700, border: '1px solid #000000' }}>
                  {customResult.currentPaymentPercent}% OF AGREEMENT VALUE (AGV)
                </td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, border: '1px solid #000000' }}>
                  {formatIndianCurrency(customResult.currentPaymentAgvAmount)}
                </td>
              </tr>

              {customInputs.currentPaymentIncludeGst && (
                <tr style={{ borderBottom: '1px solid #000000' }}>
                  <td style={{ padding: '8px 12px', textAlign: 'left', fontFamily: 'var(--font-sans)', border: '1px solid #000000' }}>
                    GST ({customResult.gstPercent}%)
                  </td>
                  <td style={{ padding: '8px 12px', textAlign: 'right', border: '1px solid #000000' }}>
                    {formatIndianCurrency(customResult.currentPaymentGstAmount)}
                  </td>
                </tr>
              )}

              {customInputs.currentPaymentIncludeStampDuty && (
                <tr style={{ borderBottom: '1px solid #000000' }}>
                  <td style={{ padding: '8px 12px', textAlign: 'left', fontFamily: 'var(--font-sans)', border: '1px solid #000000' }}>
                    STAMP DUTY ({customResult.stampDutyPercent}%)
                  </td>
                  <td style={{ padding: '8px 12px', textAlign: 'right', border: '1px solid #000000' }}>
                    {formatIndianCurrency(customResult.currentPaymentStampDutyAmount)}
                  </td>
                </tr>
              )}

              {customInputs.currentPaymentIncludeCarParking && (
                <tr style={{ borderBottom: '1px solid #000000' }}>
                  <td style={{ padding: '8px 12px', textAlign: 'left', fontFamily: 'var(--font-sans)', border: '1px solid #000000' }}>
                    CAR PARKING
                  </td>
                  <td style={{ padding: '8px 12px', textAlign: 'right', border: '1px solid #000000' }}>
                    {formatIndianCurrency(customResult.carParkingAmount)}
                  </td>
                </tr>
              )}

              {customInputs.currentPaymentIncludeRegLegal && (
                <tr style={{ borderBottom: '1px solid #000000' }}>
                  <td style={{ padding: '8px 12px', textAlign: 'left', fontFamily: 'var(--font-sans)', border: '1px solid #000000' }}>
                    REG &amp; LEGAL CHARGES
                  </td>
                  <td style={{ padding: '8px 12px', textAlign: 'right', border: '1px solid #000000' }}>
                    {formatIndianCurrency(customResult.regLegalCharges)}
                  </td>
                </tr>
              )}

              {customInputs.currentPaymentIncludeDevCharges && (
                <tr style={{ borderBottom: '1px solid #000000' }}>
                  <td style={{ padding: '8px 12px', textAlign: 'left', fontFamily: 'var(--font-sans)', border: '1px solid #000000' }}>
                    DEVELOPMENT CHARGES
                  </td>
                  <td style={{ padding: '8px 12px', textAlign: 'right', border: '1px solid #000000' }}>
                    {formatIndianCurrency(customResult.devChargesAmount)}
                  </td>
                </tr>
              )}

              <tr style={{ borderBottom: '2px solid #000000', fontWeight: 900 }}>
                <td style={{ padding: '10px 12px', textAlign: 'left', fontFamily: 'var(--font-sans)', fontSize: '14px', fontWeight: 900, border: '1.5px solid #000000' }}>
                  CURRENT PAYABLE
                </td>
                <td style={{ padding: '10px 12px', textAlign: 'right', fontSize: '15px', fontWeight: 900, border: '1.5px solid #000000' }}>
                  {formatIndianCurrency(customResult.currentPaymentTotal)}
                </td>
              </tr>
            </tbody>
          </table>

          <div style={{ fontSize: '11px', fontStyle: 'italic', marginTop: '6px', color: '#333333' }}>
            {customResult.currentPaymentInWords}
          </div>
        </div>
      )}

      {/* Optional Tabular Points / Notes Section at the bottom */}
      {(() => {
        const validPoints = (points || []).map((p) => p.trim()).filter(Boolean);
        if (validPoints.length === 0) return null;
        return (
          <div style={{ marginTop: '20px' }}>
            <div
              style={{
                fontSize: '14px',
                fontWeight: 900,
                fontFamily: 'var(--font-sans)',
                textTransform: 'uppercase',
                paddingBottom: '6px',
                marginBottom: '8px',
                borderBottom: '2px solid #000000',
              }}
            >
              NOTES / POINTS
            </div>

            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '13px',
                fontFamily: 'var(--font-sans)',
                border: '2px solid #000000',
              }}
            >
              <tbody>
                {validPoints.map((pt, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #000000' }}>
                    <td
                      style={{
                        width: '36px',
                        padding: '8px 10px',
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
                        padding: '8px 12px',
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
        );
      })()}
    </div>
  );
};

