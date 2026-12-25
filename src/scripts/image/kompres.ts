export function canvasToJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Gagal membuat gambar"))), "image/jpeg", quality),
  );
}

/** Gambar ulang ke canvas dengan latar putih (PNG transparan tidak jadi hitam). */
export async function drawImage(file: Blob, scale = 1): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas;
}

/** Turunkan kualitas, lalu dimensi, sampai ukuran di bawah target. */
export async function compressImage(file: File, target: number): Promise<Blob | null> {
  for (const scale of [1, 0.8, 0.65, 0.5, 0.35, 0.25]) {
    const canvas = await drawImage(file, scale);
    for (const quality of [0.9, 0.75, 0.6, 0.45]) {
      const blob = await canvasToJpeg(canvas, quality);
      if (blob.size <= target) return blob;
    }
  }
  return null;
}
