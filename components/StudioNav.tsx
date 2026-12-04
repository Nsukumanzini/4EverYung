"use client";
import Link from "next/link";
import Image from "next/image";
import {usePathname} from "next/navigation";
import { Menu, ShoppingBag, X } from "lucide-react";
import {useRef,useState} from "react";

const links=[{href:"/",label:"Home"},{href:"/shop/",label:"Shop"},{href:"/gallery/",label:"Gallery"},{href:"/about/",label:"About"},{href:"/customization/",label:"Customization"}];
const normal=(s:string)=>s.replace(/\/$/,"")||"/";

export function StudioNav(){
  const path=normal(usePathname());
  const here=path==="/contact"?"/customization":path;
  const [open,setOpen]=useState(false);
  const menu=useRef<HTMLButtonElement>(null);
  const items=()=>links.map(l=><Link key={l.href} href={l.href} aria-current={here===normal(l.href)?"page":undefined} onClick={()=>setOpen(false)}>{l.label}</Link>);
  return <header className="studio-header" onKeyDown={e=>{if(e.key==="Escape"&&open){setOpen(false);menu.current?.focus();}}}>
    <div className="studio-nav shell">
      <Link href="/" className="studio-brand" aria-label="4Ever Yung home" onClick={()=>setOpen(false)}><Image className="official-studio-logo" src="/studio/4ever-yung-logo-transparent.png" width={1536} height={1024} sizes="(max-width: 920px) 110px, 122px" alt="4Ever Yung Graphics & Art" priority/></Link>
      <nav className="studio-desktop" aria-label="Main navigation">{items()}</nav>
      <div className="studio-actions">
        <Link href="/shop/#order" className="studio-bag" aria-label="Your order request" onClick={()=>setOpen(false)}><ShoppingBag aria-hidden="true" size={17}/><span>Order request</span></Link>
        <button ref={menu} className="studio-menu" type="button" aria-controls="mobile-nav" aria-expanded={open} aria-label={open?"Close navigation menu":"Open navigation menu"} onClick={()=>setOpen(v=>!v)}>{open?<X size={23}/>:<Menu size={23}/>}</button>
      </div>
    </div>
    <nav id="mobile-nav" hidden={!open} className="studio-mobile shell" aria-label="Mobile navigation">{items()}</nav>
  </header>;
}
