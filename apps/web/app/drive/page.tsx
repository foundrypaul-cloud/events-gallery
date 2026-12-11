import type {Metadata} from "next";
import {WeddingGallery} from "./wedding-gallery";
export const metadata:Metadata={title:"Wedding collection | Events Gallery",robots:{index:false,follow:false}};
export default function Page(){return <WeddingGallery/>;}
