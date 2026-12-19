'use client';

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";

const createReveals = (elements, animateVisible = false, fadeOnly = false) => {
  // Animate cards as a whole rather than moving their nested labels twice.
  const targets = elements.filter(element =>
    element.getClientRects().length > 0 && !element.parentElement.closest(".fade-in")
  );
  const opacity = new Map(targets.map(element => [element, gsap.getProperty(element, "opacity")]));
  const visible = targets.filter(element => {
    const rect = element.getBoundingClientRect();
    return rect.top < window.innerHeight && rect.bottom > 0;
  });
  const context = gsap.context(() => {});

  if (targets.length === 0) return context;

  const inPageOrder = batch => targets.filter(element => batch.includes(element));
  const hiddenPosition = fadeOnly ? {} : { y: 36 };
  const visiblePosition = fadeOnly ? {} : { y: 0 };

  context.add(() => {
    gsap.set(targets, { autoAlpha: 0, ...hiddenPosition });
    if (!animateVisible) {
      gsap.set(visible, { autoAlpha: (_, element) => opacity.get(element), ...visiblePosition });
    }

    ScrollTrigger.batch(targets, {
      // Begin just before entry, measuring layout without the reveal translation.
      start: trigger => trigger.trigger.getBoundingClientRect().top + window.scrollY
        - Number(gsap.getProperty(trigger.trigger, "y")) - window.innerHeight - 80,
      interval: 0.04,
      batchMax: animateVisible ? 10 : 6,
      onEnter: batch => gsap.to(inPageOrder(batch), {
        autoAlpha: (_, element) => opacity.get(element),
        ...visiblePosition,
        duration: 0.7,
        stagger: 0.12,
        ease: "power3.out",
        overwrite: true,
      }),
      onLeaveBack: batch => gsap.to(inPageOrder(batch), {
        autoAlpha: 0,
        ...hiddenPosition,
        duration: 0.35,
        stagger: { each: 0.06, from: "end" },
        ease: "power2.in",
        overwrite: true,
      }),
    });
  });

  return context;
};

const GsapController = () => {
  const pathname = usePathname();

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cleanup;

    const updateMotion = () => {
      cleanup?.();
      cleanup = undefined;
      if (media.matches) return;

      const pageContext = createReveals(gsap.utils.toArray(".fade-in").filter(element =>
        !element.closest("[data-reveal-group]")
      ));
      const groups = gsap.utils.toArray("[data-reveal-group]");
      const groupContexts = new Map();
      let refreshFrame;
      let disposed = false;

      const refresh = () => {
        if (disposed) return;
        cancelAnimationFrame(refreshFrame);
        refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
      };

      const updateGroup = group => {
        const animateVisible = group.dataset.revealGroup === "on-load" || groupContexts.has(group);
        groupContexts.get(group)?.revert();
        groupContexts.set(group, createReveals(gsap.utils.toArray(".fade-in", group), animateVisible, group.dataset.revealMotion === "fade"));
      };

      groups.forEach(updateGroup);

      // Experience changes layout when a different tab becomes visible.
      const observer = new MutationObserver(records => {
        new Set(records.map(record => record.target)).forEach(updateGroup);
        refresh();
      });
      groups.forEach(group => observer.observe(group, {
        attributes: true,
        attributeFilter: ["data-reveal-key"],
      }));

      const resizeObserver = new ResizeObserver(refresh);
      resizeObserver.observe(document.body);
      document.fonts.ready.then(refresh);
      refresh();

      cleanup = () => {
        disposed = true;
        cancelAnimationFrame(refreshFrame);
        observer.disconnect();
        resizeObserver.disconnect();
        pageContext.revert();
        groupContexts.forEach(context => context.revert());
      };
    };

    updateMotion();
    media.addEventListener("change", updateMotion);

    return () => {
      media.removeEventListener("change", updateMotion);
      cleanup?.();
    };
  }, [pathname]);

  return null;
};

export default GsapController;
