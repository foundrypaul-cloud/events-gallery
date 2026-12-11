import type {Metadata} from "next";import {LocalGallery} from "./local-gallery";
export const metadata:Metadata={title:"On-device photos | Events Gallery",robots:{index:false,follow:false}};
export default function Page(){return <LocalGallery/>;}
