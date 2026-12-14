"use client";
import { usePathname } from "next/navigation";
import { StudioNav } from "./StudioNav";
import { StudioCreditsFooter } from "./StudioCreditsFooter";
import { useEffect } from "react";
import { mountDock } from "@/lib/dock";
export function SiteFrame({ children }: { children: React.ReactNode }) {
  const route = usePathname();
  const immersive = /^\/(gallery\/?|about\/?)?$/.test(route);
  useEffect(() => {
    if (!immersive) return mountDock();
  }, [immersive]);
  return (
    <>
      {!immersive && <StudioNav />}
      <main id="content">{children}</main>
      {!immersive && <StudioCreditsFooter />}
    </>
  );
}
