export type Scope = Readonly<{ accountId: string; sourceId: string }>;
export type Album = Readonly<{ id: string; title: string; description: string; cover: string }>;
export type Media = Readonly<{ id: string; albumId: string; title: string; capturedAt: string; tags: readonly string[]; kind: "photo" | "video"; width: number; height: number; preview: string }>;
export type Page<T> = Readonly<{ items: readonly T[]; nextCursor: string | null }>;
export interface MediaProvider {
  readonly mode: "synthetic" | "drive";
  listAlbums(scope: Scope): Promise<readonly Album[]>;
  listMedia(scope: Scope, cursor?: string): Promise<Page<Media>>;
  getMedia(scope: Scope, id: string): Promise<Media | null>;
}
export const DEMO_SCOPE: Scope = Object.freeze({accountId:"demo-account",sourceId:"synthetic"});
export const ALBUMS: readonly Album[] = [
  {id:"celebration",title:"A celebration",description:"Warm light, joyful moments",cover:"/demo/scene-1.svg"},
  {id:"outdoors",title:"The outdoors",description:"Places, trails and open skies",cover:"/demo/scene-2.svg"},
  {id:"details",title:"Little details",description:"Quiet moments worth keeping",cover:"/demo/scene-3.svg"},
  {id:"evening",title:"After dusk",description:"An evening in colour",cover:"/demo/scene-4.svg"}
];
const names=["Golden hour","Garden light","Table details","Evening glow","Paper & petals","Clouds over hills","Soft reflections","Lanterns","A quiet corner","Open sky","Flowers","Blue hour"];
export const DEMO_MEDIA: readonly Media[] = Array.from({length:24},(_,i)=>({
 id:"demo-"+(i+1),albumId:ALBUMS[i%4].id,title:names[i%names.length]+(i>=12?" II":""),
 capturedAt:new Date(Date.UTC(2026,10,24-Math.floor(i/4),12-i%4)).toISOString(),
 tags:[ALBUMS[i%4].title,i%2?"nature":"light"],kind:"photo" as const,width:i%3===0?900:1200,height:i%3===0?1200:800,
 preview:"/demo/scene-"+(i%8+1)+".svg"
}));
function authorized(scope:Scope) {
 if(scope.accountId!==DEMO_SCOPE.accountId||scope.sourceId!==DEMO_SCOPE.sourceId) throw new Error("Source not authorized");
}
export const syntheticProvider:MediaProvider={
 mode:"synthetic",
 async listAlbums(scope){authorized(scope);return ALBUMS;},
 async listMedia(scope,cursor){
  authorized(scope);
  if(cursor!==undefined&&!/^(0|[1-9]\d*)$/.test(cursor))throw new Error("Invalid cursor");
  const start=cursor===undefined?0:Number(cursor);
  if(!Number.isSafeInteger(start)||start>DEMO_MEDIA.length)throw new Error("Invalid cursor");
  const end=Math.min(start+12,DEMO_MEDIA.length);
  return {items:DEMO_MEDIA.slice(start,end),nextCursor:end<DEMO_MEDIA.length?String(end):null};
 },
 async getMedia(scope,id){authorized(scope);return DEMO_MEDIA.find(x=>x.id===id)??null;}
};
export function filterMedia(items:readonly Media[],query:string,albumId:string|null,favourites:ReadonlySet<string>|null):Media[]{
 const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 return items.filter(m=>{
  const album=ALBUMS.find(a=>a.id===m.albumId)?.title??"";
  const hay=[m.title,m.capturedAt.slice(0,10),album,...m.tags,m.kind].join(" ").toLowerCase();
  return (!albumId||m.albumId===albumId)&&(!favourites||favourites.has(m.id))&&words.every(w=>hay.includes(w));
 }).sort((a,b)=>b.capturedAt.localeCompare(a.capturedAt));
}
export function groupByDay(items:readonly Media[]):{day:string;items:Media[]}[]{
 const groups=new Map<string,Media[]>();
 for(const item of items){const day=item.capturedAt.slice(0,10);const group=groups.get(day)??[];group.push(item);groups.set(day,group);}
 return [...groups].map(([day,items])=>({day,items}));
}
