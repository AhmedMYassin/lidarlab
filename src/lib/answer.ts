/**
 * Split an answer into a concise lead and the remaining detailed extension
 * without cutting inside Markdown, inline math, code spans, or bold spans.
 */
interface SentenceSpan {
  text: string;
  start: number;
  end: number;
}

const ABBREVIATIONS = new Set([
  'e.g',
  'i.e',
  'vs',
  'etc',
  'cf',
  'fig',
  'figs',
  'no',
  'approx',
  'dr',
  'mr',
  'ms',
  'prof',
  'al',
  'eq',
  'ref',
  'sec',
  'ch',
  'vol',
  'pp',
  'st',
]);

function isAbbreviation(text: string, periodIndex: number): boolean {
  const next = text[periodIndex + 1] ?? '';
  const prev = text[periodIndex - 1] ?? '';
  if (/\d/.test(prev) && /\d/.test(next)) return true;
  const before = text.slice(0, periodIndex);
  const match = before.match(/([A-Za-z][A-Za-z.]*)$/);
  if (!match) return false;
  const word = match[1].toLowerCase().replace(/\.$/, '');
  if (ABBREVIATIONS.has(word)) return true;
  if (/^[a-z]$/.test(word) && /^[A-Za-z]\.$/.test(before.slice(-2))) return true;
  return false;
}

function sentenceSpans(text: string): SentenceSpan[] {
  const spans: SentenceSpan[] = [];
  let start = 0;
  let inMath = false;
  let inDisplayMath = false;
  let inCode = false;
  let inBold = false;
  let parenDepth = 0;

  const push = (end: number) => {
    const raw = text.slice(start, end);
    const leading = raw.search(/\S/);
    if (leading !== -1) {
      const trimmedEnd = raw.trimEnd().length;
      const chunk = raw.slice(leading, trimmedEnd);
      if (chunk) spans.push({ text: chunk, start: start + leading, end: start + trimmedEnd });
    }
    start = end;
  };

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1] ?? '';

    if (inCode) {
      if (ch === '`') inCode = false;
      continue;
    }
    if (inDisplayMath) {
      if (ch === '$' && next === '$') {
        inDisplayMath = false;
        i += 1;
      }
      continue;
    }
    if (inMath) {
      if (ch === '$' && next !== '$') inMath = false;
      continue;
    }

    if (ch === '`') {
      inCode = true;
      continue;
    }
    if (ch === '$' && next === '$') {
      inDisplayMath = true;
      i += 1;
      continue;
    }
    if (ch === '$') {
      inMath = true;
      continue;
    }
    if (ch === '*' && next === '*') {
      inBold = !inBold;
      i += 1;
      continue;
    }
    if (!inBold) {
      if (ch === '(') parenDepth += 1;
      else if (ch === ')' && parenDepth > 0) parenDepth -= 1;
    }

    if (
      !inBold &&
      parenDepth === 0 &&
      /[.!?]/.test(ch) &&
      (i === text.length - 1 || /\s/.test(next))
    ) {
      if (ch === '.' && isAbbreviation(text, i)) continue;
      push(i + 1);
      while (start < text.length && /\s/.test(text[start])) start += 1;
      i = start - 1;
    }
  }

  if (start < text.length) push(text.length);
  return spans;
}

export function answerParts(
  answer: string,
  maxLength = 520,
): { short: string; detail: string } {
  const trimmed = answer.trim();
  const paragraphBreak = trimmed.search(/\n\s*\n/);
  const firstParagraph = paragraphBreak === -1 ? trimmed : trimmed.slice(0, paragraphBreak);
  const remainder = paragraphBreak === -1 ? '' : trimmed.slice(paragraphBreak);

  const spans = sentenceSpans(firstParagraph);
  let short = '';
  let consumed = 0;

  for (const span of spans) {
    const candidate = short ? `${short} ${span.text}` : span.text;
    if (short && candidate.length > maxLength) break;
    short = candidate;
    consumed = span.end;
    if (short.length >= maxLength) break;
  }

  if (!short) {
    short = firstParagraph;
    consumed = firstParagraph.length;
  }

  const remainingFirst = firstParagraph.slice(consumed).trim();
  const detail = [remainingFirst, remainder.trim()].filter(Boolean).join('\n\n');
  return { short: short.trim(), detail };
}

export function conciseAnswer(answer: string, maxLength = 520): string {
  return answerParts(answer, maxLength).short;
}
