"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Check, Download } from "lucide-react";
import { GlowButton } from "@/components/site/GlowButton";
import { CompanyLogos } from "@/components/site/CompanyLogos";
import type { Campus } from "./campuses";
import { GlassGlow } from "./GlassGlow";

gsap.registerPlugin(useGSAP);

/**
 * The campus page's hero, after topflow's: the whole first screen, edge to
 * edge. Centred: the programme as the headline, its three tracks (the text is
 * sot.upgrad.com's), the home hero's two calls (Apply Now with its moving
 * border, and the white Download Brochure), the UGC and AICTE approvals as one
 * quiet line, and "Built by people who've worked at" with the company logos
 * running. Behind it, a violet light seen through fluted glass (GlassGlow,
 * after the Chainwise shot).
 * Then the facts (duration, campus, eligibility, age) as a strip under it.
 *
 * Motion (GSAP): the copy rises line by line (the glass light drifts on its
 * own).
 * Reduced motion: shown as it is.
 */
export function CampusHero({ campus }: { campus: Campus }) {
  const root = useRef<HTMLElement>(null);

  // the facts strip sits across the hero's foot, half on the hero and half
  // below it: its half height, kept as --half, sets how far it is pulled up
  // and how much room the hero keeps for it
  useEffect(() => {
    const sec = root.current;
    const strip = sec?.querySelector<HTMLElement>("[data-facts]");
    if (!sec || !strip) return;
    const ro = new ResizeObserver(() =>
      sec.style.setProperty("--half", `${strip.offsetHeight / 2}px`),
    );
    ro.observe(strip);
    return () => ro.disconnect();
  }, []);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .fromTo(
            q("[data-fade]"),
            { y: 28, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 1, stagger: 0.08 },
            0.2,
          )
          .fromTo(
            q("[data-facts] > *"),
            { y: 24, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 1, stagger: 0.07 },
            0.8,
          );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="campus-hero"
      aria-labelledby="campus-title"
      className="relative bg-canvas"
    >
      {/* the first screen, edge to edge */}
      <div className="relative isolate flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-[#05040a] px-5 pb-[calc(var(--half,52px)+40px)] pt-[132px] text-center sm:px-8 lg:pb-[calc(var(--half,52px)+48px)]">
        <GlassGlow />
        {/* a dark pool behind the copy, so it reads over the light */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_42%_40%_at_50%_46%,rgba(5,4,10,0.62)_0%,rgba(5,4,10,0.3)_60%,transparent_100%)]"
        />

        <h1
          id="campus-title"
          data-fade
          className="mx-auto max-w-[1080px] font-display text-[clamp(2.6rem,5.6vw,5.4rem)] font-medium leading-[1.04] tracking-[-0.04em] text-white"
        >
          {campus.programme.lead} {campus.programme.accent}
          {campus.programme.tail && <> {campus.programme.tail}</>}
        </h1>

        <p
          data-fade
          className="mx-auto mt-5 max-w-[36rem] text-[15.5px] leading-relaxed text-white/60 lg:text-[17px]"
        >
          {campus.tracks.join(" | ")}
        </p>

        {/* the home hero's two calls: Apply Now (with its moving
                border) and the white Download Brochure */}
        <div
          data-fade
          className="mt-8 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center sm:justify-center"
        >
          <GlowButton
            href="/apply"
            className="[&>span:last-child]:py-[10.5px] max-sm:w-full max-sm:[&>span:last-child]:w-full max-sm:[&>span:last-child]:justify-center max-sm:[&>span:last-child]:py-3 max-sm:[&>span:last-child]:text-[16px]"
          >
            Apply Now
            <ArrowRight
              size={16}
              strokeWidth={2.2}
              aria-hidden
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </GlowButton>
          <Link
            href="#brochure"
            className="inline-flex items-center justify-center gap-2.5 rounded-[6px] border border-white/10 bg-white px-6 py-[11px] text-[15px] font-semibold text-[#0b0d12] transition-colors hover:bg-white/85 max-sm:w-full max-sm:py-[12.5px] max-sm:text-[16px]"
          >
            <Download size={16} strokeWidth={2} aria-hidden />
            Download Brochure
          </Link>
        </div>

        {/* the approvals, as sot.upgrad.com lists them, as one quiet line */}
        <ul
          data-fade
          className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-[13px] font-medium text-white/70"
        >
          {campus.approvals.slice(0, 2).map((a) => (
            <li key={a} className="inline-flex items-center gap-1.5">
              <Check
                size={14}
                strokeWidth={2.6}
                aria-hidden
                className="text-accent"
              />
              {a}
            </li>
          ))}
        </ul>

        {/* who builds the programme, running */}
        <div data-fade className="mt-12 w-full max-w-[880px] lg:mt-14">
          <CompanyLogos
            tone="dark"
            compact
            markHeight={32}
            trackWidth="lg:w-full"
            className="[&>p]:text-center [&>p]:text-[15px] [&>p]:text-white/60 lg:[&>p]:text-[17px] [&>div]:mt-4 [&_img]:brightness-0 [&_img]:invert"
          />
        </div>
      </div>

      {/* the facts, as a strip at the hero's foot */}
      <div className="container-page relative z-10 mt-[calc(var(--half,52px)*-1)]">
        <dl
          data-facts
          className="grid grid-cols-2 mx-auto max-w-[1200px] rounded-[4px] border border-white/[0.1] bg-[#121214] backdrop-blur-md lg:grid-cols-4"
        >
          {campus.facts.map((f, i) => (
            <div
              key={f.label}
              className={`px-4 py-3 sm:px-6 sm:py-4 ${i % 2 === 1 ? "border-l border-white/[0.1]" : ""} ${
                i > 1 ? "max-lg:border-t max-lg:border-white/[0.1]" : ""
              } ${i === 2 ? "lg:border-l lg:border-white/[0.1]" : ""}`}
            >
              <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                {f.label}
              </dt>
              <dd className="mt-1">
                <span className="block font-display text-[clamp(1.05rem,1.8vw,1.5rem)] font-medium leading-tight tracking-[-0.02em] text-white">
                  {f.value}
                </span>
                <span className="mt-0.5 block text-[12.5px] leading-snug text-body">
                  {f.note}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
