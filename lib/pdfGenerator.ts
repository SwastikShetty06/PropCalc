import { jsPDF } from 'jspdf';
import { CalculationInputs, CalculationResult } from './types';
import { formatIndianCurrency } from './calculations';
import { parseFormattedSegments, hasVisiblePointText, FormattedSegment } from './pointFormatting';

function formatPdfCurrency(amount: number): string {
  // Replace ₹ with Rs. because standard PDF Type1 fonts lack the ₹ glyph
  return formatIndianCurrency(amount, false).replace(/^(-?)/, '$1Rs. ');
}

export function downloadCostSheetPdf(
  inputs: CalculationInputs,
  result: CalculationResult,
  projectName?: string,
  points?: string[]
): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;
  let y = 20;

  const now = new Date();
  const formattedDateTime = `${now.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })}, ${now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })}`;

  // Optional Project Name above Cost Sheet
  const trimmedProject = projectName?.trim();
  if (trimmedProject) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(0, 0, 0);
    doc.text(trimmedProject, margin, y);
    y += 8.5;
  }

  // Cost Sheet Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(0, 0, 0);
  doc.text('COST SHEET', margin, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(60, 60, 60);
  doc.text(formattedDateTime, pageWidth - margin, y, { align: 'right' });

  y += 3;
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.6);
  doc.line(margin, y, pageWidth - margin, y);
  y += 5;

  const drawTableRow = (
    label: string,
    value: string,
    options?: { bold?: boolean; fontSize?: number; rowHeight?: number; fill?: boolean }
  ) => {
    const rowHeight = options?.rowHeight ?? 9.5;
    const fontSize = options?.fontSize ?? 10.5;
    const bold = options?.bold ?? false;

    if (options?.fill) {
      doc.setFillColor(245, 247, 250);
      doc.rect(margin, y, contentWidth, rowHeight, 'F');
    }

    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(bold ? 0.45 : 0.25);
    doc.rect(margin, y, contentWidth, rowHeight);

    const textY = y + rowHeight / 2 + fontSize * 0.13;
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(0, 0, 0);
    doc.text(label, margin + 4, textY);
    doc.text(value, pageWidth - margin - 4, textY, { align: 'right' });

    y += rowHeight;
  };

  // Main Cost Sheet Rows
  drawTableRow('CARPET AREA', `${result.carpetArea} sq.ft`, { bold: true });
  drawTableRow('RATE (PSF)', formatPdfCurrency(result.ratePerSqFt), { bold: true });
  drawTableRow('A G V', formatPdfCurrency(result.agreementValue), { bold: true, fill: true });
  drawTableRow(`GST ${result.gstPercent}%`, formatPdfCurrency(result.gstAmount));
  drawTableRow(`STAMP DUTY ${result.stampDutyPercent}%`, formatPdfCurrency(result.stampDutyAmount));
  drawTableRow('REG & LEGAL CHARGES', formatPdfCurrency(result.regLegalCharges));
  drawTableRow('DEVELOPMENT CHARGES', formatPdfCurrency(result.devChargesAmount));
  drawTableRow('CAR PARKING', formatPdfCurrency(result.carParkingAmount));
  drawTableRow('TOTAL', formatPdfCurrency(result.grandTotal), {
    bold: true,
    fontSize: 12,
    rowHeight: 11.5,
    fill: true,
  });

  // Amount in words
  y += 5;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(9);
  doc.setTextColor(50, 50, 50);
  const wordsLines = doc.splitTextToSize(result.amountInWords, contentWidth);
  doc.text(wordsLines, margin, y);
  y += wordsLines.length * 4.5 + 4;

  // Optional Current Payment Section
  if (inputs.currentPaymentEnabled) {
    y += 4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(0, 0, 0);
    doc.text(`CURRENT PAYMENT (${result.currentPaymentPercent}% OF AGV)`, margin, y);

    y += 2.5;
    doc.setLineWidth(0.5);
    doc.line(margin, y, pageWidth - margin, y);
    y += 4;

    drawTableRow(
      `${result.currentPaymentPercent}% OF AGREEMENT VALUE (AGV)`,
      formatPdfCurrency(result.currentPaymentAgvAmount),
      { bold: true, fill: true }
    );

    if (inputs.currentPaymentIncludeGst) {
      drawTableRow(`GST (${result.gstPercent}%)`, formatPdfCurrency(result.currentPaymentGstAmount));
    }
    if (inputs.currentPaymentIncludeStampDuty) {
      drawTableRow(`STAMP DUTY (${result.stampDutyPercent}%)`, formatPdfCurrency(result.currentPaymentStampDutyAmount));
    }
    if (inputs.currentPaymentIncludeCarParking) {
      drawTableRow('CAR PARKING', formatPdfCurrency(result.carParkingAmount));
    }
    if (inputs.currentPaymentIncludeRegLegal) {
      drawTableRow('REG & LEGAL CHARGES', formatPdfCurrency(result.regLegalCharges));
    }
    if (inputs.currentPaymentIncludeDevCharges) {
      drawTableRow('DEVELOPMENT CHARGES', formatPdfCurrency(result.devChargesAmount));
    }

    drawTableRow('CURRENT PAYABLE', formatPdfCurrency(result.currentPaymentTotal), {
      bold: true,
      fontSize: 11.5,
      rowHeight: 11,
      fill: true,
    });

    y += 5;
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(50, 50, 50);
    const cpWordsLines = doc.splitTextToSize(result.currentPaymentInWords, contentWidth);
    doc.text(cpWordsLines, margin, y);
    y += cpWordsLines.length * 4.5 + 4;
  }

  // Optional Tabular Points Section at the bottom (no heading, no numbering)
  const validPoints = (points || []).filter((p) => hasVisiblePointText(p));
  if (validPoints.length > 0) {
    if (y > 265) {
      doc.addPage();
      y = 20;
    } else {
      y += 6;
    }

    const padX = 4;
    const maxTextWidth = contentWidth - padX * 2;
    const lineHeight = 5;

    const getFontStyle = (seg: FormattedSegment): string => {
      if (seg.bold && seg.italic) return 'bolditalic';
      if (seg.bold) return 'bold';
      if (seg.italic) return 'italic';
      return 'normal';
    };

    const wrapSegments = (segments: FormattedSegment[]): FormattedSegment[][] => {
      const lines: FormattedSegment[][] = [[]];
      let currentLineWidth = 0;

      for (const seg of segments) {
        if (seg.text === '\n') {
          lines.push([]);
          currentLineWidth = 0;
          continue;
        }
        doc.setFont('helvetica', getFontStyle(seg));
        doc.setFontSize(10);

        const tokens = seg.text.split(/(\s+)/);
        for (const token of tokens) {
          if (!token) continue;
          const tokenWidth = doc.getTextWidth(token);
          if (currentLineWidth + tokenWidth > maxTextWidth && currentLineWidth > 0 && token.trim() !== '') {
            lines.push([]);
            currentLineWidth = 0;
          }
          const trimmedStart = currentLineWidth === 0 ? token.replace(/^\s+/, '') : token;
          if (!trimmedStart) continue;
          const w = doc.getTextWidth(trimmedStart);
          lines[lines.length - 1].push({ ...seg, text: trimmedStart });
          currentLineWidth += w;
        }
      }
      return lines;
    };

    validPoints.forEach((pt) => {
      const segments = parseFormattedSegments(pt);
      const lines = wrapSegments(segments);
      const rowHeight = Math.max(8.5, lines.length * lineHeight + 4);

      if (y + rowHeight > 280) {
        doc.addPage();
        y = 20;
      }

      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(0.3);
      doc.rect(margin, y, contentWidth, rowHeight);

      let textY = y + 5.8;
      for (const line of lines) {
        let curX = margin + padX;
        for (const seg of line) {
          doc.setFont('helvetica', getFontStyle(seg));
          doc.setFontSize(10);
          const segWidth = doc.getTextWidth(seg.text);

          if (seg.highlight) {
            doc.setFillColor(254, 240, 138);
            doc.rect(curX, textY - 3.6, segWidth, 4.6, 'F');
          }

          doc.setTextColor(0, 0, 0);
          doc.text(seg.text, curX, textY);

          if (seg.underline) {
            doc.setDrawColor(0, 0, 0);
            doc.setLineWidth(0.2);
            doc.line(curX, textY + 0.8, curX + segWidth, textY + 0.8);
          }

          if (seg.strike) {
            doc.setDrawColor(0, 0, 0);
            doc.setLineWidth(0.25);
            doc.line(curX, textY - 1.2, curX + segWidth, textY - 1.2);
          }

          curX += segWidth;
        }
        textY += lineHeight;
      }

      y += rowHeight;
    });
  }

  const safeFileName = trimmedProject
    ? `${trimmedProject.replace(/[^a-zA-Z0-9-_]+/g, '_')}-Cost-Sheet.pdf`
    : 'Cost-Sheet.pdf';

  doc.save(safeFileName);
}
