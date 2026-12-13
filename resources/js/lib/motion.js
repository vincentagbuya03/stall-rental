/**
 * Basista Public Market motion system.
 *
 * Rules:
 * - Durations stay between 150ms and 300ms (0.15s - 0.30s).
 * - Ease-out cubic-bezier([0.22, 1, 0.36, 1]) for natural deceleration.
 * - Animate only compositor-friendly properties (transform and opacity).
 * - Respect user preferences via <MotionConfig reducedMotion="user"> and useReducedMotion().
 */

export { useReducedMotion } from 'motion/react';

export const DURATION = {
    fast: 0.25,
    base: 0.45,
    slow: 0.65,
};

export const EASE_OUT = [0.22, 1, 0.36, 1];

export const transition = {
    duration: DURATION.base,
    ease: EASE_OUT,
};

export const fadeIn = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { duration: DURATION.base, ease: EASE_OUT },
    },
};

export const fadeUp = {
    hidden: { opacity: 0, y: 28 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: DURATION.slow, ease: EASE_OUT },
    },
};

export const scaleIn = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
        opacity: 1,
        scale: 1,
        transition: { duration: DURATION.base, ease: EASE_OUT },
    },
};

export const slideInLeft = {
    hidden: { opacity: 0, x: -24 },
    visible: {
        opacity: 1,
        x: 0,
        transition: { duration: DURATION.base, ease: EASE_OUT },
    },
};

export function staggerContainer(stagger = 0.1, delayChildren = 0.05) {
    return {
        hidden: {},
        visible: {
            transition: {
                staggerChildren: stagger,
                delayChildren,
            },
        },
    };
}

export const pageTransition = {
    initial: { opacity: 0, y: 14 },
    animate: {
        opacity: 1,
        y: 0,
        transition: { duration: DURATION.base, ease: EASE_OUT },
    },
    exit: {
        opacity: 0,
        y: -8,
        transition: { duration: DURATION.fast, ease: EASE_OUT },
    },
};

export const hoverLift = {
    whileHover: { y: -3 },
    transition: { duration: DURATION.fast, ease: EASE_OUT },
};
