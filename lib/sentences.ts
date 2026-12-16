// Shared by the app and tools/tts, so recordings and highlighted text always split the same way.

// Paragraphs of sentences, numbered through the whole text.
export function sentencesOf(text: string) {
  let n = 0;
  return text.split(/\n\n+/).map((p) => (p.match(/[^。!?!?]+[。!?!?]*[”’」]*/gu) ?? [p]).map((s) => ({ n: n++, s })));
}

// A short fingerprint of a script. A recording is only used while the script it was made from is unchanged.
export function printOf(text: string) {
  let h = 5381;
  for (const c of text) h = (Math.imul(h, 33) ^ c.codePointAt(0)!) >>> 0;
  return h.toString(36);
}
