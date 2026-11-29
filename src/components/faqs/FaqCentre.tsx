"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ParticleObject } from "@/components/motion/ParticleObject";
import { ArrowUpRight, Plus } from "lucide-react";
import { lenis } from "@/components/motion/SmoothScroll";
import { TOPICS } from "./data";

gsap.registerPlugin(useGSAP);

/**
 * The FAQs page: every answer from sot.upgrad.com/allFAQs on one page.
 *
 * Layout: a light hero in the admission page's style (a campus photo low
 * across it, the headline and a line centred on its sky), then, after a
 * client reference (quadcse.com/faqs), the answers: on desktop a sticky
 * topic list on the left (numbered, the one in view marked red, with its
 * count) and the topics down the right, each a big red number, a title and
 * a line over its questions as cards like the home page's FAQs (no
 * numbers), which open one at a time (the + square turns red, to ×); on phones the topics become a sticky row of chips. A link to Get in
 * Touch closes the list.
 */

const pad = (n: number) => String(n).padStart(2, "0");

export function FaqCentre() {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [active, setActive] = useState(TOPICS[0].id);

  // every topic, each answer keeping its index
  const shown = useMemo(
    () =>
      TOPICS.map((t) => ({ ...t, list: t.faqs.map((f, i) => ({ ...f, i })) })),
    [],
  );

  // the topic in view, for the list and the chips
  useEffect(() => {
    const onScroll = () => {
      let cur = shown[0]?.id;
      for (const t of shown) {
        const el = document.getElementById(`faq-${t.id}`);
        if (el && el.getBoundingClientRect().top < 170) cur = t.id;
      }
      if (cur) setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [shown]);

  // keep the active chip in view on phones
  useEffect(() => {
    document
      .getElementById(`chip-${active}`)
      ?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [active]);

  const goTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -166 });
    else el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-hero-line]",
          { y: 24, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 1,
            stagger: 0.07,
            ease: "expo.out",
          },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      {/* the hero, laid out as a poster: a question mark made of particles, large over the upper
          half (in the hero ring's colours,
          cycling); at the foot, a small eyebrow and line, then the word
          itself, huge, in plain type fading from white to grey */}
      <section
        aria-labelledby="faq-title"
        className="relative isolate flex flex-col overflow-hidden bg-canvas pb-8 pt-[112px] lg:min-h-[max(calc(100svh-36px),640px)] lg:justify-end lg:pb-8"
      >
        {/* the question mark, and a soft glow behind it */}
        <div
          aria-hidden
          className="pointer-events-none absolute -z-10 aspect-square w-[min(120vw,900px)] bg-[radial-gradient(circle,rgba(127,135,242,0.16)_0%,rgba(127,135,242,0.05)_42%,transparent_70%)] max-lg:left-1/2 max-lg:top-[40px] max-lg:-translate-x-1/2 lg:left-[52%] lg:top-[-6%] lg:-translate-x-1/2"
        />
        <div
          data-hero-line
          aria-hidden
          className="pointer-events-none absolute -z-10 aspect-square max-lg:left-1/2 max-lg:top-[96px] max-lg:w-[min(72vw,300px)] max-lg:-translate-x-1/2 lg:left-[60%] lg:top-[64px] lg:w-[min(50vw,72svh)] lg:-translate-x-1/2"
        >
          <ParticleObject
            shape="glyph"
            char="?"
            count={3600}
            interaction="repel"
          />
        </div>

        <div data-hero-copy className="container-page relative max-lg:pt-[min(290px,74vw)]">
          {/* the eyebrow and the line, just above the word */}
          <div className="max-w-[24rem]">
            <p
              data-hero-line
              className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.22em] text-white"
            >
              <span aria-hidden className="text-accent">
                ✦
              </span>
              Frequently asked questions
            </p>
            <p
              data-hero-line
              className="mt-4 text-[15px] leading-[1.6] text-body lg:text-[16px]"
            >
              Everything you need to know about uGNET, admissions, fees,
              outcomes and our AI agents, all in one place.
            </p>
          </div>
          {/* the word itself, huge, fading from white to grey */}
          <h1
            id="faq-title"
            data-hero-line
            aria-label="Frequently Asked Questions"
            className="mt-4 bg-[linear-gradient(180deg,#ffffff_0%,#b9b9c2_55%,#6d6d78_100%)] bg-clip-text font-display text-[clamp(5rem,min(24vw,34svh),22rem)] -mb-[0.06em] pb-[0.08em] font-semibold leading-[0.9] tracking-[-0.06em] text-transparent lg:mt-6"
          >
            FAQs
          </h1>
        </div>
      </section>

      {/* phones: the topics as a sticky row of chips */}
      <nav
        aria-label="FAQ topics"
        className="sticky top-[96px] z-20 border-b border-white/[0.1] bg-canvas/90 backdrop-blur lg:hidden"
      >
        <div className="flex gap-2 overflow-x-auto px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {shown.map((t) => (
            <button
              key={t.id}
              id={`chip-${t.id}`}
              type="button"
              onClick={() => goTo(`faq-${t.id}`)}
              className={`shrink-0 whitespace-nowrap rounded-[6px] border px-4 py-2 text-[13px] font-medium transition-colors ${
                active === t.id
                  ? "border-ink bg-white text-[#0b0d12]"
                  : "border-white/[0.12] bg-surface text-ink"
              }`}
            >
              {t.title}
            </button>
          ))}
        </div>
      </nav>

      {/* the answers */}
      <section className="bg-canvas py-10 lg:py-20">
        <div className="container-page grid gap-10 lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-16">
          {/* desktop: the topic list, in view while the answers scroll */}
          <aside className="hidden lg:block">
            <div className="sticky top-[148px]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                Topics
              </p>
              <ul className="mt-3 grid">
                {shown.map((t) => {
                  const n = TOPICS.findIndex((x) => x.id === t.id) + 1;
                  const on = active === t.id;
                  return (
                    <li key={t.id}>
                      <button
                        type="button"
                        onClick={() => goTo(`faq-${t.id}`)}
                        className={`flex w-full items-center gap-3 py-1.5 pr-1 text-left text-[13.5px] transition-colors ${
                          on
                            ? "font-medium text-accent"
                            : "text-body hover:text-ink"
                        }`}
                      >
                        <span
                          className={`w-5 text-[11.5px] tabular-nums ${on ? "text-accent" : "text-muted"}`}
                        >
                          {pad(n)}
                        </span>
                        <span className="min-w-0 flex-1 truncate whitespace-nowrap">
                          {t.title}
                        </span>
                        <span className="text-[11.5px] tabular-nums text-muted">
                          {t.list.length}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <Link
                href="/contact"
                className="group mt-6 inline-flex items-center gap-1 text-[13.5px] font-medium text-ink hover:text-accent"
              >
                Still have a question?
                <ArrowUpRight
                  size={15}
                  aria-hidden
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </aside>

          <div className="grid gap-14 lg:gap-20">
            {shown.map((t) => {
              const n = TOPICS.findIndex((x) => x.id === t.id) + 1;
              return (
                <section
                  key={t.id}
                  id={`faq-${t.id}`}
                  aria-labelledby={`faq-${t.id}-title`}
                  className="scroll-mt-[164px]"
                >
                  <div className="flex items-start gap-4 lg:gap-5">
                    <span className="font-display text-[clamp(2.5rem,4.4vw,3.75rem)] font-medium leading-[0.85] tracking-[-0.05em] text-accent">
                      {pad(n)}
                    </span>
                    <div>
                      <h2
                        id={`faq-${t.id}-title`}
                        className="font-display text-[clamp(1.375rem,2.2vw,1.75rem)] font-medium leading-tight tracking-[-0.025em] text-ink"
                      >
                        {t.title}
                      </h2>
                      <p className="mt-1 text-[14px] text-muted">{t.sub}</p>
                    </div>
                  </div>

                  {/* the questions as cards, as on the home page's FAQs
                      (without the numbers) */}
                  <ul className="mt-6 flex flex-col gap-3 lg:mt-8">
                    {t.list.map((f) => {
                      const key = `${t.id}-${f.i}`;
                      const on = open === key;
                      return (
                        <li
                          key={key}
                          id={`faq-${key}`}
                          className={`scroll-mt-[164px] rounded-[6px] border bg-surface transition-colors duration-300 ${
                            on
                              ? "border-ink/20"
                              : "border-white/[0.1] hover:border-ink/20"
                          }`}
                        >
                          <button
                            type="button"
                            aria-expanded={on}
                            aria-controls={`faq-${key}-a`}
                            onClick={() => setOpen(on ? null : key)}
                            className="flex w-full items-center gap-4 px-4 py-3.5 text-left sm:gap-6 sm:px-5"
                          >
                            <span className="flex-1 text-[14.5px] font-semibold leading-snug text-ink lg:text-[15px]">
                              {f.q}
                            </span>
                            <span
                              aria-hidden
                              className={`grid size-7 shrink-0 place-items-center rounded-[5px] transition-colors duration-300 ${
                                on
                                  ? "bg-accent text-white"
                                  : "bg-ink/[0.05] text-ink"
                              }`}
                            >
                              <Plus
                                size={15}
                                strokeWidth={2.25}
                                className={`transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${on ? "rotate-45" : ""}`}
                              />
                            </span>
                          </button>
                          <div
                            id={`faq-${key}-a`}
                            role="region"
                            className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                          >
                            <div className="overflow-hidden">
                              <p className="max-w-[820px] px-4 pb-4 text-[14.5px] leading-relaxed text-body sm:px-5 sm:pr-16">
                                {f.a}
                              </p>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })}

            {/* phones: the way out */}
            <Link
              href="/contact"
              className="group inline-flex items-center gap-1 text-[14.5px] font-medium text-ink lg:hidden"
            >
              Still have a question?
              <ArrowUpRight size={15} aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
