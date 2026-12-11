import {describe,it,expect,vi} from "vitest";
import {parseRoot,driveLink,DriveSession,matches} from "@events-gallery/google-drive";
const root={id:"root_123"},folder={id:"child_123",name:"Album",mimeType:"application/vnd.google-apps.folder",parents:[root.id]},photo={id:"photo_123",name:"Golden.jpg",mimeType:"image/jpeg",parents:[folder.id],size:"3",capabilities:{canDownload:true}};
const rootItem={id:root.id,name:"Events",mimeType:"application/vnd.google-apps.folder"};
function mock(){let moved=false;const request=vi.fn(async (input:RequestInfo|URL)=>{
 const u=new URL(String(input));const id=u.pathname.split("/").at(-1);
 if(u.searchParams.has("q"))return Response.json({files:u.searchParams.get("q")!.includes(root.id)?[folder]:[photo]});
 if(u.searchParams.get("alt")==="media")return new Response(new Uint8Array([1,2,3]));
 if(id===root.id)return Response.json(rootItem);
 if(id===folder.id)return Response.json(folder);
 if(id===photo.id)return Response.json(moved?{...photo,parents:["foreign"]}:photo);
 return new Response(null,{status:404});
 });return {request,move:()=>{moved=true;}};}
describe("Drive boundary",()=>{
 it("accepts only valid folder links",()=>{expect(parseRoot("https://drive.google.com/drive/folders/root_123")).toEqual(root);for(const bad of ["https://evil.test/drive/folders/root_123","https://drive.google.com.evil.test/drive/folders/root_123","https://drive.google.com/file/d/root_123/view","https://drive.google.com:444/drive/folders/root_123"])expect(()=>parseRoot(bad)).toThrow();expect(driveLink(root,true)).toBe("https://drive.google.com/drive/folders/root_123");});
 it("blocks unknown items and moved files",async()=>{const m=mock(),s=new DriveSession("fake-token",root,m.request as typeof fetch);await s.openRoot();await expect(s.blob(photo.id)).rejects.toThrow("outside");await s.list(root.id);await s.list(folder.id);expect((await s.blob(photo.id)).size).toBe(3);m.move();await expect(s.blob(photo.id)).rejects.toThrow("outside");s.close();await expect(s.openRoot()).rejects.toThrow("Disconnected");});
 it("indexes only discovered children",async()=>{const m=mock(),s=new DriveSession("fake-token",root,m.request as typeof fetch);await s.openRoot();const result=await s.index(()=>{});expect(result.items).toHaveLength(1);expect(result.items[0].path).toBe("/Album");expect(matches(result.items[0],"album golden")).toBe(true);expect(result.truncated).toBe(false);s.close();});
});
