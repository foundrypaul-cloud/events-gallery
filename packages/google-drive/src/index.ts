export const READ_SCOPE="https://www.googleapis.com/auth/drive.readonly";
const FOLDER="application/vnd.google-apps.folder";
const FIELDS="id,name,mimeType,parents,trashed,size,createdTime,modifiedTime,resourceKey,capabilities(canDownload,canListChildren)";
const MAX_BYTES=32*1024*1024;
export type DriveItem={id:string;name:string;mimeType:string;parents?:string[];trashed?:boolean;size?:string;createdTime?:string;modifiedTime?:string;resourceKey?:string;capabilities?:{canDownload?:boolean;canListChildren?:boolean}};
export type Root={id:string;resourceKey?:string};
export type Entry=DriveItem & {path:string};
const safeId=(s:string)=>/^[A-Za-z0-9_-]{5,200}$/.test(s);
export function parseRoot(input:string):Root{
 const value=input.trim();
 if(safeId(value))return {id:value};
 let u:URL;try{u=new URL(value);}catch{throw new Error("Enter a Google Drive folder link.");}
 if(u.protocol!=="https:"||u.hostname!=="drive.google.com"||u.port||u.username||u.password)throw new Error("Only Google Drive folder links are accepted.");
 const match=u.pathname.match(/^\/(?:drive\/(?:u\/\d+\/)?folders|folders)\/([A-Za-z0-9_-]{5,200})\/?$/);
 if(!match)throw new Error("Enter a Google Drive folder link.");
 const resourceKey=u.searchParams.get("resourcekey")??undefined;
 if(resourceKey&&!safeId(resourceKey))throw new Error("Invalid folder resource key.");
 return {id:match[1],resourceKey};
}
export function driveLink(item:Root,folder=false):string{
 if(!safeId(item.id))throw new Error("Invalid Drive identifier");
 const u=new URL(folder?"https://drive.google.com/drive/folders/"+item.id:"https://drive.google.com/file/d/"+item.id+"/view");
 if(item.resourceKey&&safeId(item.resourceKey))u.searchParams.set("resourcekey",item.resourceKey);
 return u.toString();
}
export function isMedia(item:DriveItem){return /^(image\/(jpeg|png|webp|gif|avif|heic|heif|tiff|bmp)|video\/[a-z0-9.+-]+)$/i.test(item.mimeType);}
export class DriveError extends Error{constructor(public status:number){super(status===401?"Google access expired. Reconnect your account.":status===403||status===404?"Access denied or unavailable. Check sharing and your Google account.":status===429?"Google request limit reached. Try again later.":"Google Drive could not complete the request.");}}
export class DriveSession{
 private known=new Map<string,DriveItem>();
 private folders=new Set<string>();
 private controller=new AbortController();
 private closed=false;
 constructor(private token:string,private root:Root,private request:typeof fetch=fetch,private mode:"oauth"|"public"="oauth"){}
 close(){this.closed=true;this.controller.abort();this.known.clear();this.folders.clear();this.token="";}
 private async get(path:string,params:Record<string,string>,keys:Root[]=[]):Promise<Response>{
  if(this.closed||!this.token)throw new Error("Disconnected");
  const u=new URL("https://www.googleapis.com/drive/v3/"+path);for(const [k,v] of Object.entries(params))u.searchParams.set(k,v);
  const headers:Record<string,string>={};if(this.mode==="public"){u.searchParams.set("key",this.token);}else headers.Authorization="Bearer "+this.token;
  const resourceKeys=[this.root,...keys].filter(k=>k.resourceKey&&safeId(k.id)&&safeId(k.resourceKey)).map(k=>k.id+"/"+k.resourceKey);
  if(resourceKeys.length)headers["X-Goog-Drive-Resource-Keys"]=[...new Set(resourceKeys)].join(",");
  const res=await this.request(u,{headers,signal:this.controller.signal,cache:"no-store",redirect:"error",credentials:"omit",referrerPolicy:this.mode==="public"?"strict-origin":"no-referrer"});
  if(!res.ok)throw new DriveError(res.status);return res;
 }
 private async metadata(item:Root):Promise<DriveItem>{if(!safeId(item.id))throw new Error("Invalid identifier");return (await this.get("files/"+item.id,{fields:FIELDS,supportsAllDrives:"true"},[item])).json();}
 async openRoot(){const item=await this.metadata(this.root);if(item.id!==this.root.id||item.trashed||item.mimeType!==FOLDER||item.capabilities?.canListChildren===false)throw new Error("Folder is not accessible.");this.folders.add(item.id);this.known.set(item.id,item);return item;}
 private async verify(id:string,visited=new Set<string>()):Promise<DriveItem>{
  if(visited.has(id)||visited.size>=32)throw new Error("Invalid folder ancestry");visited.add(id);
  const old=this.known.get(id);if(!old)throw new Error("Item outside selected collection.");
  const item=await this.metadata({id,resourceKey:old.resourceKey});
  if(item.id!==id||item.trashed)throw new Error("Item unavailable.");
  if(id!==this.root.id){const p=item.parents?.[0];if(!p||!this.folders.has(p))throw new Error("Item moved outside selected collection.");await this.verify(p,visited);}
  this.known.set(id,item);return item;
 }
 async list(id:string,cursor?:string){
  if(!this.folders.has(id))throw new Error("Folder outside selected collection.");
  const parent=await this.verify(id);
  const params:Record<string,string>={q:"'"+id+"' in parents and trashed = false",fields:"nextPageToken,incompleteSearch,files("+FIELDS+")",pageSize:"100",orderBy:"folder,name",supportsAllDrives:"true",includeItemsFromAllDrives:"true"};
  if(cursor)params.pageToken=cursor;
  const result: {files?:DriveItem[];nextPageToken?:string;incompleteSearch?:boolean}=await(await this.get("files",params,[parent])).json();
  if(result.incompleteSearch)throw new Error("Google returned an incomplete result. Browse folders individually.");
  const items=(result.files??[]).filter(x=>safeId(x.id)&&x.parents?.includes(id)&&!x.trashed&&(x.mimeType===FOLDER||isMedia(x)));
  for(const x of items){this.known.set(x.id,x);if(x.mimeType===FOLDER)this.folders.add(x.id);}
  return {items,next:result.nextPageToken};
 }
 async index(onProgress:(count:number)=>void){
  const found:Entry[]=[];const queue=[{id:this.root.id,path:"",depth:0}];const visited=new Set<string>();let requests=0;let truncated=false;
  while(queue.length){const folder=queue.shift()!;if(visited.has(folder.id))continue;if(visited.size>=100||folder.depth>24){truncated=true;continue;}visited.add(folder.id);
   let cursor:string|undefined;const seen=new Set<string>();do{
    if(++requests>150||found.length>=5000)return {items:found,truncated:true};
    const p=await this.list(folder.id,cursor);
    for(const x of p.items){if(x.mimeType===FOLDER)queue.push({id:x.id,path:folder.path+"/"+x.name,depth:folder.depth+1});else if(found.length<5000)found.push({...x,path:folder.path});else truncated=true;}
    onProgress(found.length);cursor=p.next;if(cursor&&seen.has(cursor))throw new Error("Repeated Drive cursor");if(cursor)seen.add(cursor);
   }while(cursor);
  }return {items:found,truncated};
 }
 async blob(id:string):Promise<Blob>{
  const item=await this.verify(id);const size=Number(item.size);
  if(!isMedia(item)||item.capabilities?.canDownload!==true||!Number.isSafeInteger(size)||size<=0||size>MAX_BYTES)throw new Error("Open in Drive for this file or download using the original viewer.");
  const res=await this.get("files/"+id,{alt:"media",supportsAllDrives:"true"},[item]);
  const reader=res.body?.getReader();if(!reader)throw new Error("File stream unavailable");
  let count=0;const parts:Uint8Array<ArrayBuffer>[]=[];try{while(true){const chunk=await reader.read();if(chunk.done)break;count+=chunk.value.byteLength;if(count>MAX_BYTES)throw new Error("File exceeds browser preview limit");parts.push(new Uint8Array(chunk.value));}}finally{await reader.cancel().catch(()=>{});}
  if(this.closed)throw new Error("Disconnected");
  return new Blob(parts,{type:item.mimeType});
 }
}
export function matches(item:DriveItem & {path?:string},query:string){const text=[item.name,item.path,item.createdTime?.slice(0,10),item.modifiedTime?.slice(0,10),item.mimeType].join(" ").toLowerCase();return query.toLowerCase().trim().split(/\s+/).every(w=>text.includes(w));}
export function isFolder(item:DriveItem){return item.mimeType===FOLDER;}
