import { PDFDocument } from "pdf-lib";
import { canvasToJpeg, drawImage } from "../image/kompres";

export async function imagesToPdf(files: File[], a4: boolean, progress: (p: number) => void) {
  const pdf = await PDFDocument.create();
  for (const [i, file] of files.entries()) {
    // Digambar ulang supaya orientasi foto HP benar dan WebP ikut didukung
    const jpeg = await canvasToJpeg(await drawImage(file), 0.92);
    const image = await pdf.embedJpg(await jpeg.arrayBuffer());
    if (a4) {
      const landscape = image.width > image.height;
      const [w, h] = landscape ? [841.89, 595.28] : [595.28, 841.89];
      const fit = image.scaleToFit(w - 40, h - 40);
      pdf.addPage([w, h]).drawImage(image, { x: (w - fit.width) / 2, y: (h - fit.height) / 2, ...fit });
    } else {
      pdf.addPage([image.width, image.height]).drawImage(image, { x: 0, y: 0 });
    }
    progress(((i + 1) / files.length) * 100);
  }
  return pdf.save();
}
