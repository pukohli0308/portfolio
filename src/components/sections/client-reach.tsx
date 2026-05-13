"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Section } from "@/components/section";
import { VizSkeleton } from "@/components/projects/viz/viz-skeleton";

const Globe = dynamic(() => import("@/components/3d/cobe-globe"), {
  ssr: false,
  loading: VizSkeleton,
});

export function ClientReach(): React.ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<boolean>(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "500px 0px 500px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Section
      id="reach"
      eyebrow="// 08 · Reach"
      title="Shipping from Bengaluru. Serving the US, EU, and Silicon Valley."
      description="Six markers: home base in Bengaluru, three US client cities, two European."
    >
      <div
        ref={ref}
        className="relative mx-auto aspect-square w-full max-w-[600px]"
      >
        {active ? <Globe /> : <VizSkeleton />}
      </div>
    </Section>
  );
}
