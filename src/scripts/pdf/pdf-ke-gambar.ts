import * as pdfjs from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { zipSync } from "fflate";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

/** Batas piksel per halaman supaya browser HP tidak kehabisan memori */
const MAX_PIXELS = 16_000_000;

export async function pdfToImages(
  file: File,
  format: "jpg" | "png",
  scale: number,
  progress: (p: number, t?: string) => void,
) {
  const loading = pdfjs.getDocument({ data: await file.arrayBuffer() });
  try {
    const doc = await loading.promise;
    const images: Record<string, Uint8Array> = {};
    const digits = String(doc.numPages).length;
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n);
      const base = page.getViewport({ scale: 1 });
      const safe = Math.min(scale, Math.sqrt(MAX_PIXELS / (base.width * base.height)));
      const viewport = page.getViewport({ scale: safe });
      const canvas = document.createElement("canvas");
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      await page.render({ canvas, viewport }).promise;
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Gagal membuat gambar"))),
          format === "png" ? "image/png" : "image/jpeg",
          0.92,
        ),
      );
      images[`halaman-${String(n).padStart(digits, "0")}.${format}`] = new Uint8Array(await blob.arrayBuffer());
      canvas.width = canvas.height = 0; // bebaskan memori
      progress((n / doc.numPages) * 100, `Halaman ${n} dari ${doc.numPages}`);
    }
    return images;
  } finally {
    await loading.destroy();
  }
}

/** Gambar sudah terkompresi, jadi ZIP cukup menyimpan tanpa kompres ulang */
export const toZip = (images: Record<string, Uint8Array>) => zipSync(images, { level: 0 });