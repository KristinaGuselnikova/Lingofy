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
const entries = [];
const sections = [];
const pageStats = [];

function normalize(value) {
  return value.replace(/\s+/g, ' ').trim();
}

for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber += 1) {
  const page = await doc.getPage(pageNumber);
  const content = await page.getTextContent();
  const items = content.items
    .map((item) => ({
      text: normalize(item.str),
      x: item.transform?.[4] ?? 0,
      y: item.transform?.[5] ?? 0,
    }))
    .filter((item) => item.text.length > 0);

  items.sort((a, b) => (Math.abs(a.y - b.y) > 2.5 ? b.y - a.y : a.x - b.x));

  const rows = [];
  for (const item of items) {
    const current = rows[rows.length - 1];
    if (!current || Math.abs(current.y - item.y) > 2.5) {
      rows.push({ y: item.y, items: [item] });
    } else {
      current.items.push(item);
    }
  }

  let pageEntries = 0;
  for (const row of rows) {
    row.items.sort((a, b) => a.x - b.x);
    const fullText = normalize(row.items.map((item) => item.text).join(' '));

    const numberItem = row.items.find((item) => item.x < 130 && /^\d+$/.test(item.text));
    const transcriptionItem = row.items.find(
      (item) => item.x >= 255 && item.x < 390 && item.text.startsWith('['),
    );
    const translationItems = row.items.filter((item) => item.x >= 380);
    const wordItems = row.items.filter((item) => item.x >= 130 && item.x < 255);

    if (
      !transcriptionItem &&
      translationItems.length === 0 &&
      (fullText.length < 90 || row.items[0].x < 200)
    ) {
      sections.push({ page: pageNumber, text: fullText, y: Math.round(row.y) });
      continue;
    }

    if (!transcriptionItem || translationItems.length === 0 || wordItems.length === 0) {
      sections.push({ page: pageNumber, marker: 'unparsed', text: fullText, x: row.items[0].x });
      continue;
    }

    const english = normalize(wordItems.map((item) => item.text).join(''));
    const translation = normalize(translationItems.map((item) => item.text).join(' '));
    if (!english || !translation) continue;

    entries.push({
      page: pageNumber,
      number: numberItem ? Number(numberItem.text) : null,
      english,
      transcription: normalize(transcriptionItem.text),
      translation,
    });
    pageEntries += 1;
  }

  pageStats.push({ page: pageNumber, entries: pageEntries, rows: rows.length });
}

const main = entries.filter((entry) => entry.number !== null);
const derived = entries.filter((entry) => entry.number === null);
console.log('pages:', doc.numPages);
console.log('entries:', entries.length, 'main:', main.length, 'derived:', derived.length);
console.log('unique english:', new Set(entries.map((entry) => entry.english.toLowerCase())).size);
console.log('main number range:', main[0]?.number, '-', main[main.length - 1]?.number);
console.log('section markers:', sections.length);
console.log('first 40 section markers:');
for (const section of sections.slice(0, 40)) console.log(JSON.stringify(section));

fs.writeFileSync('catalog_raw.json', JSON.stringify(entries, null, 2), 'utf8');
fs.writeFileSync('catalog_sections.json', JSON.stringify(sections, null, 2), 'utf8');
fs.writeFileSync('catalog_pages.json', JSON.stringify(pageStats, null, 2), 'utf8');
console.log('saved catalog_raw.json / catalog_sections.json / catalog_pages.json');
