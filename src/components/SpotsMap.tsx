"use client";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef } from "react";

export type MapSpot = { slug: string; name: string; lat: number; lng: number; sub: string };

// Clean, Google-Maps-like vector map: OpenFreeMap "Liberty" style on OpenStreetMap data (free, no API key).
// Pins open a popup with a link to the studio's profile.
const STYLE = "https://tiles.openfreemap.org/styles/liberty";

export function SpotsMap({ spots, linkLabel, height = 360 }: { spots: MapSpot[]; linkLabel: string; height?: number }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let map: import("maplibre-gl").Map | undefined;
    let cancelled = false;
    (async () => {
      const maplibre = await import("maplibre-gl");
      if (cancelled || !el.current) return;
      // The bundler can't locate MapLibre's web worker on its own, so we serve it from /public (copied at build time).
      maplibre.setWorkerUrl(new URL("/maplibre-gl-worker.js", window.location.origin).href);
      map = new maplibre.Map({
        container: el.current,
        style: STYLE,
        center: [11.58, 48.145],
        zoom: 12.5,
        attributionControl: { compact: true },
        cooperativeGestures: false,
      });
      map.scrollZoom.disable();
      map.addControl(new maplibre.NavigationControl({ showCompass: false }), "top-left");

      const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
      const bounds = new maplibre.LngLatBounds();
      for (const s of spots) {
        const pin = document.createElement("div");
        pin.title = s.name;
        pin.style.cssText =
          "width:28px;height:28px;border-radius:50% 50% 50% 0;background:#a3243b;transform:rotate(-45deg);border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35);cursor:pointer";
        const wrap = document.createElement("div");
        wrap.appendChild(pin);
        const popup = new maplibre.Popup({ offset: 24, closeButton: false }).setHTML(
          `<strong>${esc(s.name)}</strong><br><span style="color:#666">${esc(s.sub)}</span><br><a href="/spots/${s.slug}" style="color:#a3243b;font-weight:600">${esc(linkLabel)} →</a>`,
        );
        new maplibre.Marker({ element: wrap, anchor: "bottom" }).setLngLat([s.lng, s.lat]).setPopup(popup).addTo(map);
        bounds.extend([s.lng, s.lat]);
      }
      if (spots.length > 1) map.fitBounds(bounds, { padding: 40, maxZoom: 15, animate: false });
      else if (spots.length === 1) map.jumpTo({ center: [spots[0].lng, spots[0].lat], zoom: 15 });
    })();
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [spots, linkLabel]);
  return <div ref={el} style={{ height }} className="relative isolate z-0 w-full overflow-hidden rounded-2xl border border-neutral-200 bg-sky-light" />;
}
