"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Church, LayoutDashboard, Users, Landmark, UserCog, LogOut, Search, Eye, ChevronLeft, ChevronRight, Download, Megaphone, Cake, Heart, Settings } from "lucide-react";
import { API_URL, api, getToken } from "../../lib/api";

type MemberRow = {
 id:number; membership_id:string; full_name:string; sex:string|null; civil_status:string|null;
 contact_number:string|null; birth_date:string|null; submission_status:string; created_at:string;
 user?:{status:"active"|"inactive"}|null;
};
type Page<T> = {data:T[];current_page:number;last_page:number;total:number;per_page:number};

export default function MembersPage(){
 const router=useRouter();
 const [result,setResult]=useState<Page<MemberRow>>({data:[],current_page:1,last_page:1,total:0,per_page:15});
 const [search,setSearch]=useState("");
 const [sex,setSex]=useState("");
 const [civilStatus,setCivilStatus]=useState("");
 const [page,setPage]=useState(1);
 const [loading,setLoading]=useState(true);
 const [exporting,setExporting]=useState(false);
 const [downloadingMemberId,setDownloadingMemberId]=useState<number|null>(null);
 const [error,setError]=useState("");
 const loadMembers=useCallback(async()=>{
  setLoading(true);setError("");
  const params=new URLSearchParams({page:String(page),per_page:"15"});
  if(search.trim())params.set("search",search.trim());
  if(sex)params.set("sex",sex);
  if(civilStatus)params.set("civil_status",civilStatus);
  try{setResult(await api<Page<MemberRow>>(`/admin/members?${params.toString()}`));}
  catch(e){setError(e instanceof Error?e.message:"Unable to load members.");}
  finally{setLoading(false);}
 },[page,search,sex,civilStatus]);
 useEffect(()=>{loadMembers();},[loadMembers,router]);
 async function downloadAllProfiles(){
  setError("");setExporting(true);
  try{
   const response=await fetch(`${API_URL}/admin/members/export`,{headers:{Accept:"application/pdf",Authorization:`Bearer ${getToken()}`}});
   if(!response.ok){
    const body=await response.json().catch(()=>null);
    throw new Error(body?.message||"Unable to download member profiles.");
   }
   const file=URL.createObjectURL(await response.blob());
   const link=document.createElement("a");
   link.href=file;
   link.download="mandug-membership-profiles.pdf";
   document.body.appendChild(link);
   link.click();
   link.remove();
   URL.revokeObjectURL(file);
  }catch(e){setError(e instanceof Error?e.message:"Unable to download member profiles.");}
  finally{setExporting(false);}
 }
 async function downloadMemberProfile(member:MemberRow){
  setError("");setDownloadingMemberId(member.id);
  try{
   const response=await fetch(`${API_URL}/admin/members/${member.id}/export`,{headers:{Accept:"application/pdf",Authorization:`Bearer ${getToken()}`}});
   if(!response.ok){
    const body=await response.json().catch(()=>null);
    throw new Error(body?.message||"Unable to download member profile.");
   }
   const file=URL.createObjectURL(await response.blob());
   const link=document.createElement("a");
   link.href=file;
   link.download=`mandug-membership-profile-${member.membership_id}.pdf`;
   document.body.appendChild(link);
   link.click();
   link.remove();
   URL.revokeObjectURL(file);
  }catch(e){setError(e instanceof Error?e.message:"Unable to download member profile.");}
  finally{setDownloadingMemberId(null);}
 }
 const logout=()=>{localStorage.clear();router.push("/login");};
 return <main className="min-h-screen bg-[#f4f6fa]">
  <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-[#172a46] p-5 md:block">
   <div className="flex items-center gap-3 text-white"><div className="grid h-10 w-10 place-items-center rounded-xl bg-[#d4a84f] text-[#172a46]"><Church size={21}/></div><div><p className="font-bold">Mandug Alliance</p><p className="text-xs text-slate-300">Administrator</p></div></div>
   <nav className="mt-8 space-y-2 text-sm"><Link href="/admin" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><LayoutDashboard size={18}/>Dashboard</Link><Link href="/admin/members" className="flex items-center gap-3 rounded-lg bg-white/10 px-3 py-3 text-white"><Users size={18}/>Members</Link><Link href="/admin/ministries" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Landmark size={18}/>Ministries</Link><Link href="/admin/announcements" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Megaphone size={18}/>Announcements</Link><Link href="/admin/birthdays" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Cake size={18}/>Birthdays</Link><Link href="/admin/anniversaries" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Heart size={18}/>Anniversaries</Link><Link href="/admin/accounts" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><UserCog size={18}/>User Accounts</Link><Link href="/admin/settings" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Settings size={18}/>Settings</Link></nav>
   <button onClick={logout} className="absolute bottom-6 flex items-center gap-3 text-sm text-slate-300"><LogOut size={18}/>Logout</button>
  </aside>
  <div className="md:ml-64">
   <header className="border-b bg-white px-6 py-5"><h1 className="text-xl font-bold text-[#172a46]">Members</h1><p className="mt-1 text-sm text-slate-500">Browse and view all church membership records.</p></header>
   <div className="p-4 sm:p-6">
    <section className="rounded-xl border border-slate-200 bg-white">
     <div className="flex flex-col gap-3 border-b p-5 lg:flex-row lg:items-center lg:justify-between">
      <div><h2 className="font-bold text-[#172a46]">All Members</h2><p className="mt-1 text-sm text-slate-500">{result.total} member{result.total===1?"":"s"} found</p></div>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
       <label className="flex items-center rounded-lg border border-slate-300 px-3"><Search size={16} className="text-slate-400"/><input value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}} placeholder="Search name or ID" className="w-full px-2 py-2 text-sm sm:w-48"/></label>
       <select aria-label="Filter by sex" value={sex} onChange={e=>{setSex(e.target.value);setPage(1);}} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"><option value="">All sexes</option><option>Male</option><option>Female</option></select>
       <select aria-label="Filter by civil status" value={civilStatus} onChange={e=>{setCivilStatus(e.target.value);setPage(1);}} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"><option value="">All civil statuses</option><option>Single</option><option>Married</option><option>Widow</option><option>Separated</option></select>
       <button onClick={downloadAllProfiles} disabled={exporting} className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#172a46] px-4 py-2 text-sm font-bold text-white disabled:opacity-50"><Download size={16}/>{exporting?"Preparing…":"Download all profiles (PDF)"}</button>
      </div>
     </div>
     {error&&<p role="alert" className="border-b bg-red-50 px-5 py-3 text-sm text-red-700">{error}</p>}
     <div className="overflow-x-auto">
      <table className="w-full min-w-[850px] text-left text-sm">
       <thead className="bg-slate-50 text-slate-500"><tr><th className="px-5 py-3">Membership ID</th><th className="px-5 py-3">Full Name</th><th className="px-5 py-3">Sex</th><th className="px-5 py-3">Age</th><th className="px-5 py-3">Civil Status</th><th className="px-5 py-3">Contact Number</th><th className="px-5 py-3">Submission</th><th className="px-5 py-3">Account Status</th><th className="px-5 py-3">Action</th></tr></thead>
       <tbody>{result.data.map(member=><tr key={member.id} className="border-t"><td className="px-5 py-4 font-semibold text-[#172a46]">{member.membership_id}</td><td className="px-5 py-4">{member.full_name}</td><td className="px-5 py-4">{member.sex||"—"}</td><td className="px-5 py-4">{ageFromDate(member.birth_date)}</td><td className="px-5 py-4">{member.civil_status||"—"}</td><td className="px-5 py-4">{member.contact_number||"—"}</td><td className="px-5 py-4"><span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-bold capitalize">{member.submission_status}</span></td><td className="px-5 py-4"><span className={`rounded-full px-2 py-1 text-xs font-bold capitalize ${member.user?.status==="active"?"bg-emerald-50 text-emerald-700":member.user?.status==="inactive"?"bg-slate-100 text-slate-500":"bg-amber-50 text-amber-700"}`}>{member.user?.status||"No account"}</span></td><td className="px-5 py-4"><div className="flex items-center gap-2"><Link href={`/admin/members/${member.id}`} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 font-semibold text-[#172a46] hover:bg-slate-50"><Eye size={16}/>View</Link><button type="button" onClick={()=>downloadMemberProfile(member)} disabled={downloadingMemberId!==null} aria-label={`Download ${member.full_name}'s membership form as PDF`} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 font-semibold text-[#172a46] hover:bg-slate-50 disabled:opacity-50"><Download size={16}/>{downloadingMemberId===member.id?"Preparing…":"Download PDF"}</button></div></td></tr>)}</tbody>
      </table>
      {loading&&<p className="p-10 text-center text-slate-500">Loading members…</p>}
      {!loading&&!error&&result.data.length===0&&<p className="p-10 text-center text-slate-500">No members match these filters.</p>}
     </div>
     <div className="flex flex-col gap-3 border-t px-5 py-4 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-slate-500">Page {result.current_page} of {result.last_page}</p><div className="flex gap-2"><button disabled={page<=1||loading} onClick={()=>setPage(p=>p-1)} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-[#172a46] disabled:opacity-40"><ChevronLeft size={16}/>Previous</button><button disabled={page>=result.last_page||loading} onClick={()=>setPage(p=>p+1)} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-[#172a46] disabled:opacity-40">Next<ChevronRight size={16}/></button></div></div>
    </section>
   </div>
  </div>
 </main>;
}

function ageFromDate(value:string|null){
 if(!value)return "—";
 const birth=new Date(`${value.slice(0,10)}T00:00:00`);
 if(Number.isNaN(birth.getTime()))return "—";
 const now=new Date();
 let age=now.getFullYear()-birth.getFullYear();
 if(now.getMonth()<birth.getMonth()||(now.getMonth()===birth.getMonth()&&now.getDate()<birth.getDate()))age--;
 return age>=0?String(age):"—";
}
