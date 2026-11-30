"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { heroIntro } from "@/lib/motion";
import { ArrowRight, Check, Phone } from "lucide-react";
import { GlowButton } from "@/components/site/GlowButton";
import { PHONE } from "@/components/site/contact";
import { DotRipple } from "@/components/motion/DotRipple";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * The uGNET page's hero: the Figma frame's layout (Untitled, node 114:54),
 * centred copy on one dark screen, over the Mercury reference's ground: a
 * field of tiny dots (DotRipple) where a ring of light keeps spreading out
 * from behind the headline, lighting the dots it passes, and the dots near
 * the pointer glow in the site's red. The foot fades into the page.
 *
 * Centred, large: the headline with its red accent, the line
 * under it, the site's two calls (apply, call admissions) and the
 * eligibility as two checks. Copy is sot.upgrad.com/uGNET's own (read 16 Nov
 * 2026).
 *
 * Motion (GSAP, lib/motion heroIntro): the dots settle out of the dark, the
 * headline rises in word by word and the rest out of a soft blur. On
 * scroll (scrubbed) the copy drifts up and fades. Nothing blinks. Reduced
 * motion: the still grid, the copy as it is.
 */
export function UgnetHero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        heroIntro(root.current!);

        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: "bottom top",
              scrub: 0.6,
            },
          })
          .to("[data-hero-copy]", { yPercent: -35, autoAlpha: 0 }, 0);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-labelledby="ugnet-title"
      className="relative isolate flex flex-col items-center justify-center overflow-hidden bg-canvas px-5 pb-24 pt-[clamp(11rem,52vw,14rem)] text-center sm:px-8 lg:h-[max(100svh,760px)] lg:pb-0 lg:pt-[101px]"
    >
      {/* ------------------------------------------------ the light */}
      <div
        aria-hidden
        data-hero-bg
        className="pointer-events-none absolute inset-0 -z-10"
      >
        {/* the dots, their ripples starting behind the headline */}
        <DotRipple originY={0.46} className="absolute inset-0" />

        {/* the foot fading into the page (the grain is the page's own, as on
            every section, so the hero is the same ground) */}
        <div className="absolute inset-x-0 -bottom-px h-[22%] bg-[linear-gradient(to_bottom,rgba(5,4,10,0)_0%,rgba(5,4,10,0.75)_60%,#05040a_100%)]" />
      </div>

      {/* ------------------------------------------------ the copy */}
      <div data-hero-copy className="relative flex flex-col items-center">
        <h1
          id="ugnet-title"
          data-hero-line
          className="mx-auto max-w-[1080px] text-balance font-display text-[clamp(2.75rem,5.4vw,5.25rem)] font-medium leading-[1.08] tracking-[-0.035em] text-white"
        >
          One test to your{" "}
          <span className="text-accent">AI-First B.Tech</span> in Computer
          Science
        </h1>
        <p
          data-hero-line
          className="mx-auto mt-6 max-w-[820px] text-balance text-[17px] leading-[1.6] text-white/70 lg:text-[19px]"
        >
          uGNET evaluates your technical reasoning, problem-solving ability,
          computational thinking and readiness for a rigorous computer science
          engineering curriculum.
        </p>

        <div
          data-hero-line
          className="mt-9 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center"
        >
          <GlowButton
            href="#apply"
            className="[&>span:last-child]:px-7 [&>span:last-child]:py-[13px] [&>span:last-child]:text-[16.5px] max-sm:w-full max-sm:[&>span:last-child]:w-full max-sm:[&>span:last-child]:justify-center max-sm:[&>span:last-child]:py-3 max-sm:[&>span:last-child]:text-[16px]"
          >
            Apply for uGNET
            <ArrowRight size={18} strokeWidth={2.2} aria-hidden />
          </GlowButton>
          <a
            href={PHONE.href}
            className="inline-flex items-center justify-center gap-2 rounded-[6px] border border-white/10 bg-white px-6 py-[13.5px] text-[16.5px] font-semibold text-[#0b0d12] transition-colors hover:bg-white/85 max-sm:w-full max-sm:py-[12.5px] max-sm:text-[16px]"
          >
            <Phone size={17} aria-hidden />
            {PHONE.label}
          </a>
        </div>

        <ul
          data-hero-line
          className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[15px] text-white/75"
        >
          {["Minimum 50% in PCM", "Below 20 years as of July 2026"].map((t) => (
            <li key={t} className="inline-flex items-center gap-1.5">
              <span className="grid size-[18px] place-items-center rounded-full bg-accent text-white">
                <Check size={11} strokeWidth={3} aria-hidden />
              </span>
              {t}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
