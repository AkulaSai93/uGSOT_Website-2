import { RouteVeil } from "@/components/motion/RouteVeil";
import { PageFX } from "@/components/motion/PageFX";

/** Rendered afresh on every navigation: each page arrives under the veil,
 *  and the site's motion layer runs over it. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <PageFX />
      <RouteVeil />
    </>
  );
}
