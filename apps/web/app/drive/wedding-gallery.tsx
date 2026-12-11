"use client";
import {useEffect,useRef,useState} from "react";
import Script from "next/script";
import Link from "next/link";
import QRCode from "qrcode";
import {DriveSession,DriveError,READ_SCOPE,parseRoot,driveLink,isFolder,matches} from "@events-gallery/google-drive";
import type {DriveItem,Root,Entry} from "@events-gallery/google-drive";
type OAuthResponse={access_token?:string;expires_in?:number|string;scope?:string;error?:string};
type GoogleWindow=Window & {google?:{accounts:{oauth2:{initTokenClient(config:{client_id:string;scope:string;include_granted_scopes:boolean;callback:(r:OAuthResponse)=>void;error_callback:()=>void}):{requestAccessToken(options:{prompt:string}):void};revoke(token:string,callback:()=>void):void}}}};
const CLIENT=process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID??"";
const ENABLED=process.env.NEXT_PUBLIC_DRIVE_READONLY_APPROVED==="true";
const ROOT=process.env.NEXT_PUBLIC_EVENT_FOLDER??"";
function errorMessage(e:unknown){return e instanceof Error?e.message:"Unable to complete the action.";}
export function WeddingGallery(){
 const [source,setSource]=useState(ROOT),[ready,setReady]=useState(false),[grant,setGrant]=useState<{token:string;root:Root;expires:number;key:number}|null>(null),[error,setError]=useState(""),[connecting,setConnecting]=useState(false);
 const pending=useRef(0), tokenRef=useRef("");
 const [qr,setQR]=useState(""),[shareError,setShareError]=useState(""),[includeSource,setIncludeSource]=useState(false);
 useEffect(()=>{let active=true;queueMicrotask(()=>{if(!active)return;const raw=new URLSearchParams(location.hash.slice(1)).get("folder");if(raw){try{const link=driveLink(parseRoot(raw),true);setSource(link);}catch{/* Ignore invalid invitation */}history.replaceState(null,"",location.pathname+location.search);}});return()=>{active=false;};},[]);
 function disconnect(revoke=false){pending.current++;setConnecting(false);const token=tokenRef.current;tokenRef.current="";setGrant(null);setError("");if(revoke&&token)(window as GoogleWindow).google?.accounts.oauth2.revoke(token,()=>{});}
 useEffect(()=>{if(!grant)return;const timer=setTimeout(()=>{tokenRef.current="";setGrant(null);setError("Google access expired. Reconnect to continue.");},Math.max(0,grant.expires-Date.now()));return()=>clearTimeout(timer);},[grant]);
 function connect(){
  if(!CLIENT||!ENABLED||!ready)return;
  let root:Root;try{root=parseRoot(source);}catch(e){setError(errorMessage(e));return;}
  disconnect();const nonce=++pending.current;setConnecting(true);
  try{const client=(window as GoogleWindow).google!.accounts.oauth2.initTokenClient({client_id:CLIENT,scope:READ_SCOPE,include_granted_scopes:false,callback:r=>{
   if(nonce!==pending.current)return;setConnecting(false);
   if(r.error||!r.access_token||!r.scope?.split(" ").includes(READ_SCOPE)){setError("Google did not grant read access.");return;}
   const seconds=Number(r.expires_in);if(!Number.isFinite(seconds)||seconds<=0){setError("Invalid Google session.");return;}
   tokenRef.current=r.access_token;setGrant({token:r.access_token,root,expires:Date.now()+Math.min(seconds,3600)*1000,key:nonce});
  },error_callback:()=>{if(nonce===pending.current){setConnecting(false);setError("Google connection cancelled or unavailable.");}}});client.requestAccessToken({prompt:"select_account consent"});}catch{setConnecting(false);setError("Google connection unavailable.");}
 }
 function invitation(){const u=new URL("/drive/",location.origin);if(includeSource){u.hash=new URLSearchParams({folder:driveLink(parseRoot(source),true)}).toString();}return u.toString();}
 async function makeQR(){try{setQR(await QRCode.toDataURL(invitation(),{width:260,margin:2,errorCorrectionLevel:"M"}));}catch{setShareError("QR could not be generated.");}}
 async function share(){try{const url=invitation();if(navigator.share){await navigator.share({title:"Events Gallery",text:"Open the wedding gallery. Google Drive access is required.",url});}else{await navigator.clipboard.writeText(url);setShareError("Gallery link copied.");}}catch(e){if(!(e instanceof DOMException&&e.name==="AbortError"))setShareError("Sharing unavailable. Copy the address from your browser.");}}
 let fallback:string|undefined;try{fallback=driveLink(parseRoot(source),true);}catch{/* No configured source */}
 return <main className="content drive-page">{CLIENT&&ENABLED&&<Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" onReady={()=>setReady(true)} onError={()=>setError("Google sign-in script could not load.")}/>}
 <Link href="/demo/" className="outline">Explore demo</Link><div className="heading drive-heading"><div><p className="eyebrow">PAUL FOUNDRY · PRIVATE EVENT COLLECTION</p><h1>Wedding memories</h1><p className="subtitle">From Ashirwad to Reception — browse the albums shared by your photographer.</p></div></div>
 <section className="drive-panel"><h2>Wedding albums · Google Drive</h2><p>Open the photographer’s collection in Google Drive using your own Google account. No Events Gallery registration is needed for the original folder. Integrated browsing is optional and uses separate Google consent.</p>
 {!grant&&<><label htmlFor="source">Google Drive folder link</label><input id="source" value={source} onChange={e=>{setSource(e.target.value);setQR("");setIncludeSource(false);}} placeholder="https://drive.google.com/drive/folders/…" autoComplete="off"/><div className="drive-actions">{fallback&&<a className="outline primary" href={fallback} target="_blank" rel="noreferrer">Open directly in Google Drive ↗</a>}{CLIENT&&ENABLED&&<button className="outline" disabled={!ready||connecting} onClick={connect}>{connecting?"Connecting…":"Connect Google account for in-app browsing"}</button>}</div>{(!CLIENT||!ENABLED)&&<p role="status">In-app Google Drive browsing is not enabled. The original Google Drive collection remains available with its existing permissions.</p>}</>}
 {grant&&<div className="drive-actions"><button className="outline" onClick={()=>disconnect()}>Disconnect / switch account</button><button className="outline" onClick={()=>disconnect(true)}>Revoke Google access</button></div>}
 {error&&<p role="alert">{error}</p>}</section>
 {grant&&<Connected key={grant.key} grant={grant} expired={()=>{disconnect();setError("Google session expired. Reconnect.");}}/>}
 <section className="drive-panel"><h2>Your Google Photos &amp; account</h2><p>Open Google Photos to view your own library, albums and available people search, or upload permitted wedding files you have saved. Google Photos access stays in Google; this app does not sync its library or face groups.</p><div className="drive-actions"><a className="outline primary" href="https://photos.google.com/" target="_blank" rel="noreferrer">Open Google Photos ↗</a><a className="outline" href="https://myaccount.google.com/" target="_blank" rel="noreferrer">Manage Google account ↗</a><Link className="outline" href="/local/">Browse device photos</Link></div><p>Use Google’s own account switcher if you need another account. To add wedding pictures to Google Photos, save the permitted originals and use Google Photos’ Upload or Backup controls.</p></section><section className="drive-panel"><h2>Invite guests</h2><p>Share this gallery entry page. Optionally include the folder link in the invitation, only with people authorized to receive it. It is passed in the URL fragment, never in the hosting request; recipients can read or forward the link. No permission or access token is granted.</p><label><input type="checkbox" checked={includeSource} disabled={!fallback} onChange={e=>{setIncludeSource(e.target.checked);setQR("");setShareError("");}}/> Include the folder link in this invitation</label><div className="drive-actions"><button className="outline" onClick={()=>void makeQR()}>Show gallery QR</button><button className="outline" onClick={()=>void share()}>Share gallery link</button></div>{qr&&<div className="qr"><img src={qr} alt="QR code for the gallery entry page"/><a className="outline" href={qr} download="events-gallery-qr.png">Save QR code</a></div>}{shareError&&<p role="status">{shareError}</p>}</section>
 <section className="drive-panel"><h2>Privacy &amp; your photographs</h2><p>Originals stay in Google Drive. In-app browsing is read-only; permissions in the original Drive viewer are determined by the folder owner. Photos are never sent to an AI service. Find images using album, filename and date. Automatic face matching is not enabled. Save permitted images to your phone or use your phone’s share sheet, including WhatsApp when supported.</p></section>
 <footer>Events Gallery · A PAUL Foundry Technologies product · No Google affiliation</footer></main>;
}
function Connected({grant,expired}:{grant:{token:string;root:Root};expired:()=>void}){
 const session=useRef<DriveSession|null>(null), epoch=useRef(0), expiry=useRef(expired);
 useEffect(()=>{expiry.current=expired;},[expired]);
 const [crumbs,setCrumbs]=useState<DriveItem[]>([]),[items,setItems]=useState<DriveItem[]>([]),[next,setNext]=useState<string|undefined>(),[query,setQuery]=useState(""),[loading,setLoading]=useState(true),[error,setError]=useState(""),[index,setIndex]=useState<Entry[]|null>(null),[indexNote,setIndexNote]=useState(""),[selected,setSelected]=useState<DriveItem|null>(null);
 const current=crumbs.at(-1);
 function fail(e:unknown){if(e instanceof DriveError&&e.status===401){expiry.current();return;}setError(errorMessage(e));}
 useEffect(()=>{const s=new DriveSession(grant.token,grant.root);session.current=s;let live=true;
  void(async()=>{try{const root=await s.openRoot();const page=await s.list(root.id);if(live){setCrumbs([root]);setItems(page.items);setNext(page.next);}}catch(e){if(live){if(e instanceof DriveError&&e.status===401)expiry.current();else setError(errorMessage(e));}}finally{if(live)setLoading(false);}})();
  return()=>{live=false;epoch.current++;s.close();session.current=null;};
 },[grant]);
 async function navigate(path:DriveItem[],more=false){const s=session.current,folder=path.at(-1);if(!s||!folder||loading)return;const n=++epoch.current;setLoading(true);setError("");setSelected(null);if(!more){setIndex(null);setIndexNote("");setQuery("");setCrumbs(path);setItems([]);setNext(undefined);}
  try{const page=await s.list(folder.id,more?next:undefined);if(n===epoch.current){setItems(old=>more?[...old,...page.items.filter(x=>!old.some(y=>y.id===x.id))]:page.items);setNext(page.next);}}catch(e){if(n===epoch.current)fail(e);}finally{if(n===epoch.current)setLoading(false);}
 }
 async function indexAll(){const s=session.current;if(!s||loading)return;const n=++epoch.current;setError("");setLoading(true);setSelected(null);setIndex(null);setIndexNote("Indexing collection…");
  try{const data=await s.index(count=>{if(n===epoch.current)setIndexNote("Indexed "+count+" media files…");});if(n===epoch.current){setIndex(data.items);setIndexNote(data.items.length+" indexed"+(data.truncated?" · limit reached; browse individual albums for remaining files":" · complete within accessible folders"));}}catch(e){if(n===epoch.current){setIndexNote("");fail(e);}}finally{if(n===epoch.current)setLoading(false);}
 }
 const visible=(index??items).filter(x=>matches(x,query));
 return <section className="drive-panel"><h2>Event albums</h2><div className="drive-actions">{crumbs.map((x,i)=><button key={x.id} className="outline" disabled={loading} onClick={()=>void navigate(crumbs.slice(0,i+1))}>{x.name}</button>)}</div><div className="drive-actions"><button className="outline" disabled={loading||!current} onClick={()=>void indexAll()}>Search across albums</button>{index&&<button className="outline" onClick={()=>{setIndex(null);setIndexNote("");setQuery("");}}>Return to folder</button>}<button className="outline" disabled={loading||!current} onClick={()=>void navigate(crumbs)}>Refresh</button></div>
 <label htmlFor="drive-search">Search {index?"indexed collection":"current loaded items"}</label><input id="drive-search" type="search" placeholder="Album, filename, date…" value={query} onChange={e=>setQuery(e.target.value)}/>
 <p role="status">{loading?"Loading…":visible.length+" visible items"} {indexNote}</p>{error&&<p role="alert">{error}</p>}
 <div className="drive-items">{visible.map(item=><button key={item.id} className="drive-item" disabled={loading} onClick={()=>isFolder(item)?void navigate([...crumbs,item]):setSelected(item)}><span aria-hidden="true">{isFolder(item)?"▤":item.mimeType.startsWith("video/")?"▷":"▧"}</span><strong>{item.name}</strong><small>{isFolder(item)?"Album":item.mimeType.startsWith("video/")?"Video":"Photo"}{"path" in item&&typeof item.path==="string"?" · "+item.path:""}</small></button>)}</div>
 {!loading&&!visible.length&&<p>No matching accessible items. Check the album or load more.</p>}{!index&&next&&<button className="outline" disabled={loading} onClick={()=>void navigate(crumbs,true)}>Load more</button>}
 {selected&&<MediaDetail key={selected.id} loadBlob={()=>{const s=session.current;if(!s)throw new Error("Disconnected");return s.blob(selected.id);}} item={selected} close={()=>setSelected(null)} expired={()=>expiry.current()}/>}
 </section>;
}
function MediaDetail({loadBlob,item,close,expired}:{loadBlob:()=>Promise<Blob>;item:DriveItem;close:()=>void;expired:()=>void}){
 const [url,setURL]=useState(""),[file,setFile]=useState<File|null>(null),[error,setError]=useState(""),[loading,setLoading]=useState(false);const life=useRef(true),objectURL=useRef("");
 useEffect(()=>{life.current=true;return()=>{life.current=false;if(objectURL.current)URL.revokeObjectURL(objectURL.current);};},[]);
 async function load(){if(loading||file)return;setLoading(true);setError("");try{const blob=await loadBlob();if(!life.current)return;const f=new File([blob],item.name.replace(/[\/\\]/g,"_"),{type:blob.type});const u=URL.createObjectURL(f);objectURL.current=u;setURL(u);setFile(f);}catch(e){if(life.current){if(e instanceof DriveError&&e.status===401)expired();else setError(errorMessage(e));}}finally{if(life.current)setLoading(false);}}
 async function share(){if(!file)return;try{if(navigator.canShare?.({files:[file]})&&navigator.share){await navigator.share({files:[file]});}else setError("File sharing is not available here. Download it and share from your phone.");}catch(e){if(!(e instanceof DOMException&&e.name==="AbortError"))setError("Could not share file. Download instead.");}}
 return <div className="drive-detail" role="region" aria-label="Selected media"><div className="drive-actions"><strong>{item.name}</strong><button className="outline" onClick={close}>Close</button></div>
 {url&&(item.mimeType.startsWith("video/")?<video src={url} controls playsInline preload="metadata"/>:<img src={url} alt={item.name}/>)}{!url&&<p>Preview only when explicitly requested (up to 32 MiB). Larger files and unsupported formats open in the original Drive viewer.</p>}
 <div className="drive-actions"><a className="outline" href={driveLink(item)} target="_blank" rel="noreferrer">Open original ↗</a>{!file&&<button className="outline" disabled={loading||item.capabilities?.canDownload!==true||Number(item.size)>32*1024*1024} onClick={()=>void load()}>{loading?"Loading…":"Load preview / file"}</button>}{file&&<><a className="outline" href={url} download={file.name}>Save to phone</a><button className="outline" onClick={()=>void share()}>Share photo / video</button></>}</div>{error&&<p role="alert">{error}</p>}</div>;
}
