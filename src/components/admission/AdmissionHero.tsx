"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { heroIntro } from "@/lib/motion";
import { ArrowRight, Check, Phone } from "lucide-react";
import { GlowButton } from "@/components/site/GlowButton";
import { PHONE } from "@/components/site/contact";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * The admission page's hero.
 *
 * Copy is sot.upgrad.com/admission's own (read 16 Nov 2026): "Admissions Open
 * for 2026", the welcome line, the eligibility criteria, the admissions
 * number and Apply Now.
 *
 * One dark screen tall on desktop: the copy centred at the top (the label,
 * the headline, the welcome line, the two calls and the eligibility as a row
 * of small checks); under it the scene, a Figma AI render of a student with
 * an open laptop stepping out of a ring of light (images/admission/
 * hero-student), its edges fading into the black and its foot under a deep
 * overlay. On phones the scene comes first, cropped to the student, and the
 * copy follows over its faded foot.
 *
 * Motion (GSAP, lib/motion heroIntro): the scene settles out of the dark,
 * the headline rises in word by word and the rest out of a soft blur. On
 * scroll (scrubbed) the copy drifts up and fades and the scene zooms in
 * slowly. Reduced motion: shown as they are.
 */
const ELIGIBILITY = [
  "Below 20 years of age before July 2026",
  "Minimum 50% in PCM in Class 12",
  "Passed 12th in 2024/2025 or appearing in 2026",
];

export function AdmissionHero() {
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
          .to("[data-hero-copy]", { yPercent: -30, autoAlpha: 0 }, 0)
          .to("[data-hero-zoom]", { scale: 1.12 }, 0);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-labelledby="admission-title"
      className="relative flex flex-col overflow-hidden bg-[#05040a] pb-12 pt-[76px] lg:block lg:h-[max(100svh,760px)] lg:pb-0 lg:pt-[88px] [@media(min-width:1024px)_and_(max-height:820px)]:pt-[76px]"
    >
      <div
        data-hero-copy
        className="container-page relative z-10 -mt-12 flex flex-col items-center text-center lg:mt-0"
      >
        <p
          data-hero-line
          className="inline-flex items-center gap-2 rounded-[4px] border border-white/[0.12] bg-white/[0.06] px-3 py-1.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm"
        >
          <span className="relative flex size-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-accent/60" />
            <span className="relative size-2 rounded-full bg-accent" />
          </span>
          Admissions Open
        </p>
        <h1
          id="admission-title"
          data-hero-line
          className="mt-3 max-w-[760px] text-balance font-display text-[clamp(2.25rem,4.4vw,3.75rem)] font-medium leading-[1.04] tracking-[-0.035em] text-white"
        >
          Admissions Open <span className="text-accent">for 2026</span>
        </h1>
        <p
          data-hero-line
          className="mt-4 max-w-[754px] text-balance text-[15.5px] leading-[1.6] text-white/70 lg:text-[16px]"
        >
          Welcome to uGSOT (upGrad School of Technology). Our admissions process
          is designed to identify students with strong fundamentals, curiosity,
          and the potential to grow into future tech leaders.
        </p>

        <div
          data-hero-line
          className="mt-6 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center"
        >
          <GlowButton
            href="#process"
            className="[&>span:last-child]:py-[10.5px] max-sm:w-full max-sm:[&>span:last-child]:w-full max-sm:[&>span:last-child]:justify-center max-sm:[&>span:last-child]:py-3 max-sm:[&>span:last-child]:text-[16px]"
          >
            Apply Now
            <ArrowRight size={16} strokeWidth={2.2} aria-hidden />
          </GlowButton>
          <a
            href={PHONE.href}
            className="inline-flex items-center justify-center gap-2 rounded-[6px] border border-white/10 bg-white px-5 py-[11px] text-[15px] font-semibold text-[#0b0d12] transition-colors hover:bg-white/85 max-sm:w-full max-sm:py-[12.5px] max-sm:text-[16px]"
          >
            <Phone size={15} aria-hidden />
            Call {PHONE.label}
          </a>
        </div>

        {/* the eligibility */}
        <ul
          data-hero-line
          className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12.5px] text-white/70 max-sm:flex-col"
        >
          {ELIGIBILITY.map((t) => (
            <li key={t} className="inline-flex items-center gap-1.5">
              <span className="grid size-4 place-items-center rounded-full bg-accent text-white">
                <Check size={10} strokeWidth={3} aria-hidden />
              </span>
              {t}
            </li>
          ))}
        </ul>
      </div>

      {/* the scene: a student with a laptop stepping out of a ring of light. On
          desktop a wide 16:9 frame centred at the hero's foot, under the
          copy (the ring rises just below it), its edges fading into the
          black on every side but the bottom; on phones it comes first,
          under the navbar, cropped to the student and the ring, fading at
          the top and foot, with the copy rising over its foot, so it shows
          on the first screen. */}
      <div
        data-hero-zoom
        className="relative order-first h-[clamp(260px,80vw,380px)] w-full origin-bottom [mask-composite:intersect] [mask-image:linear-gradient(180deg,transparent_0%,#000_16%,#000_66%,transparent_100%),linear-gradient(90deg,transparent_0%,#000_8%,#000_92%,transparent_100%)] lg:order-none lg:h-auto lg:aspect-video lg:[mask-image:linear-gradient(180deg,transparent_0%,#000_22%),linear-gradient(90deg,transparent_0%,#000_12%,#000_88%,transparent_100%)] lg:absolute lg:inset-x-0 lg:-bottom-[2%] lg:mx-auto lg:mt-0 lg:w-[min(1180px,72vw)]"
      >
        <div data-hero-photo data-hero-bg className="absolute inset-0">
          <Image
            src="/images/admission/hero-student.webp"
            alt="A student carrying an open laptop, walking out of a glowing ring of light"
            fill
            priority
            sizes="(min-width: 1024px) 72vw, 100vw"
            className="origin-bottom object-cover object-[50%_62%] lg:object-center"
          />
        </div>
      </div>

      {/* the foot fades into the page's ground */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -bottom-px z-[5] h-[38%] bg-[linear-gradient(180deg,rgba(5,4,10,0)_0%,rgba(5,4,10,0.55)_40%,rgba(5,4,10,0.88)_75%,#05040a_100%)] lg:h-[34%]"
      />
    </section>
  );
}
