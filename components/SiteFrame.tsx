"use client";
import {ArtworkInfo} from "./ArtworkInfo";
import { usePathname } from "next/navigation";
import { StudioNav } from "./StudioNav";
import { StudioCreditsFooter } from "./StudioCreditsFooter";
import { useEffect } from "react";
import { mountDock } from "@/lib/dock";
export function SiteFrame({ children }: { children: React.ReactNode }) {
  const route = usePathname();
  const immersive = /^\/(admin\/?|gallery\/?|about\/?)?$/.test(route);
  useEffect(() => {
    if (!immersive) return mountDock();
  }, [immersive]);
  return (
    <>
      {!immersive && <StudioNav />}
      {immersive && !route.startsWith("/admin") && <ArtworkInfo/>}
      <main id="content">{children}</main>
      {!immersive && <StudioCreditsFooter />}
    </>
  );
}
