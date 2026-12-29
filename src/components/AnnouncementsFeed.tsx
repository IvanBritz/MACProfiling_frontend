"use client";
import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Church, Heart, LogOut, Megaphone, Send, Pencil, Trash2, Check, X, LayoutDashboard, Users, Landmark, UserCog, Cake, Settings, ImagePlus } from "lucide-react";
import { api } from "../app/lib/api";

type Person={id:number;name:string;leadership_role:string|null};
type Comment={id:number;parent_id:number|null;body:string;created_at:string;author:Person};
type Announcement={
 id:number;body:string;image_url?:string|null;created_at:string;author:Person;comments:Comment[];
 comments_count:number;reactions_count:number;reacted_by_me:boolean;can_edit:boolean;
};
type Feed={data:Announcement[];current_page:number;last_page:number;total:number;can_post:boolean};

export default function AnnouncementsFeed({returnHref,returnLabel,adminLayout=false}:{returnHref:string;returnLabel:string;adminLayout?:boolean}){
 const router=useRouter();
 const [feed,setFeed]=useState<Feed>({data:[],current_page:1,last_page:1,total:0,can_post:false});
 const [page,setPage]=useState(1);
 const [body,setBody]=useState("");
 const [imageFile,setImageFile]=useState<File|null>(null);
 const [imagePreview,setImagePreview]=useState("");
 const [editingAnnouncementId,setEditingAnnouncementId]=useState<number|null>(null);
 const [editDraft,setEditDraft]=useState("");
 const [commentDrafts,setCommentDrafts]=useState<Record<string,string>>({});
 const [replyingTo,setReplyingTo]=useState<number|null>(null);
 const [loading,setLoading]=useState(true);
 const [posting,setPosting]=useState(false);
 const [busyAction,setBusyAction]=useState<string|null>(null);
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");

 useEffect(()=>{
  let cancelled=false;
  api<Feed>(`/announcements?page=${page}`)
   .then(data=>{if(!cancelled)setFeed(data);})
   .catch(e=>{if(!cancelled)setError(e instanceof Error?e.message:"Unable to load announcements.");})
   .finally(()=>{if(!cancelled)setLoading(false);});
  return ()=>{cancelled=true;};
 },[page]);

 async function refreshFeed(){
  try{
   const updated=await api<Feed>(`/announcements?page=${page}`);
   setFeed(updated);
  }catch(e){setError(e instanceof Error?e.message:"Unable to refresh announcements.");}
 }

 async function postAnnouncement(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  const text=body.trim();
  if(!text&&!imageFile)return;
  setError("");setNotice("");setPosting(true);
  try{
   const formData=new FormData();
   if(text)formData.set("body",text);
   if(imageFile)formData.set("image",imageFile);
   await api<Announcement>("/announcements",{method:"POST",body:formData});
   setBody("");setImageFile(null);setImagePreview("");setNotice("Announcement posted.");
   if(page!==1)setPage(1);
   else await refreshFeed();
  }catch(e){setError(e instanceof Error?e.message:"Unable to post announcement.");}
  finally{setPosting(false);}
 }

 function selectImage(event:React.ChangeEvent<HTMLInputElement>) {
  const file=event.target.files?.[0]||null;
  if(file&&file.size>30*1024*1024) {
   setError("The selected image must be 30 MB or smaller.");
   event.target.value="";
   return;
  }
  setError("");
  if(imagePreview)URL.revokeObjectURL(imagePreview);
  setImageFile(file);
  setImagePreview(file?URL.createObjectURL(file):"");
 }

 function clearImage() {
  if(imagePreview)URL.revokeObjectURL(imagePreview);
  setImageFile(null);
  setImagePreview("");
 }

 function beginEdit(announcement:Announcement){
  setEditingAnnouncementId(announcement.id);
  setEditDraft(announcement.body);
 }

 async function saveEdit(event:FormEvent<HTMLFormElement>,announcementId:number){
  event.preventDefault();
  const text=editDraft.trim();
  if(!text)return;
  setError("");setNotice("");setBusyAction(`edit-${announcementId}`);
  try{
   await api<Announcement>(`/announcements/${announcementId}`,{method:"PATCH",body:JSON.stringify({body:text})});
   setEditingAnnouncementId(null);setNotice("Announcement updated.");
   await refreshFeed();
  }catch(e){setError(e instanceof Error?e.message:"Unable to edit announcement.");}
  finally{setBusyAction(null);}
 }

 async function deleteAnnouncement(announcement:Announcement){
  if(!window.confirm("Delete this announcement and all its comments and reactions?"))return;
  setError("");setNotice("");setBusyAction(`delete-${announcement.id}`);
  try{
   await api<{message:string}>(`/announcements/${announcement.id}`,{method:"DELETE"});
   setNotice("Announcement deleted.");
   if(feed.data.length===1&&page>1){setLoading(true);setPage(current=>current-1);}
   else await refreshFeed();
  }catch(e){setError(e instanceof Error?e.message:"Unable to delete announcement.");}
  finally{setBusyAction(null);}
 }

 async function addComment(event:FormEvent<HTMLFormElement>,announcementId:number,parentId:number|null=null){
  event.preventDefault();
  const draftKey=parentId===null?`root-${announcementId}`:`reply-${parentId}`;
  const text=(commentDrafts[draftKey]||"").trim();
  if(!text)return;
  setError("");setNotice("");setBusyAction(`comment-${announcementId}`);
  try{
   await api<Comment>(`/announcements/${announcementId}/comments`,{method:"POST",body:JSON.stringify({body:text,parent_id:parentId})});
   setCommentDrafts(current=>({...current,[draftKey]:""}));
   setReplyingTo(null);
   await refreshFeed();
  }catch(e){setError(e instanceof Error?e.message:"Unable to add comment.");}
  finally{setBusyAction(null);}
 }

 function renderComment(announcementId:number,comment:Comment,comments:Comment[],depth=0){
  const draftKey=`reply-${comment.id}`;
  const replies=comments.filter(reply=>reply.parent_id===comment.id);
  return <div key={comment.id} style={{marginLeft:`${Math.min(depth,4)*12}px`}} className="announcement-comment rounded-lg bg-slate-50 px-3 py-2.5">
   <div className="flex flex-wrap items-baseline justify-between gap-2"><p className="text-sm font-semibold text-[#172a46]">{comment.author.name}{comment.author.leadership_role&&<span className="ml-2 text-xs font-medium text-[#b8872c]">{comment.author.leadership_role}</span>}</p><time dateTime={comment.created_at} className="text-xs text-slate-400">{formatDate(comment.created_at)}</time></div>
   <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-700">{comment.body}</p>
   <button type="button" disabled={busyAction!==null} onClick={()=>setReplyingTo(replyingTo===comment.id?null:comment.id)} className="mt-2 text-xs font-semibold text-[#172a46] hover:underline disabled:opacity-50">{replyingTo===comment.id?"Cancel reply":"Reply"}</button>
   {replyingTo===comment.id&&<form onSubmit={event=>addComment(event,announcementId,comment.id)} className="mt-2 flex gap-2"><label className="sr-only" htmlFor={`reply-${announcementId}-${comment.id}`}>Reply to {comment.author.name}</label><input id={`reply-${announcementId}-${comment.id}`} value={commentDrafts[draftKey]||""} onChange={e=>setCommentDrafts(current=>({...current,[draftKey]:e.target.value}))} maxLength={5000} placeholder={`Reply to ${comment.author.name}…`} className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"/><button type="submit" disabled={busyAction!==null||!(commentDrafts[draftKey]||"").trim()} className="rounded-lg bg-[#172a46] px-3 py-2 text-xs font-bold text-white disabled:opacity-50">{busyAction===`comment-${announcementId}`?"Sending…":"Reply"}</button></form>}
   {replies.length>0&&<div className="mt-3 space-y-2 border-l-2 border-slate-200 pl-2">{replies.map(reply=>renderComment(announcementId,reply,comments,depth+1))}</div>}
  </div>;
 }

 async function toggleReaction(announcementId:number){
  setError("");setNotice("");setBusyAction(`reaction-${announcementId}`);
  try{
   await api<{reacted:boolean;reactions_count:number}>(`/announcements/${announcementId}/reaction`,{method:"POST"});
   await refreshFeed();
  }catch(e){setError(e instanceof Error?e.message:"Unable to update reaction.");}
  finally{setBusyAction(null);}
 }

 const logout=()=>{localStorage.clear();router.push("/login");};
 return <main className="min-h-screen bg-[#f4f6fa]">
 {adminLayout===false&&<aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-[#172a46] p-5 md:block">
  <div className="flex items-center gap-3 text-white"><div className="grid h-10 w-10 place-items-center rounded-xl bg-[#d4a84f] text-[#172a46]"><Church size={21}/></div><div><p className="font-bold">Mandug Alliance</p><p className="text-xs text-slate-300">Member</p></div></div>
  <nav className="mt-8 space-y-2 text-sm"><Link href="/member" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Users size={18}/>Membership Profile</Link><Link href="/member/announcements" aria-current="page" className="flex items-center gap-3 rounded-lg bg-white/10 px-3 py-3 text-white"><Megaphone size={18}/>Announcements</Link><Link href="/member/settings" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Settings size={18}/>Settings</Link></nav>
  <button onClick={logout} className="absolute bottom-6 flex items-center gap-3 text-sm text-slate-300"><LogOut size={18}/>Logout</button>
 </aside>}
  {adminLayout&&<aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-[#172a46] p-5 md:block">
   <div className="flex items-center gap-3 text-white"><div className="grid h-10 w-10 place-items-center rounded-xl bg-[#d4a84f] text-[#172a46]"><Church size={21}/></div><div><p className="font-bold">Mandug Alliance</p><p className="text-xs text-slate-300">Administrator</p></div></div>
   <nav className="mt-8 space-y-2 text-sm"><Link href="/admin" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><LayoutDashboard size={18}/>Dashboard</Link><Link href="/admin/members" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Users size={18}/>Members</Link><Link href="/admin/ministries" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Landmark size={18}/>Ministries</Link><Link href="/admin/announcements" aria-current="page" className="flex items-center gap-3 rounded-lg bg-white/10 px-3 py-3 text-white"><Megaphone size={18}/>Announcements</Link><Link href="/admin/birthdays" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Cake size={18}/>Birthdays</Link><Link href="/admin/anniversaries" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Heart size={18}/>Anniversaries</Link><Link href="/admin/accounts" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><UserCog size={18}/>User Accounts</Link><Link href="/admin/settings" className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 hover:bg-white/10 hover:text-white"><Settings size={18}/>Settings</Link></nav>
   <button onClick={logout} className="absolute bottom-6 flex items-center gap-3 text-sm text-slate-300"><LogOut size={18}/>Logout</button>
  </aside>}
  <div className={adminLayout?"md:ml-64":"md:ml-64"}>
  <header className={`${adminLayout?"":"sticky top-0 z-40"} border-b bg-white`}><div className={`mx-auto flex ${adminLayout?"max-w-6xl":"max-w-4xl"} items-center justify-between px-5 py-4`}>
   <Link href={returnHref} className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-[#172a46] text-[#e7bd73]"><Church size={21}/></div><div><p className="font-bold text-[#172a46]">Mandug Alliance</p><p className="text-xs text-slate-500">Announcements</p></div></Link>
   {!adminLayout&&<div className="flex items-center gap-2 md:hidden"><Link href="/member/announcements" aria-current="page" className="inline-flex items-center gap-2 rounded-lg bg-[#eaf0f7] px-2 py-2 text-sm font-bold text-[#172a46]"><Megaphone size={16}/>Announcements</Link><Link href="/member/settings" className="inline-flex items-center gap-2 text-sm font-bold text-[#172a46]"><Settings size={16}/>Settings</Link></div>}
   <button onClick={logout} className={`hidden items-center gap-2 text-sm font-bold text-slate-600 ${adminLayout?"md:hidden":"sm:flex"}`}><LogOut size={16}/>Sign out</button>
  </div></header>
  <div className={`mx-auto ${adminLayout?"max-w-6xl":"max-w-4xl"} space-y-5 px-4 py-6 sm:px-6`}>
   {!adminLayout&&<Link href={returnHref} className="inline-flex items-center gap-2 text-sm font-semibold text-[#172a46]"><ArrowLeft size={16}/>{returnLabel}</Link>}
   <div><h1 className="flex items-center gap-2 text-2xl font-bold text-[#172a46]"><Megaphone size={23}/>Announcements</h1><p className="mt-1 text-sm text-slate-500">Church updates from ministry leaders.</p></div>
   {error&&<p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
   {notice&&<p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
   {feed.can_post&&<form onSubmit={postAnnouncement} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
    <label htmlFor="announcement-body" className="font-bold text-[#172a46]">Share an announcement</label>
    <textarea id="announcement-body" maxLength={10000} value={body} onChange={e=>setBody(e.target.value)} rows={4} placeholder="Write an update for members…" className="mt-3 w-full resize-y rounded-lg border border-slate-300 p-3 text-sm focus:border-[#172a46] focus:outline-none"/>
     {imagePreview&&<div className="relative mt-3 overflow-hidden rounded-lg border border-slate-200"><img src={imagePreview} alt="Announcement preview" className="max-h-80 w-full object-contain bg-slate-50"/><button type="button" onClick={clearImage} aria-label="Remove image" className="absolute right-2 top-2 rounded-full bg-slate-950/70 p-1.5 text-white"><X size={16}/></button></div>}
     <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><span className="text-xs text-slate-400">{body.length}/10000</span><div className="flex items-center gap-2"><label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-bold text-[#172a46]"><ImagePlus size={16}/><span>Add image (max 30 MB)</span><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={selectImage} className="hidden"/></label><button type="submit" disabled={posting||(!body.trim()&&!imageFile)} className="inline-flex items-center gap-2 rounded-lg bg-[#172a46] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"><Send size={16}/>{posting?"Posting…":"Post announcement"}</button></div></div>
   </form>}
   {loading?<p className="rounded-xl bg-white p-8 text-center text-sm text-slate-500">Loading announcements…</p>:feed.data.length===0?<section className="rounded-xl border border-slate-200 bg-white p-8 text-center"><p className="font-semibold text-[#172a46]">No announcements yet</p><p className="mt-1 text-sm text-slate-500">New updates from church leaders will appear here.</p></section>:<div className="space-y-4">{feed.data.map(announcement=><article key={announcement.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
    <header className="flex flex-wrap items-start justify-between gap-2"><div><p className="font-bold text-[#172a46]">{announcement.author.name}</p>{announcement.author.leadership_role&&<p className="mt-0.5 text-xs font-semibold text-[#b8872c]">{announcement.author.leadership_role}</p>}</div><div className="flex items-center gap-3"><time dateTime={announcement.created_at} className="text-xs text-slate-500">{formatDate(announcement.created_at)}</time>{announcement.can_edit&&<div className="flex gap-1"><button type="button" aria-label="Edit announcement" onClick={()=>beginEdit(announcement)} disabled={busyAction!==null} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-[#172a46] disabled:opacity-50"><Pencil size={16}/></button><button type="button" aria-label="Delete announcement" onClick={()=>deleteAnnouncement(announcement)} disabled={busyAction!==null} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"><Trash2 size={16}/></button></div>}</div></header>
    {editingAnnouncementId===announcement.id?<form onSubmit={event=>saveEdit(event,announcement.id)} className="mt-4"><label className="sr-only" htmlFor={`edit-announcement-${announcement.id}`}>Edit announcement</label><textarea id={`edit-announcement-${announcement.id}`} required maxLength={10000} value={editDraft} onChange={e=>setEditDraft(e.target.value)} rows={4} className="w-full resize-y rounded-lg border border-slate-300 p-3 text-sm focus:border-[#172a46] focus:outline-none"/><div className="mt-2 flex justify-end gap-2"><button type="button" onClick={()=>setEditingAnnouncementId(null)} disabled={busyAction!==null} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-600 disabled:opacity-50"><X size={15}/>Cancel</button><button type="submit" disabled={busyAction!==null||!editDraft.trim()} className="inline-flex items-center gap-1 rounded-lg bg-[#172a46] px-3 py-2 text-sm font-bold text-white disabled:opacity-50">{busyAction===`edit-${announcement.id}`?"Saving…":<><Check size={15}/>Save changes</>}</button></div></form>:<>{announcement.body&&<p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6 text-slate-800">{announcement.body}</p>}{announcement.image_url&&<img src={announcement.image_url} alt="Announcement image" className="mt-4 max-h-[500px] w-full rounded-lg border border-slate-200 object-contain bg-slate-50"/>}</>}
    <div className="mt-4 flex items-center gap-4 border-y border-slate-100 py-3">
     <button type="button" aria-pressed={announcement.reacted_by_me} disabled={busyAction!==null} onClick={()=>toggleReaction(announcement.id)} className={`inline-flex items-center gap-2 text-sm font-semibold disabled:opacity-50 ${announcement.reacted_by_me?"text-rose-600":"text-slate-600 hover:text-rose-600"}`}><Heart size={17} fill={announcement.reacted_by_me?"currentColor":"none"}/>{announcement.reacted_by_me?"Liked":"Like"} · {announcement.reactions_count}</button>
     <span className="text-sm text-slate-500">{announcement.comments_count} comment{announcement.comments_count===1?"":"s"}</span>
    </div>
    <div className="mt-3 space-y-3">{announcement.comments.filter(comment=>comment.parent_id===null).map(comment=>renderComment(announcement.id,comment,announcement.comments))}</div>
    <form onSubmit={event=>addComment(event,announcement.id)} className="mt-4 flex gap-2"><label className="sr-only" htmlFor={`comment-${announcement.id}`}>Write a comment</label><input id={`comment-${announcement.id}`} value={commentDrafts[`root-${announcement.id}`]||""} onChange={e=>setCommentDrafts(current=>({...current,[`root-${announcement.id}`]:e.target.value}))} maxLength={5000} placeholder="Write a comment…" className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"/><button type="submit" disabled={busyAction!==null||!(commentDrafts[`root-${announcement.id}`]||"").trim()} className="rounded-lg bg-[#172a46] px-4 py-2 text-sm font-bold text-white disabled:opacity-50">{busyAction===`comment-${announcement.id}`?"Sending…":"Comment"}</button></form>
   </article>)}</div>}
   {!loading&&feed.last_page>1&&<div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-3"><p className="text-sm text-slate-500">Page {feed.current_page} of {feed.last_page}</p><div className="flex gap-2"><button disabled={page<=1} onClick={()=>{setLoading(true);setPage(p=>p-1);}} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-[#172a46] disabled:opacity-40">Previous</button><button disabled={page>=feed.last_page} onClick={()=>{setLoading(true);setPage(p=>p+1);}} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-[#172a46] disabled:opacity-40">Next</button></div></div>}
  </div>
  </div>
 </main>;
}

function formatDate(value:string){
 const date=new Date(value);
 return Number.isNaN(date.getTime())?value:date.toLocaleString("en-PH",{dateStyle:"medium",timeStyle:"short"});
}
