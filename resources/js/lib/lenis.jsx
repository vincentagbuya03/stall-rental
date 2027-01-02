import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { router } from '@inertiajs/react';
import { ReactLenis, useLenis } from 'lenis/react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { cn } from './cn';
import { DURATION, EASE_OUT, useReducedMotion } from './motion';

/**
 * Signature exponential ease-out curve from https://lenis.dev
 */
export const LENIS_EASING = (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t));

/**
 * Shared Lenis configuration tuned for buttery, responsive inertial scrolling
 * across public pages, dashboards, tables, modals, and nested scroll areas.
 */
export const DEFAULT_LENIS_OPTIONS = {
    autoRaf: true,
    lerp: 0.095,
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.25,
    allowNestedScroll: 'smooth',
    autoToggle: true,
    stopInertiaOnNavigate: true,
    respectReducedMotion: true,
    anchors: {
        offset: -88,
        duration: 1.1,
        easing: LENIS_EASING,
    },
};

export { useLenis };

/**
 * Synchronizes the root Lenis instance with Inertia.js SPA visits, hash links,
 * and dynamic page height changes.
 */
function InertiaLenisBridge() {
    const lenis = useLenis();
    const preserveScrollRef = useRef(false);

    useEffect(() => {
        if (!lenis || typeof window === 'undefined') {
            return undefined;
        }

        const removeBefore = router.on('before', (event) => {
            const visit = event.detail?.visit;
            preserveScrollRef.current = Boolean(visit?.preserveScroll);
        });

        const removeNavigate = router.on('navigate', (event) => {
            const pageUrl = event.detail?.page?.url ?? window.location.pathname + window.location.hash;
            const hashIndex = pageUrl.indexOf('#');
            const hash = hashIndex >= 0 ? pageUrl.slice(hashIndex) : window.location.hash;

            if (hash && hash.length > 1) {
                requestAnimationFrame(() => {
                    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
                    if (target) {
                        lenis.resize();
                        lenis.scrollTo(target, { offset: -88, duration: 1.05, easing: LENIS_EASING });
                    }
                });
                return;
            }

            if (!preserveScrollRef.current) {
                lenis.reset();
                lenis.scrollTo(0, { immediate: true, force: true });
            }

            requestAnimationFrame(() => {
                lenis.resize();
            });
        });

        const removeFinish = router.on('finish', () => {
            preserveScrollRef.current = false;
            requestAnimationFrame(() => {
                lenis.resize();
            });
        });

        return () => {
            removeBefore();
            removeNavigate();
            removeFinish();
        };
    }, [lenis]);

    return null;
}

/**
 * Root smooth-scroll provider wrapping the entire Inertia application.
 */
export function SmoothScrollProvider({ children }) {
    const prefersReducedMotion = useReducedMotion();

    const options = useMemo(
        () => ({
            ...DEFAULT_LENIS_OPTIONS,
            smoothWheel: !prefersReducedMotion,
            lerp: prefersReducedMotion ? 1 : DEFAULT_LENIS_OPTIONS.lerp,
        }),
        [prefersReducedMotion],
    );

    return (
        <ReactLenis root options={options}>
            <InertiaLenisBridge />
            {children}
        </ReactLenis>
    );
}

/**
 * Locks background window wheel/touch inertia while a modal dialog or overlay
 * drawer is open, without breaking nested scrolling inside the overlay itself.
 */
export function useLenisLock(locked) {
    const lenis = useLenis();

    useEffect(() => {
        if (!lenis || !locked) {
            return undefined;
        }
        lenis.lock();
        return () => {
            lenis.unlock();
        };
    }, [lenis, locked]);
}

/**
 * Returns a smooth programmatic scroll-to-top handler powered by Lenis.
 */
export function useScrollToTop() {
    const lenis = useLenis();
    const prefersReducedMotion = useReducedMotion();

    return useCallback(() => {
        if (lenis && !prefersReducedMotion) {
            lenis.scrollTo(0, { duration: 1.05, easing: LENIS_EASING });
            return;
        }
        if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
    }, [lenis, prefersReducedMotion]);
}

/**
 * Compositor-only (`scaleX`) scroll progress bar driven by CSS `scroll(root block)`
 * with a Lenis fallback for browsers without CSS Scroll-Driven Animations.
 */
export function ScrollProgressBar({ className }) {
    const prefersReducedMotion = useReducedMotion();
    const progressRef = useRef(null);

    const supportsCssScrollTimeline = useMemo(
        () =>
            typeof CSS !== 'undefined' &&
            typeof CSS.supports === 'function' &&
            CSS.supports('animation-timeline', 'scroll()'),
        [],
    );

    useLenis(
        ({ progress }) => {
            if (!supportsCssScrollTimeline && !prefersReducedMotion && progressRef.current) {
                const clamped = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
                progressRef.current.style.transform = `scaleX(${clamped})`;
            }
        },
        [supportsCssScrollTimeline, prefersReducedMotion],
    );

    if (prefersReducedMotion) {
        return null;
    }

    return (
        <div
            ref={progressRef}
            aria-hidden="true"
            className={cn(
                'editorial-scroll-progress pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] bg-gradient-to-r from-emerald-500 via-palengke-yellow to-palengke-terracotta',
                className,
            )}
        />
    );
}

/**
 * Floating scroll-to-top button driven by Lenis scroll position.
 */
export function BackToTopButton({ threshold = 420, className }) {
    const [visible, setVisible] = useState(false);
    const scrollToTop = useScrollToTop();

    useLenis(
        ({ scroll }) => {
            const shouldShow = scroll > threshold;
            setVisible((prev) => (prev === shouldShow ? prev : shouldShow));
        },
        [threshold],
    );

    return (
        <AnimatePresence>
            {visible && (
                <motion.button
                    type="button"
                    initial={{ opacity: 0, scale: 0.85, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: DURATION.base, ease: EASE_OUT } }}
                    exit={{ opacity: 0, scale: 0.85, y: 12, transition: { duration: DURATION.fast, ease: EASE_OUT } }}
                    onClick={scrollToTop}
                    aria-label="Scroll back to top"
                    className={cn(
                        'fixed right-5 bottom-5 z-40 grid size-11 place-items-center rounded-full border border-white/15 bg-[#090c0a] text-white shadow-[0_12px_32px_rgba(0,0,0,0.32)] transition duration-300 ease-out hover:-translate-y-1 hover:border-emerald-400 hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 print:hidden',
                        className,
                    )}>
                    <ArrowUp className="size-4.5" aria-hidden="true" />
                </motion.button>
            )}
        </AnimatePresence>
    );
}
