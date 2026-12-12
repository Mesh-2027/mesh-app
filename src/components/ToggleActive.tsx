import { toggleBrand, toggleStudio } from "@/app/actions/admin";

// "Deactivate" / "Activate" button for a studio or brand in the admin.
export function ToggleActive({ kind, id, active, back }: { kind: "studio" | "brand"; id: string; active: boolean; back: string }) {
  return (
    <form action={kind === "studio" ? toggleStudio : toggleBrand}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="back" value={back} />
      <button className={active ? "btn-outline btn-sm border-red-300 text-red-700" : "btn btn-sm"}>{active ? "Deaktivieren" : "Aktivieren"}</button>
    </form>
  );
}
