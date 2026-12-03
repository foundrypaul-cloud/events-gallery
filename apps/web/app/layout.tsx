import type {Metadata,Viewport} from "next";
import "./globals.css";
export const metadata:Metadata={title:"Events Gallery | PAUL Foundry",description:"A private-first event gallery. Synthetic development preview.",robots:{index:false,follow:false},manifest:"/manifest.webmanifest",icons:{icon:"/icon.svg"}};
export const viewport:Viewport={themeColor:"#f8f7f4",width:"device-width",initialScale:1};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>;}
