"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { uploadBrandPhoto } from "@/app/actions/brandProfile";
import { shrinkImage } from "@/lib/shrinkImage";

// Uploads gallery photos one by one (each shrunk in the browser first), with progress.
export function GalleryUploader({ brandId, free }: { brandId: string; free: number }) {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<{ busy: boolean; text: string; error?: boolean }>({ busy: false, text: "" });

  async function upload() {
    const list = files.slice(0, free);
    let ok = 0;
    const failed: string[] = [];
    for (let i = 0; i < list.length; i++) {
      setStatus({ busy: true, text: `Lade hoch … ${i + 1} von ${list.length}` });
      const fd = new FormData();
      fd.set("brand_id", brandId);
      fd.set("photo", await shrinkImage(list[i], 1600));
      try {
        const r = await uploadBrandPhoto(fd);
        if (r.ok) ok++;
        else failed.push(list[i].name);
      } catch {
        failed.push(list[i].name);
      }
    }
    setFiles([]);
    setStatus({
      busy: false,
      text: `${ok} Foto(s) hochgeladen.${failed.length ? ` Nicht geklappt: ${failed.join(", ")} (Format nicht lesbar, bitte als JPG oder PNG speichern).` : ""}`,
      error: failed.length > 0,
    });
    router.refresh();
  }

  return (
    <div className="card space-y-3">
      <input
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp,image/heic"
        className="text-sm"
        onChange={(e) => setFiles(Array.from(e.currentTarget.files || []))}
        disabled={status.busy}
      />
      <p className="text-xs text-neutral-500">
        Mehrere Fotos auf einmal möglich (noch {free} frei). Große Handyfotos werden vor dem Hochladen automatisch verkleinert.
        {files.length > free && ` Es werden nur die ersten ${free} hochgeladen.`}
      </p>
      <button type="button" className="btn btn-sm" disabled={!files.length || status.busy} onClick={upload}>
        {status.busy ? "Lädt …" : "Fotos hochladen"}
      </button>
      {status.text && <p className={`text-sm ${status.error ? "text-red-700" : "text-green-800"}`}>{status.text}</p>}
    </div>
  );
}
