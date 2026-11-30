import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(SplitText);

/**
 * The site's shared motion: one entrance for every page hero and one reveal
 * for headlines, so the whole site moves in the same language.
 *
 * Callers run these inside a gsap.matchMedia("(prefers-reduced-motion:
 * no-preference)") block (or useGSAP with one), so under reduced motion the
 * content is simply shown.
 */

/** the site's easing: a long, soft settle */
export const EASE = "expo.out";

/**
 * A headline that rises in word by word from behind a mask on each line,
 * each word tilting up as it comes. Split once the site's font is in (so
 * the lines break where they will stay), and joined back into plain text
 * when done, so it re-wraps freely on resize.
 *
 * Returns the tween (added to `tl` at `at` when given).
 */
export function revealHeadline(
  el: HTMLElement,
  { tl, at = 0, duration = 1.4 }: { tl?: gsap.core.Timeline; at?: number; duration?: number } = {},
) {
  // a gradient headline (background-clip: text) can't be split into words
  // without breaking its gradient, so it rises whole out of a blur instead
  if (getComputedStyle(el).backgroundClip === "text") {
    const tween = gsap.fromTo(
      el,
      { yPercent: 18, autoAlpha: 0, filter: "blur(14px)" },
      {
        yPercent: 0,
        autoAlpha: 1,
        filter: "blur(0px)",
        duration,
        ease: EASE,
        clearProps: "filter",
      },
    );
    if (tl) tl.add(tween, at);
    return tween;
  }
  // hidden until it is split, so it never shows whole and then jumps
  gsap.set(el, { autoAlpha: 0 });
  const run = (attach: boolean) => {
    const split = SplitText.create(el, {
      type: "lines,words",
      mask: "lines",
      linesClass: "fx-line",
    });
    gsap.set(el, { autoAlpha: 1 });
    const tween = gsap.from(split.words, {
      yPercent: 120,
      rotate: 5,
      transformOrigin: "0% 100%",
      duration,
      ease: EASE,
      stagger: 0.055,
      paused: attach,
      onComplete: () => split.revert(),
    });
    if (attach && tl) tl.add(tween.play(), at);
    return tween;
  };
  // the split must measure the real font, not the fallback; if it is not in
  // yet, the headline plays on its own as soon as it is (a timeline already
  // running would start it part-way through)
  if (!document.fonts || document.fonts.status === "loaded") return run(true);
  document.fonts.ready.then(() => run(false));
}

/**
 * A page hero's entrance, the same on every page:
 *  - the backdrop (`[data-hero-bg]`) settles from a slight zoom out of the
 *    dark;
 *  - the headline (the `h1` among the lines) rises in word by word;
 *  - everything else marked `[data-hero-line]` (the eyebrow, the line under
 *    the headline, the calls, the checks) rises out of a soft blur, one after
 *    another;
 *  - anything marked `[data-hero-late]` (a card, a strip) comes up last.
 *
 * Returns the timeline, so a hero can add its own pieces to it.
 */
export function heroIntro(scope: HTMLElement, { delay = 0 }: { delay?: number } = {}) {
  const q = gsap.utils.selector(scope);
  const tl = gsap.timeline({ delay, defaults: { ease: EASE } });

  const bg = q("[data-hero-bg]");
  if (bg.length)
    tl.fromTo(
      bg,
      { scale: 1.08, autoAlpha: 0 },
      { scale: 1, autoAlpha: 1, duration: 2.4, clearProps: "scale" },
      0,
    );

  const lines = q<HTMLElement>("[data-hero-line]");
  const title = lines.find((el) => el.tagName === "H1");
  const rest = lines.filter((el) => el !== title);
  if (title) revealHeadline(title, { tl, at: 0.15 });

  if (rest.length)
    tl.fromTo(
      rest,
      { y: 26, autoAlpha: 0, filter: "blur(10px)" },
      {
        y: 0,
        autoAlpha: 1,
        filter: "blur(0px)",
        duration: 1.2,
        stagger: 0.09,
        clearProps: "filter",
      },
      0.35,
    );

  const late = q("[data-hero-late]");
  if (late.length)
    tl.fromTo(
      late,
      { y: 40, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 1.3, stagger: 0.08 },
      0.75,
    );

  return tl;
}
