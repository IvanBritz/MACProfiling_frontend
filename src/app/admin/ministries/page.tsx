"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Church, LayoutDashboard, Users, Landmark, UserCog, LogOut, Plus, ChevronDown, ChevronRight, Pencil, Check, X, Megaphone, Cake, Heart, Settings } from "lucide-react";
import { api } from "../../lib/api";

type MinistryMember={id:number;full_name:string;membership_id:string;sex:string|null;civil_status:string|null};
type Ministry={id:number;name:string;description:string|null;status:boolean;members_count:number;members:MinistryMember[]};

export default function MinistriesPage(){
 const router=useRouter();
 const [ministries,setMinistries]=useState<Ministry[]>([]);
 const [name,setName]=useState("");
 const [description,setDescription]=useState("");
 const [expanded,setExpanded]=useState<number|null>(null);
 const [editing,setEditing]=useState<number|null>(null);
 const [editName,setEditName]=useState("");
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 const load=useCallback(async()=>{
  try{setMinistries(await api<Ministry[]>("/admin/ministries"));}
  catch(e){setError(e instanceof Error?e.message:"Unable to load ministries.");}
 },[]);
 useEffect(()=>{load().catch(()=>{});},[load]);
 async function addMinistry(e:FormEvent){
  e.preventDefault();setError("");setNotice("");setBusy(true);
  try{await api<Ministry>("/admin/ministries",{method:"POST",body:JSON.stringify({name,description:description||null,status:true})});setName("");setDescription("");setNotice("Ministry added.");await load();}
  catch(e){setError(e instanceof Error?e.message:"Unable to add ministry.");}
  finally{setBusy(false);}
 }
 async function saveName(ministry:Ministry){
  setError("");setNotice("");setBusy(true);
  try{await api<Ministry>(`/admin/ministries/${ministry.id}`,{method:"PUT",body:JSON.stringify({name:editName})});setEditing(null);setNotice("Ministry updated.");await load();}
  catch(e){setError(e instanceof Error?e.message:"Unable to update ministry.");}
  finally{setBusy(false);}
 }
 async function toggleStatus(ministry:Ministry){
  setError("");setNotice("");setBusy(true);
  try{await api<Ministry>(`/admin/ministries/${ministry.id}`,{method:"PUT",body:JSON.stringify({status:!ministry.status})});setNotice(`Ministry ${ministry.status?"disabled":"enabled"}.`);await load();}
  catch(e){setError(e instanceof Error?e.message:"Unable to update ministry status.");}
  finally{setBusy(false);}
 }
 const logout=()=>{localStorage.clear();router.push("/login");};
 return <main className="min-h-screen bg-[#f4f6fa]">
  <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-[#172a46] p-5 md:block">
   <div className="flex items-center gap-3 text-white"><div className="grid h-10 w-10 place-items-center rounded-xl bg-[#d4a84f] text-[#172a46]"><Church size={21}/></div><div><p className="font-bold">Mandug Alliance</p><p className="text-xs text-slate-300">Administrator</p></div></div>
   <nav className="mt-8 space-y-2 text-sm"><Link href="/admin" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><LayoutDashboard size={18}/>Dashboard</Link><Link href="/admin/members" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Users size={18}/>Members</Link><Link href="/admin/ministries" className="flex items-center gap-3 rounded-lg bg-white/10 px-3 py-3 text-white"><Landmark size={18}/>Ministries</Link><Link href="/admin/announcements" className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Megaphone size={18}/>Announcements</Link><Link href="/admin/birthdays" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Cake size={18}/>Birthdays</Link><Link href="/admin/anniversaries" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Heart size={18}/>Anniversaries</Link><Link href="/admin/accounts" className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><UserCog size={18}/>User Accounts</Link><Link href="/admin/settings" className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Settings size={18}/>Settings</Link></nav>
   <button onClick={logout} className="absolute bottom-6 flex items-center gap-3 text-sm text-slate-300"><LogOut size={18}/>Logout</button>
  </aside>
  <div className="md:ml-64">
   <header className="border-b bg-white px-6 py-5"><h1 className="text-xl font-bold text-[#172a46]">Ministry Management</h1><p className="mt-1 text-sm text-slate-500">Manage church ministries and view participating members.</p></header>
   <div className="space-y-6 p-4 sm:p-6">
    {error&&<p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
    {notice&&<p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
    <form onSubmit={addMinistry} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
     <h2 className="font-bold text-[#172a46]">Add a ministry</h2>
     <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1.5fr_auto]">
      <label className="text-sm font-semibold text-slate-700">Ministry name<input required maxLength={255} value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Youth Ministry" className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal"/></label>
      <label className="text-sm font-semibold text-slate-700">Description <span className="font-normal text-slate-400">(optional)</span><input value={description} onChange={e=>setDescription(e.target.value)} placeholder="Brief ministry description" className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal"/></label>
      <button disabled={busy} className="mt-auto inline-flex items-center justify-center gap-2 rounded-lg bg-[#172a46] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"><Plus size={17}/>Add Ministry</button>
     </div>
    </form>
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
     <div className="border-b px-5 py-4"><h2 className="font-bold text-[#172a46]">Church ministries</h2><p className="mt-1 text-sm text-slate-500">{ministries.length} ministry records</p></div>
     {ministries.length===0?<p className="p-8 text-center text-sm text-slate-500">No ministries found.</p>:<div className="divide-y divide-slate-100">{ministries.map(ministry=><article key={ministry.id}>
      <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
       <button aria-label={`${expanded===ministry.id?"Hide":"Show"} members in ${ministry.name}`} onClick={()=>setExpanded(expanded===ministry.id?null:ministry.id)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
        {expanded===ministry.id?<ChevronDown size={18} className="shrink-0 text-slate-400"/>:<ChevronRight size={18} className="shrink-0 text-slate-400"/>}
        <div className="min-w-0"><p className="font-semibold text-[#172a46]">{ministry.name}</p>{ministry.description&&<p className="truncate text-sm text-slate-500">{ministry.description}</p>}</div>
       </button>
       {editing===ministry.id?<div className="flex flex-1 gap-2 sm:max-w-sm"><input autoFocus value={editName} onChange={e=>setEditName(e.target.value)} maxLength={255} className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"/><button aria-label="Save ministry name" disabled={busy||!editName.trim()} onClick={()=>saveName(ministry)} className="rounded-lg bg-[#172a46] p-2 text-white disabled:opacity-50"><Check size={17}/></button><button aria-label="Cancel edit" onClick={()=>setEditing(null)} className="rounded-lg border p-2 text-slate-500"><X size={17}/></button></div>:<div className="flex items-center gap-2">
        <span className="whitespace-nowrap rounded-full bg-[#eaf0f7] px-3 py-1 text-xs font-bold text-[#172a46]">{ministry.members_count} member{ministry.members_count===1?"":"s"}</span>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${ministry.status?"bg-emerald-50 text-emerald-700":"bg-slate-100 text-slate-500"}`}>{ministry.status?"Active":"Disabled"}</span>
        <button aria-label={`Edit ${ministry.name}`} onClick={()=>{setEditing(ministry.id);setEditName(ministry.name);}} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"><Pencil size={16}/></button>
        <button disabled={busy} onClick={()=>toggleStatus(ministry)} className="whitespace-nowrap rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#172a46] hover:bg-slate-50 disabled:opacity-50">{ministry.status?"Disable":"Enable"}</button>
       </div>}
      </div>
      {expanded===ministry.id&&<div className="border-t bg-slate-50 px-5 py-4 pl-12"><h3 className="mb-3 text-sm font-bold text-[#172a46]">Members in {ministry.name}</h3>{ministry.members?.length?<div className="overflow-x-auto rounded-lg border border-slate-200 bg-white"><table className="w-full min-w-[560px] text-left text-sm"><thead className="bg-white text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Membership ID</th><th className="px-4 py-3">Member name</th><th className="px-4 py-3">Sex</th><th className="px-4 py-3">Civil status</th><th className="px-4 py-3">Profile</th></tr></thead><tbody>{ministry.members.map(member=><tr key={member.id} className="border-t"><td className="px-4 py-3 font-semibold text-[#172a46]">{member.membership_id}</td><td className="px-4 py-3">{member.full_name}</td><td className="px-4 py-3">{member.sex||"—"}</td><td className="px-4 py-3">{member.civil_status||"—"}</td><td className="px-4 py-3"><Link href={`/admin/members/${member.id}`} className="font-semibold text-[#172a46] underline underline-offset-2">View</Link></td></tr>)}</tbody></table></div>:<p className="text-sm text-slate-500">No members are currently assigned to this ministry.</p>}</div>}
     </article>)}</div>}
    </section>
   </div>
  </div>
 </main>;
}
