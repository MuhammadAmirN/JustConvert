import { PDFDocument } from "pdf-lib";
import * as pdfjs from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { canvasToJpeg } from "../image/kompres";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

/** Dari paling tajam ke paling kecil: [skala, kualitas JPEG] */
const LEVELS = [[2, 0.8], [1.5, 0.7], [1.25, 0.6], [1, 0.55], [0.85, 0.45], [0.7, 0.35]];

export async function compressPdf(file: File, target: number, progress: (p: number, t?: string) => void) {
  const data = await file.arrayBuffer();

  // 1. Coba simpan ulang tanpa mengubah isi (teks tetap bisa diseleksi)
  const original = await PDFDocument.load(data.slice(0));
  if (file.size <= target) return { bytes: new Uint8Array(data), mode: "sudah" as const };
  const resaved = await original.save({ useObjectStreams: true });
  if (resaved.length <= target) return { bytes: resaved, mode: "utuh" as const };

  // 2. Kalau belum cukup, tiap halaman diubah menjadi gambar
  const loading = pdfjs.getDocument({ data: data.slice(0) });
  const doc = await loading.promise;
  try {
    for (const [level, [scale, quality]] of LEVELS.entries()) {
      const out = await PDFDocument.create();
      let total = 0;
      for (let n = 1; n <= doc.numPages; n++) {
        const page = await doc.getPage(n);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        await page.render({ canvas, viewport }).promise;
        const jpeg = await canvasToJpeg(canvas, quality);
        total += jpeg.size;
        if (total > target) break; // level ini pasti kebesaran
        const size = page.getViewport({ scale: 1 });
        const image = await out.embedJpg(await jpeg.arrayBuffer());
        out.addPage([size.width, size.height]).drawImage(image, { x: 0, y: 0, width: size.width, height: size.height });
        progress(((level + n / doc.numPages) / LEVELS.length) * 100, `Mencoba tingkat ${level + 1}, halaman ${n}/${doc.numPages}`);
      }
      if (total <= target) {
        const bytes = await out.save();
        if (bytes.length <= target) return { bytes, mode: "gambar" as const };
      }
    }
    return null;
  } finally {
    await loading.destroy();
  }
}
