import Link from "next/link";
import { Mail, Phone, MessageCircle, ArrowUpRight } from "lucide-react";
import { socials } from "@/lib/portfolio";

import s from "@/components/Atelier.module.css";

export const metadata = { title: "Contact" };
export default function Contact() {
  return (
    <section className={s.room} id="services">
      <div className={s.layout}>
        <div className={s.copy}>
          <p className={s.tag}>4Ever Yung　 /　 Contact</p>
          <h1>
            Talk to Percy<span>.</span>
          </h1>
          <p>
            Ask about an artwork, arrange a purchase or discuss a commission
            with Percy Mathebula.
          </p>
          <div className={s.contacts}>
            <a href={socials.whatsapp}>
              <MessageCircle />
              WhatsApp Percy
              <ArrowUpRight />
            </a>
            <a href={socials.email}>
              <Mail />
              percymapercent4@gmail.com
              <ArrowUpRight />
            </a>
            <a href={socials.phone}>
              <Phone />
              +27 71 169 2477
              <ArrowUpRight />
            </a>
          </div>
          <Link className={s.cta} href="/customization/">
            Start a custom piece <ArrowUpRight size={19} />
          </Link>
        </div>
        <div className={s.brandStage} role="img" aria-label="4Ever Yung Graphics and Art">
          <div className={s.emblem}>{Array.from({length:13},(_,i)=><i key={i} style={{transform:"translateZ("+(i-6)+"px)"}}/>)}</div>
        </div>
      </div>
    </section>
  );
}
