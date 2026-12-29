"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Cake, Church, Heart, KeyRound, Landmark, LayoutDashboard, LogOut, Megaphone, Moon, Palette, Settings, Sun, UserCog, Users } from "lucide-react";
import { api } from "../app/lib/api";

export default function SettingsPanel({
  adminLayout = false,
  returnHref,
  returnLabel,
}: {
  adminLayout?: boolean;
  returnHref: string;
  returnLabel: string;
}) {
  const router = useRouter();
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("mac_theme");
    setTheme(saved === "dark" ? "dark" : "light");
  }, []);

  function changeTheme(nextTheme: "light" | "dark") {
    setTheme(nextTheme);
    localStorage.setItem("mac_theme", nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
  }

  async function submitPassword(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);
    try {
      const result = await api<{ message: string }>("/auth/password", {
        method: "PUT",
        body: JSON.stringify({
          current_password: currentPassword,
          password,
          password_confirmation: passwordConfirmation,
        }),
      });
      setMessage(result.message);
      setCurrentPassword("");
      setPassword("");
      setPasswordConfirmation("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to change password.");
    } finally {
      setSaving(false);
    }
  }

  const logout = () => {
    localStorage.clear();
    router.push("/login");
  };

  return (
    <main className="min-h-screen bg-[#f4f6fa]">
      {!adminLayout && (
        <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-[#172a46] p-5 md:block">
          <div className="flex items-center gap-3 text-white">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#d4a84f] text-[#172a46]"><Church size={21}/></div>
            <div><p className="font-bold">Mandug Alliance</p><p className="text-xs text-slate-300">Member</p></div>
          </div>
          <nav className="mt-8 space-y-2 text-sm">
            <Link href="/member" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><UserCog size={18}/>Membership Profile</Link>
            <Link href="/member/announcements" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Megaphone size={18}/>Announcements</Link>
            <Link href="/member/settings" aria-current="page" className="flex items-center gap-3 rounded-lg bg-white/10 px-3 py-3 text-white"><Settings size={18}/>Settings</Link>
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
            <Link href="/admin/anniversaries" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Heart size={18}/>Anniversaries</Link>
            <Link href="/admin/accounts" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><UserCog size={18}/>User Accounts</Link>
            <Link href="/admin/settings" aria-current="page" className="flex items-center gap-3 rounded-lg bg-white/10 px-3 py-3 text-white"><Settings size={18}/>Settings</Link>
          </nav>
          <button onClick={logout} className="absolute bottom-6 flex items-center gap-3 text-sm text-slate-300"><LogOut size={18}/>Logout</button>
        </aside>
      )}
      <div className={adminLayout ? "md:ml-64" : "md:ml-64"}>
      <header className={`${adminLayout ? "" : "sticky top-0 z-40"} border-b bg-white`}>
        <div className={`mx-auto flex ${adminLayout ? "max-w-6xl" : "max-w-5xl"} items-center justify-between px-5 py-4`}>
          <Link href={returnHref} className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#172a46] text-[#e7bd73]">
              <Church size={21}/>
            </div>
            <div>
              <p className="font-bold text-[#172a46]">Mandug Alliance</p>
              <p className="text-xs text-slate-500">Account settings</p>
            </div>
          </Link>
          {!adminLayout && (
            <div className="flex items-center gap-2 md:hidden">
              <Link href="/member/announcements" className="inline-flex items-center gap-2 text-sm font-bold text-[#172a46]"><Megaphone size={16}/>Announcements</Link>
              <Link href="/member/settings" aria-current="page" className="inline-flex items-center gap-2 rounded-lg bg-[#eaf0f7] px-2 py-2 text-sm font-bold text-[#172a46]"><Settings size={16}/>Settings</Link>
            </div>
          )}
          <button onClick={logout} className="hidden items-center gap-2 text-sm font-bold text-slate-600 sm:inline-flex">
            <LogOut size={16}/>Sign out
          </button>
        </div>
      </header>

      <div className={`mx-auto ${adminLayout ? "max-w-6xl" : "max-w-5xl"} space-y-5 px-4 py-6 sm:px-6`}>
        <div>
          <h1 className="text-2xl font-bold text-[#172a46]">Settings</h1>
          <p className="mt-1 text-sm text-slate-500">Manage your password and application appearance.</p>
        </div>

        {message && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p>}
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-3 border-b pb-4">
            <Palette size={20} className="text-[#c7983f]"/>
            <div>
              <h2 className="font-bold text-[#172a46]">Theme</h2>
              <p className="text-sm text-slate-500">Choose how the application looks on this device.</p>
            </div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={() => changeTheme("light")} className={`flex items-center gap-3 rounded-xl border p-4 text-left ${theme === "light" ? "border-[#c7983f] bg-[#fffaf0]" : "border-slate-200"}`}>
              <Sun size={20} className="text-[#c7983f]"/>
              <div><p className="font-bold text-[#172a46]">Light</p><p className="text-sm text-slate-500">Bright and clean</p></div>
            </button>
            <button type="button" onClick={() => changeTheme("dark")} className={`flex items-center gap-3 rounded-xl border p-4 text-left ${theme === "dark" ? "border-[#c7983f] bg-[#fffaf0]" : "border-slate-200"}`}>
              <Moon size={20} className="text-[#c7983f]"/>
              <div><p className="font-bold text-[#172a46]">Dark</p><p className="text-sm text-slate-500">Low-light appearance</p></div>
            </button>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-3 border-b pb-4">
            <KeyRound size={20} className="text-[#c7983f]"/>
            <div>
              <h2 className="font-bold text-[#172a46]">Change password</h2>
              <p className="text-sm text-slate-500">Use at least 8 characters for your new password.</p>
            </div>
          </div>
          <form onSubmit={submitPassword} className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-slate-700 sm:col-span-2">
              Current password
              <input type="password" required value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3"/>
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              New password
              <input type="password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3"/>
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Confirm new password
              <input type="password" required minLength={8} value={passwordConfirmation} onChange={e => setPasswordConfirmation(e.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3"/>
            </label>
            <div className="sm:col-span-2 flex justify-end">
              <button type="submit" disabled={saving} className="rounded-lg bg-[#172a46] px-5 py-3 text-sm font-bold text-white disabled:opacity-50">
                {saving ? "Saving..." : "Change password"}
              </button>
            </div>
          </form>
        </section>
      </div>
      </div>
    </main>
  );
}
