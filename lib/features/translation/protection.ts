import { TranslationError } from "./contracts.ts";
import type { TranslationSource } from "./contracts.ts";

// Only public source text is processed. Names are supplied by the guarded source
// resolver; identifiers/credentials/author mappings never become provider input.
export function protectTranslation(source: TranslationSource) {
  const values: string[] = [];
  const prefix = "ZXICKEEP";
  if (source.body.includes(prefix)) throw new TranslationError("INVALID_INPUT");
  const keep = (text: string) => { const token = `${prefix}${values.length}END`; values.push(text); return token; };
  let text = source.body;
  for (const name of [...(source.protectedValues ?? [])].sort((a,b)=>b.length-a.length)) {
    if (text.includes(name)) text = text.split(name).join(keep(name));
  }
  // URLs, emails, telephone-like values and numeric/date tokens remain exact.
  text = text.replace(/https?:\/\/[^\s<>]+|[\w.+-]+@[\w.-]+\.[a-z]{2,}|\+?\d[\d ()-]{5,}\d|\b\d+(?:[./:\-]\d+)*\b/giu, keep);
  return { text, restore(translated: string) {
    let result = translated;
    for (const [index,value] of values.entries()) {
      const token = `${prefix}${index}END`;
      if (result.split(token).length !== text.split(token).length) throw new TranslationError("PROVIDER_FAILED");
      result = result.split(token).join(value);
    }
    if (result.includes(prefix)) throw new TranslationError("PROVIDER_FAILED");
    return result;
  }, protectedCount: values.length };
}
