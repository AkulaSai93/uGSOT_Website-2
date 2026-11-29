"use client";

import { useRef, useState, type FormEvent } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ParticleObject } from "@/components/motion/ParticleObject";
import { PHONE } from "@/components/site/contact";
import { Check, ChevronDown, Phone } from "lucide-react";
import { STATES } from "@/components/site/india";

gsap.registerPlugin(useGSAP);

/**
 * The Get in Touch page's opening, and its enquiry form.
 *
 * The hero, laid out as the FAQs page's: a glowing ball of particles on the
 * right (ParticleObject, in the home hero ring's colours, cycling); at the
 * foot a small eyebrow, the line and two calls, then "Get in Touch" itself,
 * huge, in plain type fading from white to grey.
 *
 * Under it, the enquiry form alone, centred, in a white card: full name, email and phone,
 * state and pin code, the query, the consent and Submit.
 */

const FIELD =
  "h-12 w-full rounded-[4px] border border-[#d9e0db] bg-[#fbfcfa] px-[15px] text-[14px] text-ink outline-none transition-colors placeholder:text-[#62706e] focus:border-ink";

function Label({
  htmlFor,
  children,
  required = true,
}: {
  htmlFor: string;
  children: string;
  required?: boolean;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="text-[14px] font-medium leading-[1.45] text-[#152b2a]"
    >
      {children}
      {required && <span className="text-[#6a7800]"> *</span>}
    </label>
  );
}

