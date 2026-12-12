import { deleteBrand, deleteStudio } from "@/app/actions/admin";

// Danger zone at the bottom of a studio/brand edit page. A checkbox instead of a browser popup confirms it.
export function DeleteEntity({ kind, id, name }: { kind: "studio" | "brand"; id: string; name: string }) {
  return (
    <form action={kind === "studio" ? deleteStudio : deleteBrand} className="mt-10 rounded-xl border border-red-200 bg-red-50/50 p-4">
      <input type="hidden" name="id" value={id} />
      <p className="font-bold text-red-800">{kind === "studio" ? "Studio löschen" : "Brand löschen"}</p>
      <p className="mt-1 text-xs text-neutral-600">
        {kind === "studio"
          ? "Löscht das Studio endgültig, inklusive Bewertungen. Geht nur, solange noch niemand dort einen Stempel geholt hat. Sonst bitte Deaktivieren."
          : "Löscht die Brand endgültig, inklusive ihrer Challenges und Codes. Geht nur, solange noch niemand eine ihrer Challenges gestartet hat. Sonst bitte Deaktivieren."}
      </p>
      <label className="mt-3 flex items-center gap-2 text-sm">
        <input type="checkbox" name="confirm" required className="h-4 w-4 accent-red-700" /> Ja, {name} endgültig löschen
      </label>
      <button className="btn-outline btn-sm mt-3 border-red-300 text-red-700">Endgültig löschen</button>
    </form>
  );
}
