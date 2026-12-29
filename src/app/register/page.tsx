"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Church, UserPlus } from "lucide-react";
import { api } from "../lib/api";

export default function RegisterPage() {
  const router=useRouter();
  const [form,setForm]=useState({name:"",email:"",contact_number:"",password:"",password_confirmation:"",consent:false});
  const [error,setError]=useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError("");
    try { const data=await api<{token:string}>("/auth/register",{method:"POST",body:JSON.stringify({...form,consent:form.consent?"yes":"no"})}); localStorage.setItem("mac_token",data.token); router.push("/member"); } catch(e){setError(e instanceof Error?e.message:"Registration failed");}
  }
  return <main className="grid min-h-screen place-items-center bg-[#eef2f7] px-4 py-10"><form onSubmit={submit} className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-xl"><div className="mb-7 flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-[#172a46] text-[#e7bd73]"><Church size={23}/></div><div><h1 className="font-bold text-[#172a46]">Create your account</h1><p className="text-sm text-slate-500">Start your membership profile</p></div></div>{error&&<p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}<div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold sm:col-span-2">Full name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3"/></label><label className="text-sm font-semibold">Email<input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3"/></label><label className="text-sm font-semibold">Contact number<input required value={form.contact_number} onChange={e=>setForm({...form,contact_number:e.target.value})} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3"/></label><label className="text-sm font-semibold">Password<input required type="password" minLength={8} value={form.password} onChange={e=>setForm({...form,password:e.target.value})} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3"/></label><label className="text-sm font-semibold">Confirm password<input required type="password" value={form.password_confirmation} onChange={e=>setForm({...form,password_confirmation:e.target.value})} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3"/></label></div><label className="mt-5 flex gap-3 text-sm text-slate-600"><input type="checkbox" checked={form.consent} onChange={e=>setForm({...form,consent:e.target.checked})}/>I consent to the church storing and processing my membership information.</label><button disabled={!form.consent} className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-[#172a46] py-3 font-bold text-white disabled:opacity-50"><UserPlus size={18}/> Create account</button><p className="mt-5 text-center text-sm">Already registered? <Link href="/login" className="font-bold text-[#172a46]">Sign in</Link></p></form></main>;
}