export function ContactHero() {
  const root = useRef<HTMLDivElement>(null);
  const [agree, setAgree] = useState(true);
  const [sent, setSent] = useState(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .fromTo(
            "[data-hero-line]",
            { y: 24, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 1, stagger: 0.08 },
          )
          .fromTo(
            "[data-hero-card]",
            { y: 40, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 1.1 },
            0.15,
          );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!agree) return;
    setSent(true);
  };

  return (
    <div ref={root}>
      {/* ------------------------------------------------ the hero, laid out
          as the FAQs page's: a ball of particles on the right (in the hero
          ring's colours, cycling); at the foot, a small eyebrow, the line and
          the calls, then the words themselves, huge, in plain type fading
          from white to grey */}
      <section
        aria-labelledby="contact-title"
        className="relative isolate flex flex-col overflow-hidden bg-canvas pb-8 pt-[112px] lg:min-h-[max(calc(100svh-36px),640px)] lg:justify-end lg:pb-8"
      >
        {/* the ball, and a soft glow behind it */}
        <div
          aria-hidden
          className="pointer-events-none absolute -z-10 aspect-square w-[min(120vw,900px)] bg-[radial-gradient(circle,rgba(79,214,160,0.14)_0%,rgba(79,214,160,0.04)_42%,transparent_70%)] max-lg:left-1/2 max-lg:top-[40px] max-lg:-translate-x-1/2 lg:left-[66%] lg:top-[-8%] lg:-translate-x-1/2"
        />
        <div
          data-hero-card
          aria-hidden
          className="pointer-events-none absolute -z-10 aspect-square max-lg:left-1/2 max-lg:top-[92px] max-lg:w-[min(72vw,300px)] max-lg:-translate-x-1/2 lg:left-[68%] lg:top-[70px] lg:w-[min(46vw,66svh)] lg:-translate-x-1/2"
        >
          <ParticleObject shape="sphere" count={3600} />
        </div>

        <div className="container-page relative max-lg:pt-[min(290px,74vw)]">
          {/* the eyebrow, the line and the calls, just above the words */}
          <div className="max-w-[26rem]">
            <p
              data-hero-line
              className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.22em] text-white"
            >
              <span aria-hidden className="text-accent">
                ✦
              </span>
              Contact upGrad School of Technology
            </p>
            <p
              data-hero-line
              className="mt-4 text-[15px] leading-[1.6] text-body lg:text-[16px]"
            >
              We are here to answer every question you have about programs,
              admissions, and life at uGSOT.
            </p>
            <div data-hero-line className="mt-5 flex gap-3">
              <a
                href="#enquiry"
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-[6px] bg-white px-4 py-3 text-[14px] font-semibold text-[#0b0d12] transition-colors hover:bg-white/85 sm:px-5 sm:text-[15px]"
              >
                Send an enquiry
              </a>
              <a
                href={PHONE.href}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-[6px] border border-white/15 bg-white/[0.04] px-4 py-3 text-[14px] font-semibold text-white transition-colors hover:border-white/40 sm:px-5 sm:text-[15px]"
              >
                <Phone size={16} strokeWidth={2} aria-hidden />
                {PHONE.label}
              </a>
            </div>
          </div>
          {/* the words themselves, huge, fading from white to grey */}
          <h1
            id="contact-title"
            data-hero-line
            className="mt-5 -mb-[0.06em] whitespace-nowrap bg-[linear-gradient(180deg,#ffffff_0%,#b9b9c2_55%,#6d6d78_100%)] bg-clip-text pb-[0.08em] font-display text-[clamp(3rem,min(15.5vw,30svh),11.5rem)] font-semibold leading-[0.9] tracking-[-0.055em] text-transparent lg:mt-6"
          >
            Get in Touch
          </h1>
        </div>
      </section>

      {/* ------------------------------------------- the enquiry: the form,
          centred */}
      <section
        id="enquiry"
        aria-label="Send an enquiry"
        className="scroll-mt-28 bg-canvas pb-16 pt-6 lg:pb-24 lg:pt-10"
      >
        <div className="container-page">
          <div className="mx-auto w-full max-w-[640px]">
            {/* the enquiry form */}
            <div
              data-hero-card
              className="theme-light rounded-[8px] bg-white p-5 shadow-[0_16px_40px_0_rgba(0,31,36,0.12)] sm:p-6"
            >
              {sent ? (
                <div className="grid min-h-[420px] place-items-center text-center">
                  <div>
                    <span className="mx-auto grid size-12 place-items-center rounded-full bg-accent text-white">
                      <Check size={22} strokeWidth={2.6} aria-hidden />
                    </span>
                    <p className="mt-4 font-display text-[22px] font-medium text-ink">
                      Thank you!
                    </p>
                    <p className="mt-2 text-[14.5px] text-[#62706e]">
                      Our admissions team will reach out to you shortly.
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={submit} className="grid gap-[14px]">
                  <div className="grid gap-[10px]">
                    <Label htmlFor="c-name">Full Name</Label>
                    <input
                      id="c-name"
                      name="name"
                      required
                      autoComplete="name"
                      placeholder="Enter your full name"
                      className={FIELD}
                    />
                  </div>

                  <div className="grid gap-[14px] sm:grid-cols-2 sm:gap-5">
                    <div className="grid gap-[10px]">
                      <Label htmlFor="c-email">Email ID</Label>
                      <input
                        id="c-email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="Enter email address"
                        className={FIELD}
                      />
                    </div>
                    <div className="grid gap-[10px]">
                      <Label htmlFor="c-phone">Phone Number</Label>
                      <input
                        id="c-phone"
                        name="phone"
                        type="tel"
                        required
                        inputMode="numeric"
                        pattern="[6-9][0-9]{9}"
                        maxLength={10}
                        title="A 10-digit mobile number"
                        autoComplete="tel-national"
                        placeholder="Enter phone number"
                        className={FIELD}
                      />
                    </div>
                  </div>

                  <div className="grid gap-[14px] sm:grid-cols-2 sm:gap-5">
                    <div className="grid gap-[10px]">
                      <Label htmlFor="c-state">State</Label>
                      <div className="relative">
                        <select
                          id="c-state"
                          name="state"
                          required
                          defaultValue=""
                          className={`${FIELD} appearance-none pr-10 invalid:text-[#62706e]`}
                        >
                          <option value="" disabled>
                            Select state
                          </option>
                          {STATES.map((s) => (
                            <option key={s} value={s} className="text-ink">
                              {s}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          size={17}
                          aria-hidden
                          className="pointer-events-none absolute right-[14px] top-1/2 -translate-y-1/2 text-[#152b2a]"
                        />
                      </div>
                    </div>
                    <div className="grid gap-[10px]">
                      <Label htmlFor="c-pin">Pin code</Label>
                      <input
                        id="c-pin"
                        name="pincode"
                        required
                        inputMode="numeric"
                        pattern="[1-9][0-9]{5}"
                        maxLength={6}
                        title="A 6-digit pin code"
                        autoComplete="postal-code"
                        placeholder="Enter pincode"
                        className={FIELD}
                      />
                    </div>
                  </div>

                  <div className="grid gap-[10px]">
                    <Label htmlFor="c-query" required={false}>
                      Query
                    </Label>
                    <textarea
                      id="c-query"
                      name="query"
                      rows={3}
                      placeholder="Tell us how can we help you...."
                      className={`${FIELD} h-[75px] resize-none py-[14px]`}
                    />
                  </div>

                  {/* consent */}
                  <label className="flex cursor-pointer items-start gap-[10px] text-[12px] leading-[1.45] text-[#62706e]">
                    <input
                      type="checkbox"
                      checked={agree}
                      onChange={(e) => setAgree(e.target.checked)}
                      className="peer sr-only"
                      required
                    />
                    <span className="mt-px grid size-[19px] shrink-0 place-items-center rounded-[2px] border border-[#d9e0db] bg-white text-white transition-colors peer-checked:border-accent peer-checked:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent/40">
                      <Check size={13} strokeWidth={3} aria-hidden />
                    </span>
                    <span>
                      By submitting this form, you agree to our{" "}
                      <a
                        href="/terms-and-conditions"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#152b2a] underline"
                      >
                        Terms and Conditions
                      </a>{" "}
                      and{" "}
                      <a
                        href="/privacy-policy"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#152b2a] underline"
                      >
                        Privacy Policy
                      </a>
                    </span>
                  </label>

                  <button
                    type="submit"
                    className="h-[54px] w-full rounded-[4px] bg-accent text-[16px] font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
                    disabled={!agree}
                  >
                    Submit
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
