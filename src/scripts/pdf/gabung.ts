import { PDFDocument } from "pdf-lib";

export async function mergePdf(files: File[], progress: (p: number) => void) {
  const out = await PDFDocument.create();
  for (const [i, file] of files.entries()) {
    const src = await PDFDocument.load(await file.arrayBuffer());
    (await out.copyPages(src, src.getPageIndices())).forEach((page) => out.addPage(page));
    progress(((i + 1) / files.length) * 100);
  }
  return out.save();
}
