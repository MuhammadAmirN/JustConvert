export type Category = "pdf" | "gambar" | "data" | "media";

export const categories: Record<Category, { label: string; color: string; icon: string }> = {
  pdf: { label: "PDF", color: "bg-red-50 text-red-700", icon: "file" },
  gambar: { label: "Gambar", color: "bg-purple-50 text-purple-700", icon: "image" },
  data: { label: "Teks & Data", color: "bg-orange-50 text-orange-700", icon: "code" },
  media: { label: "Audio & Video", color: "bg-teal-50 text-teal-700", icon: "video" },
};

export interface Tool {
  name: string;
  desc: string;
  category: Category;
  icon: string;
  /** Isi slug kalau halamannya sudah ada. Tanpa slug = "Segera". */
  slug?: string;
}

export const tools: Tool[] = [
  { category: "pdf", icon: "file", slug: "jpg-ke-pdf", name: "JPG/PNG ke PDF", desc: "Ubah foto atau scan dokumen menjadi satu file PDF rapi." },
  { category: "pdf", icon: "image", slug: "pdf-ke-jpg", name: "PDF ke JPG/PNG", desc: "Ekstrak setiap halaman PDF menjadi gambar berkualitas." },
  { category: "pdf", icon: "merge", slug: "gabung-pdf", name: "Gabung PDF", desc: "Satukan CV, ijazah, dan lampiran PDF dalam satu file." },
  { category: "pdf", icon: "scissors", slug: "pisah-pdf", name: "Pisah PDF", desc: "Ambil halaman tertentu dari dokumen PDF." },
  { category: "pdf", icon: "compress", slug: "kompres-pdf", name: "Kompres PDF", desc: "Perkecil ukuran file PDF agar lolos batas unggah portal." },
  { category: "gambar", icon: "swap", name: "Ubah Format (WebP, PNG, HEIC)", desc: "Konversi foto WebP, PNG, atau HEIC iPhone ke format umum." },
  { category: "gambar", icon: "compress", slug: "kompres-foto", name: "Kompres Foto", desc: "Kurangi ukuran file foto sampai target yang kamu pilih." },
  { category: "gambar", icon: "image", name: "Resize & Crop Pas Foto", desc: "Potong dan atur ukuran pas foto 3×4, 4×6, atau 1:1." },
  { category: "data", icon: "file", name: "Word ke Teks/HTML/PDF", desc: "Konversi dokumen Word (DOCX) ke teks, HTML, atau PDF." },
  { category: "data", icon: "code", name: "Excel/CSV ke JSON", desc: "Ubah data tabel Excel atau CSV menjadi JSON rapi." },
  { category: "data", icon: "code", name: "JSON ke Excel/CSV", desc: "Ekspor data JSON menjadi file Excel atau CSV." },
  { category: "data", icon: "code", name: "Markdown ke HTML/PDF", desc: "Ubah catatan Markdown menjadi dokumen HTML atau PDF." },
  { category: "data", icon: "code", name: "Teks ke QR Code", desc: "Buat gambar QR Code dari tautan atau teks." },
  { category: "media", icon: "video", name: "Video ke MP3", desc: "Ambil audio dari file video menjadi MP3." },
  { category: "media", icon: "video", name: "Kompres Video", desc: "Perkecil ukuran video agar mudah dikirim." },
  { category: "media", icon: "video", name: "MOV ke MP4", desc: "Ubah video MOV dari iPhone ke format MP4." },
];
