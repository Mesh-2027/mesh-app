"use client";

import { useRef, useState } from "react";
import { mapsImportAction } from "@/app/actions/admin";

// Admin helper: paste a Google Maps link, fill the studio form below.
export function MapsImport() {
  const box = useRef<HTMLDivElement>(null);
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function run() {
    setBusy(true);
    setMsg(null);
    try {
      const r = await mapsImportAction(link);
      if (r.error && !r.name && r.lat == null) {
        setMsg({ ok: false, text: r.error === "link" ? "Please paste a full link (starting with https://)." : "Could not read this link. Open the place in Google Maps, tap Share, copy the link and try again." });
        return;
      }
      const form = box.current?.closest("form");
      if (!form) return;
      const filled: string[] = [];
      const set = (name: string, value: string | number | null | undefined, label: string) => {
        const el = form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | null;
        if (!el || value == null || value === "") return;
        el.value = String(value);
        filled.push(label);
      };
      set("name", r.name, "name");
      set("address", r.address, "address");
      set("district", r.district, "district");
      set("website", r.website, "website");
      set("instagram", r.instagram, "Instagram");
      set("opening_hours", r.opening_hours, "opening hours");
      set("lat", r.lat, "map pin");
      set("lng", r.lng, "");
      if (r.disciplines?.length) {
        form.querySelectorAll<HTMLInputElement>('input[name="disciplines"]').forEach((c) => {
          if (r.disciplines!.includes(c.value)) c.checked = true;
        });
        filled.push("disciplines");
      }
      const labels = filled.filter(Boolean);
      const missing = ["address", "opening hours", "website"].filter((x) => !labels.includes(x));
      setMsg({
        ok: labels.length > 0,
        text: labels.length
          ? `Filled: ${labels.join(", ")}.${missing.length ? ` Not found: ${missing.join(", ")} – please add by hand.` : ""} Check everything, then Save.`
          : "Nothing found for this link. Please fill in the fields by hand.",
      });
    } catch {
      setMsg({ ok: false, text: "Something went wrong. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div ref={box} className="rounded-xl border border-dashed border-burgundy/40 bg-burgundy/5 p-4">
      <label className="label" htmlFor="maps-link">Fill in from Google Maps</label>
      <p className="mb-2 text-xs text-neutral-600">In Google Maps open the studio, tap Share, copy the link and paste it here.</p>
      <div className="flex gap-2">
        <input id="maps-link" className="input flex-1" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://maps.app.goo.gl/…" />
        <button type="button" className="btn btn-sm shrink-0" onClick={run} disabled={busy || !link.trim()}>{busy ? "Loading…" : "Fill in"}</button>
      </div>
      {msg && <p className={`mt-2 text-xs ${msg.ok ? "text-green-800" : "text-red-700"}`}>{msg.text}</p>}
    </div>
  );
}
