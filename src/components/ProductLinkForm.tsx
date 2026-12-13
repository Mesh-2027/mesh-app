"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { addProductFromUrl } from "@/app/actions/brandProfile";

// Admin: paste a product link; shows "reading…" while the shop is fetched and the result right below.
export function ProductLinkForm({ brandId }: { brandId: string }) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const r = await addProductFromUrl(brandId, url);
      setMsg({ ok: r.ok, text: r.message });
      if (r.ok) {
        setUrl("");
        router.refresh();
      }
    } catch {
      setMsg({ ok: false, text: "Da ist etwas schiefgegangen. Bitte versuch es noch einmal." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card space-y-3">
      <p className="font-bold">Produkt per Link hinzufügen</p>
      <input className="input" value={url} onChange={(e) => setUrl(e.target.value)} required placeholder="Link zur Produktseite im Shop" disabled={busy} />
      <p className="text-xs text-neutral-500">Name, Foto, Preis und Verfügbarkeit werden automatisch aus dem Shop gelesen.</p>
      <button className="btn btn-sm" disabled={busy || !url.trim()}>{busy ? "Lese Produkt aus dem Shop …" : "Hinzufügen"}</button>
      {msg && <p className={`rounded-lg p-3 text-sm ${msg.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"}`}>{msg.text}</p>}
    </form>
  );
}
