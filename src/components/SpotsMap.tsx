"use client";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";

export type MapSpot = { slug: string; name: string; lat: number; lng: number; sub: string };

// OpenStreetMap-based map (CARTO light tiles, no API key). Pins open the studio's profile.
export function SpotsMap({ spots, linkLabel, height = 360 }: { spots: MapSpot[]; linkLabel: string; height?: number }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !el.current) return;
      map = L.map(el.current, { scrollWheelZoom: false, zoomControl: true, fadeAnimation: false, zoomAnimation: false, markerZoomAnimation: false }).setView([48.145, 11.58], 13);
      L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: "abcd",
        maxZoom: 19,
      }).addTo(map);
      const icon = L.divIcon({
        className: "",
        html: '<div style="width:28px;height:28px;border-radius:50% 50% 50% 0;background:#a3243b;transform:rotate(-45deg);border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35)"></div>',
        iconSize: [28, 28],
        iconAnchor: [14, 28],
        popupAnchor: [0, -26],
      });
      const bounds: [number, number][] = [];
      for (const s of spots) {
        const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
        L.marker([s.lat, s.lng], { icon, title: s.name })
          .addTo(map)
          .bindPopup(`<strong>${esc(s.name)}</strong><br><span style="color:#666">${esc(s.sub)}</span><br><a href="/spots/${s.slug}" style="color:#a3243b;font-weight:600">${esc(linkLabel)} →</a>`);
        bounds.push([s.lat, s.lng]);
      }
      if (bounds.length > 1) map.fitBounds(bounds, { padding: [30, 30], maxZoom: 15 });
      else if (bounds.length === 1) map.setView(bounds[0], 15);
    })();
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [spots, linkLabel]);
  return <div ref={el} style={{ height }} className="relative isolate z-0 w-full overflow-hidden rounded-2xl border border-neutral-200 bg-sky-light" />;
}
