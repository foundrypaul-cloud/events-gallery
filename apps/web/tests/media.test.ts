import {describe,it,expect} from "vitest";
import {DEMO_SCOPE,DEMO_MEDIA,syntheticProvider,filterMedia,groupByDay} from "@events-gallery/media-core";
describe("synthetic provider",()=>{
 it("paginates without duplicates",async()=>{const first=await syntheticProvider.listMedia(DEMO_SCOPE);expect(first.items).toHaveLength(12);const second=await syntheticProvider.listMedia(DEMO_SCOPE,first.nextCursor!);expect(second.nextCursor).toBeNull();expect(new Set([...first.items,...second.items].map(m=>m.id)).size).toBe(24);});
 it("rejects different accounts and sources",async()=>{await expect(syntheticProvider.listMedia({...DEMO_SCOPE,accountId:"other"})).rejects.toThrow("not authorized");await expect(syntheticProvider.getMedia({...DEMO_SCOPE,sourceId:"drive"},"demo-1")).rejects.toThrow("not authorized");});
 it("rejects malformed cursors",async()=>{for(const cursor of ["-1","2x","999999","1.5",""]){await expect(syntheticProvider.listMedia(DEMO_SCOPE,cursor)).rejects.toThrow("Invalid cursor");}});
 it("returns null for unknown items",async()=>{expect(await syntheticProvider.getMedia(DEMO_SCOPE,"missing")).toBeNull();});
 it("filters all search terms and album",()=>{const result=filterMedia(DEMO_MEDIA,"golden celebration","celebration",null);expect(result.map(m=>m.id)).toEqual(["demo-1","demo-13"]);});
 it("restricts favourites and groups by date",()=>{expect(filterMedia(DEMO_MEDIA,"",null,new Set(["demo-2"]))).toHaveLength(1);expect(groupByDay(filterMedia(DEMO_MEDIA,"",null,null))).toHaveLength(6);});
});
