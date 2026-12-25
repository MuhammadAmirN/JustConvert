import { formatSize } from "./format";

export interface Result {
  blob: Blob;
  name: string;
  summary: string;
}

type Progress = (percent: number, text?: string) => void;

interface Options {
  /** Jenis file yang diterima */
  isValid: (file: File) => boolean;
  invalidMessage: string;
  multiple?: boolean;
  minFiles?: number;
  run: (files: File[], progress: Progress) => Promise<Result>;
}

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

/** Mengatur semua keadaan halaman alat: pilih file, proses, berhasil, gagal. */
export function setupTool({ isValid, invalidMessage, multiple = false, minFiles = 1, run }: Options) {
  const input = $<HTMLInputElement>("file");
  const button = $<HTMLButtonElement>("run");
  const download = $<HTMLAnchorElement>("download");
  const drop = $("drop");
  let files: File[] = [];
  let url = "";
  let busy = false;

  const clearResult = () => {
    $("success").hidden = true;
    $("error").hidden = true;
    if (url) URL.revokeObjectURL(url);
    url = "";
  };

  const showError = (message: string) => {
    $("error").textContent = message;
    $("error").hidden = false;
  };

  const render = () => {
    $("files").replaceChildren(
      ...files.map((file, i) => {
        const li = document.createElement("li");
        li.className = "card flex items-center gap-2 p-3 text-sm";
        const label = document.createElement("span");
        label.className = "min-w-0 flex-1 truncate";
        label.textContent = `${file.name} (${formatSize(file.size)})`;
        li.append(label);
        const addButton = (text: string, title: string, action: () => void) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "px-2 font-bold";
          b.textContent = text;
          b.setAttribute("aria-label", `${title} ${file.name}`);
          b.onclick = () => {
            if (busy) return;
            action();
            clearResult();
            render();
          };
          li.append(b);
        };
        if (multiple && i > 0) addButton("↑", "Naikkan", () => files.splice(i - 1, 2, files[i], files[i - 1]));
        addButton("✕", "Hapus", () => files.splice(i, 1));
        return li;
      }),
    );
    button.disabled = busy || files.length < minFiles;
  };

  const add = (list: FileList | null) => {
    if (busy || !list?.length) return;
    clearResult();
    const picked = [...list];
    const valid = picked.filter(isValid);
    if (valid.length) files = multiple ? [...files, ...valid] : [valid[0]];
    if (valid.length < picked.length) showError(invalidMessage);
    render();
  };

  input.addEventListener("change", () => {
    add(input.files);
    input.value = "";
  });
  // Cegah browser membuka file yang dijatuhkan di luar kotak
  window.addEventListener("dragover", (e) => e.preventDefault());
  window.addEventListener("drop", (e) => e.preventDefault());
  drop.addEventListener("drop", (e) => add(e.dataTransfer?.files ?? null));

  button.addEventListener("click", async () => {
    clearResult();
    busy = true;
    render();
    const progress: Progress = (percent, text) => {
      const value = Math.round(percent);
      $<HTMLProgressElement>("bar").value = value;
      $("progress-pct").textContent = `${value}%`;
      if (text) $("progress-text").textContent = text;
    };
    progress(0, "Memproses…");
    $("progress").hidden = false;
    try {
      const result = await run(files, progress);
      url = URL.createObjectURL(result.blob);
      download.href = url;
      download.download = result.name;
      $("summary").textContent = result.summary;
      $("success").hidden = false;
    } catch (err) {
      console.error(err);
      const message = err instanceof Error ? err.message : String(err);
      showError(
        /encrypt|password/i.test(message)
          ? "PDF ini dikunci kata sandi. Buka kuncinya dulu, lalu coba lagi."
          : err instanceof UserError
            ? message
            : "Gagal memproses file. Pastikan file tidak rusak, lalu coba lagi.",
      );
    } finally {
      busy = false;
      $("progress").hidden = true;
      render();
    }
  });

  $("reset").addEventListener("click", () => {
    files = [];
    clearResult();
    render();
  });
}

/** Error yang pesannya aman ditampilkan ke pengguna. */
export class UserError extends Error {}

export const isPdf = (f: File) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf");
export const isImage = (f: File) => ["image/jpeg", "image/png", "image/webp"].includes(f.type);
export const pdfBlob = (bytes: Uint8Array) => new Blob([bytes as BlobPart], { type: "application/pdf" });
