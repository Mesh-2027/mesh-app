/* eslint-disable @next/next/no-html-link-for-pages -- CSV downloads are route handlers, not pages */
import { dashboard } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const d = await dashboard();
  const max = Math.max(1, ...d.perDay.map((x) => x.n));
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Live dashboard</h1>
        <div className="flex flex-wrap gap-2 text-sm">
          <a className="btn-outline btn-sm" href="/admin/export/users">CSV: users</a>
          <a className="btn-outline btn-sm" href="/admin/export/checkins">CSV: check-ins</a>
          <a className="btn-outline btn-sm" href="/admin/export/enrollments">CSV: enrolments</a>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          ["Sign-ups", d.totals.users],
          ["Sign-ups today", d.totals.today],
          ["Check-ins", d.totals.checkins],
          ["First-timers", d.totals.first_timers],
          ["Finishers", d.totals.finishers],
        ].map(([label, n]) => (
          <div key={label} className="card">
            <p className="text-xs uppercase tracking-wide text-neutral-500">{label}</p>
            <p className="slab mt-1 text-3xl font-extrabold">{n}</p>
          </div>
        ))}
      </div>

      <section className="card">
        <h2 className="mb-3 font-bold">Sign-ups per day (last 31 days)</h2>
        {d.perDay.length === 0 ? <p className="text-sm text-neutral-500">No sign-ups yet.</p> : (
          <ul className="space-y-1 text-sm">
            {d.perDay.map((x) => (
              <li key={x.day} className="flex items-center gap-3">
                <span className="w-24 shrink-0 tabular-nums text-neutral-600">{x.day}</span>
                <span className="h-4 rounded bg-burgundy" style={{ width: `${(x.n / max) * 70}%` }} />
                <span className="tabular-nums">{x.n}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card overflow-x-auto">
        <h2 className="mb-3 font-bold">Check-ins per studio</h2>
        <table className="table">
          <thead><tr><th>Studio</th><th>Check-ins</th><th>First-timers</th><th>Unique visitors</th></tr></thead>
          <tbody>
            {d.perStudio.map((s) => (
              <tr key={s.slug}><td>{s.name}</td><td>{s.checkins}</td><td>{s.first_timers}</td><td>{s.visitors}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card overflow-x-auto">
        <h2 className="mb-3 font-bold">Check-ins per class type</h2>
        <table className="table">
          <thead><tr><th>Class</th><th>Check-ins</th></tr></thead>
          <tbody>
            {d.perDiscipline.map((x) => <tr key={x.discipline}><td>{x.discipline}</td><td>{x.n}</td></tr>)}
          </tbody>
        </table>
      </section>

      <section className="card overflow-x-auto">
        <h2 className="mb-3 font-bold">Challenges</h2>
        <table className="table">
          <thead><tr><th>Challenge</th><th>Brand</th><th>Joined</th><th>Finishers</th></tr></thead>
          <tbody>
            {d.perChallenge.map((c) => (
              <tr key={c.title + c.brand}><td>{c.title}</td><td>{c.brand}</td><td>{c.joined}</td><td>{c.finishers}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card overflow-x-auto">
        <h2 className="mb-3 font-bold">Sign-ups per referral source</h2>
        <table className="table">
          <thead><tr><th>Source</th><th>Sign-ups</th></tr></thead>
          <tbody>
            {d.perRef.map((r) => <tr key={r.ref}><td>{r.ref}</td><td>{r.n}</td></tr>)}
          </tbody>
        </table>
      </section>
    </div>
  );
}
