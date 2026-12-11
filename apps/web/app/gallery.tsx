"use client";
import Link from "next/link";
import {useEffect,useMemo,useRef,useState} from "react";
import type {Media,Album} from "@events-gallery/media-core";
import {DEMO_SCOPE,syntheticProvider,filterMedia,groupByDay} from "@events-gallery/media-core";

type Tab="Photos"|"Albums"|"Favourites";
const tabs:Tab[]=["Photos","Albums","Favourites"];
const key="events-gallery:synthetic:demo-account:favourites:v1";
function dateLabel(day:string){return new Intl.DateTimeFormat("en-IN",{dateStyle:"long",timeZone:"UTC"}).format(new Date(day+"T00:00:00Z"));}
function Star({filled=false}:{filled?:boolean}){return <span aria-hidden="true">{filled?"★":"☆"}</span>;}
function Artwork({src,alt,loading="lazy"}:{src:string;alt:string;loading?:"lazy"|"eager"}){
 // Local synthetic artwork; static export requires no image optimizer.
 // eslint-disable-next-line @next/next/no-img-element
 return <img src={src} alt={alt} loading={loading} decoding="async"/>;
}
export function Gallery(){
 const [tab,setTab]=useState<Tab>("Photos");
 const [query,setQuery]=useState("");
 const [album,setAlbum]=useState<string|null>(null);
 const [albums,setAlbums]=useState<readonly Album[]>([]);
 const [media,setMedia]=useState<readonly Media[]>([]);
 const [favourites,setFavourites]=useState<Set<string>>(new Set());
 const [active,setActive]=useState<string|null>(null);
 const [status,setStatus]=useState<"loading"|"ready"|"error">("loading");
 const dialog=useRef<HTMLDialogElement>(null);
 const trigger=useRef<HTMLElement|null>(null);
 useEffect(()=>{
  let cancelled=false;
  async function load(){
   try{
    const a=await syntheticProvider.listAlbums(DEMO_SCOPE);
    const all:Media[]=[];let cursor:string|undefined;
    do{const page=await syntheticProvider.listMedia(DEMO_SCOPE,cursor);all.push(...page.items);cursor=page.nextCursor??undefined;}while(cursor!==undefined);
    let ids:string[]=[];
    try{const raw:unknown=JSON.parse(localStorage.getItem(key)??"[]");if(Array.isArray(raw))ids=raw.filter((id):id is string=>typeof id==="string"&&all.some(m=>m.id===id));}catch{/* Storage unavailable: session-only favourites */}
    if(!cancelled){setAlbums(a);setMedia(all);setFavourites(new Set(ids));setStatus("ready");}
   }catch{if(!cancelled)setStatus("error");}
  }
  void load();return()=>{cancelled=true;};
 },[]);
 const filtered=useMemo(()=>filterMedia(media,query,album,tab==="Favourites"?favourites:null),[media,query,album,tab,favourites]);
 const grouped=useMemo(()=>groupByDay(filtered),[filtered]);
 const current=active?filtered.find(m=>m.id===active):undefined;
 function toggle(id:string){const next=new Set(favourites);if(next.has(id))next.delete(id);else next.add(id);setFavourites(next);try{localStorage.setItem(key,JSON.stringify([...next]));}catch{/* Session-only fallback */}}
 function switchTab(t:Tab){setTab(t);setAlbum(null);setQuery("");}
 function show(id:string,element:HTMLElement){trigger.current=element;setActive(id);}
 function close(){setActive(null);if(dialog.current?.open)dialog.current.close();trigger.current?.focus();}
 function move(direction:number){const i=filtered.findIndex(m=>m.id===active);const next=filtered[i+direction];if(next)setActive(next.id);}
 useEffect(()=>{if(current&&!dialog.current?.open)dialog.current?.showModal();else if(!current&&dialog.current?.open){dialog.current.close();trigger.current?.focus();}},[current]);
 return <div className="app">
 <a className="skip" href="#main">Skip to gallery</a>
 <aside className="sidebar"><div className="brand"><span className="brand-icon" aria-hidden="true">◈</span><div><strong>Events Gallery</strong><small>BY PAUL FOUNDRY</small></div></div>
 <nav aria-label="Gallery navigation">{tabs.map(t=><button key={t} aria-current={tab===t?"page":undefined} onClick={()=>switchTab(t)}><span aria-hidden="true">{t==="Photos"?"▦":t==="Albums"?"▤":"☆"}</span>{t}</button>)}</nav>
 <div className="sidebar-note"><span className="dot"/> Synthetic workspace <small>Private-first · Local preview</small></div></aside>
 <div className="workspace">
 <header className="topbar"><div className="mobile-brand"><span aria-hidden="true">◈</span> Events Gallery</div><label className="search"><span aria-hidden="true">⌕</span><input type="search" value={query} onChange={e=>{setQuery(e.target.value);if(tab==="Albums")setTab("Photos");}} placeholder="Search your gallery" aria-label="Search photos"/></label><Link className="outline" href="/">Wedding gallery ↗</Link><span className="account" title="Synthetic demo, no Google connection">Demo</span></header>
 <main id="main" className="content" tabIndex={-1}>
 <div className="notice"><span className="dot"/> Development preview · All artwork is synthetic. Google is not connected.</div>
 <div className="heading"><div><p className="eyebrow">YOUR COLLECTION</p><h1>{album?albums.find(a=>a.id===album)?.title??"Album":tab}</h1><p className="subtitle">{tab==="Albums"?"Gather the moments that belong together.":tab==="Favourites"?"The moments you keep close.":"Every little moment, in one place."}</p></div>{album&&<button className="outline" onClick={()=>switchTab("Albums")}>All albums</button>}</div>
 {status==="loading"?<p role="status">Loading gallery…</p>:status==="error"?<p role="alert">Gallery unavailable. Refresh to retry.</p>:tab==="Albums"?<div className="albums">{albums.map(a=><button key={a.id} className="album" onClick={()=>{setAlbum(a.id);setTab("Photos");setQuery("");}}><div className="cover"><Artwork src={a.cover} alt=""/></div><strong>{a.title}</strong><small>{media.filter(m=>m.albumId===a.id).length} photos · {a.description}</small></button>)}</div>:<>
 <div className="toolbar"><span role="status" aria-live="polite">{filtered.length} {filtered.length===1?"photo":"photos"}</span>{query&&<button className="outline" onClick={()=>setQuery("")}>Clear search</button>}</div>
 {filtered.length===0?<div className="empty"><span aria-hidden="true">◇</span><h2>{tab==="Favourites"&&!query?"No favourites yet":"No matching photos"}</h2><p>{tab==="Favourites"&&!query?"Save a photo to see it here.":"Try another word or date."}</p><button className="outline" onClick={()=>switchTab("Photos")}>Browse photos</button></div>:grouped.map(g=><section key={g.day} className="day"><h2>{dateLabel(g.day)}</h2><div className="photo-grid">{g.items.map(m=><article className="tile" key={m.id}><button className="photo" onClick={e=>show(m.id,e.currentTarget)} aria-label={"Open "+m.title}><Artwork src={m.preview} alt={m.title}/><span className="tile-caption">{m.title}</span></button><button className="star" aria-label={(favourites.has(m.id)?"Remove favourite: ":"Add favourite: ")+m.title} aria-pressed={favourites.has(m.id)} onClick={()=>toggle(m.id)}><Star filled={favourites.has(m.id)}/></button></article>)}</div></section>)}</>}
 </main><footer>Events Gallery · A PAUL Foundry Technologies product</footer>
 </div>
 <dialog ref={dialog} aria-label={current?.title??"Photo viewer"} onCancel={e=>{e.preventDefault();close();}} onKeyDown={e=>{if(e.key==="ArrowLeft"){e.preventDefault();move(-1);}if(e.key==="ArrowRight"){e.preventDefault();move(1);}}}>
 {current&&<div className="viewer"><header><div><strong>{current.title}</strong><small>{dateLabel(current.capturedAt.slice(0,10))}</small></div><button aria-label="Close viewer" className="outline" autoFocus onClick={close}>Close ✕</button></header><div className="viewer-art"><Artwork src={current.preview} alt={current.title} loading="eager"/></div><div className="viewer-controls"><button className="outline" disabled={filtered[0]?.id===current.id} onClick={()=>move(-1)}>← Previous</button><button className="outline" aria-pressed={favourites.has(current.id)} onClick={()=>toggle(current.id)}><Star filled={favourites.has(current.id)}/> Favourite</button><a className="outline" href={current.preview} download={current.id+".svg"}>Download</a><button className="outline" disabled={filtered.at(-1)?.id===current.id} onClick={()=>move(1)}>Next →</button></div></div>}
 </dialog></div>;
}
