"use client";
import {useEffect,useMemo,useRef,useState} from "react";
import Link from "next/link";
type LocalItem={id:string;file:File;url:string};
const LIMIT=200;
export function LocalGallery(){
 const [items,setItems]=useState<LocalItem[]>([]),[query,setQuery]=useState(""),[selected,setSelected]=useState<LocalItem|null>(null),[message,setMessage]=useState("");
 const urls=useRef<string[]>([]);
 function release(){for(const url of urls.current)URL.revokeObjectURL(url);urls.current=[];}
 useEffect(()=>()=>{for(const url of urls.current)URL.revokeObjectURL(url);},[]);
 function choose(files:FileList|null){
  release();setSelected(null);setQuery("");
  const valid=Array.from(files??[]).filter(f=>/^(image\/(jpeg|png|webp|gif|avif|heic|heif|tiff|bmp)|video\/[a-z0-9.+-]+)$/i.test(f.type));
  const next=valid.slice(0,LIMIT).map((file,i)=>({id:String(i),file,url:URL.createObjectURL(file)}));urls.current=next.map(x=>x.url);setItems(next);setMessage(valid.length>LIMIT?"Showing the first 200 supported files. Choose a smaller batch to view the rest.":"");
 }
 const filtered=useMemo(()=>items.filter(x=>[x.file.name,new Date(x.file.lastModified).toISOString().slice(0,10),x.file.type].join(" ").toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>b.file.lastModified-a.file.lastModified),[items,query]);
 async function share(item:LocalItem){try{if(navigator.canShare?.({files:[item.file]})&&navigator.share){await navigator.share({files:[item.file]});}else setMessage("File sharing is unavailable. Save the file and share from your phone.");}catch(e){if(!(e instanceof DOMException&&e.name==="AbortError"))setMessage("Could not share file.");}}
 return <main className="content" style={{maxWidth:1100,margin:"auto"}}><Link href="/drive/" className="outline">← Wedding gallery</Link><div className="heading" style={{marginTop:24}}><div><p className="eyebrow">ON-DEVICE WORKSPACE</p><h1>Browse your photos</h1><p className="subtitle">Select photographs or videos you already have permission to use. Nothing is uploaded or analyzed by an AI service.</p></div></div>
 <section className="drive-panel"><label htmlFor="files">Choose photos and videos</label><input id="files" type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif,image/tiff,image/bmp,video/*" onChange={e=>{choose(e.target.files);e.target.value="";}}/><label htmlFor="local-search">Search name, modification date or type</label><input id="local-search" type="search" value={query} onChange={e=>setQuery(e.target.value)}/><div className="drive-actions"><p role="status">{filtered.length} files · {message}</p><button className="outline" onClick={()=>{release();setSelected(null);setItems([]);setQuery("");setMessage("");}}>Clear device selection</button></div>
 <div className="photo-grid">{filtered.map(x=><button className="photo" key={x.id} aria-label={"Open "+x.file.name} onClick={()=>setSelected(x)}>{x.file.type.startsWith("image/")?<img src={x.url} alt="" loading="lazy"/>:<span aria-hidden="true">Video ▷</span>}<span className="tile-caption">{x.file.name}</span></button>)}</div>
 {selected&&<section className="drive-detail" aria-label="Selected device media"><div className="drive-actions"><strong>{selected.file.name}</strong><button className="outline" onClick={()=>setSelected(null)}>Close</button></div>{selected.file.type.startsWith("video/")?<video controls playsInline src={selected.url}/>:<img src={selected.url} alt={selected.file.name}/>}<div className="drive-actions"><a href={selected.url} download={selected.file.name} className="outline">Save original</a><button className="outline" onClick={()=>void share(selected)}>Share file</button></div></section>}</section><footer>Events Gallery · Device files are cleared when you leave or clear selection.</footer></main>;
}
