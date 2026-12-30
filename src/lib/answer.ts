/**
 * Produce a short, coherent answer excerpt without cutting inside Markdown,
 * inline math, code spans, or bold spans.
 */
function splitSentences(text: string): string[] {
  const sentences: string[] = [];
  let start = 0;
  let inMath = false;
  let inDisplayMath = false;
  let inCode = false;
  let inBold = false;

  const push = (end: number) => {
    const chunk = text.slice(start, end).trim();
    if (chunk) sentences.push(chunk);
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

    if (!inBold && /[.!?]/.test(ch) && /\s/.test(next)) {
      let end = i + 1;
      while (end < text.length && /\s/.test(text[end])) end += 1;
      push(end);
      i = end - 1;
    }
  }

  if (start < text.length) push(text.length);
  return sentences;
}

export function conciseAnswer(answer: string, maxLength = 520): string {
  const trimmed = answer.trim();
  const paragraphs = trimmed
    .split(/\n{2,}/)
    .map((item) => item.trim())
    .filter(Boolean);
  const first = paragraphs[0] ?? trimmed;

  const sentences = splitSentences(first);
  let result = '';
  for (const sentence of sentences) {
    const candidate = result ? `${result} ${sentence}` : sentence;
    if (result && candidate.length > maxLength) break;
    result = candidate;
    if (result.length >= maxLength) break;
  }
  return (result || first).trim();
}
