"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Church, LayoutDashboard, Users, Landmark, UserCog, LogOut, Search, ChevronLeft, ChevronRight, Megaphone, Cake, Heart, Settings } from "lucide-react";
import { api } from "../../lib/api";

type Account = {
 id:number;name:string;email:string;contact_number:string|null;role:string;status:"active"|"inactive";leadership_role:string|null;
};
type Page<T> = {data:T[];current_page:number;last_page:number;total:number};
const leadershipRoles=[
 "AYP President",
 "AWP President",
 "AMP President",
 "Children's Ministry Coordinator",
 "Technical Department Head",
 "Music Director",
];

export default function AccountsPage(){
 const router=useRouter();
 const [result,setResult]=useState<Page<Account>>({data:[],current_page:1,last_page:1,total:0});
 const [search,setSearch]=useState("");
 const [page,setPage]=useState(1);
 const [loading,setLoading]=useState(true);
 const [busyId,setBusyId]=useState<number|null>(null);
 const [roleSelections,setRoleSelections]=useState<Record<number,string>>({});
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");

 useEffect(()=>{
  let cancelled=false;
  const params=new URLSearchParams({page:String(page),per_page:"15"});
  if(search.trim())params.set("search",search.trim());
  api<Page<Account>>(`/admin/accounts?${params.toString()}`)
   .then(data=>{if(!cancelled)setResult(data);})
   .catch(e=>{if(!cancelled)setError(e instanceof Error?e.message:"Unable to load user accounts.");})
   .finally(()=>{if(!cancelled)setLoading(false);});
  return ()=>{cancelled=true;};
 },[page,search]);

 async function toggleStatus(account:Account){
  const status=account.status==="active"?"inactive":"active";
  setError("");setNotice("");setBusyId(account.id);
  try{
   const updated=await api<Account>(`/admin/accounts/${account.id}/status`,{
    method:"PATCH",body:JSON.stringify({status}),
   });
   setResult(current=>({...current,data:current.data.map(item=>item.id===updated.id?updated:item)}));
   if(status==="inactive")setRoleSelections(current=>{const next={...current};delete next[account.id];return next;});
   setNotice(`${account.name}'s account is now ${updated.status}.`);
  }catch(e){setError(e instanceof Error?e.message:"Unable to update account status.");}
  finally{setBusyId(null);}
 }

 async function saveLeadershipRole(account:Account){
  const leadershipRole=roleSelections[account.id]??"";
  setError("");setNotice("");setBusyId(account.id);
  try{
   const updated=await api<Account>(`/admin/accounts/${account.id}/leadership-role`,{
    method:"PATCH",body:JSON.stringify({leadership_role:leadershipRole||null}),
   });
   setResult(current=>({...current,data:current.data.map(item=>item.id===updated.id?updated:item)}));
   setRoleSelections(current=>{const next={...current};delete next[account.id];return next;});
   setNotice(`${account.name}'s leadership role has been ${leadershipRole?"updated":"cleared"}.`);
  }catch(e){setError(e instanceof Error?e.message:"Unable to update leadership role.");}
  finally{setBusyId(null);}
 }

 const logout=()=>{localStorage.clear();router.push("/login");};
 return <main className="min-h-screen bg-[#f4f6fa]">
  <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-[#172a46] p-5 md:block">
   <div className="flex items-center gap-3 text-white"><div className="grid h-10 w-10 place-items-center rounded-xl bg-[#d4a84f] text-[#172a46]"><Church size={21}/></div><div><p className="font-bold">Mandug Alliance</p><p className="text-xs text-slate-300">Administrator</p></div></div>
   <nav className="mt-8 space-y-2 text-sm"><Link href="/admin" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><LayoutDashboard size={18}/>Dashboard</Link><Link href="/admin/members" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Users size={18}/>Members</Link><Link href="/admin/ministries" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Landmark size={18}/>Ministries</Link><Link href="/admin/announcements" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Megaphone size={18}/>Announcements</Link><Link href="/admin/birthdays" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Cake size={18}/>Birthdays</Link><Link href="/admin/anniversaries" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Heart size={18}/>Anniversaries</Link><Link href="/admin/accounts" className="flex items-center gap-3 rounded-lg bg-white/10 px-3 py-3 text-white"><UserCog size={18}/>User Accounts</Link><Link href="/admin/settings" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Settings size={18}/>Settings</Link></nav>
   <button onClick={logout} className="absolute bottom-6 flex items-center gap-3 text-sm text-slate-300"><LogOut size={18}/>Logout</button>
  </aside>
  <div className="md:ml-64">
   <header className="border-b bg-white px-6 py-5"><h1 className="text-xl font-bold text-[#172a46]">User Accounts</h1><p className="mt-1 text-sm text-slate-500">Manage member access to their accounts.</p></header>
   <div className="p-4 sm:p-6">
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
     <div className="flex flex-col gap-3 border-b p-5 sm:flex-row sm:items-center sm:justify-between">
      <div><h2 className="font-bold text-[#172a46]">Accounts</h2><p className="mt-1 text-sm text-slate-500">{result.total} account{result.total===1?"":"s"} found</p></div>
      <label className="flex items-center rounded-lg border border-slate-300 px-3"><Search size={16} className="text-slate-400"/><input value={search} onChange={e=>{setSearch(e.target.value);setPage(1);setError("");setLoading(true);}} placeholder="Search name or email" className="w-full px-2 py-2 text-sm sm:w-64"/></label>
     </div>
     {error&&<p role="alert" className="border-b bg-red-50 px-5 py-3 text-sm text-red-700">{error}</p>}
     {notice&&<p role="status" className="border-b bg-emerald-50 px-5 py-3 text-sm text-emerald-800">{notice}</p>}
     <div className="overflow-x-auto">
      <table className="w-full min-w-[980px] text-left text-sm">
       <thead className="bg-slate-50 text-slate-500"><tr><th className="px-5 py-3">Name</th><th className="px-5 py-3">Email</th><th className="px-5 py-3">Contact number</th><th className="px-5 py-3">Account role</th><th className="px-5 py-3">Leadership role</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Action</th></tr></thead>
       <tbody>{result.data.map(account=><tr key={account.id} className="border-t"><td className="px-5 py-4 font-semibold text-[#172a46]">{account.name}</td><td className="px-5 py-4">{account.email}</td><td className="px-5 py-4">{account.contact_number||"—"}</td><td className="px-5 py-4 capitalize">{account.role.replace("_"," ")}</td><td className="px-5 py-4">{account.role==="member"?<div className="flex flex-col gap-1"><div className="flex items-center gap-2"><label className="sr-only" htmlFor={`leadership-role-${account.id}`}>Leadership role for {account.name}</label><select id={`leadership-role-${account.id}`} disabled={busyId!==null||account.status==="inactive"} value={roleSelections[account.id]??account.leadership_role??""} onChange={e=>setRoleSelections(current=>({...current,[account.id]:e.target.value}))} className="max-w-56 rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm disabled:bg-slate-100 disabled:text-slate-400"><option value="">No role assigned</option>{leadershipRoles.map(role=><option key={role} value={role}>{role}</option>)}</select><button type="button" disabled={busyId!==null||account.status==="inactive"||(roleSelections[account.id]??account.leadership_role??"")===(account.leadership_role??"")} onClick={()=>saveLeadershipRole(account)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#172a46] hover:bg-slate-50 disabled:opacity-50">{busyId===account.id?"Saving…":"Save"}</button></div>{account.status==="inactive"&&<span className="text-xs text-slate-400">Activate account to assign a role.</span>}</div>:<span className="text-slate-400">—</span>}</td><td className="px-5 py-4"><span className={`rounded-full px-2 py-1 text-xs font-bold capitalize ${account.status==="active"?"bg-emerald-50 text-emerald-700":"bg-slate-100 text-slate-500"}`}>{account.status}</span></td><td className="px-5 py-4">{account.role==="member"?<button type="button" disabled={busyId!==null} onClick={()=>toggleStatus(account)} className="rounded-lg border border-slate-200 px-3 py-2 font-semibold text-[#172a46] hover:bg-slate-50 disabled:opacity-50">{busyId===account.id?"Updating…":account.status==="active"?"Deactivate":"Activate"}</button>:<span className="text-xs text-slate-400">Admin account</span>}</td></tr>)}</tbody>
      </table>
      {loading&&<p className="p-10 text-center text-slate-500">Loading accounts…</p>}
      {!loading&&!error&&result.data.length===0&&<p className="p-10 text-center text-slate-500">No accounts match your search.</p>}
     </div>
     <div className="flex flex-col gap-3 border-t px-5 py-4 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-slate-500">Page {result.current_page} of {result.last_page}</p><div className="flex gap-2"><button disabled={page<=1||loading} onClick={()=>{setLoading(true);setPage(p=>p-1);}} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-[#172a46] disabled:opacity-40"><ChevronLeft size={16}/>Previous</button><button disabled={page>=result.last_page||loading} onClick={()=>{setLoading(true);setPage(p=>p+1);}} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-[#172a46] disabled:opacity-40">Next<ChevronRight size={16}/></button></div></div>
    </section>
   </div>
  </div>
 </main>;
}
