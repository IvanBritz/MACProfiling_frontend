"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Cake, Church, Heart, LayoutDashboard, Landmark, LogOut, Megaphone, Settings, UserCog, Users } from "lucide-react";
import { api } from "../app/lib/api";

type Anniversary = {
  id: string;
  member_name: string;
  spouse_name: string | null;
  membership_id: string;
  marriage_date: string;
  next_anniversary: string;
  days_until: number;
  years_married: number;
};

export default function AnniversaryDirectory({
  adminLayout = false,
  returnHref,
  returnLabel,
}: {
  adminLayout?: boolean;
  returnHref: string;
  returnLabel: string;
}) {
  const router = useRouter();
  const [anniversaries, setAnniversaries] = useState<Anniversary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  useEffect(() => {
    let cancelled = false;
    api<Anniversary[]>("/anniversaries")
      .then(data => { if (!cancelled) setAnniversaries(data); })
      .catch(e => { if (!cancelled) setError(e instanceof Error ? e.message : "Unable to load anniversaries."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const invalidRange = Boolean(fromDate && toDate && fromDate > toDate);
  const filtered = invalidRange ? [] : anniversaries.filter(item =>
    (!fromDate || item.next_anniversary >= fromDate) &&
    (!toDate || item.next_anniversary <= toDate)
  );
  const logout = () => { localStorage.clear(); router.push("/login"); };

  return (
    <main className="min-h-screen bg-[#f4f6fa]">
      {!adminLayout && (
        <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-[#172a46] p-5 md:block">
          <div className="flex items-center gap-3 text-white">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#d4a84f] text-[#172a46]"><Church size={21}/></div>
            <div><p className="font-bold">Mandug Alliance</p><p className="text-xs text-slate-300">Member</p></div>
          </div>
          <nav className="mt-8 space-y-2 text-sm">
            <Link href="/member" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Users size={18}/>Membership Profile</Link>
            <Link href="/member/announcements" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Megaphone size={18}/>Announcements</Link>
            <Link href="/member/settings" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Settings size={18}/>Settings</Link>
          </nav>
          <button onClick={logout} className="absolute bottom-6 flex items-center gap-3 text-sm text-slate-300"><LogOut size={18}/>Logout</button>
        </aside>
      )}
      {adminLayout && (
        <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-[#172a46] p-5 md:block">
          <div className="flex items-center gap-3 text-white">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#d4a84f] text-[#172a46]"><Church size={21}/></div>
            <div><p className="font-bold">Mandug Alliance</p><p className="text-xs text-slate-300">Administrator</p></div>
          </div>
          <nav className="mt-8 space-y-2 text-sm">
            <Link href="/admin" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><LayoutDashboard size={18}/>Dashboard</Link>
            <Link href="/admin/members" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Users size={18}/>Members</Link>
            <Link href="/admin/ministries" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Landmark size={18}/>Ministries</Link>
            <Link href="/admin/announcements" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Megaphone size={18}/>Announcements</Link>
            <Link href="/admin/birthdays" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Cake size={18}/>Birthdays</Link>
            <Link href="/admin/anniversaries" aria-current="page" className="flex items-center gap-3 rounded-lg bg-white/10 px-3 py-3 text-white"><Heart size={18}/>Anniversaries</Link>
            <Link href="/admin/accounts" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><UserCog size={18}/>User Accounts</Link>
            <Link href="/admin/settings" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Settings size={18}/>Settings</Link>
          </nav>
          <button onClick={logout} className="absolute bottom-6 flex items-center gap-3 text-sm text-slate-300"><LogOut size={18}/>Logout</button>
        </aside>
      )}

      <div className={adminLayout ? "md:ml-64" : "md:ml-64"}>
        <header className={`${adminLayout ? "" : "sticky top-0 z-40"} border-b bg-white`}>
          <div className={`mx-auto flex ${adminLayout ? "max-w-6xl" : "max-w-4xl"} items-center justify-between px-5 py-4`}>
            <Link href={returnHref} className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#172a46] text-[#e7bd73]"><Church size={21}/></div>
              <div><p className="font-bold text-[#172a46]">Mandug Alliance</p><p className="text-xs text-slate-500">Anniversary list</p></div>
            </Link>
            {!adminLayout && (
              <div className="flex items-center gap-2 md:hidden">
                <Link href="/member/announcements" className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[#172a46]"><Megaphone size={16}/>Announcements</Link>
                <Link href="/member/settings" aria-current="page" className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#eaf0f7] px-2 py-2 text-sm font-bold text-[#172a46]"><Settings size={16}/>Settings</Link>
              </div>
            )}
            <button onClick={logout} className={`hidden items-center gap-2 text-sm font-bold text-slate-600 ${adminLayout ? "md:hidden" : "sm:flex"}`}><LogOut size={16}/>Sign out</button>
          </div>
        </header>

        <div className={`mx-auto ${adminLayout ? "max-w-6xl" : "max-w-4xl"} space-y-5 px-4 py-6 sm:px-6`}>
          {!adminLayout && <Link href={returnHref} className="inline-flex items-center gap-2 text-sm font-semibold text-[#172a46]"><ArrowLeft size={16}/>{returnLabel}</Link>}
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-[#172a46]"><Heart size={23}/>Anniversary List</h1>
            <p className="mt-1 text-sm text-slate-500">Upcoming wedding anniversaries for married members.</p>
          </div>
          {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b px-5 py-4">
              <h2 className="font-bold text-[#172a46]">Anniversaries</h2>
              <p className="mt-1 text-sm text-slate-500">Showing {filtered.length} of {anniversaries.length} {anniversaries.length === 1 ? "anniversary" : "anniversaries"}, ordered by next occurrence.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                <label htmlFor="anniversary-from" className="text-sm font-semibold text-slate-700">From date<input id="anniversary-from" type="date" value={fromDate} max={toDate || undefined} onChange={e => setFromDate(e.target.value)} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 font-normal"/></label>
                <label htmlFor="anniversary-to" className="text-sm font-semibold text-slate-700">To date<input id="anniversary-to" type="date" value={toDate} min={fromDate || undefined} onChange={e => setToDate(e.target.value)} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 font-normal"/></label>
                <button type="button" onClick={() => { setFromDate(""); setToDate(""); }} disabled={!fromDate && !toDate} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 disabled:cursor-not-allowed disabled:opacity-50">Clear dates</button>
              </div>
              <p className="mt-2 text-xs text-slate-500">Filters use each couple&apos;s next upcoming anniversary date.</p>
              {invalidRange && <p role="alert" className="mt-2 text-sm text-red-700">The from date must be on or before the to date.</p>}
            </div>

            {loading ? <p className="p-8 text-center text-sm text-slate-500">Loading anniversaries…</p> :
              error ? null :
              anniversaries.length === 0 ? <p className="p-8 text-center text-sm text-slate-500">No wedding anniversaries have been added yet.</p> :
              filtered.length === 0 ? <p className="p-8 text-center text-sm text-slate-500">No anniversaries match the selected date range.</p> :
              <div className="overflow-x-auto">
                <table className="w-full min-w-[750px] text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500"><tr><th className="px-5 py-3">Couple</th><th className="px-5 py-3">Membership ID</th><th className="px-5 py-3">Wedding date</th><th className="px-5 py-3">Next anniversary</th><th className="px-5 py-3">Milestone</th></tr></thead>
                  <tbody>{filtered.map(item => (
                    <tr key={item.id} className="border-t">
                      <td className="px-5 py-4 font-semibold text-[#172a46]">{item.member_name}{item.spouse_name && <p className="mt-1 text-xs font-normal text-slate-500">with {item.spouse_name}</p>}</td>
                      <td className="px-5 py-4">{item.membership_id}</td>
                      <td className="px-5 py-4">{formatDate(item.marriage_date, true)}</td>
                      <td className="px-5 py-4"><span className="font-semibold text-[#172a46]">{formatDate(item.next_anniversary, false)}</span><span className="ml-2 text-xs text-slate-500">{item.days_until === 0 ? "Today" : `In ${item.days_until} days`}</span></td>
                      <td className="px-5 py-4"><span className="rounded-full bg-[#fdf3dd] px-2 py-1 text-xs font-bold text-[#9a7427]">{item.years_married} year{item.years_married === 1 ? "" : "s"}</span></td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            }
          </section>
        </div>
      </div>
    </main>
  );
}

function formatDate(value: string, includeYear: boolean) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    ...(includeYear ? { year: "numeric" } : {}),
  });
}
