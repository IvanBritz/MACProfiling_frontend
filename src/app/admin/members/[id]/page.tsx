"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Church, LogOut, Settings } from "lucide-react";
import { api } from "../../../lib/api";

type MemberProfile={
 id:number;membership_id:string;full_name:string;application_date:string|null;address:string|null;birth_date:string|null;
 sex:string|null;tribe:string|null;civil_status:string|null;marriage_date:string|null;spouse_name:string|null;
 spouse_birthdate:string|null;educational_attainment:string|null;contact_number:string|null;employment:string|null;
 baptism_date:string|null;baptism_place:string|null;officiating_minister:string|null;covenant_signed:boolean;
 membership_since:string|null;submission_status:string;created_at:string;
 user?:{name:string;email:string;role:string;status:string;contact_number:string};
 children:Array<{id:number;full_name:string;birth_date:string|null;baptized:boolean}>;
 ministries:Array<{id:number;name:string}>;
};

export default function MemberDetailPage(){
 return <Suspense fallback={<main className="min-h-screen bg-[#f4f6fa] p-8 text-slate-500">Loading member profile…</main>}><MemberDetailContent/></Suspense>;
}

function MemberDetailContent(){
 const params=useParams<{id:string}>();
 const router=useRouter();
 const [member,setMember]=useState<MemberProfile|null>(null);
 const [error,setError]=useState("");
 useEffect(()=>{api<MemberProfile>(`/admin/members/${params.id}`).then(setMember).catch(e=>{setError(e instanceof Error?e.message:"Unable to load member profile.");});},[params.id]);
 const logout=()=>{localStorage.clear();router.push("/login");};
 return <main className="min-h-screen bg-[#f4f6fa]"><header className="border-b bg-white"><div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4"><Link href="/admin/members" className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-[#172a46] text-[#e7bd73]"><Church size={21}/></div><div><p className="font-bold text-[#172a46]">Mandug Alliance</p><p className="text-xs text-slate-500">Administrator</p></div></Link><div className="flex items-center gap-4"><Link href="/admin/settings" className="flex items-center gap-2 text-sm font-semibold text-[#172a46]"><Settings size={16}/>Settings</Link><button onClick={logout} className="flex items-center gap-2 text-sm font-semibold text-slate-600"><LogOut size={16}/>Sign out</button></div></div></header>
 <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6"><Link href="/admin/members" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#172a46]"><ArrowLeft size={16}/>Back to all members</Link>{error?<p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>:!member?<p className="rounded-xl bg-white p-8 text-slate-500">Loading full member profile…</p>:<><div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm font-bold text-[#c7983f]">{member.membership_id}</p><h1 className="mt-1 text-3xl font-bold text-[#172a46]">{member.full_name}</h1></div><span className="rounded-full bg-slate-200 px-3 py-1 text-sm font-bold capitalize text-slate-700">{member.submission_status}</span></div><div className="space-y-4">
 <Section title="A. Personal Information" entries={[["Membership ID",member.membership_id],["Date of application",formatDate(member.application_date)],["Full name",member.full_name],["Date of birth",formatDate(member.birth_date)],["Age",ageFromDate(member.birth_date)],["Sex",member.sex],["Tribe",member.tribe],["Civil status",member.civil_status],["Complete address",member.address]]}/>
 {member.civil_status==="Married"&&<Section title="Spouse Information" entries={[["Date of marriage",formatDate(member.marriage_date)],["Name of spouse",member.spouse_name],["Spouse birthdate",formatDate(member.spouse_birthdate)]]}/>}
 <Section title="B. Education and Employment" entries={[["Educational attainment",member.educational_attainment],["Contact number",member.contact_number],["Employment",member.employment]]}/>
 <Section title="C. Baptism Information" entries={[["Date of baptism",formatDate(member.baptism_date)],["Place of baptism",member.baptism_place],["Officiating minister",member.officiating_minister]]}/>
 <Section title="D. Membership Covenant" entries={[["Covenant signed",member.covenant_signed?"Yes":"No"],["Member since",member.membership_since]]}/>
 <section className="rounded-xl border border-slate-200 bg-white p-5"><h2 className="font-bold text-[#172a46]">E. Church Ministries</h2>{member.ministries?.length?<div className="mt-3 flex flex-wrap gap-2">{member.ministries.map(m=><span key={m.id} className="rounded-full bg-[#eaf0f7] px-3 py-1.5 text-sm text-[#172a46]">{m.name}</span>)}</div>:<p className="mt-3 text-sm text-slate-500">No ministries selected.</p>}</section>
 <section className="rounded-xl border border-slate-200 bg-white p-5"><h2 className="font-bold text-[#172a46]">G. Children&apos;s Information</h2>{member.children?.length?<div className="mt-3 overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-slate-500"><tr><th className="py-2 pr-4">Child&apos;s full name</th><th className="py-2 pr-4">Date of birth</th><th className="py-2">Baptized</th></tr></thead><tbody>{member.children.map(c=><tr key={c.id} className="border-t"><td className="py-3 pr-4">{c.full_name}</td><td className="py-3 pr-4">{formatDate(c.birth_date)}</td><td className="py-3">{c.baptized?"Yes":"No"}</td></tr>)}</tbody></table></div>:<p className="mt-3 text-sm text-slate-500">No children added.</p>}</section>
 <Section title="Account Information" entries={[
  ["Account name",member.user?.name],
  ["Email",member.user?.email],
  ["Account contact",member.user?.contact_number],
  ["Role",member.user?.role],
  ["Account status",member.user?.status],
  ["Profile created",formatDate(member.created_at)],
 ]}/>
 </div></>}</div></main>;
}

function Section({title,entries}:{title:string;entries:Array<[string,string|null|undefined]>}){
 return <section className="rounded-xl border border-slate-200 bg-white p-5"><h2 className="border-b pb-3 font-bold text-[#172a46]">{title}</h2><dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">{entries.map(([label,value])=><div key={label}><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</dt><dd className="mt-1 break-words text-sm text-slate-800">{value||"—"}</dd></div>)}</dl></section>;
}

function formatDate(value:string|null){
 if(!value)return null;
 const date=new Date(`${value.slice(0,10)}T00:00:00`);
 return Number.isNaN(date.getTime())?value:date.toLocaleDateString("en-PH");
}

function ageFromDate(value:string|null){
 if(!value)return null;
 const birth=new Date(`${value.slice(0,10)}T00:00:00`);
 if(Number.isNaN(birth.getTime()))return null;
 const now=new Date();let age=now.getFullYear()-birth.getFullYear();
 if(now.getMonth()<birth.getMonth()||(now.getMonth()===birth.getMonth()&&now.getDate()<birth.getDate()))age--;
 return age>=0?String(age):null;
}
