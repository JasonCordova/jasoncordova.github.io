'use client';

import { useLayoutEffect } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';

export default function LenisScroller() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    // The previous route's Lenis instance is gone before the detail opens.
    if (pathname.startsWith('/projects/') && !window.location.hash) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }

    const lenis = new Lenis({ lerp: 0.1, autoRaf: true });
    return () => lenis.destroy();
  }, [pathname]);

  return null;
}
