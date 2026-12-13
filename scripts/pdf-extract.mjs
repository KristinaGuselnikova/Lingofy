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
console.log('pages:', doc.numPages);

const pages = [];
for (let pageNumber = 1; pageNumber <= Math.min(doc.numPages, 4); pageNumber += 1) {
  const page = await doc.getPage(pageNumber);
  const content = await page.getTextContent();
  const items = content.items
    .map((item) => ({
      text: item.str,
      x: item.transform?.[4] ?? 0,
      y: item.transform?.[5] ?? 0,
    }))
    .filter((item) => item.text.trim().length > 0);
  items.sort((a, b) => (Math.abs(a.y - b.y) > 2 ? b.y - a.y : a.x - b.x));
  pages.push({ pageNumber, items });
}
for (const page of pages) {
  console.log(`\n===== PAGE ${page.pageNumber} =====`);
  console.log(page.items.map((item) => `${Math.round(item.x)},${Math.round(item.y)}: ${item.text}`).join('\n'));
}
