import { PDFDocument } from "pdf-lib";
import { UserError } from "../utils/tool-ui";

/** "1-3, 5" -> [0, 1, 2, 4] */
export function parsePages(text: string, total: number): number[] {
  const pages: number[] = [];
  for (const part of text.split(",").map((s) => s.trim()).filter(Boolean)) {
    const match = part.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    const start = Number(match?.[1]);
    const end = Number(match?.[2] ?? match?.[1]);
    if (!match || start < 1 || end > total || start > end) {
      throw new UserError(`Halaman "${part}" tidak valid. Dokumen ini punya ${total} halaman.`);
    }
    for (let p = start; p <= end; p++) pages.push(p - 1);
  }
  if (!pages.length) throw new UserError("Isi dulu halaman yang ingin diambil, misalnya 1-3, 5.");
  return pages;
}

export async function splitPdf(file: File, range: string) {
  const src = await PDFDocument.load(await file.arrayBuffer());
  const pages = parsePages(range, src.getPageCount());
  const out = await PDFDocument.create();
  (await out.copyPages(src, pages)).forEach((page) => out.addPage(page));
  return { bytes: await out.save(), count: pages.length };
}
