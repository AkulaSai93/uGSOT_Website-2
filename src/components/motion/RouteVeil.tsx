"use client";

import { useRef } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

/**
 * The page change: a dark veil over the new page that lifts away, its foot
 * curving as it goes (as the home page's opening curtain does), so every page
 * arrives the same way. Mounted from app/template.tsx, which Next renders
 * afresh on each navigation.
 *
 * The home page has its own opening curtain (IntroCurtain), so it is left
 * out there. Without JS, or under reduced motion, the veil is never shown
 * (globals.css); if the script never runs, a CSS failsafe clears it.
 */
export function RouteVeil() {
  const ref = useRef<HTMLDivElement>(null);
  const home = usePathname() === "/";

  useGSAP(() => {
    const el = ref.current;
    if (!el) return;
    gsap
      .timeline({
        onComplete: () => {
          gsap.set(el, { display: "none" });
        },
      })
      .to(el, {
        yPercent: -100,
        borderBottomLeftRadius: "50% 18vh",
        borderBottomRightRadius: "50% 18vh",
        duration: 1.05,
        ease: "expo.inOut",
        delay: 0.05,
      });
  });

  if (home) return null;
  return <div ref={ref} aria-hidden className="route-veil" />;
}
