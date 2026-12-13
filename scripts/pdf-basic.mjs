import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const pdfPath =
  'C:\\Users\\Krist\\.dsh\\attachments\\v1\\files\\38\\38388fb435eb95e3a0ae7d03ce6629201d7aa4c750e02065e19301fc6fb2dd89\\5000_7000_English_words.pdf';

const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
pdfjs.GlobalWorkerOptions.workerSrc = pathToFileURL(
  'C:\\Users\\Krist\\Desktop\\appli\\node_modules\\pdfjs-dist\\legacy\\build\\pdf.worker.mjs',
).href;

const data = new Uint8Array(fs.readFileSync(pdfPath));
const doc = await pdfjs.getDocument({ data, useSystemFonts: true }).promise;

function normalize(value) {
  return value.replace(/\s+/g, ' ').trim();
}

const pairRegex =
  /([A-Za-z][A-Za-z'’./-]*(?:\s+[A-Za-z][A-Za-z'’./-]*)*)\s+([А-Яа-яЁё0-9][А-Яа-яЁё0-9 ,/()!?.:;-]*)/g;

const entries = [];

for (let pageNumber = 194; pageNumber <= doc.numPages; pageNumber += 1) {
  const page = await doc.getPage(pageNumber);
  const content = await page.getTextContent();
  const items = content.items
    .map((item) => ({ text: normalize(item.str), y: item.transform?.[5] ?? 0 }))
    .filter((item) => item.text.length > 0);

  items.sort((a, b) => (Math.abs(a.y - b.y) > 2.5 ? b.y - a.y : 0));

  const rows = [];
  for (const item of items) {
    const current = rows[rows.length - 1];
    if (!current || Math.abs(current.y - item.y) > 2.5) rows.push({ y: item.y, text: item.text });
    else current.text += ` ${item.text}`;
  }

  for (const row of rows) {
    const text = normalize(row.text);
    if (!/[A-Za-z]/.test(text)) continue;

    for (const match of text.matchAll(pairRegex)) {
      const english = normalize(match[1]);
      const translation = normalize(match[2]);
      if (
        english.length < 2 ||
        english.length > 40 ||
        translation.length < 1 ||
        translation.length > 120
      ) {
        continue;
      }
      entries.push({ page: pageNumber, english, translation });
    }
  }
}

console.log('basic entries:', entries.length);
console.log('unique:', new Set(entries.map((entry) => entry.english.toLowerCase())).size);
console.log(entries.slice(0, 25).map((entry) => JSON.stringify(entry)).join('\n'));

fs.writeFileSync('catalog_basic.json', JSON.stringify(entries, null, 2), 'utf8');
console.log('saved catalog_basic.json');
