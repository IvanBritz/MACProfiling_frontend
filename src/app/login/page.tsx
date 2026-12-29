"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Church, LogIn } from "lucide-react";
import { api } from "../lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [error,setError]=useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError("");
    try {
      const data = await api<{token:string;user:{role:string}}>("/auth/login",{method:"POST",body:JSON.stringify({email,password})});
      localStorage.setItem("mac_token",data.token);
      localStorage.setItem("mac_user",JSON.stringify(data.user));
      router.push(data.user.role === "member" ? "/member" : "/admin");
    } catch (e) { setError(e instanceof Error ? e.message : "Login failed"); }
  }
  return <main className="grid min-h-screen place-items-center bg-[#eef2f7] px-4"><form onSubmit={submit} className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl"><div className="mb-8 flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-[#172a46] text-[#e7bd73]"><Church size={23}/></div><div><h1 className="font-bold text-[#172a46]">Welcome back</h1><p className="text-sm text-slate-500">Mandug Alliance Church</p></div></div>{error&&<p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}<label className="block text-sm font-semibold text-slate-700">Email address<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3"/></label><label className="mt-4 block text-sm font-semibold text-slate-700">Password<input required type="password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3"/></label><button className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-[#172a46] py-3 font-bold text-white"><LogIn size={18}/> Sign in</button><p className="mt-5 text-center text-sm text-slate-600">New member? <Link href="/register" className="font-bold text-[#172a46]">Create account</Link></p></form></main>;
}
