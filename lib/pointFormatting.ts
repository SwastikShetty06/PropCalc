export interface FormattedSegment {
  text: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strike: boolean;
  highlight: boolean;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function decodeBasicEntities(str: string): string {
  return str
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

/**
 * Sanitizes rich-text point HTML to allow only safe inline formatting tags:
 * <b>, <i>, <u>, <s>, <mark>, <br>
 */
export function sanitizePointHtml(raw: string): string {
  if (!raw) return '';

  // Normalize browser execCommand outputs (<span style="...">, <strong>, <em>, <strike>, <del>)
  const tokenRegex = /(<\/?[a-zA-Z0-9]+(?:\s[^>]*)?>)/g;
  const parts = raw.split(tokenRegex);
  let out = '';
  const stack: string[] = [];

  for (const part of parts) {
    if (!part) continue;
    if (part.startsWith('<') && part.endsWith('>')) {
      const isClosing = part.startsWith('</');
      const tagMatch = part.match(/^<\/?\s*([a-zA-Z0-9]+)/);
      if (!tagMatch) continue;
      const tag = tagMatch[1].toLowerCase();

      if (tag === 'br') {
        if (!isClosing) out += '<br>';
        continue;
      }

      if (!isClosing) {
        let mapped: string | null = null;
        if (tag === 'b' || tag === 'strong') mapped = 'b';
        else if (tag === 'i' || tag === 'em') mapped = 'i';
        else if (tag === 'u') mapped = 'u';
        else if (tag === 's' || tag === 'strike' || tag === 'del') mapped = 's';
        else if (tag === 'mark') mapped = 'mark';
        else if (tag === 'span') {
          const lower = part.toLowerCase();
          if (lower.includes('background') && !lower.includes('transparent')) {
            mapped = 'mark';
          } else if (lower.includes('font-weight') && (lower.includes('bold') || lower.includes('700'))) {
            mapped = 'b';
          } else if (lower.includes('font-style') && lower.includes('italic')) {
            mapped = 'i';
          } else if (lower.includes('line-through')) {
            mapped = 's';
          } else if (lower.includes('underline')) {
            mapped = 'u';
          }
        }
        if (mapped) {
          out += `<${mapped}>`;
          stack.push(mapped);
        } else {
          stack.push('');
        }
      } else {
        const last = stack.pop();
        if (last) {
          out += `</${last}>`;
        }
      }
    } else {
      out += escapeHtml(decodeBasicEntities(part));
    }
  }

  while (stack.length > 0) {
    const rem = stack.pop();
    if (rem) out += `</${rem}>`;
  }

  return out;
}

export function hasVisiblePointText(raw: string): boolean {
  const stripped = raw
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .trim();
  return stripped.length > 0;
}

export function parseFormattedSegments(raw: string): FormattedSegment[] {
  const sanitized = sanitizePointHtml(raw);
  const tokenRegex = /(<\/?(?:b|i|u|s|mark|br)>)/gi;
  const parts = sanitized.split(tokenRegex);

  let bold = false;
  let italic = false;
  let underline = false;
  let strike = false;
  let highlight = false;

  const segments: FormattedSegment[] = [];

  for (const part of parts) {
    if (!part) continue;
    const lower = part.toLowerCase();
    if (lower === '<b>') bold = true;
    else if (lower === '</b>') bold = false;
    else if (lower === '<i>') italic = true;
    else if (lower === '</i>') italic = false;
    else if (lower === '<u>') underline = true;
    else if (lower === '</u>') underline = false;
    else if (lower === '<s>') strike = true;
    else if (lower === '</s>') strike = false;
    else if (lower === '<mark>') highlight = true;
    else if (lower === '</mark>') highlight = false;
    else if (lower === '<br>') {
      segments.push({ text: '\n', bold, italic, underline, strike, highlight });
    } else {
      const text = decodeBasicEntities(part);
      if (text) {
        segments.push({ text, bold, italic, underline, strike, highlight });
      }
    }
  }

  return segments;
}
