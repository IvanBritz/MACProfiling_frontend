import Link from "next/link";
import { Church, ShieldCheck, Users, ClipboardCheck } from "lucide-react";

export default function Home() {
  const features = [
    { icon: Users, title: "Your profile", text: "Personal and family details" },
    { icon: ClipboardCheck, title: "Membership status", text: "Draft and submission tracking" },
    { icon: ShieldCheck, title: "Private & secure", text: "Protected member records" },
    { icon: Church, title: "Church ministries", text: "Choose where you serve" },
  ];
  return (
    <main className="min-h-screen bg-[#f7f8fb]">
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-[#172a46] text-[#e7bd73]"><Church size={22}/></div><div><p className="font-bold text-[#172a46]">Mandug Alliance</p><p className="text-xs text-slate-500">Church Membership</p></div></div>
          <div className="flex gap-3"><Link href="/login" className="px-4 py-2 text-sm font-semibold text-[#172a46]">Sign in</Link><Link href="/register" className="rounded-lg bg-[#172a46] px-4 py-2 text-sm font-semibold text-white">Create account</Link></div>
        </div>
      </nav>
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-[1.1fr_.9fr]">
        <div><span className="rounded-full bg-[#eaf0f7] px-3 py-1 text-xs font-bold uppercase tracking-widest text-[#172a46]">Mandug Alliance Church</span><h1 className="mt-6 max-w-2xl text-5xl font-bold leading-tight text-[#172a46]">Your church family, connected.</h1><p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">Register your membership information securely and keep your church profile up to date.</p><div className="mt-8 flex gap-3"><Link href="/register" className="rounded-lg bg-[#d4a84f] px-6 py-3 font-bold text-[#172a46]">Complete profile</Link><Link href="/login" className="rounded-lg border border-slate-300 bg-white px-6 py-3 font-bold text-[#172a46]">Member login</Link></div></div>
        <div className="grid gap-4 sm:grid-cols-2">{features.map((item)=><div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><item.icon className="text-[#c7983f]" size={24}/><h3 className="mt-4 font-bold text-[#172a46]">{item.title}</h3><p className="mt-1 text-sm text-slate-500">{item.text}</p></div>)}</div>
      </section>
    </main>
  );
}
