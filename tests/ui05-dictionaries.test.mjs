import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

function leaves(value, prefix = "", output = {}) {
  for (const [key, item] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (item && typeof item === "object") leaves(item, path, output);
    else output[path] = item;
  }
  return output;
}
const dictionaries = Object.fromEntries(["en", "my", "th"].map(locale => [locale, leaves(JSON.parse(readFileSync(`messages/${locale}.json`, "utf8")))]));
test("complete UI dictionaries retain matching leaf keys and placeholder names", () => {
  const keys = Object.keys(dictionaries.en).sort();
  const placeholders = value => [...new Set([...String(value).matchAll(/\{([a-z][a-z0-9_]*)\b/gi)].map(match => match[1]))].sort();
  for (const locale of ["my", "th"]) {
    assert.deepEqual(Object.keys(dictionaries[locale]).sort(), keys);
    for (const key of keys) {
      assert.equal(typeof dictionaries[locale][key], typeof dictionaries.en[key], key);
      assert.deepEqual(placeholders(dictionaries[locale][key]), placeholders(dictionaries.en[key]), key);
    }
  }
});
