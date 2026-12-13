"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import jsQR from "jsqr";

export type ScannerLabels = { title: string; hint: string; noCamera: string; wrongCode: string; close: string };

// Full-screen camera scanner. Reads a studio QR poster (…/c/<studio-slug>) and opens its check-in
// with the stamp pre-assigned to the given challenge.
export function Scanner({ challengeSlug, labels, onClose }: { challengeSlug: string; labels: ScannerLabels; onClose: () => void }) {
  const router = useRouter();
  const video = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [wrong, setWrong] = useState(false);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let raf = 0;
    let done = false;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    const tick = () => {
      const v = video.current;
      if (done || !v || !ctx) return;
      if (v.readyState === v.HAVE_ENOUGH_DATA && v.videoWidth) {
        const scale = Math.min(1, 640 / v.videoWidth);
        canvas.width = Math.round(v.videoWidth * scale);
        canvas.height = Math.round(v.videoHeight * scale);
        ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(img.data, img.width, img.height, { inversionAttempts: "dontInvert" });
        if (code?.data) {
          const hit = studioLinkFrom(code.data);
          if (hit) {
            done = true;
            if (navigator.vibrate) navigator.vibrate(60);
            router.push(`/c/${hit.slug}?k=${encodeURIComponent(hit.key)}&for=${encodeURIComponent(challengeSlug)}`);
            return;
          }
          setWrong(true);
        }
      }
      raf = requestAnimationFrame(tick);
    };

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
        if (!video.current) return;
        video.current.srcObject = stream;
        await video.current.play();
        raf = requestAnimationFrame(tick);
      } catch {
        setError(labels.noCamera);
      }
    })();

    return () => {
      done = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [challengeSlug, labels.noCamera, router]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black text-white">
      <div className="flex items-center justify-between p-4">
        <span className="slab font-bold">{labels.title}</span>
        <button onClick={onClose} className="rounded-lg bg-white/15 px-3 py-1.5 text-sm font-semibold">{labels.close}</button>
      </div>
      <div className="relative flex flex-1 items-center justify-center overflow-hidden">
        <video ref={video} playsInline muted className="absolute inset-0 h-full w-full object-cover" />
        <div className="relative h-64 w-64 rounded-3xl border-4 border-white/90 shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]" />
      </div>
      <p className="p-5 text-center text-sm">
        {error ? <span className="text-sky">{error}</span> : wrong ? <span className="text-sky">{labels.wrongCode}</span> : labels.hint}
      </p>
    </div>
  );
}

// Poster QR = …/c/<studio-slug>?k=<secret key>
function studioLinkFrom(text: string): { slug: string; key: string } | null {
  try {
    const u = new URL(text, window.location.origin);
    const m = u.pathname.match(/^\/c\/([a-z0-9-]+)\/?$/i);
    return m ? { slug: m[1].toLowerCase(), key: u.searchParams.get("k") || "" } : null;
  } catch {
    return null;
  }
}
