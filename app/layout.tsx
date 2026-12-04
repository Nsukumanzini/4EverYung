import type { Metadata } from "next";
import { StudioNav } from "@/components/StudioNav";
import "./globals.css";
import { StudioCreditsFooter } from "@/components/StudioCreditsFooter";
export const metadata: Metadata = {title:{default:"4Ever Yung | Visual Art, Photography & Film",template:"%s | 4Ever Yung"},description:"4Ever Yung is the creative graphics of Percy Thebu Mapercent. Explore visual art, photography and film."};
export default function Layout({children}:{children:React.ReactNode}){
return <html lang="en-ZA"><body><a className="skip" href="#content">Skip to content</a><StudioNav/><main id="content">{children}</main><StudioCreditsFooter/></body></html>;
}
