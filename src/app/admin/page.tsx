"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Church, LayoutDashboard, Users, Landmark, UserCog, LogOut, Search, Mars, Venus, HeartHandshake, Eye, X, Megaphone, Cake, Heart, Settings } from "lucide-react";
import { api } from "../lib/api";

type MemberProfile = {
 id:number; membership_id:string; full_name:string; application_date:string|null; address:string|null;
 birth_date:string|null; sex:string|null; tribe:string|null; civil_status:string|null; marriage_date:string|null;
 spouse_name:string|null; spouse_birthdate:string|null; educational_attainment:string|null; contact_number:string|null;
 employment:string|null; baptism_date:string|null; baptism_place:string|null; officiating_minister:string|null;
 covenant_signed:boolean; membership_since:string|null; submission_status:string; created_at:string;
 user?:{name:string;email:string;role:string;status:string;contact_number:string};
 children:Array<{id:number;full_name:string;birth_date:string|null;baptized:boolean}>;
 ministries:Array<{id:number;name:string}>;
};

export default function AdminPage(){
 const router=useRouter();
 const [data,setData]=useState<any>(null);
 const [members,setMembers]=useState<any>({data:[]});
 const [search,setSearch]=useState("");
 const [selected,setSelected]=useState<MemberProfile|null>(null);
 const [detailLoading,setDetailLoading]=useState(false);
 const [detailError,setDetailError]=useState("");
 useEffect(()=>{Promise.all([api<any>("/admin/dashboard"),api<any>("/admin/members")]).then(([d,m])=>{setData(d);setMembers(m)}).catch(()=>router.push("/login"));},[router]);
 async function find(q:string){setSearch(q);try{setMembers(await api<any>(`/admin/members?search=${encodeURIComponent(q)}`))}catch(e){setDetailError(e instanceof Error?e.message:"Unable to search members.");}}
 async function viewMember(id:number){
  setSelected(null);setDetailError("");setDetailLoading(true);
  try{setSelected(await api<MemberProfile>(`/admin/members/${id}`));}
  catch(e){setDetailError(e instanceof Error?e.message:"Unable to load member profile.");}
  finally{setDetailLoading(false);}
 }
 const cards=data?.cards||{};
 const items=[["Total Members",cards.total,Users],["Male",cards.male,Mars],["Female",cards.female,Venus],["Married",cards.married,HeartHandshake],["Baptized",cards.baptized,Church],["Not Baptized",cards.not_baptized,Users],["New this month",cards.new_this_month,LayoutDashboard]];
 return <main className="min-h-screen bg-[#f4f6fa]"><aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-[#172a46] p-5 md:block"><div className="flex items-center gap-3 text-white"><div className="grid h-10 w-10 place-items-center rounded-xl bg-[#d4a84f] text-[#172a46]"><Church size={21}/></div><div><p className="font-bold">Mandug Alliance</p><p className="text-xs text-slate-300">Administrator</p></div></div><nav className="mt-8 space-y-2 text-sm"><Link href="/admin" className="flex w-full items-center gap-3 rounded-lg bg-white/10 px-3 py-3 text-white"><LayoutDashboard size={18}/>Dashboard</Link><Link href="/admin/members" className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Users size={18}/>Members</Link><Link href="/admin/ministries" className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Landmark size={18}/>Ministries</Link><Link href="/admin/announcements" className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Megaphone size={18}/>Announcements</Link><Link href="/admin/birthdays" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Cake size={18}/>Birthdays</Link><Link href="/admin/anniversaries" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Heart size={18}/>Anniversaries</Link><Link href="/admin/accounts" className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><UserCog size={18}/>User Accounts</Link><Link href="/admin/settings" className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Settings size={18}/>Settings</Link></nav><button onClick={()=>{localStorage.clear();router.push("/login")}} className="absolute bottom-6 flex items-center gap-3 text-sm text-slate-300"><LogOut size={18}/>Logout</button></aside>
 <div className="md:ml-64"><header className="border-b bg-white px-6 py-5"><h1 className="text-xl font-bold text-[#172a46]">Dashboard Overview</h1></header><div className="p-6"><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{items.map(([title,value,Icon]:any)=><div key={title} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><Icon className="text-[#c7983f]" size={22}/><p className="mt-4 text-3xl font-bold text-[#172a46]">{value??0}</p><p className="mt-1 text-sm text-slate-500">{title}</p></div>)}</div>
 <section className="mt-6 rounded-xl border border-slate-200 bg-white"><div className="flex flex-col gap-3 border-b p-5 sm:flex-row sm:items-center sm:justify-between"><h2 className="font-bold text-[#172a46]">Members</h2><div className="flex items-center rounded-lg border border-slate-300 px-3"><Search size={16} className="text-slate-400"/><input value={search} onChange={e=>find(e.target.value)} placeholder="Search name or ID" className="w-56 px-2 py-2 text-sm"/></div></div>{detailError&&!selected&&<p role="alert" className="border-b bg-red-50 px-5 py-3 text-sm text-red-700">{detailError}</p>}<div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-slate-500"><tr><th className="px-5 py-3">Membership ID</th><th className="px-5 py-3">Full Name</th><th className="px-5 py-3">Sex</th><th className="px-5 py-3">Civil Status</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Action</th></tr></thead><tbody>{(members.data||[]).map((m:any)=><tr key={m.id} className="border-t"><td className="px-5 py-4 font-semibold text-[#172a46]">{m.membership_id}</td><td className="px-5 py-4">{m.full_name}</td><td className="px-5 py-4">{m.sex||"—"}</td><td className="px-5 py-4">{m.civil_status||"—"}</td><td className="px-5 py-4"><span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-bold capitalize">{m.submission_status}</span></td><td className="px-5 py-4"><button onClick={()=>viewMember(m.id)} disabled={detailLoading} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 font-semibold text-[#172a46] hover:bg-slate-50 disabled:opacity-50"><Eye size={16}/>View profile</button></td></tr>)}</tbody></table>{(!members.data||members.data.length===0)&&<p className="p-10 text-center text-slate-500">No membership records found.</p>}</div></section></div></div>
 {detailLoading&&<div className="fixed inset-0 z-40 grid place-items-center bg-slate-950/40 p-4"><div className="rounded-xl bg-white px-6 py-4 text-sm font-semibold text-[#172a46]">Loading full member profile…</div></div>}
 {selected&&<div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/50 p-3 sm:p-6" onClick={()=>setSelected(null)}><section role="dialog" aria-modal="true" aria-labelledby="profile-title" className="mx-auto my-2 max-w-5xl rounded-2xl bg-[#f4f6fa] shadow-2xl sm:my-8" onClick={e=>e.stopPropagation()}><header className="sticky top-0 z-10 flex items-center justify-between rounded-t-2xl border-b bg-white px-5 py-4 sm:px-7"><div><p className="text-xs font-bold uppercase tracking-wider text-[#c7983f]">{selected.membership_id}</p><h2 id="profile-title" className="text-xl font-bold text-[#172a46] sm:text-2xl">{selected.full_name}</h2><p className="text-sm capitalize text-slate-500">{selected.submission_status} membership profile</p></div><button aria-label="Close profile" onClick={()=>setSelected(null)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={22}/></button></header><div className="space-y-4 p-4 sm:p-6">
 <DetailSection title="A. Personal Information" entries={[["Membership ID",selected.membership_id],["Date of application",formatDate(selected.application_date)],["Full name",selected.full_name],["Date of birth",formatDate(selected.birth_date)],["Age",ageFromDate(selected.birth_date)],["Sex",selected.sex],["Tribe",selected.tribe],["Civil status",selected.civil_status],["Complete address",selected.address]]}/>
 {selected.civil_status==="Married"&&<DetailSection title="Spouse Information" entries={[["Date of marriage",formatDate(selected.marriage_date)],["Name of spouse",selected.spouse_name],["Spouse birthdate",formatDate(selected.spouse_birthdate)]]}/>}
 <DetailSection title="B. Education and Employment" entries={[["Educational attainment",selected.educational_attainment],["Contact number",selected.contact_number],["Employment",selected.employment]]}/>
 <DetailSection title="C. Baptism Information" entries={[["Date of baptism",formatDate(selected.baptism_date)],["Place of baptism",selected.baptism_place],["Officiating minister",selected.officiating_minister]]}/>
 <DetailSection title="D. Membership Covenant" entries={[["Covenant signed",selected.covenant_signed?"Yes":"No"],["Member since",selected.membership_since]]}/>
 <div className="rounded-xl border border-slate-200 bg-white p-5"><h3 className="font-bold text-[#172a46]">E. Church Ministries</h3>{selected.ministries?.length?<div className="mt-3 flex flex-wrap gap-2">{selected.ministries.map(m=><span key={m.id} className="rounded-full bg-[#eaf0f7] px-3 py-1.5 text-sm text-[#172a46]">{m.name}</span>)}</div>:<p className="mt-3 text-sm text-slate-500">No ministries selected.</p>}</div>
 <div className="rounded-xl border border-slate-200 bg-white p-5"><h3 className="font-bold text-[#172a46]">G. Children&apos;s Information</h3>{selected.children?.length?<div className="mt-3 overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-slate-500"><tr><th className="py-2 pr-4">Child&apos;s full name</th><th className="py-2 pr-4">Date of birth</th><th className="py-2">Baptized</th></tr></thead><tbody>{selected.children.map(child=><tr key={child.id} className="border-t"><td className="py-3 pr-4">{child.full_name}</td><td className="py-3 pr-4">{formatDate(child.birth_date)}</td><td className="py-3">{child.baptized?"Yes":"No"}</td></tr>)}</tbody></table></div>:<p className="mt-3 text-sm text-slate-500">No children added.</p>}</div>
 <DetailSection title="Account Information" entries={[
  ["Account name",selected.user?.name],
  ["Email",selected.user?.email],
  ["Account contact",selected.user?.contact_number],
  ["Role",selected.user?.role],
  ["Account status",selected.user?.status],
  ["Profile created",formatDate(selected.created_at)],
 ]}/>
 </div><footer className="flex justify-end border-t bg-white px-5 py-4 sm:px-7"><button onClick={()=>setSelected(null)} className="rounded-lg bg-[#172a46] px-5 py-2.5 text-sm font-bold text-white">Close</button></footer></section></div>}
 </main>;
}

function DetailSection({title,entries}:{title:string;entries:Array<[string,string|null|undefined]>}){
 return <section className="rounded-xl border border-slate-200 bg-white p-5"><h3 className="border-b pb-3 font-bold text-[#172a46]">{title}</h3><dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">{entries.map(([label,value])=><div key={label}><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</dt><dd className="mt-1 break-words text-sm text-slate-800">{value||"—"}</dd></div>)}</dl></section>;
}

function formatDate(value:string|null|undefined){
 if(!value)return null;
 const date=new Date(`${value.slice(0,10)}T00:00:00`);
 return Number.isNaN(date.getTime())?value:date.toLocaleDateString("en-PH");
}

function ageFromDate(value:string|null|undefined){
 if(!value)return null;
 const birth=new Date(`${value.slice(0,10)}T00:00:00`);
 if(Number.isNaN(birth.getTime()))return null;
 const today=new Date();
 let age=today.getFullYear()-birth.getFullYear();
 if(today.getMonth()<birth.getMonth()||(today.getMonth()===birth.getMonth()&&today.getDate()<birth.getDate()))age--;
 return age>=0?String(age):null;
}
