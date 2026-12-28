'use client';

import React, { useEffect, useRef } from 'react';
import { ensureGsapRegistered, prefersReducedMotion } from '@/lib/animation/gsap-setup';

export function HomeMotionWrapper({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !containerRef.current) return;
    const gsap = ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.from('[data-hero-reveal]', {
        y: 16,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });

      const sections = gsap.utils.toArray<HTMLElement>('[data-section-reveal]');
      sections.forEach((sec) => {
        gsap.from(sec, {
          y: 20,
          opacity: 0,
          duration: 0.5,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sec,
            start: 'top 88%',
            once: true,
          },
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return <div ref={containerRef}>{children}</div>;
}
