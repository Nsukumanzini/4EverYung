import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import type { work } from "@/lib/portfolio";

export function WorkCard({item,index}:{item:typeof work[number];index:number}) {
  const external = item.href.startsWith("https://");
  return <article className="work-card">
    <a href={item.href} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}>
      <div className={"card-art "+item.theme+(item.image ? " has-image" : "")}>
        {item.image ? <Image src={item.image} alt={item.alt ?? ""} fill sizes="(max-width: 475px) 90vw, (max-width: 730px) 45vw, 32vw"/> : <span className="card-symbol" aria-hidden="true">▶</span>}
        <span className="card-index" aria-hidden="true">0{index+1}</span>
        <span className="card-out" aria-hidden="true"><ArrowUpRight size={22}/></span>
      </div>
      <div className="card-info"><div><p className="tag">{item.category} / {item.label}</p><h3>{item.title}</h3></div><span aria-hidden="true">↗</span></div>
    </a>
    <p className="card-detail">{item.detail}</p>
  </article>;
}
